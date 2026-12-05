import { EQUIPMENT_PORTS, LEGACY_PORT_OFFSETS, renderEquipment } from "./schematic-art.mjs";
import { currentLocale, formatNumber, translate } from "./localization.mjs";

export const TYPES = {
  boiler: ["Plynový kotel", "♨", "supply", "Schematický řez s hořákem, výměníkem a vnitřními rozvody. Výkon je modulace hořáku v procentech."],
  electricBoiler: ["Elektrický kotel", "ϟ", "", "Elektrický ohřev topné vody s výstupem a zpátečkou dole."],
  solidBoiler: ["Kotel na tuhá paliva", "♨", "", "Spalovací komora na tuhá paliva s výstupem a zpátečkou topné vody dole."],
  pelletBoiler: ["Peletový kotel s podavačem", "♨", "", "Zásobník pelet a podavač paliva se spodními hrdly topného okruhu."],
  heatPump: ["TČ – venkovní jednotka", "◉", "", "Venkovní jednotka s ventilátorem a dvěma spodními hrdly pro propojení s vnitřní jednotkou."],
  heatPumpIndoor: ["TČ – vnitřní jednotka", "◉", "", "Vnitřní jednotka s výměníkem, hrdly propojení a výstupem a zpátečkou topné vody dole."],
  radiator: ["Radiátor", "▥", "return", "Předává teplo z topné vody do místnosti."],
  floor: ["Podlahové topení", "≋", "return", "Topný okruh předává teplo velkou plochou podlahy."],
  tank: ["Bojler – teplovodní", "▯", "waterTemperature", "Topná voda proudí spirálou a předává teplo vodě v bojleru."],
  tankElectric: ["Bojler – elektrický", "▯", "waterTemperature", "Vodu v bojleru ohřívá elektrická spirála."],
  tankHybrid: ["Bojler – kombinovaný", "▯", "waterTemperature", "Bojler ohřívá vodu elektrickou nebo teplovodní spirálou."],
  pump: ["Čerpadlo", "◉", "pump", "Zajišťuje oběh v připojeném okruhu."],
  mixer: ["Směšovací ventil", "⋈", "", "Míchá vodu z výstupu a zpátečky."],
  tap: ["Odběr teplé vody", "◈", "waterFlow", "Průtok vyjadřuje odběr vody, pokud ho měří kotel."],
  cold: ["Studená voda", "◆", "", "Vstup studené vody pro přípravu teplé vody."],
  filter: ["Filtr", "▧", "", "Zachycuje nečistoty z topného okruhu."],
  expansion: ["Expanzní nádoba", "⬭", "pressure", "Vyrovnává změny objemu vody v topném okruhu."],
  junction: ["Rozbočení", "┬", "", "Spojuje nebo rozděluje trasy potrubí."],
  meter: ["Měřená hodnota", "≡", "", "Zobrazuje hodnotu přiřazené entity."],
  waterMeter: ["Vodoměr", "◆", "", "Zobrazuje stav počítadla nebo průtok ze zvolené entity vody."],
  gasMeter: ["Plynoměr", "◉", "", "Zobrazuje stav počítadla nebo průtok. Bez vlastní entity použije plynoměr nastavený v provozním přehledu."],
  shutoff: ["Uzávěr", "⋈", "", "Značka uzávěru. Přiřazená entita může zobrazit jeho stav."],
  label: ["Popisek", "T", "", "Označuje část schématu."],
  chimney: ["Kouřovod", "↑", "exhaustTemperature", "Odvádí spaliny z kotle. Animace odpovídá stavu hořáku a teplota se zobrazuje, pokud ji EMS-ESP poskytuje."],
};
const PIPE = {
  supply: ["Výstup topení", "#f38a44", "pump", "supply"],
  return: ["Zpátečka", "#42a9d8", "pump", "return"],
  hot: ["Teplá voda", "#cb7a68", "hotWater", "waterTemperature"],
  cold: ["Studená voda", "#597fa3", "hotWater", ""],
  gas: ["Plyn", "#d9b056", "burner", ""],
  flue: ["Odvod spalin", "#9aaab7", "burner", ""],
  unitLink: ["Propojení jednotek TČ", "#a68bdc", "", ""],
};
const PORTS = { top: "Nahoře", right: "Vpravo", bottom: "Dole", left: "Vlevo",
  bottomLeft: "Dole vlevo", bottomRight: "Dole vpravo", gas: "Přívod plynu", flue: "Odvod spalin",
  supply: "Výstup topení", return: "Zpátečka topení", coilSupply: "Vstup spirály", hotWaterOut: "Výstup teplé vody",
  linkOne: "Propojení jednotek 1", linkTwo: "Propojení jednotek 2" };
const WIDTH = 1000;
const HEIGHT = 600;
const NODE_W = 126;
const NODE_H = 76;
const MIN_SIZE = 60;
const MAX_SIZE = 220;
const LIVE_FIELD = { boiler: "burner", chimney: "burner", radiator: "heating", floor: "heating",
  pump: "pump", tap: "hotWater" };
const BOILER_DETAILS = [
  ["exhaustTemperature", "Spaliny", -54, PIPE.flue[1]],
  ["return", "Zpátečka", -6, PIPE.return[1]], ["boilerTemperature", "Kotel", 18, PIPE.supply[1]],
  ["modulation", "Hořák", 42, PIPE.gas[1]],
];
const TANK_VARIANTS = { tank: "Teplovodní spirála", tankElectric: "Elektrická spirála",
  tankHybrid: "Teplovodní i elektrická spirála" };
const HEAT_SOURCES = new Set(["boiler", "electricBoiler", "solidBoiler", "pelletBoiler", "heatPump", "heatPumpIndoor"]);
const ELECTRIC_FIELDS = [
  ["electricActive", "Stav elektrického ohřevu"],
  ["electricPower", "Příkon elektrické spirály (W)"],
  ["electricToday", "Energie dnes (denní čítač)"],
];
const LEGACY_TANK_LABELS = { tank: "Zásobník TUV", tankElectric: "Elektrický bojler", tankHybrid: "Kombinovaný bojler" };
const COPY = (obj) => JSON.parse(JSON.stringify(obj));
const uid = () => Math.random().toString(36).slice(2, 12);
const proper = (collection, name) => Object.hasOwn(collection, name);

function node(id, type, x, y) {
  return { id, type, x, y, label: TYPES[type][0], binding: TYPES[type][2], rotation: 0, mirror: false };
}

function pipe(from, to, type, out = "right", input = "left", points = []) {
  return { id: uid(), from, to, type, out, in: input, active: PIPE[type][2], temperature: PIPE[type][3], points };
}

export function addHeatPumpPair(layout) {
  if (layout.nodes.length > 62 || layout.pipes.length > 126) return null;
  const outdoor = node(uid(), "heatPump", 250, 355);
  const indoor = node(uid(), "heatPumpIndoor", 530, 355);
  layout.nodes.push(outdoor, indoor);
  for (const [side, y] of [["linkOne", 510], ["linkTwo", 475]]) {
    layout.pipes.push(pipe(outdoor.id, indoor.id, "unitLink", side, side,
      [[drawingPort(outdoor, side)[0], y], [drawingPort(indoor, side)[0], y]]));
  }
  return indoor.id;
}

function portChoices(item, existing) {
  const choices = Object.fromEntries(Object.entries(EQUIPMENT_PORTS[item.type] || {})
    .map(([side, spec]) => [side, spec[4]]));
  if (existing && !proper(choices, existing)) choices[existing] = PORTS[existing];
  return choices;
}

export function updateLayoutPorts(layout) {
  const updated = COPY(layout);
  const nodes = new Map(updated.nodes.map((item) => [item.id, item]));
  const chimney = nodes.get("flue");
  if (chimney?.type === "chimney" && chimney.label === "Kouřovod" && chimney.x === 116 && chimney.y === 77) {
    const attached = updated.pipes.filter((edge) => edge.from === chimney.id || edge.to === chimney.id);
    if (attached.length === 1 && attached[0].to === chimney.id && attached[0].type === "flue"
      && nodes.get(attached[0].from)?.type === "boiler") {
      updated.nodes = updated.nodes.filter((item) => item !== chimney);
      updated.pipes = updated.pipes.filter((edge) => edge !== attached[0]);
    }
  }
  const port = (item, side) => {
    if (item?.type === "boiler") return { top: "supply", right: "return" }[side] ?? side;
    if (proper(TANK_VARIANTS, item?.type)) return { right: "hotWaterOut", top: "coilSupply" }[side] ?? side;
    return side;
  };
  for (const edge of updated.pipes) {
    const out = port(nodes.get(edge.from), edge.out), input = port(nodes.get(edge.to), edge.in);
    if (out === edge.out && input === edge.in) continue;
    edge.out = out;
    edge.in = input;
    edge.points = [];
  }
  for (const item of updated.nodes) {
    if (proper(TANK_VARIANTS, item.type) && item.label === LEGACY_TANK_LABELS[item.type]) item.label = TYPES[item.type][0];
  }
  return updated;
}

