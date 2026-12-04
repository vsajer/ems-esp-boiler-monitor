"""Passive operating messages for diagnostics and Home Assistant automations."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Any

from homeassistant.core import CALLBACK_TYPE, Event, HomeAssistant, callback
from homeassistant.helpers import entity_registry
from homeassistant.helpers.event import async_track_state_change_event, async_track_time_interval
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import DOMAIN
from .entities import find_boiler_entities
from .layout_store import LayoutStore

EVENT = f"{DOMAIN}_message"
WATCHED = ("burner", "heating", "hotWater", "lastError", "pressure")
UNKNOWN = {"unknown", "unavailable", ""}


class BoilerEvents:
    """Track changes of interest without sending commands to EMS-ESP."""

    def __init__(self, hass: HomeAssistant, entry_id: str, base: str, layout: LayoutStore) -> None:
        self._hass = hass
        self._base = base
        self._layout = layout
        self._storage: Store[list[dict[str, Any]]] = Store(hass, 1, f"{DOMAIN}.{entry_id}.messages")
        self._messages: list[dict[str, Any]] = []
        self._ids: dict[str, str] = {}
        self._previous: dict[str, str] = {}
        self._due: set[tuple[str, str]] = set()
        self._pressure: str | None = None
        self._availability: bool | None = None
        self._listen: CALLBACK_TYPE | None = None
        self._tick: CALLBACK_TYPE | None = None

    async def async_start(self) -> None:
        self._messages = await self._storage.async_load() or []
        self._due = {
            (item["task"], item["due"])
            for item in self._messages
            if item.get("kind") == "maintenance" and "task" in item and "due" in item
        }
        self._refresh(None)
        self._tick = async_track_time_interval(self._hass, self._refresh, timedelta(minutes=1))

    @callback
    def async_stop(self) -> None:
        if self._listen:
            self._listen()
        if self._tick:
            self._tick()

    @callback
    def _refresh(self, _now: datetime | None) -> None:
        registry = entity_registry.async_get(self._hass)
        entities = find_boiler_entities(registry.entities.values(), self._base)
        ids = {key: entities[key] for key in WATCHED if key in entities}
        if ids != self._ids:
            if self._listen:
                self._listen()
                self._listen = None
            self._ids = ids
            self._previous = {}
            self._availability = None
            if ids:
                self._listen = async_track_state_change_event(
                    self._hass, list(ids.values()), self._state_changed
                )
        self._evaluate()

    @callback
    def _state_changed(self, _event: Event) -> None:
        self._evaluate()

    @callback
    def _evaluate(self) -> None:
        values = {
            key: state.state
            for key, eid in self._ids.items()
            if (state := self._hass.states.get(eid)) is not None
        }
        previous = self._previous
        if self._ids:
            available = any(value not in UNKNOWN for value in values.values())
            if self._availability is not None and available != self._availability:
                self._record(
                    "gateway",
                    "Údaje EMS-ESP jsou znovu dostupné." if available else "Údaje kotle z EMS-ESP jsou nedostupné.",
                )
            self._availability = available
        for field, kind, message in (
            ("burner", "burner_started", "Hořák se zapnul."),
            ("heating", "heating_started", "Kotel přešel do vytápění."),
            ("hotWater", "hot_water_started", "Kotel začal připravovat teplou vodu."),
        ):
            if previous.get(field) == "off" and values.get(field) == "on":
                self._record(kind, message, entity_id=self._ids[field])
        error = values.get("lastError")
        if error and error not in UNKNOWN | {"-", "—"} and previous.get("lastError") not in {None, error} | UNKNOWN:
            self._record("error_code", f"Změnil se poslední kód kotle: {error}", entity_id=self._ids["lastError"])
        self._previous = values

        layout = self._layout.monitor_settings()
        pressure = values.get("pressure")
        reading = self._hass.states.get(self._ids["pressure"]) if "pressure" in self._ids else None
        status = None
        if pressure and pressure not in UNKNOWN and reading and reading.attributes.get("unit_of_measurement") == "bar":
            try:
                value = float(pressure)
            except ValueError:
                pass
            else:
                low, high = layout.get("lowPressure", 0), layout.get("highPressure", 0)
                if low and value < low:
                    status = "low"
                elif high and value > high:
                    status = "high"
                if status and status != self._pressure:
                    label = "pod nastavenou dolní mezí" if status == "low" else "nad nastavenou horní mezí"
                    self._record("pressure", f"Tlak topné vody je {label}: {pressure} bar.", entity_id=self._ids["pressure"])
        self._pressure = status

        today = dt_util.now().date().isoformat()
        tasks = {(task["id"], task["due"]): task for task in layout.get("tasks", [])}
        self._due.intersection_update(tasks)
        for key, task in tasks.items():
            if task["due"] <= today and key not in self._due:
                self._due.add(key)
                self._record("maintenance", f"Údržba kotle: {task['label']}.", task=task["id"], due=task["due"])

    @callback
    def _record(self, kind: str, text: str, **details: str) -> None:
        message = {"time": datetime.now(timezone.utc).isoformat(), "kind": kind, "text": text, **details}
        self._messages = [message, *self._messages[:99]]
        self._storage.async_delay_save(lambda: self._messages, 5)
        self._hass.bus.async_fire(EVENT, message)

    @callback
    def messages(self) -> list[dict[str, Any]]:
        return list(self._messages)
