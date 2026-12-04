export const TYPES = {
  boiler: ["Kotel", "♨", "supply", "Ohřívá vodu pro vytápění a podle instalace i pro odběr teplé vody."],
  radiator: ["Radiátor", "▥", "return", "Předává teplo z topné vody do místnosti."],
  floor: ["Podlahové topení", "≋", "return", "Topný okruh předává teplo velkou plochou podlahy."],
  tank: ["Zásobník TUV", "▯", "waterTemperature", "Ukládá teplou vodu pro pozdější odběr."],
  pump: ["Čerpadlo", "◉", "pump", "Zajišťuje oběh v připojeném okruhu."],
  mixer: ["Směšovací ventil", "⋈", "", "Míchá vodu z výstupu a zpátečky."],
  tap: ["Odběr teplé vody", "◈", "waterFlow", "Průtok vyjadřuje odběr vody, pokud ho měří kotel."],
  cold: ["Studená voda", "◆", "", "Vstup studené vody pro přípravu teplé vody."],
  filter: ["Filtr", "▧", "", "Zachycuje nečistoty z topného okruhu."],
  expansion: ["Expanzní nádoba", "⬭", "pressure", "Vyrovnává změny objemu vody v topném okruhu."],
  junction: ["Rozbočení", "┬", "", "Spojuje nebo rozděluje trasy potrubí."],
  meter: ["Měřená hodnota", "≡", "", "Zobrazuje hodnotu přiřazené entity."],
  label: ["Popisek", "T", "", "Označuje část schématu."],
};
const PIPE = {
  supply: ["Výstup topení", "#c2492c", "pump", "supply"],
  return: ["Zpátečka", "#406dba", "pump", "return"],
  hot: ["Teplá voda", "#b25323", "hotWater", "waterTemperature"],
  cold: ["Studená voda", "#367eac", "hotWater", ""],
  gas: ["Plyn", "#96702b", "burner", ""],
};
const PORTS = { top: "Nahoře", right: "Vpravo", bottom: "Dole", left: "Vlevo",
  bottomLeft: "Dole vlevo", bottomRight: "Dole vpravo" };
const WIDTH = 1000;
const HEIGHT = 600;
const NODE_W = 126;
const NODE_H = 76;
const COPY = (obj) => JSON.parse(JSON.stringify(obj));
const uid = () => Math.random().toString(36).slice(2, 12);
const proper = (collection, name) => Object.hasOwn(collection, name);

function node(id, type, x, y) {
  return { id, type, x, y, label: TYPES[type][0], binding: TYPES[type][2], rotation: 0, mirror: false };
}

function pipe(from, to, type, out = "right", input = "left") {
  return { id: uid(), from, to, type, out, in: input, active: PIPE[type][2], temperature: PIPE[type][3], points: [] };
}

export function layoutPreset(mode = "flow") {
  const layout = { version: 1, nodes: [], pipes: [], grid: 20, snap: true,
    gridVisible: true, depth: false, building: false, tasks: [], gasMeter: "", gasPrice: 0, room: "",
    lowPressure: 0, highPressure: 0 };
  layout.nodes = [node("boiler", "boiler", 160, 290), node("pump", "pump", 420, 120),
    node("filter", "filter", 420, 290), node("heat", mode === "floor" ? "floor" : "radiator", 720, 185)];
  layout.pipes = [pipe("boiler", "pump", "supply", "top"), pipe("pump", "heat", "supply"),
    pipe("heat", "filter", "return", "bottom", "right"), pipe("filter", "boiler", "return", "left", "right")];
  if (mode === "floor") {
    layout.nodes.push(node("mixer", "mixer", 585, 120));
    layout.pipes.splice(1, 1, pipe("pump", "mixer", "supply"), pipe("mixer", "heat", "supply"));
  }
  if (mode === "flow" || mode === "tank") {
    layout.nodes.push(node("cold", "cold", 160, 465), node("water", "tap", 720, 435));
    if (mode === "flow") {
      layout.pipes.push(pipe("cold", "boiler", "cold", "top", "bottomLeft"),
        pipe("boiler", "water", "hot", "bottomRight"));
    } else {
      layout.nodes.push(node("tank", "tank", 420, 430));
      layout.pipes.push(pipe("boiler", "tank", "supply", "bottomLeft", "top"),
        pipe("tank", "boiler", "return", "left", "bottomRight"),
        pipe("cold", "tank", "cold", "right", "bottomLeft"),
        pipe("tank", "water", "hot"));
    }
  }
  return layout;
}

