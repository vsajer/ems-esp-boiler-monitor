import assert from "node:assert/strict";
import { test } from "node:test";
import { demoReading, meterTotals, modeFor, readingAt } from "../custom_components/ems_esp_boiler_monitor/frontend/operation.mjs";
import { addHeatPumpPair, alignNode, drawingPort, electricReading, isLayout, layoutPreset, orthogonalPoints, pipeRoute, shiftPipeSection, smoothShortJogs, updateLayoutPorts } from "../custom_components/ems_esp_boiler_monitor/frontend/schema.mjs";

test("each preset is valid and rotated ports follow the component", () => {
  for (const mode of ["flow", "tank", "tankElectric", "tankHybrid", "floor", "heat"]) {
    const layout = layoutPreset(mode);
    assert.ok(isLayout(layout), mode);
    const item = layout.nodes[0];
    assert.deepEqual(drawingPort({ ...item, rotation: 90 }, "return"), [
      item.x + 63 - 54,
      item.y + 38 + 44,
    ]);
  }
});

test("boilers have bottom outlets and tank circuits enter from their respective sides", () => {
  const layout = layoutPreset("tank");
  const boiler = layout.nodes.find(({ id }) => id === "boiler");
  const tank = layout.nodes.find(({ id }) => id === "tank");
  assert.ok(!layout.nodes.some(({ type }) => type === "chimney"));
  for (const type of ["boiler", "electricBoiler", "solidBoiler", "pelletBoiler", "heatPumpIndoor"]) {
    assert.equal(drawingPort({ ...boiler, type }, "supply")[1], drawingPort({ ...boiler, type }, "return")[1]);
  }
  assert.equal(drawingPort(tank, "coilSupply")[0], drawingPort(tank, "left")[0]);
  assert.equal(drawingPort(tank, "hotWaterOut")[1], drawingPort(tank, "bottomLeft")[1]);
  const tankPorts = layout.pipes.flatMap((edge) => edge.to === tank.id ? [edge.in] : edge.from === tank.id ? [edge.out] : []);
  assert.equal(new Set(tankPorts.map((side) => drawingPort(tank, side).join(","))).size, 4);
});

test("a split heat pump adds two separate units with two valid connecting runs", () => {
  const layout = layoutPreset();
  const indoorId = addHeatPumpPair(layout);
  const indoor = layout.nodes.find(({ id }) => id === indoorId);
  const outdoor = layout.nodes.find(({ type }) => type === "heatPump");
  assert.equal(indoor.type, "heatPumpIndoor");
  assert.equal(drawingPort(outdoor, "linkOne")[1], drawingPort(outdoor, "linkTwo")[1]);
  const lines = layout.pipes.filter(({ type }) => type === "unitLink");
  assert.equal(lines.length, 2);
  assert.ok(lines.every(({ from, to }) => from === outdoor.id && to === indoor.id));
  assert.equal(new Set(lines.map(({ out }) => out)).size, 2);
  assert.ok(isLayout(layout));
});

test("existing generated flues and obsolete ports migrate without modifying the input", () => {
  const layout = layoutPreset("tank");
  const tank = layout.nodes.find(({ id }) => id === "tank");
  tank.label = "Zásobník TUV";
  layout.nodes.push({ id: "flue", type: "chimney", label: "Kouřovod", x: 116, y: 77 });
  layout.pipes.push({ id: "flue-run", type: "flue", from: "boiler", to: "flue", out: "flue", in: "bottom", points: [] });
  layout.pipes[0].out = "top";
  layout.pipes[0].width = 13;
  const upgraded = updateLayoutPorts(layout);
  assert.equal(upgraded.nodes.some(({ id }) => id === "flue"), false);
  assert.equal(upgraded.pipes[0].out, "supply");
  assert.equal(upgraded.pipes[0].width, 13);
  assert.deepEqual(upgraded.pipes[0].points, []);
  assert.equal(layout.pipes[0].out, "top");
  assert.equal(upgraded.nodes.find(({ id }) => id === "tank").label, "Bojler – teplovodní");
  assert.ok(isLayout(upgraded));
});

test("invalid inputs do not reach schema rendering", () => {
  const layout = layoutPreset();
  layout.pipes[0].to = "missing";
  assert.equal(isLayout(layout), false);
  layout.pipes[0].to = "pump";
  layout.grid = 0;
  assert.equal(isLayout(layout), false);
});

