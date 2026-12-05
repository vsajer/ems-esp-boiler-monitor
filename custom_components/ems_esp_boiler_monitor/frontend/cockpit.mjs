import { isOn, numberOf } from "./schema.mjs";
import { formatDate, formatNumber } from "./localization.mjs";

const icons = {
  boiler: '<rect x="5" y="3" width="14" height="16" rx="3"/><path d="M8 19v2m8-2v2m-5-6c-3-1-2-4 0-5 0 2 2 1 2-1 3 3 2 6-2 6z"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  scheme: '<rect x="3" y="3" width="7" height="6" rx="1"/><rect x="14" y="15" width="7" height="6" rx="1"/><path d="M7 9v9h7m3-3V6h-7"/>',
  pulse: '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  expand: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/>',
  water: '<path d="M12 3c3 5 6 8 6 12a6 6 0 1 1-12 0c0-4 3-7 6-12z"/>',
  rotate: '<circle cx="12" cy="12" r="8"/><path d="m9 8 7 4-7 4z"/>',
  radiator: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 5v14m4-14v14m4-14v14M6 19v2m12-2v2"/>',
  gauge: '<path d="M5 17a8 8 0 1 1 14 0M12 13l4-4M7 21h10"/>',
  temp: '<path d="M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0zM12 8v9"/>',
  spark: '<path d="m12 2 2 7 7 3-7 2-2 8-2-8-7-2 7-3z"/>',
};

export function icon(name) {
  return '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"'
    + ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';
}

function node(tag, name = "", text = "") {
  const element = document.createElement(tag);
  element.className = name;
  element.textContent = text;
  return element;
}

const METRICS = [
  ["mode", "Režim", "pulse", "focus"], ["outdoor", "Venku", "temp", "cool"],
  ["supply", "Výstup", "temp", "warm"], ["return", "Zpátečka", "temp", "cool"],
  ["pressure", "Tlak okruhu", "gauge", "plain"], ["modulation", "Modulace", "boiler", "focus"],
  ["waterTemperature", "Teplá voda", "water", "warm"], ["serviceCode", "Stavový kód", "spark", "plain"],
];
const STEPS = [
  ["Plynový kotel", "boiler", "burner", "modulation", "Modulace"],
  ["Oběhové čerpadlo", "rotate", "pump", "pressure", "Tlak vody"],
  ["Topný okruh", "radiator", "heating", "supply", "Teplota výstupu"],
  ["Teplá voda", "water", "hotWater", "waterFlow", "Průtok"],
];

export const dashboard = `
  <div class="boiler-dashboard">
    <div class="metrics" id="key-metrics" aria-label="Klíčové hodnoty"></div>
    <section class="thermal-console" aria-labelledby="thermal-title">
      <header class="card-title"><h2 id="thermal-title">Tok tepla</h2><span id="thermal-state" class="tone"></span></header>
      <div class="thermal-steps" id="thermal-steps"></div>
    </section>
    <div class="dashboard-grid">
      <section class="scene-card" aria-labelledby="hydraulic-title">
        <header class="card-title"><div><h2 id="hydraulic-title">Hydraulický okruh</h2><p>Stav soustavy a teploty potrubí</p></div>
          <div class="legend"><span>Výstup</span><span>Zpátečka</span><span>Teplá voda</span></div>
        </header>
        <div id="scene-dock"></div>
      </section>
      <aside class="insight-card" aria-label="Vysvětlení a události">
        <header class="card-title"><h2>Stav soustavy</h2><span id="status-chip" class="tone"></span></header>
        <div class="rail-nav" aria-label="Pohled stavu soustavy">
          <button type="button" class="control" data-rail="explain" aria-pressed="true">Vysvětlení</button>
          <button type="button" class="control" data-rail="events" aria-pressed="false">Události</button>
        </div>
        <div id="rail-explain"><div class="insight-notes" id="insight-notes"></div><div id="inspected-device" hidden></div></div>
        <div id="rail-events" hidden><div id="event-items" class="insight-notes"></div></div>
      </aside>
    </div>
    <details class="all-measurements">
      <summary>Všechny hodnoty kotle</summary>
      <div class="groups" id="all-readings"></div>
    </details>
  </div>`;


export class CockpitView {
  constructor({ root, read, describe, open, onEvents }) {
    Object.assign(this, { root, read, describe, open, onEvents });
    this.metrics = new Map();
    this.steps = [];
    for (const [field, label, symbol, tone] of METRICS) {
      const tile = node(field === "mode" ? "div" : "button", "metric");
      tile.dataset.tone = tone;
      const header = node("span", "metric-label", label);
      header.insertAdjacentHTML("beforeend", icon(symbol));
      const value = node("span", "metric-value" + (field === "mode" ? " mode-value" : ""), "—");
      tile.append(header, value);
      if (field !== "mode") {
        tile.type = "button";
        tile.addEventListener("click", () => this.open(field, label));
      }
      this.metrics.set(field, { tile, value });
      root.querySelector("#key-metrics").append(tile);
    }
    for (const [title, symbol, signal, field, caption] of STEPS) {
      const tile = node("div", "thermal-step");
      const badge = node("span", "thermal-icon");
      badge.innerHTML = icon(symbol);
      const body = node("div");
      const reading = node("p", "thermal-value", "—");
      body.append(node("strong", "thermal-name", title), reading);
      tile.append(badge, body);
      this.steps.push({ tile, reading, signal, field, caption });
      root.querySelector("#thermal-steps").append(tile);
    }
    for (const button of root.querySelectorAll("[data-rail]")) {
      button.addEventListener("click", () => this.setRail(button.dataset.rail));
    }
  }