export function drawingPort(item, side) {
  const offset = { top: [0, -NODE_H / 2], right: [NODE_W / 2, 0],
    bottom: [0, NODE_H / 2], left: [-NODE_W / 2, 0],
    bottomLeft: [-NODE_W / 4, NODE_H / 2], bottomRight: [NODE_W / 4, NODE_H / 2] }[side];
  let [x, y] = offset;
  if (item.mirror) x = -x;
  for (let steps = (item.rotation || 0) / 90; steps > 0; steps--) [x, y] = [-y, x];
  return [item.x + NODE_W / 2 + x, item.y + NODE_H / 2 + y];
}

function dom(tag, properties = {}) {
  return Object.assign(document.createElement(tag), properties);
}

function svg(tag, attributes = {}) {
  const item = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, val] of Object.entries(attributes)) item.setAttribute(key, val);
  return item;
}

function pathFor(points) {
  let [x, y] = points[0];
  let path = "M " + x + " " + y;
  for (const [nextX, nextY] of points.slice(1)) {
    if (x !== nextX && y !== nextY) {
      const middle = Math.round((x + nextX) / 2);
      path += " H " + middle + " V " + nextY + " H " + nextX;
    } else path += " L " + nextX + " " + nextY;
    [x, y] = [nextX, nextY];
  }
  return path;
}

function heatColor(reading, fallback) {
  const degrees = Number(reading?.state);
  if (!Number.isFinite(degrees) || reading?.attributes?.unit_of_measurement !== "°C") return fallback;
  const fraction = Math.max(0, Math.min(1, (degrees - 12) / 63));
  const rgb = [64 + 141 * fraction, 111 - 54 * fraction, 189 - 146 * fraction];
  return "rgb(" + rgb.map(Math.round).join(",") + ")";
}

export const isOn = (reading) => ["on", "true", "1"].includes(reading?.state);
export const numberOf = (reading) => {
  if (!reading?.state?.trim()) return null;
  const n = Number(reading.state);
  return Number.isFinite(n) ? n : null;
};

const STYLES = '.schema-tools,.schema-fields{display:flex;flex-wrap:wrap;gap:8px;align-items:end;margin:10px 0}'
  + '.schema-tools label,.schema-fields label{display:grid;gap:4px;max-width:100%;font-size:.85em}'
  + '.schema-tools select,.schema-fields select,.schema-fields input{max-width:100%;min-height:32px}'
  + '.schema-scroll{overflow:auto;border:1px solid var(--divider-color,#d6dde0);border-radius:11px}'
  + '.schema-drawing{display:block;width:100%;min-width:640px;height:auto;background:var(--card-background-color,#fff);color:inherit}'
  + '.schema-drawing text{fill:currentColor;font:600 16px system-ui;pointer-events:none}'
  + '.schema-drawing .sub{font:400 14px system-ui}'
  + '.schema-drawing .node{cursor:pointer;outline:none}'
  + '.schema-drawing .node:focus rect,.schema-drawing .selected rect{stroke:var(--primary-color,#136c72);stroke-width:3}'
  + '.schema-drawing.editing .node,.schema-drawing .bend{touch-action:none;cursor:grab}'
  + '.schema-drawing .edge-hit{fill:none;stroke:transparent;stroke-width:18;cursor:pointer}'
  + '.schema-drawing .flow{stroke-dasharray:3 12;animation:ems-flow .9s linear infinite;pointer-events:none}'
  + '@keyframes ems-flow{to{stroke-dashoffset:-30}}@media(prefers-reduced-motion:reduce){.schema-drawing .flow{animation:none}}';

