"""Verify MQTT discovery mapping without a Home Assistant installation."""

import importlib
from pathlib import Path
import sys
from types import ModuleType, SimpleNamespace
import unittest


integration_path = Path(__file__).resolve().parents[1] / "custom_components" / "ems_esp_boiler_monitor"
package = ModuleType("test_boiler_monitor")
package.__path__ = [str(integration_path)]
sys.modules[package.__name__] = package
find_boiler_entities = importlib.import_module(f"{package.__name__}.entities").find_boiler_entities


def reading(unique_id, entity_id, *, platform="mqtt", disabled_by=None):
    return SimpleNamespace(
        unique_id=unique_id, entity_id=entity_id, platform=platform, disabled_by=disabled_by
    )


class DiscoveryTests(unittest.TestCase):
    def test_short_ids_use_entity_registry_names(self):
        readings = [reading("boiler_curburnpow", "sensor.aktualni_modulace")]
        self.assertEqual(find_boiler_entities(readings, "ems-esp"), {
            "modulation": "sensor.aktualni_modulace",
        })

    def test_legacy_and_current_hot_water_ids(self):
        readings = [
            reading("boiler_wwcurtemp", "sensor.legacy_temperature"),
            reading("boiler_dhw1_curtemp", "sensor.temperature"),
            reading("boiler_dhw_curflow", "sensor.flow"),
        ]
        self.assertEqual(find_boiler_entities(readings, "ems-esp"), {
            "waterTemperature": "sensor.temperature",
            "waterFlow": "sensor.flow",
        })
        self.assertEqual(find_boiler_entities(readings[:1], "ems-esp"), {
            "waterTemperature": "sensor.legacy_temperature",
        })

    def test_optional_boiler_and_exhaust_temperatures(self):
        readings = [
            reading("boiler_boiltemp", "sensor.kotel_teplota"),
            reading("boiler_exhausttemp", "sensor.spaliny"),
        ]
        self.assertEqual(find_boiler_entities(readings, "ems-esp"), {
            "boilerTemperature": "sensor.kotel_teplota",
            "exhaustTemperature": "sensor.spaliny",
        })

    def test_several_gateways_are_never_combined(self):
        readings = [
            reading("dum_kotel_boiler_burngas", "binary_sensor.burner"),
            reading("dilna_boiler_rettemp", "sensor.return"),
            reading("boiler_syspress", "sensor.default_pressure"),
        ]
        self.assertEqual(find_boiler_entities(readings, "dum/kotel"), {
            "burner": "binary_sensor.burner",
        })
        self.assertEqual(find_boiler_entities(readings, "dilna"), {
            "return": "sensor.return",
        })
        self.assertEqual(find_boiler_entities(readings, "chybejici-brana"), {})

    def test_default_prefixed_gateway_wins_over_single_instance(self):
        readings = [
            reading("ems-esp_boiler_burngas", "binary_sensor.burner"),
            reading("boiler_rettemp", "sensor.legacy_return"),
        ]
        self.assertEqual(find_boiler_entities(readings, "ems-esp"), {
            "burner": "binary_sensor.burner",
        })

    def test_excludes_disabled_non_mqtt_and_control_entities(self):
        readings = [
            reading("boiler_rettemp", "sensor.disabled", disabled_by="user"),
            reading("boiler_syspress", "sensor.template", platform="template"),
            reading("boiler_burngas", "switch.burner"),
            reading("boiler_selflowtemp", "number.setting"),
        ]
        self.assertEqual(find_boiler_entities(readings, "ems-esp"), {})