export function layoutPreset(mode = "flow") {
  const layout = { version: 1, nodes: [], pipes: [], grid: 20, snap: true, objectSnap: true,
    gridVisible: true, depth: false, building: false, tasks: [], gasMeter: "", gasPrice: 0, room: "",
    lowPressure: 0, highPressure: 0 };
  layout.nodes = [node("boiler", "boiler", 160, 268),
    node("pump", "pump", 420, 120), node("filter", "filter", 420, 290),
    node("heat", mode === "floor" ? "floor" : "radiator", 720, 185)];
  layout.pipes = [pipe("boiler", "pump", "supply", "supply", "left", [[179, 381], [38, 381], [38, 158]]),
    pipe("pump", "heat", "supply"), pipe("heat", "filter", "return", "bottom", "right", [[783, 328]]),
    pipe("filter", "boiler", "return", "left", "return", [[345, 328], [345, 414], [267, 414]])];
  if (mode === "floor") {
    layout.nodes.push(node("mixer", "mixer", 585, 120));
    layout.pipes.splice(1, 1, pipe("pump", "mixer", "supply"), pipe("mixer", "heat", "supply"));
  }
  if (mode === "flow" || proper(TANK_VARIANTS, mode)) {
    layout.nodes.push(node("cold", "cold", 160, 465), node("water", "tap", 720, 435));
    if (mode === "flow") {
      layout.pipes.push(pipe("cold", "boiler", "cold", "top", "bottomLeft", [[223, 435], [201, 435]]),
        pipe("boiler", "water", "hot", "bottomRight", "left", [[245, 469]]));
    } else {
      layout.nodes.push(node("tank", mode, 420, 430));
      if (mode !== "tankElectric") {
        layout.pipes.push(pipe("boiler", "tank", "supply", "bottomLeft", "coilSupply", [[201, 396], [315, 396], [315, 449]]),
          pipe("tank", "boiler", "return", "left", "bottomRight", [[365, 477], [365, 431], [245, 431]]));
      }
      layout.pipes.push(pipe("cold", "tank", "cold", "right", "bottomLeft", [[324, 503], [324, 556], [465, 556]]),
        pipe("tank", "water", "hot", "hotWaterOut", "left", [[501, 540], [650, 540], [650, 469]]));
    }
  }
  return layout;
}

export function alignNode(x, y, item, nodes, limit = 12) {
  const points = [x, y];
  const guides = [null, null];
  for (const [axis, key, size] of [[0, "x", NODE_W], [1, "y", NODE_H]]) {
    let best = limit;
    for (const candidate of nodes) {
      if (candidate.id === item.id) continue;
      for (const a of [0, size / 2, size]) {
        for (const b of [0, size / 2, size]) {
          const anchor = candidate[key] + b;
          const position = anchor - a;
          const max = key === "x" ? WIDTH - NODE_W : HEIGHT - NODE_H;
          const distance = Math.abs(position - (axis === 0 ? x : y));
          if (position >= 0 && position <= max && distance < best) {
            points[axis] = position;
            guides[axis] = anchor;
            best = distance;
          }
        }
      }
    }
  }
  return { points, guides };
}

export function shiftPipeSection(segments, index, dx, dy, step) {
  const [a, b] = [segments[index], segments[index + 1]];
  const vertical = a[0] === b[0];
  const sx = vertical ? Math.round(dx / step) * step : 0;
  const sy = vertical ? 0 : Math.round(dy / step) * step;
  if (!sx && !sy) return segments.slice(1, -1);
  const first = index === 0;
  const last = index === segments.length - 2;
  const movedA = first ? pipeLead(a, b) : a;
  const movedB = last ? pipeLead(b, a) : b;
  const move = ([x, y]) => [clamp(x + sx, WIDTH), clamp(y + sy, HEIGHT)];
  return storedRoute([...segments.slice(0, index), ...(first ? [a, movedA] : []),
    move(movedA), move(movedB), ...(last ? [movedB, b] : []), ...segments.slice(index + 2)]);
}

const clamp = (value, max) => Math.max(0, Math.min(max, value));
const scaleOf = (item) => (item.size ?? 100) / 100;
const samePoint = (a, b) => a[0] === b[0] && a[1] === b[1];
const collinear = (a, b, c) => (a[0] === b[0] && b[0] === c[0]) || (a[1] === b[1] && b[1] === c[1]);

function pipeLead(a, b) {
  const length = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]);
  const lead = Math.min(14, length / 3);
  return a.map((value, axis) => value + Math.sign(b[axis] - value) * lead);
}

function storedRoute(points, minimumJog = 10) {
  const [first, ...others] = points;
  return smoothShortJogs([first, ...others.map(([x, y], i) => i === others.length - 1
    ? [x, y] : [Math.round(clamp(x, WIDTH)), Math.round(clamp(y, HEIGHT))])], minimumJog).slice(1, -1);
}

function movePipeCorner(segments, index, dx, dy) {
  const a = segments[index - 1], b = segments[index], c = segments[index + 1];
  if (!dx && !dy) return segments.slice(1, -1);
  const moved = [clamp(b[0] + dx, WIDTH), clamp(b[1] + dy, HEIGHT)];
  const first = index === 1;
  const last = index === segments.length - 2;
  const before = first ? pipeLead(a, b) : a;
  const after = last ? pipeLead(c, b) : c;
  const join = (point, edge) => edge[0] === b[0] ? [moved[0], point[1]] : [point[0], moved[1]];
  return storedRoute([...segments.slice(0, index - 1), ...(first ? [a, before] : []),
    join(before, a), moved, join(after, c), ...(last ? [after, c] : []), ...segments.slice(index + 2)]);
}

export function drawingPort(item, side) {
  const offset = EQUIPMENT_PORTS[item.type]?.[side] || LEGACY_PORT_OFFSETS[side];
  const [x, y] = transformOffset(item, offset);
  const scale = scaleOf(item);
  return [Math.round(item.x + NODE_W / 2 + x * scale), Math.round(item.y + NODE_H / 2 + y * scale)];
}

function transformOffset(item, [x, y]) {
  if (item.mirror) x = -x;
  for (let steps = (item.rotation || 0) / 90; steps > 0; steps--) [x, y] = [-y, x];
  return [x, y];
}

function resizeNode(item, size) {
  item.size = size;
  const scale = scaleOf(item);
  const offsets = Object.values(EQUIPMENT_PORTS[item.type] || {});
  const corners = [[-57, -47], [-57, 47], [57, -47], [57, 47], ...offsets]
    .map((offset) => transformOffset(item, offset));
  for (const [axis, key, extent, board] of [[0, "x", NODE_W, WIDTH], [1, "y", NODE_H, HEIGHT]]) {
    const min = Math.max(0, Math.ceil(8 - Math.min(...corners.map((point) => point[axis])) * scale - extent / 2));
    const max = Math.min(board - extent,
      Math.floor(board - 8 - Math.max(...corners.map((point) => point[axis])) * scale - extent / 2));
    item[key] = Math.max(min, Math.min(max, item[key]));
  }
}

function facing(item, side) {
  const [x, y, insideX = 0, insideY = 0] = EQUIPMENT_PORTS[item.type]?.[side] || LEGACY_PORT_OFFSETS[side];
  const [dx, dy] = transformOffset(item, [x - insideX, y - insideY]);
  return Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
}

