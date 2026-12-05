"""Validate hydraulic layouts before they are stored."""

from __future__ import annotations

from datetime import datetime
import re
from typing import Any

import voluptuous as vol

NODE_TYPES = {
    "boiler", "radiator", "floor", "tank", "pump", "mixer", "tap", "cold",
    "filter", "expansion", "junction", "meter", "waterMeter", "gasMeter", "shutoff",
    "tankElectric", "tankHybrid", "label", "chimney",
    "electricBoiler", "solidBoiler", "pelletBoiler", "heatPump", "heatPumpIndoor",
}
PIPE_TYPES = {"supply", "return", "hot", "cold", "gas", "flue", "unitLink"}
PORTS = {"top", "right", "bottom", "left", "bottomLeft", "bottomRight", "gas", "flue",
         "supply", "return", "coilSupply", "hotWaterOut", "linkOne", "linkTwo"}
IDENTIFIER = vol.Match(r"^[a-zA-Z0-9_-]{1,48}$")
BINDING = re.compile(r"(?:[a-z][a-z0-9_]*\.[a-z0-9_]+|[a-zA-Z][a-zA-Z0-9]{0,40})\Z")
SCHEMA_VERSION = 1


def _text(max_length: int):
    return vol.All(str, vol.Length(max=max_length))


def _binding(value: str) -> str:
    if not isinstance(value, str) or len(value) > 100 or (value and not BINDING.fullmatch(value)):
        raise vol.Invalid("Neplatná entita nebo měřená veličina.")
    return value


def _bounded(maximum: int, minimum: int = 0):
    return vol.All(int, vol.Range(min=minimum, max=maximum))


NODE = {
    vol.Required("id"): IDENTIFIER,
    vol.Required("type"): vol.In(NODE_TYPES),
    vol.Required("label"): _text(48),
    vol.Required("x"): _bounded(874),
    vol.Required("y"): _bounded(524),
    vol.Optional("rotation", default=0): vol.In({0, 90, 180, 270}),
    vol.Optional("mirror", default=False): bool,
    vol.Optional("size", default=100): _bounded(220, 60),
    vol.Optional("binding", default=""): _binding,
    vol.Optional("runBinding", default=""): _binding,
    vol.Optional("electricActive", default=""): _binding,
    vol.Optional("electricPower", default=""): _binding,
    vol.Optional("electricToday", default=""): _binding,
    vol.Optional("badgeX", default=0): _bounded(150, -150),
    vol.Optional("badgeY", default=0): _bounded(150, -150),
}
PIPE = {
    vol.Required("id"): IDENTIFIER,
    vol.Required("from"): IDENTIFIER,
    vol.Required("to"): IDENTIFIER,
    vol.Required("out"): vol.In(PORTS),
    vol.Required("in"): vol.In(PORTS),
    vol.Required("type"): vol.In(PIPE_TYPES),
    vol.Optional("width", default=6): _bounded(14, 3),
    vol.Optional("active", default=""): _binding,
    vol.Optional("temperature", default=""): _binding,
    vol.Optional("points", default=list): vol.All(
        [[_bounded(1000)]], vol.Length(max=12)
    ),
}
TASK = {
    vol.Required("id"): IDENTIFIER,
    vol.Required("label"): vol.All(str, vol.Length(min=1, max=80)),
    vol.Required("due"): vol.All(str, vol.Match(r"^\d{4}-\d{2}-\d{2}$")),
    vol.Required("interval"): _bounded(3650),
}
LAYOUT = vol.Schema(
    {
        vol.Required("version"): vol.In({SCHEMA_VERSION}),
        vol.Required("nodes"): vol.All([NODE], vol.Length(max=64)),
        vol.Required("pipes"): vol.All([PIPE], vol.Length(max=128)),
        vol.Optional("grid", default=20): vol.In({10, 20, 25, 50}),
        vol.Optional("snap", default=True): bool,
        vol.Optional("objectSnap", default=True): bool,
        vol.Optional("gridVisible", default=True): bool,
        vol.Optional("depth", default=False): bool,
        vol.Optional("building", default=False): bool,
        vol.Optional("tasks", default=list): vol.All([TASK], vol.Length(max=50)),
        vol.Optional("gasMeter", default=""): _binding,
        vol.Optional("gasPrice", default=0): vol.All(
            vol.Any(int, float), vol.Range(min=0, max=100000)
        ),
        vol.Optional("room", default=""): _binding,
        vol.Optional("lowPressure", default=0): vol.All(vol.Any(int, float), vol.Range(min=0, max=20)),
        vol.Optional("highPressure", default=0): vol.All(vol.Any(int, float), vol.Range(min=0, max=20)),
    }
)


def validate_layout(layout: dict[str, Any]) -> dict[str, Any]:
    """Canonicalize defaults and reject dangling pipes and invalid geometry."""
    data = LAYOUT(layout)
    node_ids = {node["id"] for node in data["nodes"]}
    if len(node_ids) != len(data["nodes"]):
        raise vol.Invalid("Prvky musí mít různá ID.")
    pipe_ids = set()
    for pipe in data["pipes"]:
        if (
            pipe["id"] in pipe_ids
            or pipe["from"] not in node_ids
            or pipe["to"] not in node_ids
            or pipe["from"] == pipe["to"]
        ):
            raise vol.Invalid("Potrubí musí spojovat dva existující různé prvky.")
        if any(len(point) != 2 or point[1] > 600 for point in pipe["points"]):
            raise vol.Invalid("Bod potrubí musí mít dvě souřadnice uvnitř schématu.")
        pipe_ids.add(pipe["id"])
    task_ids = set()
    for task in data["tasks"]:
        datetime.strptime(task["due"], "%Y-%m-%d")
        if task["id"] in task_ids:
            raise vol.Invalid("Úkoly údržby musí mít různá ID.")
        task_ids.add(task["id"])
    if any(data[key] != data[key] for key in ("gasPrice", "lowPressure", "highPressure")):
        raise vol.Invalid("Cena a tlakové meze musí být číslo.")
    if 0 < data["highPressure"] <= data["lowPressure"]:
        raise vol.Invalid("Horní mez tlaku musí být vyšší než dolní mez.")
    return data
