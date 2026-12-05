import { isOn, numberOf } from "./schema.mjs";
import { formatDate, formatNumber } from "./localization.mjs";

const HOUR = 3600000;
const DAY = 24 * HOUR;
const displayNumber = (value) => formatNumber(value, { maximumFractionDigits: 2 });
const displayTime = (time) => formatDate(time, { dateStyle: "short", timeStyle: "short" });
export const DEMOS = { cold: "Zimní vytápění", warm: "Přechodné období", water: "Odběr teplé vody", fault: "Výpadek brány" };
const BOILER_STATES = ["burner", "heating", "hotWater"];

function dom(tag, properties = {}) {
  return Object.assign(document.createElement(tag), properties);
}

function localDate(ms = Date.now()) {
  const date = new Date(ms);
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")].join("-");
}

export function nextServiceDate(now, days) {
  const date = new Date(now);
  date.setDate(date.getDate() + days);
  return localDate(date.valueOf());
}

export function modeFor(read) {
  if (isOn(read("hotWater"))) return "Příprava teplé vody";
  if (isOn(read("heating"))) return "Vytápění";
  if (isOn(read("burner"))) return "Hořák v provozu";
  if (BOILER_STATES.every((key) => {
    const raw = read(key)?.state;
    return !raw || raw === "unknown" || raw === "unavailable";
  })) return "Bez údajů o provozu";
  return "Kotel je v klidu";
}

export function demoReading(field, scenario, now = Date.now()) {
  const cycle = Math.sin(now / 17000);
  const heating = scenario === "cold" || (scenario === "warm" && cycle > 0);
  const water = scenario === "water";
  if (scenario === "fault") {
    return field === "lastError" ? { state: "Ukázka výpadku MQTT" } : { state: "unavailable" };
  }
  const flags = { burner: heating || water, heating, hotWater: water, pump: heating };
  if (Object.hasOwn(flags, field)) return { state: flags[field] ? "on" : "off" };
  const values = {
    supply: [water ? 67 : heating ? 47 + 3 * cycle : 30 + 2 * cycle, "°C"],
    target: [heating ? 50 : 0, "°C"],
    return: [heating ? 36 + cycle : 28, "°C"],
    boilerTemperature: [water ? 69 : heating ? 50 + 3 * cycle : 34, "°C"],
    exhaustTemperature: [water ? 57 : heating ? 43 + 4 * cycle : 27, "°C"],
    outdoor: [scenario === "cold" ? -5 : 12, "°C"],
    pressure: [1.46, "bar"], waterTemperature: [water ? 45 : 28, "°C"], waterFlow: [water ? 7.4 : 0, "l/min"],
    modulation: [water ? 62 : heating ? 34 + 8 * cycle : 0, "%"],
    serviceCode: [heating || water ? "0A" : "0H", ""], lastError: ["—", ""], starts: [2312, ""], runtime: [95342, "min"],
  };
  if (!Object.hasOwn(values, field)) return undefined;
  const [value, unit] = values[field];
  return { state: String(typeof value === "number" ? Math.round(value * 10) / 10 : value),
    attributes: { unit_of_measurement: unit } };
}

export function readingAt(entries = [], time) {
  let low = 0;
  let high = entries.length;
  while (low < high) {
    const mid = (low + high) >>> 1;
    if (entries[mid].time <= time) low = mid + 1;
    else high = mid;
  }
  return low ? entries[low - 1] : undefined;
}

export function meterTotals(entries, start, end) {
  const days = new Map();
  let previous = null;
  let total = 0;
  let intervals = 0;
  let discontinuities = 0;
  for (const point of entries) {
    if (point.time > end) break;
    const value = numberOf(point);
    if (value === null) {
      if (previous !== null && point.time >= start) discontinuities++;
      previous = null;
      continue;
    }
    if (point.time >= start && previous !== null) {
      if (value < previous) discontinuities++;
      else {
        const key = localDate(point.time);
        const date = days.get(key) || { date: point.time, value: 0 };
        date.value += value - previous;
        days.set(key, date);
        total += value - previous;
        intervals++;
      }
    }
    previous = value;
  }
  return { days: [...days.values()], total, intervals, discontinuities };
}