export function pipeRoute(source, target, edge) {
  const start = drawingPort(source, edge.out), end = drawingPort(target, edge.in);
  if (edge.points.length || samePoint(start, end)) {
    return smoothShortJogs(orthogonalPoints([start, ...edge.points, end]), Math.max(10, (edge.width ?? 6) + 6));
  }
  const startFacing = facing(source, edge.out), endFacing = facing(target, edge.in);
  const lead = (point, direction) => point.map((value, i) => value + 16 * direction[i]);
  const [x, y] = lead(start, startFacing), [u, v] = lead(end, endFacing);
  const lanes = (a, b, max) => [Math.round((a + b) / 2), clamp(Math.min(a, b) - 72, max),
    clamp(Math.max(a, b) + 72, max)];
  const candidates = [
    [[x, v]], [[u, y]],
    ...lanes(x, u, WIDTH).map((lane) => [[lane, y], [lane, v]]),
    ...lanes(y, v, HEIGHT).map((lane) => [[x, lane], [u, lane]]),
  ];
  const leaves = (a, b, direction) => (b[0] - a[0]) * direction[0] + (b[1] - a[1]) * direction[1] > 0;
  let best;
  let cost = Infinity;
  for (const bends of candidates) {
    const route = compactRoute([start, [x, y], ...bends, [u, v], end]);
    if (route.length < 2 || !leaves(start, route[1], startFacing) || !leaves(end, route.at(-2), endFacing)) continue;
    const length = route.slice(1).reduce((sum, point, index) =>
      sum + Math.abs(point[0] - route[index][0]) + Math.abs(point[1] - route[index][1]), 0);
    const score = length + route.length * 8;
    if (score < cost) { best = route; cost = score; }
  }
  return best ?? orthogonalPoints([start, end]);
}

function dom(tag, properties = {}) {
  return Object.assign(document.createElement(tag), properties);
}

function svg(tag, attributes = {}) {
  const item = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, val] of Object.entries(attributes)) item.setAttribute(key, val);
  return item;
}

function pathFor(orthogonal) {
  let path = "M " + orthogonal[0].join(" ");
  for (let i = 1; i < orthogonal.length - 1; i++) {
    const [x, y] = orthogonal[i];
    const [px, py] = orthogonal[i - 1];
    const [nx, ny] = orthogonal[i + 1];
    const a = Math.hypot(x - px, y - py);
    const b = Math.hypot(nx - x, ny - y);
    const radius = Math.min(10, a / 2, b / 2);
    if (!radius) continue;
    path += " L " + (x + (px - x) * radius / a) + " " + (y + (py - y) * radius / a);
    path += " Q " + x + " " + y + " " + (x + (nx - x) * radius / b) + " " + (y + (ny - y) * radius / b);
  }
  return path + " L " + orthogonal.at(-1).join(" ");
}

export function orthogonalPoints(points) {
  const result = [points[0]];
  let [x, y] = points[0];
  for (const [nextX, nextY] of points.slice(1)) {
    if (x !== nextX && y !== nextY) {
      const middle = Math.round((x + nextX) / 2);
      result.push([middle, y], [middle, nextY]);
    }
    if (x !== nextX || y !== nextY) result.push([nextX, nextY]);
    [x, y] = [nextX, nextY];
  }
  return compactRoute(result);
}

function compactRoute(points) {
  const result = [];
  for (const point of points) {
    if (result.length && samePoint(point, result.at(-1))) continue;
    while (result.length > 1 && collinear(result.at(-2), result.at(-1), point)) result.pop();
    if (!result.length || !samePoint(point, result.at(-1))) result.push(point);
  }
  return result;
}

export function smoothShortJogs(points, minimumJog) {
  let route = compactRoute(points);
  let i = 0;
  while (i + 3 < route.length) {
    const [a, b, c, d] = route.slice(i, i + 4);
    const axis = a[0] === b[0] ? 1 : 0;
    const across = 1 - axis;
    const offset = Math.abs(b[across] - c[across]);
    const firstRun = b[axis] - a[axis];
    const lastRun = d[axis] - c[axis];
    const startsAtPort = i === 0;
    const endsAtPort = i + 3 === route.length - 1;
    // The short perpendicular leg separates two runs going in the same direction.
    if ((!startsAtPort || !endsAtPort) && b[axis] === c[axis] && c[across] === d[across]
      && offset > 0 && offset < minimumJog && firstRun * lastRun > 0) {
      const keepStart = startsAtPort || (!endsAtPort && Math.abs(firstRun) >= Math.abs(lastRun));
      const start = [...a], end = [...d];
      if (keepStart) end[across] = start[across];
      else start[across] = end[across];
      route = compactRoute([...route.slice(0, i), start, end, ...route.slice(i + 4)]);
      i = Math.max(0, i - 3);
    } else {
      i++;
    }
  }
  return route;
}

function heatColor(reading, type, fallback) {
  const degrees = Number(reading?.state);
  if (!Number.isFinite(degrees) || reading?.attributes?.unit_of_measurement !== "°C") return fallback;
  const change = Math.round(Math.max(0, Math.min(24, (degrees - 24) / 2)));
  if (type === "supply") return "rgb(246 " + (153 - change) + " 72)";
  if (type === "return") return "rgb(61 " + (191 - change) + " 226)";
  return fallback;
}

export const isOn = (reading) => ["on", "true", "1"].includes(reading?.state);
export const numberOf = (reading) => {
  if (!reading?.state?.trim()) return null;
  const n = Number(reading.state);
  return Number.isFinite(n) ? n : null;
};
const electricHeating = (item) => ["tankElectric", "tankHybrid", "electricBoiler"].includes(item.type);
const waterHeating = (item) => ["tank", "tankHybrid"].includes(item.type);
const sourceRunning = (reading) => isOn(reading) || ["heating", "running"].includes(reading?.state)
  || reading?.attributes?.hvac_action === "heating";
const closedValve = (reading) => ["closed", "off", "false", "0"].includes(reading?.state);
const electricityNumber = (value) => formatNumber(value, { maximumFractionDigits: 2 });

export function electricReading(reading, unit) {
  const value = numberOf(reading);
  const source = reading?.attributes?.unit_of_measurement;
  if (value === null) return "—";
  if (source === unit) return electricityNumber(value) + " " + unit;
  if (unit === "W" && source === "kW") return electricityNumber(value * 1000) + " W";
  if (unit === "kWh" && source === "Wh") return electricityNumber(value / 1000) + " kWh";
  return "—";
}

const STYLES = '.schema-tools,.schema-fields,.schema-settings-row{display:flex;flex-wrap:wrap;gap:8px;align-items:end;min-inline-size:0}'
  + '.schema-tools,.schema-fields{margin:8px 0}'
  + '.schema-fields:empty{display:none}'
  + '.schema-tools label,.schema-fields label{display:grid;grid-template-columns:minmax(0,1fr);gap:4px;'
  + 'flex:0 1 12rem;min-inline-size:0;max-inline-size:100%;font-size:.85em;overflow-wrap:anywhere}'
  + '.schema-tools select,.schema-fields select,.schema-fields input{box-sizing:border-box;inline-size:100%;min-inline-size:0;min-block-size:32px}'
  + '.schema-tools .control,.schema-fields .control,.schema-stage-tools .control{max-inline-size:100%;white-space:normal}'
  + '.schema-settings{flex:1 0 100%;min-inline-size:0}'
  + '.schema-settings summary{inline-size:fit-content;max-inline-size:100%;cursor:pointer;font-size:.83rem;padding:5px 0}'
  + '.schema-settings-row{padding-block-start:6px}'
  + '.schema-inspector-title{flex-basis:100%;min-inline-size:0;overflow-wrap:anywhere;font-size:.85rem}'
  + '.schema-viewer{position:relative;min-inline-size:0;max-inline-size:100%}'
  + '.schema-scroll{box-sizing:border-box;inline-size:100%;min-inline-size:0;overflow:auto;overscroll-behavior-inline:contain;'
  + 'background:var(--plot-bg,#11222a);border:1px solid var(--divider-color,#d6dde0);border-radius:12px}'
  + '.schema-drawing{display:block;inline-size:var(--diagram-size,100%);min-inline-size:0;max-inline-size:none;'
  + 'block-size:auto;color:var(--plot-ink,#e8f4f4)}'
  + '.schema-drawing.editing{touch-action:pan-x pan-y}'
  + '.schema-drawing text{fill:currentColor;font:650 15px system-ui;pointer-events:none}'
  + '.schema-drawing .sub{font:650 13px system-ui;paint-order:stroke;stroke:var(--plot-bg);stroke-width:4px;stroke-linejoin:round}'
  + '.schema-drawing .chip-text{font:700 12px system-ui;letter-spacing:.03em}'
  + '.schema-drawing .meter-digits{font:700 9px ui-monospace,monospace;font-variant-numeric:tabular-nums}'
  + '.schema-drawing.compact .chip,.schema-drawing.compact .sub{display:none}'
  + '.schema-drawing.compact .node{cursor:default}'
  + '.schema-drawing .room-title{font:700 11px system-ui;letter-spacing:.16em;opacity:.65}'
  + '.schema-drawing .node{cursor:pointer;outline:none}'
  + '.schema-drawing .node:focus .node-focus,.schema-drawing .selected .node-focus{stroke:var(--primary-color,#136c72);stroke-width:2;stroke-dasharray:4 4}'
  + '.schema-drawing.editing .node,.schema-drawing .bend{touch-action:none;cursor:grab}'
  + '.schema-drawing .port{cursor:crosshair;outline:none}'
  + '.schema-drawing .port:focus,.schema-drawing .port:hover{stroke-width:4}'
  + '.schema-drawing .segment-grip,.schema-drawing .badge-grip{touch-action:none;cursor:grab}'
  + '.schema-drawing .segment-grip:hover,.schema-drawing .badge-grip:hover{stroke-width:3}'
  + '.schema-drawing .edge-hit{fill:none;stroke:transparent;cursor:pointer}'
  + '.schema-drawing .flow{stroke-dasharray:2 11;animation:ems-flow .72s linear infinite;pointer-events:none}'
  + '.device-flame,.equipment:not(.live) .device-led,.equipment:not(.live) .tap-droplet{opacity:.25}'
  + '.live .device-flame{opacity:1;animation:device-pulse 1.8s ease-in-out infinite}'
  + '.live .device-rotor{animation:device-spin 2.4s linear infinite}'
  + '.flue-plume{opacity:.12}.live .flue-plume{opacity:.8;animation:device-pulse 2.5s ease-in-out infinite}'
  + '.live .radiator-fin{fill:var(--plot-warm)}.equipment.depth{filter:drop-shadow(5px 7px 4px #0005)}'
  + '.equipment.closed .valve-handle{transform:rotate(90deg);transform-origin:0 -25px}'
  + '.electric-heater{opacity:.55}.electric-running .electric-heater{opacity:1;animation:device-pulse 1.8s ease-in-out infinite}'
  + '.heat-source-flow,.water-coil-flow{opacity:0;stroke-dasharray:2 6}'
  + '.live .heat-source-flow,.water-running .water-coil-flow{opacity:.9;animation:ems-flow .75s linear infinite}'
  + '.schema-stage-tools{display:flex;gap:5px;flex-wrap:wrap;margin:8px 0;justify-content:end}'
  + '.schema-stage-tools .control{font-size:.78rem;padding:5px 8px;min-height:32px}'
  + '@keyframes ems-flow{to{stroke-dashoffset:-26}}@keyframes device-spin{to{transform:rotate(360deg)}}'
  + '@keyframes device-pulse{50%{opacity:.6}}@media(prefers-reduced-motion:reduce){.schema-drawing *{animation:none!important}}';