export class SchemaView {
  constructor(host, { canEdit, state, describe, bindings, onOpen, onChange, onSave }) {
    this.host = host;
    this.canEdit = canEdit;
    this.state = state;
    this.describe = describe;
    this.bindings = bindings;
    this.onOpen = onOpen;
    this.onChange = onChange;
    this.onSave = onSave;
    this.layout = layoutPreset();
    this.undo = [];
    this.redo = [];
    this.selected = "";
    this.edit = false;
    this.tool = null;
    this.backups = [];
    this.status = dom("p", { ariaLive: "polite" });
    const styles = dom("style", { textContent: STYLES });
    this.tools = dom("div", { className: "schema-tools" });
    this.scroll = dom("div", { className: "schema-scroll" });
    this.board = svg("svg", { viewBox: "0 0 1000 600", class: "schema-drawing",
      "aria-label": "Hydraulické schéma plynového kotle" });
    this.board.addEventListener("pointermove", (event) => this.drag(event));
    this.board.addEventListener("pointerup", (event) => this.endDrag(event));
    this.board.addEventListener("pointercancel", (event) => this.endDrag(event, true));
    this.scroll.append(this.board);
    this.detail = dom("div", { className: "schema-fields" });
    this.host.append(styles, this.tools, this.status, this.scroll, this.detail);
    this.render();
  }

