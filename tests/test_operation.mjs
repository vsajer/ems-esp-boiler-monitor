import assert from "node:assert/strict";
import { test } from "node:test";
import { demoReading, meterTotals, modeFor, readingAt } from "../custom_components/ems_esp_boiler_monitor/frontend/operation.mjs";
import { alignNode, drawingPort, isLayout, layoutPreset, shiftPipeSection } from "../custom_components/ems_esp_boiler_monitor/frontend/schema.mjs";

test("each preset is valid and rotated ports follow the component", () => {
  for (const mode of ["flow", "tank", "floor", "heat"]) {
    const layout = layoutPreset(mode);
    assert.ok(isLayout(layout), mode);
    const item = layout.nodes[0];
    assert.deepEqual(drawingPort({ ...item, rotation: 90 }, "right"), [
      item.x + 63,
      item.y + 38 + 63,
    ]);
  }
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
  const [boiler, pump] = layoutPreset().nodes;
  const result = alignNode(pump.x - 6, 510, boiler, [boiler, pump]);
  assert.deepEqual(result.points, [pump.x, 510]);
  assert.equal(result.guides[0], pump.x);
  assert.equal(result.guides[1], null);
});

test("dragging a segment stores integer bend points and locks the other axis", () => {
  const points = shiftPipeSection([[12.5, 40], [12.5, 140], [60, 140]], 0, 27, 38, 20);
  assert.deepEqual(points, [[33, 40], [33, 140], [13, 140]]);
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
});