export class SchemaView {
  constructor(host, { canEdit, state, describe, bindings, onOpen, onInspect, onChange, onSave, compact = false }) {
    this.host = host;
    this.canEdit = canEdit;
    this.state = state;
    this.describe = describe;
    this.bindings = bindings;
    this.onOpen = onOpen;
    this.onInspect = onInspect;
    this.onChange = onChange;
    this.onSave = onSave;
    this.compact = compact;
    this.layout = layoutPreset();
    this.undo = [];
    this.redo = [];
    this.selected = "";
    this.edit = false;
    this.viewer = true;
    this.zoom = 1;
    this.appearance = null;
    this.tool = null;
    this.backups = [];
    this.status = dom("p", { ariaLive: "polite" });
    const styles = dom("style", { textContent: STYLES });
    this.tools = dom("div", { className: "schema-tools" });
    this.settings = dom("details", { className: "schema-settings" });
    this.settingsRow = dom("div", { className: "schema-settings-row" });
    this.settings.append(dom("summary", { textContent: "Nastavení editoru" }), this.settingsRow);
    this.scroll = dom("div", { className: "schema-scroll", ariaLabel: "Plátno schématu" });
    this.scroll.setAttribute("role", "region");
    this.board = svg("svg", { viewBox: "0 0 1000 600", class: "schema-drawing",
      "aria-label": "Hydraulické schéma plynového kotle" });
    this.board.addEventListener("pointermove", (event) => this.drag(event));
    this.board.addEventListener("pointerup", (event) => this.endDrag(event));
    this.board.addEventListener("pointercancel", (event) => this.endDrag(event, true));
    this.board.addEventListener("keydown", (event) => {
      if (!this.edit || !(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "z") return;
      event.preventDefault();
      if (event.shiftKey) this.moveHistory(this.redo, this.undo);
      else this.moveHistory(this.undo, this.redo);
    });
    this.scroll.append(this.board);
    this.detail = dom("div", { className: "schema-fields" });
    this.stage = dom("div", { className: "schema-viewer" });
    this.stageTools = dom("div", { className: "schema-stage-tools" });
    this.zoomStatus = dom("span", { textContent: "100%", ariaLive: "polite" });
    this.styleButton = this.button("2.5D", () => {
      this.appearance = !(this.appearance ?? this.layout.depth);
      this.draw();
    });
    this.styleButton.title = "Přepnout náhled mezi plochým a plastickým stylem";
    const zoomOut = this.button("−", () => this.setZoom(this.zoom - .2));
    zoomOut.setAttribute("aria-label", "Oddálit schéma");
    const zoomIn = this.button("+", () => this.setZoom(this.zoom + .2));
    zoomIn.setAttribute("aria-label", "Přiblížit schéma");
    this.stageTools.append(this.styleButton, zoomOut, this.zoomStatus, zoomIn,
      this.button("Přizpůsobit", () => this.setZoom(1)));
    this.stage.append(this.scroll, this.stageTools, this.detail);
    this.host.append(styles, this.tools, this.status, this.stage);
    if (compact) {
      this.stageTools.hidden = true;
      this.detail.hidden = true;
      this.setViewer(true);
    } else {
      this.render();
    }
  }

  setViewer(viewer) {
    if (this.viewer !== viewer) {
      if (viewer) this.stage.append(this.scroll, this.stageTools, this.detail);
      else this.stage.append(this.detail, this.stageTools, this.scroll);
    }
    this.viewer = viewer;
    this.host.classList.toggle("overview-diagram", viewer);
    this.tools.hidden = viewer;
    this.status.hidden = viewer;
    if (viewer) {
      this.edit = false;
      this.tool = null;
    }
    this.render();
  }

  setZoom(value) {
    this.zoom = Math.max(1, Math.min(2.6, value));
    this.board.style.setProperty("--diagram-size", Math.round(this.zoom * 100) + "%");
    this.zoomStatus.textContent = Math.round(this.zoom * 100) + "%";
    if (this.zoom > 1) this.scroll.tabIndex = 0;
    else this.scroll.removeAttribute("tabindex");
    if (this.zoom === 1) this.scroll.scrollTo(0, 0);
  }

  init(data) {
    this.layout = data.layout ? updateLayoutPorts(data.layout) : layoutPreset();
    this.backups = data.backups || [];
    this.undo = [];
    this.redo = [];
    this.selected = "";
    this.tool = null;
    this.render();
  }

  change(apply) {
    this.undo.push(COPY(this.layout));
    if (this.undo.length > 40) this.undo.shift();
    this.redo = [];
    apply(this.layout);
    this.onChange(this.layout);
    this.render();
  }

  moveHistory(from, to) {
    if (!from.length) return;
    to.push(COPY(this.layout));
    this.layout = from.pop();
    this.selected = "";
    this.tool = null;
    this.onChange(this.layout);
    this.render();
  }

  button(text, fn, disabled = false) {
    const b = dom("button", { textContent: text, type: "button", className: "control", disabled });
    b.addEventListener("click", fn);
    return b;
  }

  field(name, input) {
    const wrapper = dom("label", { textContent: name });
    wrapper.append(input);
    return wrapper;
  }

  select(name, choices, selected, fn) {
    const input = dom("select");
    for (const [value, title] of Object.entries(choices)) input.add(new Option(title, value));
    input.value = selected;
    input.addEventListener("change", () => fn(input.value));
    return this.field(name, input);
  }

  input(name, value, fn) {
    const input = dom("input", { value, maxLength: 80 });
    input.addEventListener("change", () => fn(input.value.trim()));
    return this.field(name, input);
  }

  bindingInput(name, value, fn) {
    const input = dom("input", { value, maxLength: 100, placeholder: "Vyber údaj nebo zadej entity_id" });
    const list = dom("datalist", { id: "bindings-" + uid() });
    input.setAttribute("list", list.id);
    input.addEventListener("change", () => fn(input.value.trim()));
    input.addEventListener("focus", () => {
      list.replaceChildren(...this.bindings().map(([key, title]) =>
        dom("option", { value: key, label: title })));
    }, { once: true });
    const field = this.field(name, input);
    field.append(list);
    return field;
  }

  render() {
    this.draw();
    this.renderTools();
    this.renderDetail();
  }

  renderTools() {
    this.tools.replaceChildren();
    this.settingsRow.replaceChildren();
    if (!this.canEdit() || this.viewer) {
      this.edit = false;
      this.tool = null;
      return;
    }
    this.tools.append(this.button(this.edit ? "Dokončit úpravy" : "Upravit schéma", () => {
      this.edit = !this.edit;
      this.tool = null;
      this.render();
    }), this.button("Export JSON", () => this.export()),
    this.button("Uložit na server", () => this.onSave()));
    if (!this.edit) return;
    const labels = Object.fromEntries(Object.entries(TYPES).filter(([key]) => key !== "chimney")
      .map(([key, spec]) => [key, spec[0]]));
    this.tools.append(
      this.select("Přidat prvek", { "": "Vyber prvek…", ...labels,
        heatPumpPair: "Tepelné čerpadlo – obě jednotky" }, "", (type) => {
        if (!type || this.layout.nodes.length >= 64) return;
        if (type === "heatPumpPair") {
          if (this.layout.nodes.length > 62 || this.layout.pipes.length > 126) {
            this.status.textContent = "Pro obě jednotky a jejich propojení už v tomto schématu není místo.";
            this.renderTools();
            return;
          }
          this.change((layout) => { this.selected = addHeatPumpPair(layout); });
          return;
        }
        this.change((layout) => {
          const item = node(uid(), type, 200 + (layout.nodes.length % 6) * 55, 350);
          layout.nodes.push(item);
          this.selected = item.id;
        });
      }),
      this.select("Přidat potrubí", { "": "Vyber potrubí…",
        ...Object.fromEntries(Object.entries(PIPE).map(([key, spec]) => [key, spec[0]])) }, this.tool?.type || "", (type) => {
        this.tool = type ? { type, source: null } : null;
        this.status.textContent = type ? "Klikni na tečku výchozího a cílového hrdla." : "";
        this.draw();
      }),
      this.button("Zpět", () => this.moveHistory(this.undo, this.redo), !this.undo.length),
      this.button("Znovu", () => this.moveHistory(this.redo, this.undo), !this.redo.length),
      this.settings
    );
    this.settingsRow.append(
      this.select("Průvodce", { "": "Vyber sestavu…", flow: "Kombi kotel s průtokovým ohřevem",
        heat: "Kotel jen pro vytápění", tank: "Kotel s teplovodním zásobníkem",
        tankElectric: "Kotel a elektrický bojler", tankHybrid: "Kotel a kombinovaný bojler",
        floor: "Podlahové vytápění se směšováním" }, "", (mode) => {
        if (!mode) return;
        if (this.layout.nodes.length && !window.confirm(translate("Nahradit nakreslené prvky a potrubí zvolenou sestavou?"))) return;
        this.change((layout) => {
          const preset = layoutPreset(mode);
          layout.nodes = preset.nodes;
          layout.pipes = preset.pipes;
          this.selected = "";
        });
      }),
      this.select("Velikost mřížky", { 10: "10", 20: "20", 25: "25", 50: "50" }, this.layout.grid,
        (value) => this.change((layout) => { layout.grid = Number(value); })),
      this.button(this.layout.snap ? "Přichytávání zapnuto" : "Přichytávání vypnuto",
        () => this.change((layout) => { layout.snap = !layout.snap; })),
      this.button(this.layout.objectSnap !== false ? "Přichytávat k prvkům ✓" : "Přichytávat k prvkům",
        () => this.change((layout) => { layout.objectSnap = layout.objectSnap === false; })),
      this.button(this.layout.gridVisible ? "Skrýt mřížku" : "Zobrazit mřížku",
        () => this.change((layout) => { layout.gridVisible = !layout.gridVisible; })),
      this.button(this.layout.depth ? "Plochý styl" : "Plastický styl",
        () => this.change((layout) => { layout.depth = !layout.depth; })),
      this.button(this.layout.building ? "Skrýt podlaží" : "Zobrazit podlaží",
        () => this.change((layout) => { layout.building = !layout.building; })),
      this.button("Import JSON", () => this.upload())
    );
    if (this.backups.length) {
      const versions = Object.fromEntries(this.backups.map((item, index) =>
        [index, new Date(item.date).toLocaleString(currentLocale())]));
      this.settingsRow.append(this.select("Obnovit ze zálohy", { "": "Vyber datum…", ...versions }, "", (index) => {
        if (index === "") return;
        this.change(() => { this.layout = updateLayoutPorts(this.backups[Number(index)].layout); });
      }));
    }
  }

  draw() {
    this.board.setAttribute("class", "schema-drawing" + (this.compact ? " compact" : this.edit ? " editing" : ""));
    const depth = this.appearance ?? this.layout.depth;
    this.styleButton.setAttribute("aria-pressed", String(depth));
    const layers = [svg("rect", { width: WIDTH, height: HEIGHT, fill: "var(--plot-bg)" })];
    if (this.layout.building || (this.viewer && !this.compact)) {
      layers.push(svg("rect", { x: 30, y: 30, width: 940, height: 510, rx: 12, fill: "var(--plot-room)",
        stroke: "var(--plot-outline)", "stroke-width": 1.5 }),
      svg("path", { d: "M 30 410 H 970 M 629 30 V 410 M 30 540 H 970",
        stroke: "var(--plot-outline)", "stroke-width": 2, "stroke-dasharray": "4 6" }));
      for (const [x, y, text] of [[51, 61, "TECHNICKÁ MÍSTNOST"], [654, 61, "VYTÁPĚNÉ PROSTORY"], [51, 439, "PŘÍVOD A ODBĚR VODY"]]) {
        const label = svg("text", { x, y, class: "room-title" });
        label.textContent = text;
        layers.push(label);
      }
    }
    if ((this.edit && this.layout.gridVisible) || depth) {
      const lines = [];
      if (depth && !this.edit) {
        for (let x = -500; x < 1500; x += 57) lines.push("M " + x + " 0 l 1040 600 M " + x + " 600 l 1040 -600");
      } else {
        for (let x = this.layout.grid; x < WIDTH; x += this.layout.grid) lines.push("M " + x + " 0 V 600");
        for (let y = this.layout.grid; y < HEIGHT; y += this.layout.grid) lines.push("M 0 " + y + " H 1000");
      }
      layers.push(svg("path", { d: lines.join(" "), stroke: "currentColor", opacity: depth ? ".06" : ".12" }));
    }
    const nodes = new Map(this.layout.nodes.map((item) => [item.id, item]));
    const connected = new Map(this.layout.nodes.map((item) => [item.id, new Map()]));
    for (const edge of this.layout.pipes) {
      const source = nodes.get(edge.from);
      const target = nodes.get(edge.to);
      if (!source || !target) continue;
      const segments = pipeRoute(source, target, edge);
      const measurement = this.state(edge.temperature);
      const color = heatColor(measurement, edge.type, PIPE[edge.type][1]);
      const width = (edge.width ?? 6) * (2 / 3) + (depth ? .6 : 0);
      connected.get(source.id).set(edge.out, { color, width });
      connected.get(target.id).set(edge.in, { color, width });
      const path = pathFor(segments);
      const g = svg("g", { fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round", "data-pipe": edge.id });
      const active = edge.type === "unitLink" && !edge.active
        ? [source, target].some((item) => sourceRunning(this.state(this.runBinding(item))))
        : sourceRunning(this.state(edge.active));
      const live = active && ![source, target].some((item) =>
        item.type === "shutoff" && closedValve(this.state(this.nodeBinding(item))));
      const selected = edge.id === this.selected;
      g.append(svg("path", { d: path, stroke: selected ? "var(--plot-live)" : "var(--plot-cavity)",
        opacity: selected ? ".7" : ".9", "stroke-width": width + (depth ? 3.6 : 2.6) }));
      g.append(svg("path", { d: path, stroke: color, class: "pipe-color",
        "stroke-width": width }));
      if (depth) g.append(svg("path", { d: path, stroke: "#fff", opacity: ".24", "stroke-width": 1,
        transform: "translate(0 -.65)" }));
      if (live) g.append(svg("path", { d: path, stroke: "#fff", opacity: ".8", class: "flow",
        "stroke-width": Math.min(2, width / 3) }));
      if (this.edit) {
        const hit = svg("path", { d: path, class: "edge-hit", "stroke-width": Math.max(18, width + 10) });
        hit.addEventListener("click", () => {
          if (this.selected === edge.id) return;
          this.selected = edge.id;
          this.render();
        });
        hit.addEventListener("dblclick", (event) => {
          const [x, y] = this.coordinates(event);
          this.addPipeOffset(edge, segments, this.nearestSegment(segments, [x, y]));
        });
        g.append(hit);
      }
      if (this.edit && edge.id === this.selected) {
        if (segments.length > 1 && segments.length <= 14) {
          let previousHandle = segments[0];
          for (let index = 1; index < segments.length - 1; index++) {
            const [x, y] = segments[index];
            if ([previousHandle, segments.at(-1)].some(([px, py]) => Math.hypot(x - px, y - py) < 14)) continue;
            const handle = svg("circle", { cx: x, cy: y, r: 5.5, fill: "var(--plot-bg)", stroke: color,
              class: "bend", "stroke-width": 2.5, "aria-label": "Ohyb potrubí" });
            handle.addEventListener("pointerdown", (event) => this.startDrag(event, edge, undefined,
              { segments, index, corner: true }));
            g.append(handle);
            previousHandle = segments[index];
          }
          for (let index = 0; index < segments.length - 1; index++) {
            const [a, b] = [segments[index], segments[index + 1]];
            if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 32) continue;
            const x = (a[0] + b[0]) / 2;
            const y = (a[1] + b[1]) / 2;
            const grip = svg("rect", { x: x - 5, y: y - 5, width: 10, height: 10, rx: 2,
              fill: "var(--plot-bg)", stroke: "var(--plot-live)", "stroke-width": 2,
              class: "segment-grip", "aria-label": "Posun přímého úseku potrubí" });
            grip.addEventListener("pointerdown", (event) => this.startDrag(event, edge, undefined, { segments, index }));
            g.append(grip);
          }
        }
      }
      if (!this.edit && measurement && numberOf(measurement) !== null) {
        let longest = [segments[0], segments.at(-1)];
        for (let i = 1, length = 0; i < segments.length; i++) {
          const a = segments[i - 1], b = segments[i];
          const width = Math.hypot(b[0] - a[0], b[1] - a[1]);
          if (width > length) { longest = [a, b]; length = width; }
        }
        const [a, b] = longest;
        g.append(this.chip((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 13, this.describe(measurement), color));
      }
      layers.push(g);
    }
    for (const item of this.layout.nodes) layers.push(this.drawNode(item, depth, connected.get(item.id)));
    if (this.edit && this.guides) {
      const [x, y] = this.guides;
      if (x !== null) layers.push(svg("path", { d: "M " + x + " 0 V 600", stroke: "var(--plot-live)",
        "stroke-width": 1.5, "stroke-dasharray": "5 4", "pointer-events": "none" }));
      if (y !== null) layers.push(svg("path", { d: "M 0 " + y + " H 1000", stroke: "var(--plot-live)",
        "stroke-width": 1.5, "stroke-dasharray": "5 4", "pointer-events": "none" }));
    }
    this.board.replaceChildren(...layers);
  }

  readingBindings() {
    return new Set([
      ...this.layout.nodes.flatMap((item) => [this.nodeBinding(item), this.runBinding(item),
        ...(electricHeating(item) ? ELECTRIC_FIELDS.map(([field]) => item[field]) : []),
        ...(item.type === "boiler" ? BOILER_DETAILS.map(([binding]) => binding) : [])]),
      ...this.layout.pipes.flatMap((item) => [item.active, item.temperature]),
    ]);
  }

  nodeBinding(item) {
    return item.binding || (item.type === "gasMeter" ? this.layout.gasMeter : "");
  }

  runBinding(item) {
    return item.runBinding || (waterHeating(item) ? "hotWater" : LIVE_FIELD[item.type]);
  }

  chip(x, y, value, color = "var(--plot-outline)") {
    const width = Math.max(49, value.length * 7.2 + 17);
    const group = svg("g", { class: "chip", "pointer-events": "none" });
    group.append(svg("rect", { x: x - width / 2, y: y - 10, width, height: 20, rx: 9,
      fill: "var(--plot-cavity)", stroke: color, "stroke-width": 1 }));
    const text = svg("text", { x, y: y + 4, "text-anchor": "middle", class: "chip-text" });
    text.textContent = value;
    group.append(text);
    return group;
  }

  drawNode(item, depth, connected) {
    const [, , , hint] = TYPES[item.type];
    const g = svg("g", { class: "node" + (item.id === this.selected || item.id === this.tool?.source ? " selected" : ""),
      ...(this.compact ? { role: "img" } : { tabindex: 0, role: "button" }),
      "aria-label": item.label, "data-node": item.id });
    const centerX = item.x + NODE_W / 2;
    const centerY = item.y + NODE_H / 2;
    const scale = scaleOf(item);
    const shape = svg("g", { transform: "translate(" + centerX + " " + centerY + ") rotate(" + (item.rotation || 0)
      + ") scale(" + (item.mirror ? -scale : scale) + " " + scale + ")" });
    const electric = electricHeating(item) ? this.state(item.electricActive) : undefined;
    const electricState = sourceRunning(electric);
    const running = sourceRunning(this.state(this.runBinding(item)));
    const binding = this.nodeBinding(item);
    const reading = binding ? this.state(binding) : undefined;
    const meterValue = numberOf(reading);
    const meterDigits = item.type === "gasMeter" || item.type === "waterMeter"
      ? meterValue === null ? "—" : formatNumber(meterValue, { useGrouping: false, maximumFractionDigits: 3 }) : undefined;
    renderEquipment(shape, item.type, electricState || running, depth, connected, meterDigits);
    if (electricState) shape.classList.add("electric-running");
    if (waterHeating(item) && running) shape.classList.add("water-running");
    if (item.mirror && meterDigits !== undefined) shape.querySelector(".meter-digits")?.setAttribute("transform", "scale(-1 1)");
    if (item.type === "shutoff" && closedValve(reading)) {
      shape.classList.add("closed");
    }
    const vertical = (item.rotation || 0) % 180 !== 0;
    const width = (vertical ? NODE_H : NODE_W) * scale + 6;
    const height = (vertical ? NODE_W : NODE_H) * scale + 6;
    const selection = svg("rect", { class: "node-focus", x: centerX - width / 2, y: centerY - height / 2,
      width, height, fill: "transparent", rx: 8 });
    g.append(selection, shape);
    const isBoiler = item.type === "boiler";
    const isHeatSource = HEAT_SOURCES.has(item.type);
    const isChimney = item.type === "chimney";
    const isTank = proper(TANK_VARIANTS, item.type);
    const sizeOffset = (scale - 1) * 55;
    const boilerBadgeX = centerX + (centerX >= 175 ? -1 : 1) * (114 + sizeOffset);
    const title = svg("text", { x: isBoiler ? boilerBadgeX : centerX + (isChimney ? 31 + sizeOffset : 0),
      y: centerY + (isChimney ? -26 - sizeOffset : (isHeatSource || isTank ? 74 : 53) + height / 2 - 41),
      "text-anchor": isChimney ? "start" : "middle", class: "sub" });
    title.textContent = item.label.length > 32 ? item.label.slice(0, 31) + "…" : item.label;
    if (item.label !== TYPES[item.type][0]) title.setAttribute("data-untranslated", "");
    const value = reading ? (item.type === "shutoff"
      ? ["open", "on", "true", "1"].includes(reading.state) ? "Otevřeno"
        : closedValve(reading) ? "Zavřeno" : this.describe(reading, binding)
      : this.describe(reading, binding)) : "—";
    if (value !== "—" || isChimney) {
      const badgeX = (isBoiler ? boilerBadgeX : centerX + (isChimney ? 83 + sizeOffset : isTank ? 62 + sizeOffset : 0))
        + (item.badgeX || 0);
      const badgeY = centerY + (isBoiler ? -30 : isChimney ? 0 : isTank ? -67 - sizeOffset : -13 - height / 2)
        + (item.badgeY || 0);
      const text = isChimney ? "Spaliny " + value : isBoiler && item.binding === "supply" ? "Výstup " + value : value;
      g.append(this.chip(badgeX, badgeY, text));
      if (this.edit && !this.tool && this.selected === item.id) {
        const grip = svg("circle", { cx: badgeX, cy: badgeY - 15, r: 5, fill: "var(--plot-bg)",
          stroke: "var(--plot-live)", "stroke-width": 2, class: "badge-grip", "aria-label": "Přesun měřené hodnoty" });
        grip.addEventListener("pointerdown", (event) => this.startDrag(event, item, undefined, { badge: true }));
        g.append(grip);
      }
    }
    if (isBoiler) {
      for (const [binding, label, y, color] of BOILER_DETAILS) {
        g.append(this.chip(boilerBadgeX, centerY + y, label + " " + this.describe(this.state(binding), binding), color));
      }
    }
    if (electricHeating(item)) {
      const state = electricState ? "Topí" : ["off", "idle", "false", "0"].includes(electric?.state) ? "Netopí" : "Ohřev —";
      const power = electricReading(this.state(item.electricPower), "W");
      const today = electricReading(this.state(item.electricToday), "kWh");
      const gap = 112 + sizeOffset;
      const x = centerX + (centerX + gap + 70 > WIDTH ? -gap : gap);
      g.append(this.chip(x, centerY + 9, state, electricState ? PIPE.gas[1] : undefined),
        this.chip(x, centerY + 33, "Příkon " + power),
        this.chip(x, centerY + 57, "Dnes " + today));
    }
    const info = svg("title");
    info.textContent = item.label + " · " + hint;
    g.append(title, info);
    g.addEventListener("pointerdown", (event) => {
      if (this.edit && !this.tool) this.startDrag(event, item);
    });
    if (!this.compact) g.addEventListener("click", () => this.chooseNode(item));
    g.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        this.chooseNode(item);
      }
      const direction = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
      if (this.edit && !this.tool && direction) {
        event.preventDefault();
        const step = event.shiftKey ? 1 : this.layout.grid;
        this.change(() => {
          item.x = Math.min(WIDTH - NODE_W, Math.max(0, item.x + direction[0] * step));
          item.y = Math.min(HEIGHT - NODE_H, Math.max(0, item.y + direction[1] * step));
          this.selected = item.id;
        });
        [...this.board.querySelectorAll("[data-node]")].find((node) => node.dataset.node === item.id)?.focus();
      }
    });
    if (item.type !== "label") {
      const ports = portChoices(item);
      for (const side of connected.keys()) ports[side] ??= PORTS[side];
      for (const [side, name] of Object.entries(ports)) {
        const [x, y] = drawingPort(item, side);
        const color = connected.get(side)?.color || "var(--plot-muted)";
        if (!this.edit || !this.tool) {
          g.append(svg("circle", { cx: x, cy: y, r: connected.has(side) ? 2.6 : 3.2, "data-port": side,
            fill: connected.has(side) ? color : "var(--plot-bg)",
            stroke: color, "stroke-width": 1.1, "pointer-events": "none" }));
          continue;
        }
        const port = svg("circle", { cx: x, cy: y, r: 6, "data-port": side, fill: "var(--plot-bg)", stroke: color,
          "stroke-width": 2, class: "port", tabindex: 0, role: "button", "aria-label": item.label + " · " + name });
        port.addEventListener("click", (event) => {
          event.stopPropagation();
          this.chooseNode(item, side);
        });
        port.addEventListener("keydown", (event) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          event.stopPropagation();
          this.chooseNode(item, side);
        });
        g.append(port);
      }
    }
    return g;
  }

  chooseNode(item, side) {
    if (this.edit && this.tool) {
      if (!side) return;
      if (!this.tool.source) {
        this.tool.source = item.id;
        this.tool.out = side;
        this.status.textContent = "Vyber cílové hrdlo.";
        this.draw();
      } else if (item.id !== this.tool.source && this.layout.pipes.length < 128) {
        const edge = pipe(this.tool.source, item.id, this.tool.type, this.tool.out, side);
        this.tool = null;
        this.status.textContent = "Potrubí přidáno. Připojovací strany a animaci můžeš upravit.";
        this.change((layout) => { layout.pipes.push(edge); this.selected = edge.id; });
      }
      return;
    }
    this.selected = item.id;
    this.onInspect?.({ title: item.label, customTitle: item.label !== TYPES[item.type][0],
      text: TYPES[item.type][3], binding: this.nodeBinding(item) || "" });
    this.draw();
    this.renderDetail();
  }

  renderDetail() {
    this.detail.replaceChildren();
    const item = this.layout.nodes.find((entry) => entry.id === this.selected);
    if (item) {
      if (!this.edit) {
        if (!this.viewer) {
          this.detail.append(dom("p", { textContent: item.label + " · " + TYPES[item.type][3] }));
          const binding = this.nodeBinding(item);
          if (binding) this.detail.append(this.button("Historie hodnoty", () => this.onOpen(binding, item.label)));
        }
        return;
      }
      const heading = dom("strong", { className: "schema-inspector-title", textContent: item.label });
      heading.toggleAttribute("data-untranslated", item.label !== TYPES[item.type][0]);
      this.detail.append(
        heading,
        this.input("Popisek", item.label, (value) => this.change(() => { item.label = value.slice(0, 48); })),
        this.bindingInput("Veličina EMS-ESP nebo entity_id", item.binding, (value) => this.change(() => { item.binding = value; })),
        this.select("Velikost prvku", Object.fromEntries([...new Set([item.size ?? 100,
          ...Array.from({ length: (MAX_SIZE - MIN_SIZE) / 5 + 1 }, (_, i) => MIN_SIZE + i * 5)])]
          .map((size) => [size, size + " %"])), item.size ?? 100,
        (value) => this.change(() => { resizeNode(item, Number(value)); })),
        this.button("Otočit o 90°", () => this.change(() => { item.rotation = (item.rotation + 90) % 360; })),
        this.button("Zrcadlit", () => this.change(() => { item.mirror = !item.mirror; })),
        this.button("Odstranit prvek", () => this.change((layout) => {
          layout.nodes = layout.nodes.filter((node) => node !== item);
          layout.pipes = layout.pipes.filter((edge) => edge.from !== item.id && edge.to !== item.id);
          this.selected = "";
        }))
      );
      if (proper(TANK_VARIANTS, item.type)) {
        this.detail.append(this.select("Ohřev bojleru", TANK_VARIANTS, item.type, (type) => {
          if (type === "tankElectric" && this.layout.pipes.some((edge) =>
            (edge.from === item.id && ["coilSupply", "left"].includes(edge.out))
            || (edge.to === item.id && ["coilSupply", "left"].includes(edge.in)))) {
            this.status.textContent = "Před změnou na elektrický bojler odpoj potrubí teplovodní spirály.";
            this.renderDetail();
            return;
          }
          this.change(() => {
            if (item.label === TYPES[item.type][0]) item.label = TYPES[type][0];
            item.type = type;
          });
        }));
      }
      if (electricHeating(item)) {
        for (const [field, label] of ELECTRIC_FIELDS) {
          this.detail.append(this.bindingInput(label, item[field] || "", (value) => this.change(() => { item[field] = value; })));
        }
      }
      if ((HEAT_SOURCES.has(item.type) && item.type !== "electricBoiler") || waterHeating(item)) {
        this.detail.append(this.bindingInput(waterHeating(item) ? "Stav teplovodního ohřevu" : "Stav provozu",
          item.runBinding || "", (value) => this.change(() => { item.runBinding = value; })));
      }
      return;
    }
    const edge = this.layout.pipes.find((entry) => entry.id === this.selected);
    if (edge && this.edit) {
      const source = this.layout.nodes.find((entry) => entry.id === edge.from);
      const target = this.layout.nodes.find((entry) => entry.id === edge.to);
      this.detail.append(
        dom("strong", { className: "schema-inspector-title", textContent: PIPE[edge.type][0] }),
        this.select("Tloušťka trubky", Object.fromEntries(Array.from({ length: 12 }, (_, i) =>
          [i + 3, String(i + 3)])), edge.width ?? 6, (value) => this.change(() => { edge.width = Number(value); })),
        this.select("Hrdlo zdroje", portChoices(source, edge.out), edge.out, (value) => this.change(() => { edge.out = value; })),
        this.select("Hrdlo cíle", portChoices(target, edge.in), edge.in, (value) => this.change(() => { edge.in = value; })),
        this.bindingInput("Podmínka animace", edge.active, (value) => this.change(() => { edge.active = value; })),
        this.bindingInput("Teplota pro barvu", edge.temperature, (value) => this.change(() => { edge.temperature = value; })),
        this.button("Přidat ohyb", () => {
          const route = pipeRoute(source, target, edge);
          let longest = 0;
          let length = 0;
          for (let i = 0; i < route.length - 1; i++) {
            const distance = Math.hypot(route[i + 1][0] - route[i][0], route[i + 1][1] - route[i][1]);
            if (distance > length) { longest = i; length = distance; }
          }
          this.addPipeOffset(edge, route, longest);
        }, edge.points.length >= 12),
        this.button("Obnovit automatickou trasu", () => this.change(() => { edge.points = []; })),
        this.button("Odstranit potrubí", () => this.change((layout) => {
          layout.pipes = layout.pipes.filter((item) => item !== edge);
          this.selected = "";
        }))
      );
    }
  }

  coordinates(event) {
    const bounds = this.board.getBoundingClientRect();
    return [(event.clientX - bounds.left) * WIDTH / bounds.width,
      (event.clientY - bounds.top) * HEIGHT / bounds.height];
  }

  nearestSegment(points, at) {
    let best = Infinity;
    let index = 0;
    for (let i = 0; i < points.length - 1; i++) {
      const [x, y] = points[i];
      const [endX, endY] = points[i + 1];
      const dx = endX - x;
      const dy = endY - y;
      const fraction = Math.max(0, Math.min(1, ((at[0] - x) * dx + (at[1] - y) * dy) / (dx * dx + dy * dy || 1)));
      const distance = Math.hypot(at[0] - x - fraction * dx, at[1] - y - fraction * dy);
      if (distance < best) { best = distance; index = i; }
    }
    return index;
  }

  addPipeOffset(edge, route, index) {
    if (route.length < 2) return;
    const step = this.layout.snap ? this.layout.grid : 16;
    const axis = route[index][0] === route[index + 1][0] ? 0 : 1;
    const offset = route[index][axis] > [WIDTH, HEIGHT][axis] / 2 ? -step : step;
    const points = shiftPipeSection(route, index, offset, offset, step);
    if (points.length <= 12) this.change(() => { edge.points = points; });
  }

  boundPoint(x, y, maxX = WIDTH, maxY = HEIGHT) {
    const step = this.layout.snap ? this.layout.grid : 1;
    return [Math.max(0, Math.min(maxX, Math.round(x / step) * step)),
      Math.max(0, Math.min(maxY, Math.round(y / step) * step))];
  }

  startDrag(event, item, point, extra = {}) {
    if (event.button !== 0 || this.dragging) return;
    this.dragging = { id: event.pointerId, item, point, origin: this.coordinates(event),
      initial: extra.badge ? [item.badgeX || 0, item.badgeY || 0]
        : point === undefined ? [item.x, item.y] : item.points[point],
      routeBefore: extra.segments ? item.points : null, changed: false, ...extra };
    if (point !== undefined || extra.segments || extra.badge) this.board.setPointerCapture(event.pointerId);
  }

  drag(event) {
    const d = this.dragging;
    if (!d || d.id !== event.pointerId) return;
    const [x, y] = this.coordinates(event);
    if (!d.changed && Math.hypot(x - d.origin[0], y - d.origin[1]) < 4) return;
    if (!d.changed) {
      this.undo.push(COPY(this.layout));
      if (this.undo.length > 40) this.undo.shift();
      this.redo = [];
      d.changed = true;
      this.board.setPointerCapture(event.pointerId);
    }
    const nextX = d.initial[0] + x - d.origin[0];
    const nextY = d.initial[1] + y - d.origin[1];
    if (d.badge) {
      const step = this.layout.snap ? this.layout.grid : 1;
      d.item.badgeX = Math.max(-150, Math.min(150, Math.round(nextX / step) * step));
      d.item.badgeY = Math.max(-150, Math.min(150, Math.round(nextY / step) * step));
    } else if (d.segments) {
      const step = this.layout.snap ? this.layout.grid : 1;
      const dx = Math.round((x - d.origin[0]) / step) * step;
      const dy = Math.round((y - d.origin[1]) / step) * step;
      const axisMoved = d.segments[d.index][0] === d.segments[d.index + 1][0] ? dx : dy;
      const points = d.corner
        ? (dx || dy ? movePipeCorner(d.segments, d.index, dx, dy) : d.routeBefore)
        : (axisMoved ? shiftPipeSection(d.segments, d.index, dx, dy, step) : d.routeBefore);
      if (points.length <= 12) d.item.points = points;
    } else if (d.point === undefined) {
      this.selected = d.item.id;
      [d.item.x, d.item.y] = this.boundPoint(nextX, nextY, WIDTH - NODE_W, HEIGHT - NODE_H);
      if (this.layout.objectSnap !== false) {
        const { points, guides } = alignNode(nextX, nextY, d.item, this.layout.nodes);
        if (guides[0] !== null) d.item.x = points[0];
        if (guides[1] !== null) d.item.y = points[1];
        this.guides = guides;
      }
    } else d.item.points[d.point] = this.boundPoint(nextX, nextY);
    this.draw();
  }

  endDrag(event, cancel = false) {
    if (event.pointerId !== this.dragging?.id) return;
    this.guides = null;
    if (this.dragging.changed) {
      if (cancel) this.layout = this.undo.pop();
      else this.onChange(this.layout);
      this.render();
    }
    this.dragging = null;
  }

  export() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(this.layout, null, 2)], { type: "application/json" }));
    const anchor = dom("a", { href: url, download: "ems-esp-schema.json" });
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  upload() {
    const input = dom("input", { type: "file", accept: ".json,application/json" });
    input.addEventListener("change", async () => {
      try {
        const file = input.files[0];
        if (!file || file.size > 200000) throw Error();
        const layout = JSON.parse(await file.text());
        if (!isLayout(layout)) throw Error();
        this.change(() => {
          this.layout = { ...layoutPreset(), ...updateLayoutPorts(layout),
            nodes: layout.nodes.map((item) => ({ rotation: 0, mirror: false, binding: "", ...item })),
            pipes: layout.pipes.map((item) => ({ active: "", temperature: "", ...item })),
          };
          this.selected = "";
        });
        this.status.textContent = "Schéma načteno. Pro trvalé uložení použij Uložit na server.";
      } catch {
        this.status.textContent = "Soubor obsahuje neplatné schéma.";
      }
    });
    input.click();
  }
}