export async function fetchHistory(hass, ids, start, end, recordedStates) {
  if (!ids.length) return new Map();
  const result = new Map();
  // Batches keep the filter query well below server request line limits.
  for (let offset = 0; offset < ids.length; offset += 20) {
    const params = new URLSearchParams({ end_time: new Date(end).toISOString(),
      filter_entity_id: ids.slice(offset, offset + 20).join(","), minimal_response: "", no_attributes: "",
      significant_changes_only: "0" });
    const rows = await hass.callApi("GET",
      "history/period/" + encodeURIComponent(new Date(start).toISOString()) + "?" + params);
    for (const list of rows) {
      const id = list[0]?.entity_id;
      if (!id) continue;
      const attributes = recordedStates[id]?.attributes || {};
      result.set(id, list.map((item) => ({
        time: Date.parse(item.last_changed || item.last_updated),
        state: item.state,
        attributes,
      })).filter((item) => Number.isFinite(item.time)).sort((a, b) => a.time - b.time));
    }
  }
  return result;
}

export class OperationView {
  constructor({ host, hass, read, entityId, layout, change, save, canEdit, setTime, demo }) {
    Object.assign(this, { host, hass, read, entityId, layout, change, save, canEdit, setTime, demo });
    this.replayData = null;
    this.replayTime = null;
    this.replayRequest = 0;
    this.historyRequest = 0;
    this.operations = dom("p", { ariaLive: "polite" });
    this.alerts = dom("ul");
    const intro = this.section("Co kotel právě dělá", this.operations, this.alerts);
    const demoChoice = this.select({ "": "Živá data", ...DEMOS }, "");
    this.demoPicker = demoChoice;
    demoChoice.addEventListener("change", () => {
      this.goLive();
      this.demo(demoChoice.value);
    });
    intro.append(this.label("Zdroj zobrazení", demoChoice));

    this.replayStatus = dom("p", { ariaLive: "polite" });
    const hours = this.select({ 6: "6 hodin", 24: "24 hodin", 72: "3 dny" }, 24);
    this.slider = dom("input", { type: "range", min: 0, max: 1, step: 1, value: 0, disabled: true });
    this.slider.setAttribute("aria-label", "Čas přehrávání historie");
    this.slider.addEventListener("input", () => this.seek(Number(this.slider.value)));
    this.playButton = this.button("Přehrát", () => this.play());
    this.playButton.disabled = true;
    const replay = this.section("Přehrávání historie", this.label("Rozsah", hours),
      this.button("Načíst historii", () => this.replay(Number(hours.value))),
      this.button("Zpět k živým hodnotám", () => this.goLive()), this.slider, this.playButton, this.replayStatus);

    this.curveStatus = dom("p");
    this.curveTable = dom("table");
    const curve = this.section("Topná křivka v provozu",
      dom("p", { textContent: "Porovnání zaznamenané venkovní teploty, požadované teploty výstupu a volitelně referenční místnosti." }),
      this.button("Vyhodnotit posledních 7 dní", () => this.curve()), this.curveStatus, this.curveTable);

    this.meterId = dom("input", { maxLength: 80, placeholder: "sensor.plynomer" });
    this.price = dom("input", { type: "number", min: 0, step: 0.01 });
    this.room = dom("input", { maxLength: 80, placeholder: "sensor.teplota_obyvak" });
    this.lowPressure = dom("input", { type: "number", min: 0, max: 20, step: 0.1 });
    this.highPressure = dom("input", { type: "number", min: 0, max: 20, step: 0.1 });
    const form = dom("div", { className: "gas-settings" });
    form.append(this.label("Kumulativní entita plynoměru", this.meterId),
      this.label("Cena v Kč za jednotku plynoměru", this.price),
      this.label("Teplota referenční místnosti", this.room),
      this.label("Dolní mez upozornění v bar", this.lowPressure),
      this.label("Horní mez upozornění v bar", this.highPressure),
      this.button("Uložit nastavení", () => {
        this.change((layout) => {
          layout.gasMeter = this.meterId.value.trim();
          layout.gasPrice = Number(this.price.value);
          layout.room = this.room.value.trim();
          layout.lowPressure = Number(this.lowPressure.value);
          layout.highPressure = Number(this.highPressure.value);
        });
        this.save();
      }));
    this.meterForm = form;
    this.saveStatus = dom("p", { ariaLive: "polite" });
    this.meterStatus = dom("p", { ariaLive: "polite" });
    this.meterTable = dom("table");
    const costs = this.section("Spotřeba plynu a náklady", form,
      this.button("Posledních 7 dní", () => this.gas(7)),
      this.button("Posledních 30 dní", () => this.gas(30)),
      this.button("Porovnat dvě období po 7 dnech", () => this.gas(7, true)),
      this.saveStatus, this.meterStatus, this.meterTable);

    this.tasks = dom("div");
    this.taskForm = dom("form", { className: "gas-settings" });
    const taskName = dom("input", { required: true, maxLength: 80 });
    const date = dom("input", { type: "date", required: true, value: localDate() });
    const interval = dom("input", { type: "number", min: 0, max: 3650, value: 365, required: true });
    this.taskForm.append(this.label("Název úkolu", taskName), this.label("Termín", date), this.label("Opakování ve dnech", interval),
      dom("button", { className: "control", type: "submit", textContent: "Přidat a uložit" }));
    this.taskForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const label = taskName.value.trim();
      if (!label || this.layout().tasks.length >= 50) return;
      this.change((layout) => layout.tasks.push({ id: Math.random().toString(36).slice(2, 12),
        label, due: date.value, interval: Number(interval.value) }));
      taskName.value = "";
      this.save();
    });
    const maintenance = this.section("Údržba kotle", this.tasks, this.taskForm);
    this.messageStatus = dom("p", { ariaLive: "polite" });
    this.messageTable = dom("table");
    const messages = this.section("Provozní záznamy",
      this.button("Načíst záznamy", () => this.messages()), this.messageStatus, this.messageTable);
    const style = dom("style", { textContent:
      '.operations{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));gap:14px}'
      + '.operations .control{margin:4px 5px 4px 0}.operations table{width:100%;margin-top:8px;border-collapse:collapse;font-size:.9em}'
      + '.operations td,.operations th{padding:5px;text-align:left;border-bottom:1px solid var(--divider-color,#d6dde0)}'
      + '.operations label{display:inline-grid;gap:4px;margin:6px 6px 6px 0;font-size:.9em}'
      + '.operations input,.operations select{max-width:100%;min-height:30px}'
      + '.operations input[type=range]{display:block;width:100%;margin:12px 0}'
      + '.gas-settings{display:flex;flex-wrap:wrap;align-items:end}.gas-settings[hidden]{display:none}'
      + '.operations ul{padding-left:18px;margin:8px 0}.task-row{padding:6px 0;border-bottom:1px solid var(--divider-color,#d6dde0)}' });
    this.host.classList.add("operations");
    this.host.append(style, intro, replay, curve, costs, maintenance, messages);
  }

  label(text, field) {
    const label = dom("label", { textContent: text });
    label.append(field);
    return label;
  }

  section(title, ...children) {
    const section = dom("section");
    section.append(dom("h2", { textContent: title }), ...children);
    return section;
  }

  button(text, fn) {
    const button = dom("button", { className: "control", type: "button", textContent: text });
    button.addEventListener("click", fn);
    return button;
  }

  select(options, selected) {
    const select = dom("select");
    for (const [value, text] of Object.entries(options)) select.add(new Option(text, value));
    select.value = String(selected);
    return select;
  }

  table(element, headings, data) {
    const head = element.createTHead();
    head.replaceChildren();
    const row = head.insertRow();
    for (const text of headings) row.append(dom("th", { textContent: text, scope: "col" }));
    for (const old of [...element.tBodies]) old.remove();
    const body = element.createTBody();
    for (const values of data) {
      const cells = body.insertRow();
      for (const text of values) cells.insertCell().textContent = text;
    }
  }

  activity() {
    const mode = modeFor(this.read);
    const supply = numberOf(this.read("supply"));
    const expected = this.read("supply")?.attributes?.unit_of_measurement;
    const back = numberOf(this.read("return"));
    const returnUnit = this.read("return")?.attributes?.unit_of_measurement;
    const difference = expected === "°C" && returnUnit === expected && supply !== null && back !== null
      ? " · rozdíl výstup a zpátečka " + displayNumber(supply - back) + " °C" : "";
    const text = mode + difference;
    if (this.operations.textContent !== text) this.operations.textContent = text;
    const alerts = [];
    if (mode === "Bez údajů o provozu") alerts.push("Zkontroluj dostupnost MQTT a brány EMS‑ESP.");
    const error = this.read("lastError")?.state;
    if (error && !["unknown", "unavailable", "-", "—"].includes(error)) alerts.push("Poslední zaznamenaný kód: " + error);
    const soon = this.layout().tasks.filter((task) => task.due <= localDate());
    if (soon.length) alerts.push("Údržba k provedení: " + soon.map((task) => task.label).join(", "));
    const fingerprint = JSON.stringify(alerts);
    if (fingerprint !== this.lastAlerts) {
      this.lastAlerts = fingerprint;
      this.alerts.replaceChildren(...alerts.map((note) => dom("li", { textContent: note })));
    }
  }

  settings() {
    const layout = this.layout();
    this.meterId.value = layout.gasMeter;
    this.price.value = layout.gasPrice;
    this.room.value = layout.room;
    this.lowPressure.value = layout.lowPressure || "";
    this.highPressure.value = layout.highPressure || "";
    this.meterForm.hidden = !this.canEdit();
    this.taskForm.hidden = !this.canEdit();
    this.tasks.replaceChildren(...layout.tasks.slice().sort((a, b) => a.due.localeCompare(b.due)).map((task) => {
      const line = dom("div", { className: "task-row" });
      const name = dom("span", { textContent: task.due + " · " + task.label + " " });
      name.setAttribute("data-untranslated", "");
      line.append(name);
      if (this.canEdit()) {
        line.append(this.button("Hotovo", () => {
          this.change((state) => {
            if (task.interval > 0) task.due = nextServiceDate(Date.now(), task.interval);
            else state.tasks = state.tasks.filter((item) => item !== task);
          });
          this.save();
        }));
        line.append(this.button("Odstranit", () => {
          this.change((state) => { state.tasks = state.tasks.filter((item) => item !== task); });
          this.save();
        }));
      }
      return line;
    }));
    if (!layout.tasks.length) this.tasks.append(dom("p", { textContent: "Žádné úkoly. Přidej třeba termín odborné servisní prohlídky." }));
    this.activity();
  }

  async replay(hours) {
    const token = ++this.replayRequest;
    this.stop();
    this.replayStatus.textContent = "Načítám historii z Home Assistantu…";
    const end = Date.now();
    const start = end - hours * HOUR;
    const layout = this.layout();
    const bindings = [...BOILER_STATES, "pump", "supply", "return", "target", "waterTemperature", "modulation",
      "waterFlow", "outdoor", "pressure", "lastError", "serviceCode", "starts", "runtime",
      ...layout.nodes.map((item) => item.binding),
      ...layout.pipes.flatMap((item) => [item.active, item.temperature])];
    const ids = [...new Set(bindings.map(this.entityId).filter(Boolean))];
    try {
      const hass = this.hass();
      const rows = await fetchHistory(hass, ids, start, end, hass.states);
      if (token !== this.replayRequest) return;
      if (![...rows.values()].some((items) => items.length)) {
        this.replayStatus.textContent = "Pro zvolené období nejsou data v Recorderu.";
        return;
      }
      this.demo("");
      this.demoPicker.value = "";
      this.replayData = rows;
      this.start = start;
      this.end = end;
      this.slider.max = String(Math.floor((end - start) / 60000));
      this.slider.disabled = false;
      this.playButton.disabled = false;
      this.seek(0);
    } catch {
      if (token === this.replayRequest) this.replayStatus.textContent = "Historii se nepodařilo načíst.";
    }
  }

  seek(value) {
    if (!this.replayData) return;
    this.slider.value = String(value);
    this.replayTime = Math.min(this.end, this.start + value * 60000);
    this.replayStatus.textContent = "Historie · " + displayTime(this.replayTime);
    this.setTime(true);
  }

  play() {
    if (this.timer) { this.stop(); return; }
    if (!this.replayData) return;
    if (Number(this.slider.value) >= Number(this.slider.max)) this.seek(0);
    this.playButton.textContent = "Pozastavit";
    this.timer = window.setInterval(() => {
      const next = Math.min(Number(this.slider.max), Number(this.slider.value) + 10);
      this.seek(next);
      if (next === Number(this.slider.max)) this.stop();
    }, 350);
  }

  stop() {
    if (this.timer) window.clearInterval(this.timer);
    this.timer = null;
    this.playButton.textContent = "Přehrát";
  }

  goLive() {
    this.stop();
    this.replayRequest++;
    this.replayData = null;
    this.replayTime = null;
    this.slider.disabled = true;
    this.slider.value = "0";
    this.playButton.disabled = true;
    this.replayStatus.textContent = "";
    this.setTime(false);
  }

  async gas(days, compare = false) {
    const token = ++this.historyRequest;
    const id = this.entityId(this.layout().gasMeter);
    const hass = this.hass();
    this.meterTable.replaceChildren();
    if (!id || !hass.states[id]) {
      this.meterStatus.textContent = "V nastavení zadej dostupnou kumulativní entitu plynoměru.";
      return;
    }
    if (!["total", "total_increasing"].includes(hass.states[id].attributes?.state_class)) {
      this.meterStatus.textContent = "Plynoměr musí mít stavovou třídu total nebo total_increasing.";
      return;
    }
    const unit = hass.states[id].attributes.unit_of_measurement || "jedn.";
    const end = Date.now();
    const start = end - days * DAY;
    this.meterStatus.textContent = "Načítám záznamy plynoměru…";
    try {
      const previousStart = start - days * DAY;
      const history = await fetchHistory(hass, [id], (compare ? previousStart : start) - 60 * 1000, end, hass.states);
      if (token !== this.historyRequest) return;
      const records = history.get(id) || [];
      const { total, days: daily, intervals, discontinuities } = meterTotals(records, start, end);
      if (!intervals) {
        this.meterStatus.textContent = "Není dost údajů pro výpočet spotřeby.";
        return;
      }
      const price = this.layout().gasPrice;
      let note = "Za " + days + " dní: " + displayNumber(total) + " " + unit;
      if (price > 0) note += " · " + displayNumber(total * price) + " Kč";
      if (discontinuities) note += " · přerušené úseky: " + discontinuities;
      if (compare) {
        const previous = meterTotals(records, previousStart, start - 1);
        note += previous.intervals
          ? ". Předchozí období: " + displayNumber(previous.total) + " " + unit
            + " · rozdíl " + displayNumber(total - previous.total) + " " + unit + "."
          : ". Pro předchozí období chybí dost údajů.";
      }
      this.meterStatus.textContent = note;
      this.table(this.meterTable, ["Den záznamu", "Změna (" + unit + ")", "Cena"], daily.map((row) =>
        [formatDate(row.date, { weekday: "short", day: "numeric", month: "numeric" }), displayNumber(row.value),
          price > 0 ? displayNumber(row.value * price) + " Kč" : "—"]));
    } catch {
      if (token === this.historyRequest) this.meterStatus.textContent = "Spotřebu se nepodařilo načíst z Recorderu.";
    }
  }

  async curve() {
    const token = (this.curveRequest || 0) + 1;
    this.curveRequest = token;
    const hass = this.hass();
    const outdoor = this.entityId("outdoor");
    const target = this.entityId("target");
    const room = this.entityId(this.layout().room);
    const heating = this.entityId("heating");
    const ids = [...new Set([outdoor, target, room, heating].filter(Boolean))];
    this.curveTable.replaceChildren();
    if (!outdoor || !target || !heating) {
      this.curveStatus.textContent = "Je potřeba údaj o venkovní teplotě, požadovaném výstupu a stavu vytápění.";
      return;
    }
    const end = Date.now();
    const start = end - 7 * DAY;
    this.curveStatus.textContent = "Načítám historii topného okruhu…";
    try {
      const history = await fetchHistory(hass, ids, start, end, hass.states);
      if (token !== this.curveRequest) return;
      const buckets = new Map();
      for (let instant = start; instant <= end; instant += HOUR) {
        if (!isOn(readingAt(history.get(heating), instant))) continue;
        const outside = numberOf(readingAt(history.get(outdoor), instant));
        const setpoint = numberOf(readingAt(history.get(target), instant));
        const inside = numberOf(readingAt(history.get(room), instant));
        if (outside === null || setpoint === null || setpoint <= 0) continue;
        const bucket = Math.floor(outside / 5) * 5;
        const row = buckets.get(bucket) || { target: 0, room: 0, count: 0, roomCount: 0 };
        row.count++;
        row.target += setpoint;
        if (inside !== null) { row.room += inside; row.roomCount++; }
        buckets.set(bucket, row);
      }
      if (!buckets.size) {
        this.curveStatus.textContent = "Pro porovnání chybí zaznamenané hodiny s aktivním vytápěním.";
        return;
      }
      this.curveStatus.textContent = "Průměry po venkovních pásmech za posledních 7 dní. Jednotlivé vzorky jsou od sebe hodinu.";
      this.table(this.curveTable, ["Venkovní pásmo", "Požad. výstup", "Místnost", "Vzorky"],
        [...buckets.entries()].sort((a, b) => a[0] - b[0]).map(([bucket, values]) =>
          [bucket + " až " + (bucket + 5) + " °C", displayNumber(values.target / values.count) + " °C",
            values.roomCount ? displayNumber(values.room / values.roomCount) + " °C" : "—", values.count]));
    } catch {
      if (token === this.curveRequest) this.curveStatus.textContent = "Topnou křivku se nepodařilo načíst.";
    }
  }

  async messages() {
    const token = (this.messageRequest || 0) + 1;
    this.messageRequest = token;
    this.messageStatus.textContent = "Načítám provozní záznamy…";
    try {
      const entries = await this.hass().callWS({ type: "ems_esp_boiler_monitor/messages" });
      if (token !== this.messageRequest) return;
      this.messageStatus.textContent = entries.length ? "" : "Zatím není zaznamenána žádná událost.";
      this.table(this.messageTable, ["Čas", "Událost"], entries.slice(0, 20).map((entry) =>
        [displayTime(new Date(entry.time)), entry.text]));
    } catch {
      if (token === this.messageRequest) this.messageStatus.textContent = "Provozní záznamy nejsou dostupné.";
    }
  }
}
