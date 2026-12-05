"""Home Assistant setup and settings for the boiler monitor."""

import voluptuous as vol

from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.core import callback

from .const import CONF_MODEL, CONF_MQTT_BASE, DEFAULT_MODEL, DEFAULT_MQTT_BASE, DOMAIN, panel_title


def _fields(settings: dict[str, str]) -> vol.Schema:
    return vol.Schema(
        {
            vol.Required(CONF_MODEL, default=settings.get(CONF_MODEL, DEFAULT_MODEL)): str,
            vol.Required(CONF_MQTT_BASE, default=settings.get(CONF_MQTT_BASE, DEFAULT_MQTT_BASE)): str,
        }
    )


def _settings(data: dict[str, str]) -> dict[str, str]:
    return {
        CONF_MODEL: data[CONF_MODEL].strip() or DEFAULT_MODEL,
        CONF_MQTT_BASE: data[CONF_MQTT_BASE].strip() or DEFAULT_MQTT_BASE,
    }


class BoilerMonitorConfigFlow(ConfigFlow, domain=DOMAIN):
    """Configure one EMS-ESP gateway."""

    VERSION = 1

    async def async_step_user(self, user_input: dict[str, str] | None = None) -> ConfigFlowResult:
        if user_input is not None:
            return self.async_create_entry(title=panel_title(self.hass.config.language), data=_settings(user_input))
        return self.async_show_form(step_id="user", data_schema=_fields({}))

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        return BoilerMonitorOptionsFlow()


class BoilerMonitorOptionsFlow(OptionsFlow):
    """Allow renaming the boiler and switching the discovery prefix."""

    async def async_step_init(self, user_input: dict[str, str] | None = None) -> ConfigFlowResult:
        if user_input is not None:
            return self.async_create_entry(title="", data=_settings(user_input))
        settings = {**self.config_entry.data, **self.config_entry.options}
        return self.async_show_form(step_id="init", data_schema=_fields(settings))
