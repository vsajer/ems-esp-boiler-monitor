const GROUPS = [
  ["Provoz kotle", [
    ["burner", "Hořák", "bool"], ["modulation", "Modulace hořáku", "%"],
    ["heating", "Vytápění", "bool"], ["pump", "Oběhové čerpadlo", "bool"],
  ]],
  ["Topný okruh", [
    ["supply", "Teplota výstupu", "°C"], ["target", "Požadovaná teplota", "°C"],
    ["return", "Teplota zpátečky", "°C"], ["outdoor", "Venkovní teplota", "°C"],
    ["pressure", "Tlak topné vody", "bar"],
  ]],
  ["Teplá voda", [
    ["hotWater", "Ohřev teplé vody", "bool"], ["waterTemperature", "Teplota vody", "°C"],
    ["waterFlow", "Průtok teplé vody", "l/min"],
  ]],
  ["Diagnostika", [
    ["serviceCode", "Provozní kód", "text"], ["lastError", "Poslední chybový kód", "text"],
    ["starts", "Počet startů hořáku", ""], ["runtime", "Doba chodu hořáku", "min"],
  ]],
];

const TITLE = "EMS‑ESP Přehled kotle";
const NUMBER = new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: 2 });
const DECIMAL = /^[+-]?\d+(?:\.\d+)?$/;
const HISTORY_HOURS = 24;
const NOT_AVAILABLE = new Set(["unknown", "unavailable", ""]);

function isAvailable(state) {
  return typeof state === "string" && !NOT_AVAILABLE.has(state);
}

function active(state) {
  if (state === "on" || state === "true" || state === "1") return true;
  if (state === "off" || state === "false" || state === "0") return false;
  return null;
}

function labelValue(raw, kind, attributes) {
  if (!isAvailable(raw)) return "—";
  if (kind === "bool") {
    const enabled = active(raw);
    return enabled === null ? "—" : enabled ? "Zapnuto" : "Vypnuto";
  }
  if (kind === "text") return raw;
  const unit = attributes?.unit_of_measurement ?? kind;
  if (!DECIMAL.test(raw)) return "—";
  return [NUMBER.format(Number(raw)), unit].filter(Boolean).join(" ");
}

const TEMPLATE = `
  <style>
    :host { display:block; color:var(--primary-text-color,#202931); }
    * { box-sizing:border-box; }
    main { padding: clamp(12px,3vw,36px); max-width:1100px; margin:auto; }
    header { display:flex; flex-wrap:wrap; align-items:start; gap:16px; justify-content:space-between; margin-bottom:22px; }
    h1 { font-size:clamp(23px,3vw,36px); line-height:1.15; margin:4px 0 7px; }
    p { margin:0; color:var(--secondary-text-color,#52616b); }
    .status { display:flex; flex-wrap:wrap; align-items:center; gap:10px; padding:13px 15px; margin:0 0 18px;
      border-inline-start:4px solid var(--primary-color,#136c72); border-radius:8px;
      background:var(--card-background-color,#fff); }
    .status p { flex:1 1 200px; }
    .groups { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr)); gap:14px; }
    section { border:1px solid var(--divider-color,#d6dde0); border-radius:13px; padding:16px;
      background:var(--card-background-color,#fff); min-width:0; }
    h2 { font-size:17px; margin:0 0 8px; }
    .reading { min-height:42px; display:grid; grid-template-columns:1fr minmax(0,auto); align-items:center; gap:8px;
      width:100%; border:0; border-top:1px solid var(--divider-color,#d6dde0);
      padding:5px 1px; color:inherit; background:none; text-align:left; font:inherit; }
    button.reading:not(:disabled) { cursor:pointer; }
    button.reading:hover:not(:disabled) .value { text-decoration:underline; }
    .reading:disabled { opacity:1; }
    .value { overflow-wrap:anywhere; text-align:right; font-weight:650; font-variant-numeric:tabular-nums; }
    .value[data-active="true"] { color:var(--primary-color,#136c72); }
    button { font:inherit; }
    .control { border:1px solid var(--divider-color,#d6dde0); border-radius:8px; padding:7px 10px;
      background:var(--card-background-color,#fff); color:inherit; cursor:pointer; }
    button:focus-visible { outline:2px solid var(--primary-color,#136c72); outline-offset:2px; }
    dialog { width:min(calc(100% - 24px),520px); border:1px solid var(--divider-color,#d6dde0);
      border-radius:13px; background:var(--card-background-color,#fff); color:inherit; padding:20px; }
    dialog::backdrop { background:#0007; }
    dialog header { align-items:center; margin-bottom:10px; }
    dialog h2 { margin:0; }
    .history-line { margin:8px 0; }
    canvas { display:block; width:100%; height:auto; margin:8px 0; }
    canvas[hidden], button[hidden] { display:none; }
  </style>
  <main>
    <header>
      <div><h1>${TITLE}</h1><p id="subtitle"></p></div>
      <button id="menu" class="control" type="button" aria-label="Otevřít nabídku Home Assistantu" hidden>Nabídka</button>
    </header>
    <div class="status">
      <p id="status" role="status">Načítám entity kotle…</p>
      <button id="refresh" class="control" type="button">Načíst entity</button>
    </div>
    <div class="groups"></div>
    <dialog aria-labelledby="history-title">
      <header><h2 id="history-title"></h2><form method="dialog"><button class="control">Zavřít</button></form></header>
      <p class="history-line" id="history-summary" role="status"></p>
      <canvas width="920" height="300" aria-label="Graf hodnot za posledních 24 hodin" role="img" hidden></canvas>
      <button class="control" id="entity-details" type="button">Otevřít detail entity</button>
    </dialog>
  </main>
`;

class EmsEspBoilerPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" }).innerHTML = TEMPLATE;
    this._ids = {};
    this._rows = new Map();
    this._historyRequest = 0;
    this._request = 0;
    this._model = "Plynový kotel";
    this._renderGroups();

    this._get("#refresh").addEventListener("click", () => this._scan());
    this._get("#menu").addEventListener("click", () => {
      this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: true, composed: true }));
    });
    this._get("#entity-details").addEventListener("click", () => {
      this._get("dialog").close();
      this.dispatchEvent(new CustomEvent("hass-more-info", {
        detail: { entityId: this._detailEntity }, bubbles: true, composed: true,
      }));
    });
  }

  _get(selector) {
    return this.shadowRoot.querySelector(selector);
  }

  connectedCallback() {
    this._get("#subtitle").textContent = this._modelOverride || this._model;
    if (this._hass) this._scan();
  }

  disconnectedCallback() {
    this._request++;
    this._historyRequest++;
  }

  set hass(hass) {
    const previousConnection = this._hass?.connection;
    this._hass = hass;
    if (this.isConnected && hass && (!previousConnection || previousConnection !== hass.connection)) {
      this._scan();
      return;
    }
    this._updateReadings();
  }

  set narrow(isNarrow) {
    this._get("#menu").hidden = !isNarrow;
  }

  _renderGroups() {
    const container = this._get(".groups");
    for (const [heading, fields] of GROUPS) {
      const section = document.createElement("section");
      const title = document.createElement("h2");
      title.textContent = heading;
      section.append(title);
      for (const [key, name, kind] of fields) {
        const button = document.createElement("button");
        button.className = "reading";
        button.type = "button";
        button.disabled = true;
        const label = document.createElement("span");
        label.textContent = name;
        const value = document.createElement("span");
        value.className = "value";
        value.textContent = "—";
        button.append(label, value);
        button.addEventListener("click", () => this._openHistory(key, name, kind));
        this._rows.set(key, { button, value, kind });
        section.append(button);
      }
      container.append(section);
    }
  }

  async _scan() {
    if (!this._hass) return;
    const request = ++this._request;
    this._scanError = false;
    this._loading = true;
    this._get("#refresh").disabled = true;
    this._setStatus("Načítám entity kotle…");
    try {
      const { entities, model } = await this._hass.callWS({ type: "ems_esp_boiler_monitor/readings" });
      if (request === this._request) {
        this._ids = entities;
        this._model = model;
        this._get("#subtitle").textContent = this._modelOverride || model;
      }
    } catch {
      if (request === this._request) this._scanError = true;
    } finally {
      if (request === this._request) {
        this._loading = false;
        this._get("#refresh").disabled = false;
        this._updateReadings();
      }
    }
  }

  _setStatus(message) {
    const status = this._get("#status");
    if (status.textContent !== message) status.textContent = message;
  }

  _updateReadings() {
    if (!this._hass) return;
    let available = 0;
    for (const [key, { button, value, kind }] of this._rows) {
      const id = this._ids[key];
      const entity = this._hass.states[id];
      const raw = entity?.state;
      const text = labelValue(raw, kind, entity?.attributes);
      const enabled = kind === "bool" && active(raw) === true;
      if (isAvailable(raw)) available++;
      if (value.textContent !== text) value.textContent = text;
      if (value.dataset.active !== String(enabled)) value.dataset.active = String(enabled);
      button.disabled = !id;
      button.title = id || "EMS‑ESP tuto hodnotu nezpřístupňuje.";
    }
    if (this._loading) return;
    const count = Object.keys(this._ids).length;
    if (this._scanError) this._setStatus("Načtení entit se nezdařilo. Zkus je načíst znovu.");
    else if (!count) this._setStatus("Žádné entity kotle. Zkontroluj MQTT Discovery a základ tématu v integraci.");
    else if (!available) this._setStatus("Entity kotle jsou nalezené, ale hodnoty jsou nedostupné.");
    else this._setStatus(`${available} z ${count} nalezených hodnot je dostupných.`);
  }

  async _openHistory(key, name, kind) {
    const id = this._ids[key];
    if (!id) return;
    const dialog = this._get("dialog");
    const canvas = this._get("canvas");
    const summary = this._get("#history-summary");
    const request = ++this._historyRequest;
    this._detailEntity = id;
    this._get("#history-title").textContent = name;
    canvas.hidden = true;
    if (!dialog.open) dialog.showModal();
    if (kind === "text") {
      summary.textContent = labelValue(this._hass.states[id]?.state, kind);
      return;
    }
    summary.textContent = "Načítám historii za 24 hodin…";
    const end = Date.now();
    const start = end - HISTORY_HOURS * 3600000;
    const query = new URLSearchParams({
      end_time: new Date(end).toISOString(),
      filter_entity_id: id,
      minimal_response: "",
      no_attributes: "",
    });
    try {
      const data = await this._hass.callApi("GET",
        `history/period/${encodeURIComponent(new Date(start).toISOString())}?${query}`);
      if (request !== this._historyRequest || !dialog.open) return;
      const points = (data[0] || []).map((entry) => {
        const raw = entry.state;
        const value = kind === "bool"
          ? (active(raw) === null ? null : Number(active(raw)))
          : (DECIMAL.test(raw) ? Number(raw) : null);
        return { time: Date.parse(entry.last_changed), value };
      }).filter((point) => Number.isFinite(point.time));
      const values = points.filter(({ value }) => Number.isFinite(value)).map(({ value }) => value);
      if (!values.length) {
        summary.textContent = "V historii Home Assistantu nejsou za toto období dostupné žádné hodnoty.";
        return;
      }
      const min = values.reduce((a, b) => Math.min(a, b));
      const max = values.reduce((a, b) => Math.max(a, b));
      const attributes = this._hass.states[id]?.attributes;
      summary.textContent = kind === "bool" ? "Průběh stavu za 24 hodin"
        : `Za 24 hodin · min. ${labelValue(String(min), kind, attributes)} · max. ${labelValue(String(max), kind, attributes)}`;
      this._draw(canvas, points, start, end, kind === "bool" ? 0 : min, kind === "bool" ? 1 : max);
    } catch {
      if (request === this._historyRequest && dialog.open) {
        summary.textContent = "Historii se nepodařilo načíst z Home Assistantu.";
      }
    }
  }

  _draw(canvas, points, start, end, min, max) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { width, height } = canvas;
    const scaleX = (t) => 4 + Math.max(0, Math.min(1, (t - start) / (end - start))) * (width - 8);
    const scaleY = (value) => max === min ? height / 2 : 12 + (max - value) * (height - 24) / (max - min);
    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = getComputedStyle(this).getPropertyValue("--primary-color").trim() || "#136c72";
    ctx.lineWidth = 4;
    ctx.beginPath();
    let last = null;
    for (const { time, value } of points) {
      const x = scaleX(time);
      if (last !== null) ctx.lineTo(x, scaleY(last));
      if (value !== null) {
        if (last === null) ctx.moveTo(x, scaleY(value));
        else ctx.lineTo(x, scaleY(value));
      }
      last = value;
    }
    if (last !== null) ctx.lineTo(width - 4, scaleY(last));
    ctx.stroke();
    canvas.hidden = false;
  }
}

class EmsEspBoilerCard extends EmsEspBoilerPanel {
  setConfig(config) {
    this._modelOverride = config.kotel?.trim();
    this._get("#subtitle").textContent = this._modelOverride || this._model;
  }

  getCardSize() {
    return 7;
  }
}

if (!customElements.get("ems-esp-boiler-panel")) {
  customElements.define("ems-esp-boiler-panel", EmsEspBoilerPanel);
}
if (!customElements.get("ems-esp-boiler-card")) {
  customElements.define("ems-esp-boiler-card", EmsEspBoilerCard);
  (window.customCards ??= []).push({
    type: "ems-esp-boiler-card",
    name: TITLE,
    description: "Živé hodnoty a historie plynového kotle připojeného přes EMS‑ESP.",
  });
}