  set(target, text) {
    if (target.textContent !== text) target.textContent = text;
  }

  update({ mode, running, available, replay, demo, canOpen }) {
    this.canOpen = canOpen;
    if (this.inspectHistory) this.inspectHistory.disabled = !canOpen(this.inspectedBinding);
    for (const [field, { tile, value }] of this.metrics) {
      if (field === "mode") {
        this.set(value, mode);
        tile.dataset.tone = available ? "focus" : "plain";
        continue;
      }
      this.set(value, this.describe(this.read(field), field));
      tile.disabled = !canOpen(field);
    }
    for (const { tile, reading, signal, field, caption } of this.steps) {
      const state = this.read(signal);
      const recognized = ["on", "off", "true", "false", "0", "1"].includes(state?.state);
      tile.dataset.live = String(isOn(state));
      const measured = this.describe(this.read(field), field);
      this.set(reading, measured !== "—" ? caption + " · " + measured : recognized ? isOn(state) ? "V provozu" : "V klidu" : "—");
    }
    const hasMode = mode !== "Bez údajů o provozu";
    this.set(this.root.querySelector("#thermal-state"), running ? "Přenos tepla probíhá"
      : available && hasMode ? "Okruhy v klidu" : "Čeká na údaje o okruhu");
    this.set(this.root.querySelector("#status-chip"), replay ? "Historie" : demo ? "Simulace" : available ? "Živá data" : "Bez údajů");
    this.explain(mode, available);
  }

  explain(mode, available) {
    const rows = [];
    if (!available) rows.push(["Čeká na hodnoty", "Až EMS-ESP pošle hodnoty do Home Assistantu, tady uvidíš aktuální provoz kotle.", "cool"]);
    else {
      const dhw = isOn(this.read("hotWater"));
      const heating = isOn(this.read("heating"));
      rows.push([mode, dhw ? "Kotel hlásí přípravu teplé vody."
        : heating ? "EMS-ESP potvrzuje aktivní topný okruh. Světlé značky v potrubí ukazují, kde je hlášen oběh."
        : isOn(this.read("burner")) ? "Hořák je v provozu, údaj o aktivním okruhu není k dispozici."
          : hasQuietSignals(this.read) ? "Řídicí jednotka hlásí klid vytápění a ohřevu vody."
            : "K určení aktivního okruhu chybí stav některých entit.", dhw ? "warm" : "focus"]);
      const out = numberOf(this.read("supply"));
      const back = numberOf(this.read("return"));
      if (out !== null && back !== null && this.read("supply")?.attributes?.unit_of_measurement === "°C"
        && this.read("return")?.attributes?.unit_of_measurement === "°C") {
        rows.push(["Výstup a zpátečka", this.describe(this.read("supply"), "supply") + " / "
          + this.describe(this.read("return"), "return") + " · rozdíl " + formatNumber(out - back, { maximumFractionDigits: 1 }) + " K", "cool"]);
      }
      const pressure = this.describe(this.read("pressure"), "pressure");
      const water = this.describe(this.read("waterTemperature"), "waterTemperature");
      if (pressure !== "—") rows.push(["Tlak topného okruhu", "Aktuální údaj z kotle · " + pressure, "cool"]);
      if (water !== "—") rows.push(["Teplá voda", "Naměřená teplota · " + water, "warm"]);
    }
    const fingerprint = JSON.stringify(rows);
    if (this.explanation === fingerprint) return;
    this.explanation = fingerprint;
    this.root.querySelector("#insight-notes").replaceChildren(...rows.map(([title, detail, tone]) => this.note(title, detail, tone)));
  }

  note(title, text, tone) {
    const article = node("article", "insight-note");
    article.dataset.tone = tone;
    article.append(node("strong", "", title), node("p", "", text));
    return article;
  }

  inspect({ title, customTitle, text, binding }) {
    const area = this.root.querySelector("#inspected-device");
    area.hidden = false;
    area.className = "device-note";
    const heading = node("strong", "", title);
    heading.toggleAttribute("data-untranslated", customTitle);
    area.replaceChildren(heading, node("p", "", text));
    this.inspectHistory = null;
    this.inspectedBinding = binding;
    if (binding) {
      const button = node("button", "control", "Zobrazit historii");
      button.type = "button";
      button.disabled = !this.canOpen?.(binding);
      button.addEventListener("click", () => this.open(binding, title));
      area.append(button);
      this.inspectHistory = button;
    }
    this.setRail("explain");
  }

  setRail(rail) {
    for (const button of this.root.querySelectorAll("[data-rail]")) {
      const on = button.dataset.rail === rail;
      button.setAttribute("aria-pressed", String(on));
      this.root.querySelector("#rail-" + button.dataset.rail).hidden = !on;
    }
    if (rail === "events") this.onEvents();
  }

  events(entries) {
    const box = this.root.querySelector("#event-items");
    if (!entries) {
      box.replaceChildren(this.note("Záznamy nejsou dostupné", "Zkus načíst entity znovu po připojení k Home Assistantu.", "cool"));
    } else if (entries.length === 0) {
      box.replaceChildren(this.note("Zatím bez událostí", "Změny režimu se zobrazí po prvních událostech kotle.", "cool"));
    } else {
      box.replaceChildren(...entries.slice(0, 7).map((entry) => {
        const time = Date.parse(entry.time);
        return this.note(entry.text, Number.isFinite(time) ? formatDate(time, { dateStyle: "short", timeStyle: "short" }) : "",
          entry.kind === "pressure" ? "warm" : "cool");
      }));
    }
  }
}

function hasQuietSignals(read) {
  return ["heating", "hotWater"].every((key) => ["off", "false", "0"].includes(read(key)?.state));
}
