"""Translate EMS-ESP discovery IDs into read-only boiler measurements."""

from collections.abc import Iterable
from typing import Protocol

from .const import DEFAULT_MQTT_BASE


class DiscoveryEntry(Protocol):
    """Fields used from a Home Assistant entity registry entry."""

    @property
    def platform(self) -> str: ...

    @property
    def unique_id(self) -> str: ...

    @property
    def entity_id(self) -> str: ...

    @property
    def disabled_by(self) -> object: ...


# The first ID is preferred if an upgraded installation exposes both versions.
MEASUREMENTS = {
    "burner": ("burngas",),
    "modulation": ("curburnpow",),
    "heating": ("heatingactive",),
    "pump": ("heatingpump",),
    "supply": ("curflowtemp",),
    "target": ("selflowtemp",),
    "return": ("rettemp",),
    "boilerTemperature": ("boiltemp",),
    "exhaustTemperature": ("exhausttemp",),
    "outdoor": ("outdoortemp",),
    "pressure": ("syspress",),
    "hotWater": ("tapwateractive",),
    "waterTemperature": ("dhw_curtemp", "dhw1_curtemp", "wwcurtemp"),
    "waterFlow": ("dhw_curflow", "dhw1_curflow", "wwcurflow"),
    "starts": ("burnstarts",),
    "runtime": ("burnworkmin",),
    "serviceCode": ("servicecode",),
    "lastError": ("lastcode",),
}


def _readings(entries: Iterable[DiscoveryEntry], prefix: str) -> dict[str, str]:
    candidates: dict[str, str] = {}
    for entry in entries:
        uid = entry.unique_id.lower()
        if not uid.startswith(prefix):
            continue
        short_id = uid[len(prefix):]
        # If both old and new discovery records share an ID, choose consistently.
        current = candidates.get(short_id)
        if current is None or entry.entity_id < current:
            candidates[short_id] = entry.entity_id
    return candidates


def find_boiler_entities(entries: Iterable[DiscoveryEntry], mqtt_base: str) -> dict[str, str]:
    """Resolve enabled sensor IDs from one gateway without using display names."""
    devices = [
        entry
        for entry in entries
        if entry.platform == "mqtt"
        and entry.disabled_by is None
        and entry.unique_id
        and entry.entity_id.partition(".")[0] in {"sensor", "binary_sensor"}
    ]
    base = mqtt_base.strip().lower().replace("/", "_") or DEFAULT_MQTT_BASE
    readings = _readings(devices, f"{base}_boiler_")
    if not readings and base == DEFAULT_MQTT_BASE:
        readings = _readings(devices, "boiler_")

    matches = {}
    for field, variants in MEASUREMENTS.items():
        for key in variants:
            if key in readings:
                matches[field] = readings[key]
                break
    return matches