  init(data) {
    this.layout = data.layout || layoutPreset();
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
    if (!this.canEdit()) {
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
    const labels = Object.fromEntries(Object.entries(TYPES).map(([key, spec]) => [key, spec[0]]));
    this.tools.append(
      this.select("Přidat prvek", { "": "Vyber prvek…", ...labels }, "", (type) => {
        if (!type || this.layout.nodes.length >= 64) return;
        this.change((layout) => {
          const item = node(uid(), type, 200 + (layout.nodes.length % 6) * 55, 350);
          layout.nodes.push(item);
          this.selected = item.id;
        });
      }),
      this.select("Přidat potrubí", { "": "Vyber potrubí…",
        ...Object.fromEntries(Object.entries(PIPE).map(([key, spec]) => [key, spec[0]])) }, this.tool?.type || "", (type) => {
        this.tool = type ? { type, source: null } : null;
        this.status.textContent = type ? "Vyber nejdřív zdrojový prvek a potom cílový." : "";
        this.draw();
      }),
      this.select("Průvodce", { "": "Vyber sestavu…", flow: "Kombi kotel s průtokovým ohřevem",
        heat: "Kotel jen pro vytápění", tank: "Kotel se zásobníkem", floor: "Podlahové vytápění se směšováním" }, "", (mode) => {
        if (!mode) return;
        if (this.layout.nodes.length && !window.confirm("Nahradit nakreslené prvky a potrubí zvolenou sestavou?")) return;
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
      this.button(this.layout.gridVisible ? "Skrýt mřížku" : "Zobrazit mřížku",
        () => this.change((layout) => { layout.gridVisible = !layout.gridVisible; })),
      this.button(this.layout.depth ? "Plochý styl" : "Plastický styl",
        () => this.change((layout) => { layout.depth = !layout.depth; })),
      this.button(this.layout.building ? "Skrýt podlaží" : "Zobrazit podlaží",
        () => this.change((layout) => { layout.building = !layout.building; })),
      this.button("Zpět", () => this.moveHistory(this.undo, this.redo), !this.undo.length),
      this.button("Znovu", () => this.moveHistory(this.redo, this.undo), !this.redo.length),
      this.button("Import JSON", () => this.upload())
    );
    if (this.backups.length) {
      const versions = Object.fromEntries(this.backups.map((item, index) =>
        [index, new Date(item.date).toLocaleString("cs-CZ")]));
      this.tools.append(this.select("Obnovit ze zálohy", { "": "Vyber datum…", ...versions }, "", (index) => {
        if (index === "") return;
        this.change(() => { this.layout = COPY(this.backups[Number(index)].layout); });
      }));
    }
  }

  draw() {
    this.board.setAttribute("class", "schema-drawing" + (this.edit ? " editing" : ""));
    const layers = [];
    if (this.layout.building) {
      layers.push(svg("rect", { x: 0, y: 0, width: WIDTH, height: 245, fill: "#829eb1", opacity: ".09" }),
        svg("path", { d: "M 0 250 H 1000", stroke: "currentColor", opacity: ".24", "stroke-width": 5 }));
    }
    if (this.edit && this.layout.gridVisible) {
      const lines = [];
      for (let x = this.layout.grid; x < WIDTH; x += this.layout.grid) lines.push("M " + x + " 0 V 600");
      for (let y = this.layout.grid; y < HEIGHT; y += this.layout.grid) lines.push("M 0 " + y + " H 1000");
      layers.push(svg("path", { d: lines.join(" "), stroke: "currentColor", opacity: ".11" }));
    }
    const nodes = new Map(this.layout.nodes.map((item) => [item.id, item]));
    for (const edge of this.layout.pipes) {
      const source = nodes.get(edge.from);
      const target = nodes.get(edge.to);
      if (!source || !target) continue;
      const points = [drawingPort(source, edge.out), ...edge.points, drawingPort(target, edge.in)];
      const color = heatColor(this.state(edge.temperature), PIPE[edge.type][1]);
      const path = pathFor(points);
      const g = svg("g", { fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" });
      if (this.layout.depth) g.append(svg("path", { d: path, stroke: "#000", opacity: ".24", "stroke-width": 10 }));
      g.append(svg("path", { d: path, stroke: color, "stroke-width": edge.id === this.selected ? 9 : 6 }));
      if (isOn(this.state(edge.active))) g.append(svg("path", { d: path, stroke: "#fff", opacity: ".85", class: "flow", "stroke-width": 2 }));
      if (this.edit) {
        const hit = svg("path", { d: path, class: "edge-hit" });
        hit.addEventListener("click", () => {
          if (this.selected === edge.id) return;
          this.selected = edge.id;
          this.render();
        });
        hit.addEventListener("dblclick", (event) => {
          if (edge.points.length >= 12) return;
          const [x, y] = this.coordinates(event);
          const insertion = this.nearestSegment(points, [x, y]);
          this.change(() => { edge.points.splice(insertion, 0, this.boundPoint(x, y)); });
        });
        g.append(hit);
      }
      if (this.edit && edge.id === this.selected) {
        edge.points.forEach(([x, y], index) => {
          const handle = svg("circle", { cx: x, cy: y, r: 8, fill: "white", stroke: color, class: "bend",
            "stroke-width": 3, "aria-label": "Ohyb potrubí" });
          handle.addEventListener("pointerdown", (event) => this.startDrag(event, edge, index));
          g.append(handle);
        });
      }
      layers.push(g);
    }
    for (const item of this.layout.nodes) layers.push(this.drawNode(item));
    this.board.replaceChildren(...layers);
  }

  drawNode(item) {
    const [, symbol, , hint] = TYPES[item.type];
    const g = svg("g", { class: "node" + (item.id === this.selected || item.id === this.tool?.source ? " selected" : ""),
      tabindex: 0, role: "button", "aria-label": item.label });
    const centerX = item.x + NODE_W / 2;
    const centerY = item.y + NODE_H / 2;
    const shape = svg("g", { transform: "translate(" + centerX + " " + centerY + ") rotate(" + (item.rotation || 0)
      + ") scale(" + (item.mirror ? -1 : 1) + " 1)" });
    if (this.layout.depth) shape.append(svg("rect", { x: -NODE_W / 2 + 4, y: -NODE_H / 2 + 5,
      width: NODE_W, height: NODE_H, rx: 12, fill: "#22333a", opacity: ".17" }));
    shape.append(svg("rect", { x: -NODE_W / 2, y: -NODE_H / 2, width: NODE_W, height: NODE_H, rx: 12,
      fill: "var(--card-background-color,#fff)", stroke: "var(--divider-color,#aab3b7)", "stroke-width": 2 }));
    g.append(shape);
    const text = svg("text", { x: centerX, y: centerY - 13, "text-anchor": "middle" });
    const title = svg("text", { x: centerX, y: centerY + 9, "text-anchor": "middle", class: "sub" });
    const value = svg("text", { x: centerX, y: centerY + 28, "text-anchor": "middle", class: "sub" });
    text.textContent = symbol;
    title.textContent = item.label.length > 18 ? item.label.slice(0, 17) + "…" : item.label;
    value.textContent = item.binding ? this.describe(this.state(item.binding)) : "";
    const info = svg("title");
    info.textContent = item.label + " · " + hint;
    g.append(text, title, value, info);
    g.addEventListener("pointerdown", (event) => {
      if (this.edit && !this.tool) this.startDrag(event, item);
    });
    g.addEventListener("click", () => this.chooseNode(item));
    g.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        this.chooseNode(item);
      }
    });
    return g;
  }

  chooseNode(item) {
    if (this.edit && this.tool) {
      if (!this.tool.source) {
        this.tool.source = item.id;
        this.status.textContent = "Vyber cílový prvek.";
        this.draw();
      } else if (item.id !== this.tool.source && this.layout.pipes.length < 128) {
        const edge = pipe(this.tool.source, item.id, this.tool.type);
        this.tool = null;
        this.status.textContent = "Potrubí přidáno. Připojovací strany a animaci můžeš upravit.";
        this.change((layout) => { layout.pipes.push(edge); this.selected = edge.id; });
      }
      return;
    }
    this.selected = item.id;
    this.draw();
    this.renderDetail();
  }

  renderDetail() {
    this.detail.replaceChildren();
    const item = this.layout.nodes.find((entry) => entry.id === this.selected);
    if (item) {
      if (!this.edit) {
        this.detail.append(dom("p", { textContent: item.label + " · " + TYPES[item.type][3] }));
        if (item.binding) this.detail.append(this.button("Historie hodnoty", () => this.onOpen(item.binding, item.label)));
        return;
      }
      this.detail.append(
        this.input("Popisek", item.label, (value) => this.change(() => { item.label = value.slice(0, 48); })),
        this.bindingInput("Veličina EMS-ESP nebo entity_id", item.binding, (value) => this.change(() => { item.binding = value; })),
        this.button("Otočit o 90°", () => this.change(() => { item.rotation = (item.rotation + 90) % 360; })),
        this.button("Zrcadlit", () => this.change(() => { item.mirror = !item.mirror; })),
        this.button("Odstranit prvek", () => this.change((layout) => {
          layout.nodes = layout.nodes.filter((node) => node !== item);
          layout.pipes = layout.pipes.filter((edge) => edge.from !== item.id && edge.to !== item.id);
          this.selected = "";
        }))
      );
      return;
    }
    const edge = this.layout.pipes.find((entry) => entry.id === this.selected);
    if (edge && this.edit) {
      this.detail.append(
        this.select("Strana zdroje", PORTS, edge.out, (value) => this.change(() => { edge.out = value; })),
        this.select("Strana cíle", PORTS, edge.in, (value) => this.change(() => { edge.in = value; })),
        this.bindingInput("Podmínka animace", edge.active, (value) => this.change(() => { edge.active = value; })),
        this.bindingInput("Teplota pro barvu", edge.temperature, (value) => this.change(() => { edge.temperature = value; })),
        this.button("Přidat ohyb", () => this.change((layout) => {
          const a = drawingPort(layout.nodes.find((item) => item.id === edge.from), edge.out);
          const b = drawingPort(layout.nodes.find((item) => item.id === edge.to), edge.in);
          edge.points.push(this.boundPoint((a[0] + b[0]) / 2, (a[1] + b[1]) / 2));
        }), edge.points.length >= 12),
        this.button("Zrušit ohyby", () => this.change(() => { edge.points = []; })),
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

  boundPoint(x, y, maxX = WIDTH, maxY = HEIGHT) {
    const step = this.layout.snap ? this.layout.grid : 1;
    return [Math.max(0, Math.min(maxX, Math.round(x / step) * step)),
      Math.max(0, Math.min(maxY, Math.round(y / step) * step))];
  }

  startDrag(event, item, point) {
    if (event.button !== 0 || this.dragging) return;
    this.dragging = { id: event.pointerId, item, point, origin: this.coordinates(event),
      initial: point === undefined ? [item.x, item.y] : item.points[point], changed: false };
    if (point !== undefined) this.board.setPointerCapture(event.pointerId);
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
    if (d.point === undefined) {
      this.selected = d.item.id;
      [d.item.x, d.item.y] = this.boundPoint(nextX, nextY, WIDTH - NODE_W, HEIGHT - NODE_H);
    } else d.item.points[d.point] = this.boundPoint(nextX, nextY);
    this.draw();
  }

  endDrag(event, cancel = false) {
    if (event.pointerId !== this.dragging?.id) return;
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
          this.layout = { ...layoutPreset(), ...layout,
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
      || ![0, 90, 180, 270].includes(item.rotation ?? 0)) return false;
    nodes.add(item.id);
  }
  const pipes = new Set();
  for (const item of data.pipes) {
    if (!item || typeof item.id !== "string" || pipes.has(item.id) || !nodes.has(item.from) || !nodes.has(item.to)
      || item.from === item.to || !proper(PIPE, item.type) || !proper(PORTS, item.out) || !proper(PORTS, item.in)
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
