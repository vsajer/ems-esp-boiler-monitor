"""Expose an authenticated dashboard for a gas boiler monitored by EMS-ESP."""

from pathlib import Path
from typing import Any

from homeassistant.auth.permissions.const import POLICY_READ
from homeassistant.components import frontend, panel_custom, websocket_api
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry
from homeassistant.helpers.typing import ConfigType

from .const import (
    ASSET_URL,
    CONF_MODEL,
    CONF_MQTT_BASE,
    DEFAULT_MODEL,
    DEFAULT_MQTT_BASE,
    DOMAIN,
    PANEL_ELEMENT,
    PANEL_PATH,
    TITLE,
)
from .entities import find_boiler_entities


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
    script = Path(__file__).parent / "frontend" / "boiler-panel.js"
    await hass.http.async_register_static_paths([StaticPathConfig(ASSET_URL, str(script), False)])
    websocket_api.async_register_command(hass, async_readings)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Add the dashboard to the sidebar and make its card available."""
    await panel_custom.async_register_panel(
        hass,
        frontend_url_path=PANEL_PATH,
        webcomponent_name=PANEL_ELEMENT,
        sidebar_title=TITLE,
        sidebar_icon="mdi:water-boiler",
        module_url=ASSET_URL,
        require_admin=False,
    )
    hass.data[DOMAIN] = entry
    frontend.add_extra_js_url(hass, ASSET_URL)
    entry.async_on_unload(entry.add_update_listener(_reload))
    return True


async def _reload(hass: HomeAssistant, entry: ConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    frontend.async_remove_panel(hass, PANEL_PATH, warn_if_unknown=False)
    frontend.remove_extra_js_url(hass, ASSET_URL)
    hass.data.pop(DOMAIN, None)
    return True
