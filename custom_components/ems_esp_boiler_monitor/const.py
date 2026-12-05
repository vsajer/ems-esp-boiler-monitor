"""Names and defaults shared by the integration."""

DOMAIN = "ems_esp_boiler_monitor"
TITLE = "Přehled topení"
PANEL_TITLES = {
    "cs": TITLE,
    "en": "Heating Overview",
    "de": "Heizungsübersicht",
    "pl": "Przegląd ogrzewania",
    "sk": "Prehľad kúrenia",
}


def panel_title(language: str) -> str:
    """Return the panel title for Home Assistant's system language."""
    base = language.lower().replace("_", "-").split("-", 1)[0]
    return PANEL_TITLES.get(base, PANEL_TITLES["en"])


PANEL_PATH = "ems-esp-boiler-monitor"
PANEL_ELEMENT = "ems-esp-boiler-panel"
ASSET_ROOT = "/ems_esp_boiler_monitor_assets"
ASSET_URL = f"{ASSET_ROOT}/boiler-panel.js"
CONF_MQTT_BASE = "mqtt_base"
CONF_MODEL = "boiler_model"
DEFAULT_MQTT_BASE = "ems-esp"
DEFAULT_MODEL = "Bosch Condens 2300i W"