export function isLayout(data) {
  if (!data || data.version !== 1 || !Array.isArray(data.nodes) || !Array.isArray(data.pipes)) return false;
  if (data.nodes.length > 64 || data.pipes.length > 128) return false;
  const nodes = new Set();
  for (const item of data.nodes) {
    if (!item || typeof item.id !== "string" || nodes.has(item.id)
      || !proper(TYPES, item.type) || typeof item.label !== "string"
      || !Number.isInteger(item.x) || item.x < 0 || item.x > WIDTH - NODE_W
      || !Number.isInteger(item.y) || item.y < 0 || item.y > HEIGHT - NODE_H
      || ![0, 90, 180, 270].includes(item.rotation ?? 0)
      || (item.size !== undefined && (!Number.isInteger(item.size) || item.size < MIN_SIZE || item.size > MAX_SIZE))
      || ["runBinding", ...ELECTRIC_FIELDS.map(([key]) => key)].some((key) => item[key] !== undefined && (typeof item[key] !== "string"
        || item[key].length > 100 || !/^(?:[a-z][a-z0-9_]*\.[a-z0-9_]+|[a-zA-Z][a-zA-Z0-9]{0,40})?$/.test(item[key])))) return false;
    nodes.add(item.id);
  }
  const pipes = new Set();
  for (const item of data.pipes) {
    if (!item || typeof item.id !== "string" || pipes.has(item.id) || !nodes.has(item.from) || !nodes.has(item.to)
      || item.from === item.to || !proper(PIPE, item.type) || !proper(PORTS, item.out) || !proper(PORTS, item.in)
      || (item.width !== undefined && (!Number.isInteger(item.width) || item.width < 3 || item.width > 14))
      || !Array.isArray(item.points) || item.points.length > 12
      || item.points.some((p) => !Array.isArray(p) || p.length !== 2
        || !p.every(Number.isInteger) || p[0] < 0 || p[0] > WIDTH || p[1] < 0 || p[1] > HEIGHT)) return false;
    pipes.add(item.id);
  }
  return (data.grid === undefined || [10, 20, 25, 50].includes(data.grid))
    && (data.tasks === undefined || (Array.isArray(data.tasks) && data.tasks.length <= 50
      && data.tasks.every((task) => task && typeof task.id === "string" && typeof task.label === "string"
        && /^\d{4}-\d{2}-\d{2}$/.test(task.due) && Number.isInteger(task.interval))));
}