test("object snapping aligns nearby component edges and preserves distant axes", () => {
  const { nodes: [boiler, pump] } = layoutPreset();
  const result = alignNode(pump.x - 6, 510, boiler, [boiler, pump]);
  assert.deepEqual(result.points, [pump.x, 510]);
  assert.equal(result.guides[0], pump.x);
  assert.equal(result.guides[1], null);
});

test("dragging a segment stores integer bend points and locks the other axis", () => {
  const start = [13, 40], end = [60, 140];
  const points = shiftPipeSection([start, [13, 140], end], 0, 27, 38, 20);
  assert.deepEqual(points, [[13, 54], [33, 54], [33, 140]]);
  const route = [start, ...points, end];
  assert.deepEqual(shiftPipeSection(route, 2, -20, 0, 20), [[13, 140]]);
});

test("legacy redundant bends collapse and moving a middle run replaces its two corners", () => {
  const start = [100, 100], end = [300, 240];
  const route = orthogonalPoints([start, [180, 100], [150, 100], [150, 240], [150, 240], [185, 240], end]);
  assert.deepEqual(route, [start, [150, 100], [150, 240], end]);
  assert.deepEqual(shiftPipeSection(route, 1, 25, 30, 5), [[175, 100], [175, 240]]);
});

test("short offsets in a thick pipe merge without moving its ports", () => {
  const start = [300, 100], end = [40, 440];
  const points = [start, [140, 100], [140, 340], [132, 340], [132, 440], end];
  assert.deepEqual(smoothShortJogs(points, 18), [start, [140, 100], [140, 440], end]);
  const fixed = [[140, 100], [140, 340], [132, 340], [132, 440]];
  assert.deepEqual(smoothShortJogs(fixed, 18), fixed);
  assert.deepEqual(smoothShortJogs(points, 6), points);
});
test("automatic routing respects a scaled radiator's port even when connecting from behind", () => {
  const radiator = { type: "radiator", x: 400, y: 200, size: 150 };
  const pump = { type: "pump", x: 100, y: 200 };
  const choices = ["left", "right", "bottomLeft", "bottomRight"];
  assert.equal(new Set(choices.map((side) => drawingPort(radiator, side).join(","))).size, 4);
  const route = pipeRoute(radiator, pump, { out: "right", in: "left", points: [] });
  assert.deepEqual(route[0], drawingPort(radiator, "right"));
  assert.deepEqual(route.at(-1), drawingPort(pump, "left"));
  assert.ok(route[1][0] > route[0][0]);
  assert.ok(route.at(-2)[0] < route.at(-1)[0]);
});

test("electric-only tanks omit the hydronic circuit and electricity values keep their units", () => {
  const coil = (mode) => layoutPreset(mode).pipes.filter(({ from, to }) =>
    [from, to].includes("tank") && [from, to].includes("boiler"));
  assert.equal(coil("tankElectric").length, 0);
  assert.equal(coil("tankHybrid").length, 2);
  assert.equal(electricReading({ state: "1.25", attributes: { unit_of_measurement: "kW" } }, "W").replace(/\s/g, ""), "1250W");
  assert.equal(electricReading({ state: "450", attributes: { unit_of_measurement: "Wh" } }, "kWh"), "0,45 kWh");
  assert.equal(electricReading({ state: "unavailable" }, "kWh"), "—");
});
test("a gas meter reset is excluded from metered deltas", () => {
  const points = [100, 103, 1, 4, "unavailable", 7, 9]
    .map((state, index) => ({ state: String(state), time: index * 100 }));
  const totals = meterTotals(points, 100, 600);
  assert.equal(totals.total, 8);
  assert.equal(totals.intervals, 3);
  assert.equal(totals.discontinuities, 2);
  assert.equal(readingAt(points, -1), undefined);
  assert.equal(readingAt(points, 150).state, "103");
});

test("demo mode uses an isolated scenario, including unavailable readings", () => {
  assert.equal(modeFor((key) => demoReading(key, "water", 0)), "Příprava teplé vody");
  assert.equal(modeFor((key) => demoReading(key, "fault", 0)), "Bez údajů o provozu");
  assert.equal(demoReading("exhaustTemperature", "cold", 0).attributes.unit_of_measurement, "°C");
  assert.equal(demoReading("exhaustTemperature", "fault", 0).state, "unavailable");
});
