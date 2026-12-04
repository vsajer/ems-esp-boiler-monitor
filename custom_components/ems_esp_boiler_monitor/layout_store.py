"""Persist hydraulic diagrams and their revision history."""

from __future__ import annotations

from asyncio import Lock
from copy import deepcopy
from datetime import datetime, timezone
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

from .const import DOMAIN
from .layout import validate_layout

KEEP_BACKUPS = 10


class RevisionError(Exception):
    """The layout changed in another client."""


class LayoutStore:
    """Serialize saves and keep the last valid versions in Home Assistant storage."""

    def __init__(self, hass: HomeAssistant, entry_id: str) -> None:
        self._store: Store[dict[str, Any]] = Store(hass, 1, f"{DOMAIN}.{entry_id}.layout")
        self._lock = Lock()
        self._data: dict[str, Any] = {"revision": 0, "layout": None, "backups": []}

    async def async_load(self) -> None:
        """Load the last saved arrangement, if present."""
        stored = await self._store.async_load()
        if stored is not None:
            self._data = stored

    def snapshot(self) -> dict[str, Any]:
        """Supply a copy so callers cannot mutate the persistent state."""
        return deepcopy(self._data)

    def monitor_settings(self) -> dict[str, Any]:
        """Return only the values needed by the diagnostic monitor."""
        layout = self._data["layout"] or {}
        return {key: layout.get(key, default) for key, default in (
            ("lowPressure", 0), ("highPressure", 0), ("tasks", []),
        )}

    async def async_save(self, layout: dict[str, Any], revision: int) -> dict[str, Any]:
        """Persist a validated layout, with optimistic concurrency control."""
        canonical = validate_layout(layout)
        async with self._lock:
            if self._data["revision"] != revision:
                raise RevisionError
            previous = self._data["layout"]
            if previous == canonical:
                return self.snapshot()
            backups = self._data["backups"]
            if previous is not None:
                backups = [
                    {"date": datetime.now(timezone.utc).isoformat(), "layout": previous},
                    *backups[: KEEP_BACKUPS - 1],
                ]
            next_data = {"revision": revision + 1, "layout": canonical, "backups": backups}
            await self._store.async_save(next_data)
            self._data = next_data
            return self.snapshot()
