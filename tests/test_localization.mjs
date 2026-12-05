import assert from "node:assert/strict";
import { test } from "node:test";
import catalogue from "../custom_components/ems_esp_boiler_monitor/frontend/heating-languages.mjs";
import { languageFor, translate } from "../custom_components/ems_esp_boiler_monitor/frontend/localization.mjs";
import { TYPES } from "../custom_components/ems_esp_boiler_monitor/frontend/schema.mjs";

test("the catalogue covers every named component in every supported language", () => {
  const all = catalogue.trim().split("\n").map((row) => row.split("|"));
  const entries = new Map(all.map(([source, ...translations]) => [source, translations]));
  assert.equal(entries.size, all.length, "duplicate source string");
  assert.ok(all.every((row) => row.length === 5 && row.every(Boolean)), "missing translation");
  for (const [label, , , description] of Object.values(TYPES)) {
    assert.ok(entries.has(label), label);
    assert.ok(entries.has(description), description);
  }
});

test("regional language codes and dynamic readings use the correct translations", () => {
  assert.equal(languageFor("de-AT"), "de");
  assert.equal(languageFor("pl_PL"), "pl");
  assert.equal(languageFor("it-IT"), "en");
  assert.equal(translate("Přehled topení", "sk"), "Prehľad kúrenia");
  assert.equal(translate("7 z 9 nalezených hodnot je dostupných.", "en"), "7 of 9 discovered readings are available.");
  assert.equal(translate("Zpátečka 31,8 °C", "de"), "Rücklauf 31,8 °C");
});
