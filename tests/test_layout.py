"""Verify that stored layouts reject invalid links and can load older exports."""

import importlib
import unittest

import voluptuous as vol

import test_entities

validate_layout = importlib.import_module(f"{test_entities.package.__name__}.layout").validate_layout


def small_layout():
    return {
        "version": 1,
        "nodes": [
            {"id": "source", "type": "boiler", "x": 20, "y": 20, "label": "Kotel"},
            {"id": "room", "type": "radiator", "x": 240, "y": 120, "label": "Radiátor"},
        ],
        "pipes": [{
            "id": "one", "from": "source", "to": "room", "out": "right", "in": "left",
            "type": "supply", "points": [[120, 80]], "active": "binary_sensor.pump",
        }],
    }


class LayoutTests(unittest.TestCase):
    def test_old_export_has_defaults(self):
        layout = validate_layout(small_layout())
        self.assertEqual(layout["nodes"][0]["rotation"], 0)
        self.assertEqual(layout["pipes"][0]["active"], "binary_sensor.pump")
        self.assertEqual(layout["tasks"], [])

    def test_rejects_repeated_objects_and_dangling_pipes(self):
        layout = small_layout()
        layout["nodes"][1]["id"] = "source"
        with self.assertRaises(vol.Invalid):
            validate_layout(layout)
        layout = small_layout()
        layout["pipes"][0]["to"] = "missing"
        with self.assertRaises(vol.Invalid):
            validate_layout(layout)

    def test_rejects_bad_coordinates_and_reversed_pressure_limits(self):
        layout = small_layout()
        layout["pipes"][0]["points"] = [[333, 700]]
        with self.assertRaises(vol.Invalid):
            validate_layout(layout)

    def test_editor_preferences_and_badge_position_are_stored(self):
        layout = small_layout()
        layout["objectSnap"] = False
        layout["nodes"][0].update(badgeX=20, badgeY=-25)
        result = validate_layout(layout)
        self.assertFalse(result["objectSnap"])
        self.assertEqual((result["nodes"][0]["badgeX"], result["nodes"][0]["badgeY"]), (20, -25))
        layout = small_layout()
        layout.update(lowPressure=1.5, highPressure=1.0)
        with self.assertRaises(vol.Invalid):
            validate_layout(layout)

    def test_equipment_size_and_electric_bindings_survive_storage(self):
        layout = small_layout()
        layout["nodes"][0].update(
            type="tankHybrid", size=145, electricActive="binary_sensor.boiler_heating",
            electricPower="sensor.boiler_power", electricToday="sensor.boiler_energy_today",
            runBinding="binary_sensor.boiler_water_heating",
        )
        layout["nodes"].extend(
            {"id": kind, "type": kind, "x": 40, "y": 120, "label": kind}
            for kind in ("waterMeter", "gasMeter", "shutoff")
        )
        result = validate_layout(layout)
        self.assertEqual(result["nodes"][0]["size"], 145)
        self.assertEqual(result["nodes"][0]["electricToday"], "sensor.boiler_energy_today")
        self.assertEqual(result["nodes"][0]["runBinding"], "binary_sensor.boiler_water_heating")
        self.assertEqual(result["nodes"][1]["size"], 100)
        layout["nodes"][0]["size"] = 220
        self.assertEqual(validate_layout(layout)["nodes"][0]["size"], 220)
        layout["nodes"][0]["size"] = 221
        with self.assertRaises(vol.Invalid):
            validate_layout(layout)

    def test_pipe_width_round_trips_and_old_pipes_use_default(self):
        layout = small_layout()
        self.assertEqual(validate_layout(layout)["pipes"][0]["width"], 6)
        layout["pipes"][0].update(out="return", width=14)
        self.assertEqual(validate_layout(layout)["pipes"][0]["width"], 14)
        layout["pipes"][0]["width"] = 15
        with self.assertRaises(vol.Invalid):
            validate_layout(layout)
