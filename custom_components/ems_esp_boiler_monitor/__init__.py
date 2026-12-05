"""Expose an authenticated dashboard for a gas boiler monitored by EMS-ESP."""

from pathlib import Path
from typing import Any

import voluptuous as vol

from homeassistant.auth.permissions.const import POLICY_READ
from homeassistant.components import frontend, panel_custom, websocket_api
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry
from homeassistant.helpers.typing import ConfigType

from .const import (
    ASSET_ROOT,
    ASSET_URL,
    CONF_MODEL,
    CONF_MQTT_BASE,
    DEFAULT_MODEL,
    DEFAULT_MQTT_BASE,
    DOMAIN,
    PANEL_ELEMENT,
    PANEL_PATH,
    panel_title,
)
from .entities import find_boiler_entities
from .events import BoilerEvents
from .layout_store import LayoutStore, RevisionError

_LAYOUT_KEY = f"{DOMAIN}_layout"
_EVENTS_KEY = f"{DOMAIN}_events"
_LAYOUT_CHANGED = f"{DOMAIN}_layout_changed"


@websocket_api.websocket_command({"type": f"{DOMAIN}/messages"})
@callback
def async_messages(hass: HomeAssistant, connection: websocket_api.ActiveConnection, request: dict) -> None:
    """Return log entries visible to the requesting user."""
    events = hass.data.get(_EVENTS_KEY)
    if events is None:
        connection.send_error(request["id"], "not_loaded", "Integrace není načtená.")
        return
    messages = []
    for item in events.messages():
        entity_id = item.get("entity_id")
        if not entity_id or connection.user.permissions.check_entity(entity_id, POLICY_READ):
            messages.append({key: item[key] for key in ("time", "kind", "text")})
    connection.send_result(request["id"], messages)


@callback
def _layout_for_user(store: LayoutStore, connection: websocket_api.ActiveConnection) -> dict:
    """Return layout data filtered using the connection's read permissions."""
    data = store.snapshot()
    if not connection.user.is_admin:
        data.pop("backups")
        if layout := data["layout"]:
            for item in [layout, *layout["nodes"], *layout["pipes"]]:
                for key in (
                    "binding", "active", "temperature", "gasMeter", "room",
                    "runBinding", "electricActive", "electricPower", "electricToday",
                ):
                    entity_id = item.get(key)
                    if entity_id and "." in entity_id and not connection.user.permissions.check_entity(
                        entity_id, POLICY_READ
                    ):
                        item[key] = ""
    return data


@websocket_api.websocket_command({"type": f"{DOMAIN}/layout"})
@callback
def async_layout(hass: HomeAssistant, connection: websocket_api.ActiveConnection, request: dict) -> None:
    """Read the layout and its revision. Backups are visible to admins only."""
    store = hass.data.get(_LAYOUT_KEY)
    if store is None:
        connection.send_error(request["id"], "not_loaded", "Integrace není načtená.")
        return
    connection.send_result(request["id"], _layout_for_user(store, connection))


@websocket_api.websocket_command({"type": f"{DOMAIN}/layout/subscribe"})
@callback
def async_subscribe_layout(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, request: dict
) -> None:
    """Send the saved layout and updates to embedded cards."""
    if _LAYOUT_KEY not in hass.data:
        connection.send_error(request["id"], "not_loaded", "Integrace není načtená.")
        return

    @callback
    def send_update(event=None) -> None:
        if store := hass.data.get(_LAYOUT_KEY):
            data = _layout_for_user(store, connection)
            connection.send_event(request["id"], {"layout": data["layout"], "revision": data["revision"]})

    connection.subscriptions[request["id"]] = hass.bus.async_listen(_LAYOUT_CHANGED, send_update)
    connection.send_result(request["id"])
    send_update()


@websocket_api.require_admin
@websocket_api.websocket_command(
    {"type": f"{DOMAIN}/layout/save", vol.Required("layout"): dict, vol.Required("revision"): int}
)
@websocket_api.async_response
async def async_save_layout(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, request: dict
) -> None:
    """Save new editor state without changing the settings of the boiler."""
    store = hass.data.get(_LAYOUT_KEY)
    if store is None:
        connection.send_error(request["id"], "not_loaded", "Integrace není načtená.")
        return
    try:
        data = await store.async_save(request["layout"], request["revision"])
    except RevisionError:
        connection.send_error(request["id"], "conflict", "Schéma už upravil jiný uživatel.")
    except (vol.Invalid, ValueError):
        connection.send_error(request["id"], "invalid_layout", "Schéma obsahuje neplatné údaje.")
    else:
        connection.send_result(request["id"], data)
        if data["revision"] != request["revision"]:
            hass.bus.async_fire(_LAYOUT_CHANGED)


@websocket_api.websocket_command({"type": f"{DOMAIN}/readings"})
@callback
def async_readings(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, request: dict[str, Any]
) -> None:
    """Return the boiler name and only the entity IDs this user may read."""
    entry: ConfigEntry | None = hass.data.get(DOMAIN)
    if entry is None:
        connection.send_error(request["id"], "not_loaded", "Integrace není načtená.")
        return

    settings = {**entry.data, **entry.options}
    registry = entity_registry.async_get(hass)
    entities = find_boiler_entities(
        registry.entities.values(), settings.get(CONF_MQTT_BASE, DEFAULT_MQTT_BASE)
    )
    authorized = {
        field: entity_id
        for field, entity_id in entities.items()
        if connection.user.permissions.check_entity(entity_id, POLICY_READ)
    }
    connection.send_result(
        request["id"],
        {"model": settings.get(CONF_MODEL, DEFAULT_MODEL), "entities": authorized},
    )


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register the read endpoint and serve the panel script once per HA start."""
    assets = Path(__file__).parent / "frontend"
    await hass.http.async_register_static_paths([StaticPathConfig(ASSET_ROOT, str(assets), False)])
    websocket_api.async_register_command(hass, async_readings)
    websocket_api.async_register_command(hass, async_layout)
    websocket_api.async_register_command(hass, async_save_layout)
    websocket_api.async_register_command(hass, async_messages)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Add the dashboard to the sidebar and make its card available."""
    store = LayoutStore(hass, entry.entry_id)
    await store.async_load()
    settings = {**entry.data, **entry.options}
    events = BoilerEvents(hass, entry.entry_id, settings.get(CONF_MQTT_BASE, DEFAULT_MQTT_BASE), store)
    await events.async_start()
    entry.async_on_unload(events.async_stop)
    title = panel_title(hass.config.language)
    if entry.title == "EMS-ESP Přehled kotle":
        hass.config_entries.async_update_entry(entry, title=title)
    await panel_custom.async_register_panel(
        hass,
        frontend_url_path=PANEL_PATH,
        webcomponent_name=PANEL_ELEMENT,
        sidebar_title=title,
        sidebar_icon="mdi:water-boiler",
        module_url=ASSET_URL,
        require_admin=False,
    )
    hass.data[DOMAIN] = entry
    hass.data[_LAYOUT_KEY] = store
    hass.data[_EVENTS_KEY] = events
    frontend.add_extra_js_url(hass, ASSET_URL)
    entry.async_on_unload(entry.add_update_listener(_reload))
    return True


async def _reload(hass: HomeAssistant, entry: ConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    frontend.async_remove_panel(hass, PANEL_PATH, warn_if_unknown=False)
    frontend.remove_extra_js_url(hass, ASSET_URL)
    hass.data.pop(DOMAIN, None)
    hass.data.pop(_LAYOUT_KEY, None)
    hass.data.pop(_EVENTS_KEY, None)
    return True
