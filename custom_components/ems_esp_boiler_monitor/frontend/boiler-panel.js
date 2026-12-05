import { SchemaView, isOn } from "./schema.mjs";
import { DEMOS, demoReading, modeFor, OperationView, readingAt } from "./operation.mjs";
import { CockpitView, dashboard, icon } from "./cockpit.mjs";
import { consoleStyles } from "./design.mjs";
import { currentLocale, formatNumber, LocalizedView } from "./localization.mjs";

const GROUPS = [
  ["Provoz kotle", [
    ["burner", "Hořák", "bool"], ["modulation", "Modulace hořáku", "%"],
    ["heating", "Vytápění", "bool"], ["pump", "Oběhové čerpadlo", "bool"],
  ]],
  ["Topný okruh", [
    ["supply", "Teplota výstupu", "°C"], ["target", "Požadovaná teplota", "°C"],
    ["return", "Teplota zpátečky", "°C"], ["outdoor", "Venkovní teplota", "°C"],
    ["boilerTemperature", "Teplota kotle", "°C"], ["exhaustTemperature", "Teplota spalin", "°C"],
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

const TITLE = "Přehled topení";
const DECIMAL = /^[+-]?\d+(?:\.\d+)?$/;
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
  return [formatNumber(Number(raw), { maximumFractionDigits: 2 }), unit].filter(Boolean).join(" ");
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
    [hidden] { display:none !important; }
    nav { display:flex; flex-wrap:wrap; gap:7px; margin-bottom:16px; }
    nav button[aria-pressed=true] { border-color:var(--primary-color,#136c72); color:var(--primary-color,#136c72); font-weight:650; }
    input, select { font:inherit; border:1px solid var(--divider-color,#d6dde0); border-radius:6px;
      background:var(--card-background-color,#fff); color:inherit; padding:4px 6px; }
    ${consoleStyles}
  </style>
  <main class="console">
    <header class="topbar">
      <div class="brand"><button id="menu" class="control icon-button" type="button" aria-label="Otevřít nabídku Home Assistantu" hidden>${icon("menu")}</button>
        <span class="brand-mark">${icon("boiler")}</span><span>EMS‑ESP</span></div>
      <nav aria-label="Pohledy kotle">
        <button class="control tab-button" data-view="readings" aria-pressed="true" aria-label="Přehled" title="Přehled" type="button">${icon("grid")}<span>Přehled</span></button>
        <button class="control tab-button" data-view="schema" aria-pressed="false" aria-label="Schéma" title="Schéma" type="button">${icon("scheme")}<span>Schéma</span></button>
        <button class="control tab-button" data-view="operation" aria-pressed="false" aria-label="Provoz a údržba" title="Provoz a údržba" type="button">${icon("pulse")}<span>Provoz a údržba</span></button>
      </nav>
      <div class="top-actions">
        <button class="control icon-button" id="toggle-demo" type="button" aria-label="Ukázkový režim" aria-pressed="false" title="Ukázkový režim">${icon("spark")}</button>
        <button class="control icon-button" id="skin" type="button" aria-label="Přepnout světlý a tmavý vzhled" title="Přepnout vzhled">${icon("sun")}</button>
        <button class="control icon-button" id="fullscreen" type="button" aria-label="Celá obrazovka" title="Celá obrazovka">${icon("expand")}</button>
      </div>
    </header>
    <div class="overview-head">
      <div><h1>Přehled topení</h1><p id="subtitle" data-untranslated></p></div>
      <div class="overview-meta">
        <div class="status"><p id="status" role="status">Načítám entity kotle…</p></div>
        <button id="refresh" class="control" type="button">Načíst entity</button>
      </div>
    </div>
    <div id="demo-bar" class="demo-bar" hidden>
      <strong>${icon("spark")} Simulace</strong><span id="demo-clock"></span>
      <label>Scénář <select id="demo-scenario"></select></label>
      <label>Tempo <select id="demo-tempo"><option value="1">1×</option><option value="5">5×</option><option value="20">20×</option></select></label>
      <button class="control" id="leave-demo" type="button">Živá data</button>
    </div>
    <div id="view-readings">${dashboard}</div>
    <div id="view-schema" hidden></div>
    <div id="view-operation" hidden></div>
    <dialog aria-labelledby="history-title">
      <header><h2 id="history-title"></h2><form method="dialog"><button class="control">Zavřít</button></form></header>
      <p class="history-line" id="history-summary" role="status"></p>
      <label id="history-range-label">Rozsah <select id="history-range">
        <option value="6">6 hodin</option><option value="24" selected>24 hodin</option><option value="72">3 dny</option>
      </select></label>
      <canvas width="920" height="300" aria-label="Graf hodnot za posledních 24 hodin" role="img" hidden></canvas>
      <p id="history-point"></p>
      <button class="control" id="entity-details" type="button">Otevřít detail entity</button>
    </dialog>
  </main>
`;

class EmsEspBoilerPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" }).innerHTML = TEMPLATE;
    this._translations = new LocalizedView(this.shadowRoot);
    this._ids = {};
    this._rows = new Map();
    this._historyRequest = 0;
    this._request = 0;
    this._layoutRequest = 0;
    this._revision = 0;
    this._view = "readings";
    this._demo = "";
    this._tempo = 1;
    this._messageRequest = 0;
    this._layoutDirty = false;
    this._model = "Plynový kotel";
    this._renderGroups();
    this._diagramHost = document.createElement("div");
    this._get("#scene-dock").append(this._diagramHost);
    this._diagram = new SchemaView(this._diagramHost, {
      canEdit: () => this._canEdit(),
      state: (binding) => this._reading(binding),
      describe: (reading, binding) => this._describe(reading, binding),
      bindings: () => [...GROUPS.flatMap(([, fields]) => fields.map(([field, label]) => [field, label])),
        ...Object.entries(this._hass?.states || {}).slice(0, 1500).map(([id, state]) =>
          [id, state.attributes?.friendly_name || id])],
      onOpen: (binding, label) => this._openHistory(binding, label, this._kind(binding)),
      onInspect: (item) => { if (this._view === "readings") this._cockpit.inspect(item); },
      onChange: () => this._layoutChanged(),
      onSave: () => this._saveLayout(),
    });
    this._operation = new OperationView({
      host: this._get("#view-operation"),
      hass: () => this._hass,
      read: (binding) => this._reading(binding),
      entityId: (binding) => this._entityId(binding),
      layout: () => this._diagram.layout,
      change: (apply) => this._diagram.change(apply),
      save: () => this._saveLayout(),
      canEdit: () => this._canEdit(),
      setTime: () => this._updateReadings(),
      demo: (mode) => this._setDemo(mode),
    });
    this._cockpit = new CockpitView({
      root: this.shadowRoot,
      read: (binding) => this._reading(binding),
      describe: (reading, binding) => this._describe(reading, binding),
      open: (binding, label) => this._openHistory(binding, label, this._kind(binding)),
      onEvents: () => this._refreshMessages(),
    });
    for (const button of this.shadowRoot.querySelectorAll("nav button")) {
      button.addEventListener("click", () => this._showView(button.dataset.view));
    }
    const scenario = this._get("#demo-scenario");
    for (const [mode, label] of Object.entries(DEMOS)) scenario.add(new Option(label, mode));
    scenario.addEventListener("change", () => this._setDemo(scenario.value));
    this._get("#demo-tempo").addEventListener("change", (event) => {
      this._demoClock = this._demoNow();
      this._demoChanged = Date.now();
      this._tempo = Number(event.target.value);
    });
    this._get("#toggle-demo").addEventListener("click", () => this._setDemo(this._demo ? "" : "cold"));
    this._get("#leave-demo").addEventListener("click", () => this._setDemo(""));
    this._get("#skin").addEventListener("click", () => {
      this._skin = this._get("main").dataset.skin === "dark" ? "light" : "dark";
      try { window.localStorage.setItem("ems-esp-boiler:skin", this._skin); } catch { /* optional preference */ }
      this._applyTheme();
    });
    this._get("#fullscreen").addEventListener("click", async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await this._get("main").requestFullscreen();
      } catch {
        this._setStatus("Zobrazení na celé obrazovce není v tomto okně dostupné.");
      }
    });
    try { this._skin = window.localStorage.getItem("ems-esp-boiler:skin"); } catch { /* optional preference */ }
    this._applyTheme();

    this._get("#refresh").addEventListener("click", () => this._scan());
    this._get("#history-range").addEventListener("change", (event) => {
      if (this._historyField) this._openHistory(...this._historyField, Number(event.target.value));
    });
    this._get("canvas").addEventListener("pointermove", (event) => this._inspectHistory(event));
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
    this._translations.connect();
    this._applyTheme();
    this._get("#subtitle").textContent = this._modelOverride || this._model;
    if (this._hass) {
      this._scan();
      this._loadLayout();
    }
    if (this._demo) this._setDemo(this._demo);
  }

  disconnectedCallback() {
    this._translations.disconnect();
    this._request++;
    this._historyRequest++;
    this._layoutRequest++;
    this._messageRequest++;
    this._operation.stop();
    if (this._demoTimer) window.clearInterval(this._demoTimer);
    this._demoTimer = null;
  }

  set hass(hass) {
    const previousConnection = this._hass?.connection;
    this._hass = hass;
    this._translations.setLanguage(hass?.locale?.language || hass?.language);
    this._applyTheme();
    if (this.isConnected && hass && (!previousConnection || previousConnection !== hass.connection)) {
      this._scan();
      this._loadLayout();
      return;
    }
    this._updateReadings();
  }

  set narrow(isNarrow) {
    this._get("#menu").hidden = !isNarrow;
  }

  _canEdit() {
    return this._hass?.user?.is_admin === true && !this._card;
  }

  _showView(view) {
    const target = this._get("#view-" + view);
    if (!target) return;
    this._view = view;
    if (view === "readings" || view === "schema") {
      const location = view === "readings" ? this._get("#scene-dock") : target;
      if (this._diagramHost.parentElement !== location) location.append(this._diagramHost);
      this._diagram.setViewer(view === "readings");
    }
    for (const button of this.shadowRoot.querySelectorAll("nav button")) {
      const on = button.dataset.view === view;
      this._get("#view-" + button.dataset.view).hidden = !on;
      button.setAttribute("aria-pressed", String(on));
    }
    if (view === "schema") this._diagram.render();
    if (view === "operation") {
      this._operation.activity();
      this._operation.messages();
    }
  }

  _entityId(binding) {
    if (typeof binding !== "string" || !binding) return undefined;
    if (binding.includes(".")) return this._hass?.states?.[binding] ? binding : undefined;
    return Object.hasOwn(this._ids, binding) ? this._ids[binding] : undefined;
  }

  _reading(binding) {
    if (this._demo) return demoReading(binding, this._demo, this._demoNow());
    const id = this._entityId(binding);
    if (!id) return undefined;
    if (this._operation?.replayTime !== null && this._operation?.replayData) {
      return readingAt(this._operation.replayData.get(id), this._operation.replayTime);
    }
    return this._hass?.states[id];
  }

  _kind(binding) {
    const definition = this._rows.get(binding);
    if (definition) return definition.kind;
    const id = this._entityId(binding);
    if (id?.startsWith("binary_sensor.") || id?.startsWith("switch.")) return "bool";
    const entity = this._reading(binding);
    return DECIMAL.test(entity?.state) ? entity.attributes?.unit_of_measurement || "" : "text";
  }

  _describe(reading, binding) {
    if (!reading) return "—";
    const raw = reading.state;
    const kind = this._rows.get(binding)?.kind
      ?? (Object.hasOwn(reading.attributes || {}, "unit_of_measurement") ? reading.attributes.unit_of_measurement
        : active(raw) !== null && !DECIMAL.test(raw) ? "bool" : DECIMAL.test(raw) ? "" : "text");
    return labelValue(raw, kind, reading.attributes);
  }

  _applyTheme() {
    const preferred = this._hass?.themes?.darkMode;
    const skin = ["light", "dark"].includes(this._skin) ? this._skin : preferred === false ? "light" : "dark";
    const main = this._get("main");
    if (main.dataset.skin !== skin) main.dataset.skin = skin;
  }

  _demoNow() {
    return this._demoClock + (Date.now() - this._demoChanged) * this._tempo;
  }

  _setDemo(mode) {
    if (this._demoTimer) window.clearInterval(this._demoTimer);
    if (mode && this._operation?.replayData) this._operation.goLive();
    if (mode && !this._demo) {
      this._demoClock = Date.now();
      this._demoChanged = Date.now();
    }
    this._demo = mode;
    this._get("#demo-bar").hidden = !mode;
    this._get("#toggle-demo").setAttribute("aria-pressed", String(Boolean(mode)));
    if (mode) this._get("#demo-scenario").value = mode;
    if (this._operation?.demoPicker) this._operation.demoPicker.value = mode;
    this._demoTimer = mode && this.isConnected ? window.setInterval(() => this._updateReadings(), 900) : null;
    this._updateReadings();
  }

  async _refreshMessages() {
    if (!this._hass) return;
    const token = ++this._messageRequest;
    try {
      const messages = await this._hass.callWS({ type: "ems_esp_boiler_monitor/messages" });
      if (token === this._messageRequest) this._cockpit.events(messages);
    } catch {
      if (token === this._messageRequest) this._cockpit.events(null);
    }
  }

  async _loadLayout() {
    const token = ++this._layoutRequest;
    try {
      const data = await this._hass.callWS({ type: "ems_esp_boiler_monitor/layout" });
      if (token !== this._layoutRequest || this._layoutDirty) return;
      this._revision = data.revision;
      this._diagram.init(data);
      this._operation.settings();
    } catch {
      if (token === this._layoutRequest) this._diagram.status.textContent = "Uložené schéma se nepodařilo načíst. Je zobrazená výchozí sestava.";
    }
  }

  _layoutChanged() {
    this._layoutDirty = true;
    this._layoutStatus("Máš neuložené změny ve schématu nebo v nastavení.");
    this._operation.settings();
  }

  _layoutStatus(text) {
    this._diagram.status.textContent = text;
    this._operation.saveStatus.textContent = text;
  }

  async _saveLayout() {
    if (!this._canEdit() || this._layoutSaving) return;
    this._layoutSaving = true;
    const layout = structuredClone(this._diagram.layout);
    this._layoutStatus("Ukládám schéma a nastavení…");
    try {
      const data = await this._hass.callWS({
        type: "ems_esp_boiler_monitor/layout/save", layout, revision: this._revision,
      });
      this._revision = data.revision;
      this._diagram.backups = data.backups;
      this._layoutDirty = JSON.stringify(layout) !== JSON.stringify(this._diagram.layout);
      this._diagram.renderTools();
      this._layoutStatus(this._layoutDirty ? "Uloženo. Novější rozpracované změny ještě čekají." : "Schéma a nastavení uloženy.");
    } catch (error) {
      const message = error?.code === "conflict"
        ? "Schéma mezitím změnil jiný uživatel. Exportuj své změny a pak obnov stránku."
        : "Uložení selhalo. Zkontroluj formát entit a údaje ve schématu.";
      this._layoutStatus(message);
    } finally {
      this._layoutSaving = false;
    }
  }

  _renderGroups() {
    const container = this._get("#all-readings");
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
    status.dataset.level = /nemá|nedostupné|nezdařilo|žádné/i.test(message) ? "warning" : "normal";
  }

  _updateReadings() {
    if (!this._hass && !this._demo) return;
    let available = 0;
    for (const [key, { button, value, kind }] of this._rows) {
      const id = this._ids[key];
      const entity = this._reading(key);
      const raw = entity?.state;
      const text = labelValue(raw, kind, entity?.attributes);
      const enabled = kind === "bool" && active(raw) === true;
      if (isAvailable(raw)) available++;
      if (value.textContent !== text) value.textContent = text;
      if (value.dataset.active !== String(enabled)) value.dataset.active = String(enabled);
      button.disabled = !id || Boolean(this._demo);
      button.title = id || "EMS‑ESP tuto hodnotu nezpřístupňuje.";
    }
    this._operation?.activity();
    this._cockpit.update({
      mode: modeFor((field) => this._reading(field)),
      running: ["pump", "heating", "hotWater"].some((field) => isOn(this._reading(field))),
      available: available > 0, replay: Boolean(this._operation?.replayData), demo: Boolean(this._demo),
      canOpen: (field) => !this._demo && Boolean(this._entityId(field)),
    });
    if (this._demo) this._get("#demo-clock").textContent = new Date(this._demoNow()).toLocaleTimeString(currentLocale(), {
      hour: "2-digit", minute: "2-digit",
    });
    if (this._view !== "operation" && !this._diagram.dragging) {
      const stateKey = JSON.stringify(Array.from(this._diagram.readingBindings(),
        (key) => this._reading(key)?.state ?? null));
      if (stateKey !== this._schemaKey) {
        this._schemaKey = stateKey;
        this._diagram.draw();
      }
    }
    if (this._demo) { this._setStatus("Ukázková data · skutečný kotel se neovládá."); return; }
    if (this._operation?.replayData) { this._setStatus("Přehrávání historie · zobrazen je vybraný čas."); return; }
    if (this._loading) return;
    const count = Object.keys(this._ids).length;
    if (this._scanError) this._setStatus("Načtení entit se nezdařilo. Zkus je načíst znovu.");
    else if (!count) this._setStatus("Žádné entity kotle. Zkontroluj MQTT Discovery a základ tématu v integraci.");
    else if (!available) this._setStatus("Entity kotle jsou nalezené, ale hodnoty jsou nedostupné.");
    else this._setStatus(`${available} z ${count} nalezených hodnot je dostupných.`);
  }

  async _openHistory(key, name, kind, hours = 24) {
    const id = this._entityId(key);
    if (!id || this._demo) return;
    const dialog = this._get("dialog");
    const canvas = this._get("canvas");
    const summary = this._get("#history-summary");
    const request = ++this._historyRequest;
    this._historyField = [key, name, kind];
    this._historyGraph = null;
    this._get("#history-point").textContent = "";
    this._get("#history-range").value = String(hours);
    this._get("#history-range-label").hidden = kind === "text";
    this._detailEntity = id;
    this._get("#history-title").textContent = name;
    canvas.hidden = true;
    if (!dialog.open) dialog.showModal();
    if (kind === "text") {
      summary.textContent = labelValue(this._hass.states[id]?.state, kind);
      return;
    }
    summary.textContent = "Načítám historii…";
    const end = Date.now();
    const start = end - hours * 3600000;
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
      summary.textContent = kind === "bool" ? `Průběh stavu za ${hours} hodin`
        : `Za ${hours} hodin · min. ${labelValue(String(min), kind, attributes)} · max. ${labelValue(String(max), kind, attributes)}`;
      canvas.setAttribute("aria-label", `Graf hodnot za posledních ${hours} hodin`);
      this._historyGraph = { points, start, end, kind, attributes };
      this._draw(canvas, points, start, end, kind === "bool" ? 0 : min, kind === "bool" ? 1 : max);
    } catch {
      if (request === this._historyRequest && dialog.open) {
        summary.textContent = "Historii se nepodařilo načíst z Home Assistantu.";
      }
    }
  }

  _inspectHistory(event) {
    const data = this._historyGraph;
    if (!data) return;
    const bounds = event.target.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    const time = data.start + ratio * (data.end - data.start);
    const point = readingAt(data.points, time);
    const target = this._get("#history-point");
    if (!point || point.value === null) {
      target.textContent = "V tomto čase chybí hodnota.";
      return;
    }
    const date = new Date(time).toLocaleString(currentLocale());
    target.textContent = date + " · " + labelValue(String(point.value), data.kind, data.attributes);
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
  constructor() {
    super();
    this._card = true;
    this._get("main").classList.add("card-shell");
  }

  setConfig(config) {
    this._modelOverride = config.kotel?.trim();
    this._get("#subtitle").textContent = this._modelOverride || this._model;
    this._showView(["schema", "operation"].includes(config.view) ? config.view : "readings");
  }

  getCardSize() {
    return 7;
  }
}

class EmsEspBoilerSchemaCard extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({ mode: "open" });
    root.innerHTML = `<style>${consoleStyles}
      main.console.card-shell { padding:12px; border-radius:var(--ha-card-border-radius,12px); }
      .mini-heading { display:flex; flex-wrap:wrap; gap:4px 12px; align-items:center;
        justify-content:space-between; margin-block-end:8px; }
      a { color:var(--primary-color); font-size:.8rem; }
      .mini-values { margin:8px 0 0; color:var(--secondary-text-color); font-size:.83rem; }
      [hidden] { display:none !important; }
    </style>
    <ha-card><main class="console card-shell">
      <div class="mini-heading"><strong>Schéma kotle</strong>
        <a href="/ems-esp-boiler-monitor">Otevřít přehled</a></div>
      <div id="mini-diagram" hidden></div>
      <p class="mini-values" role="status">Načítám schéma…</p>
    </main></ha-card>`;
    this._heading = root.querySelector("strong");
    this._translations = new LocalizedView(root);
    this._main = root.querySelector("main");
    this._summary = root.querySelector("p");
    this._host = root.querySelector("#mini-diagram");
    this._entities = {};
    this._diagram = new SchemaView(this._host, {
      compact: true,
      canEdit: () => false,
      state: (binding) => this._reading(binding),
      describe: (reading) => this._describe(reading),
    });
  }

  setConfig(config) {
    this._heading.toggleAttribute("data-untranslated", config.title !== undefined);
    this._heading.textContent = config.title ?? "Schéma kotle";
    this._heading.hidden = !this._heading.textContent;
  }

  static getStubConfig() { return {}; }
  getCardSize() { return 3; }
  getGridOptions() { return { columns: 6, rows: "auto", min_columns: 3 }; }

  set hass(hass) {
    this._hass = hass;
    this._translations.setLanguage(hass?.locale?.language || hass?.language);
    this._main.dataset.skin = hass.themes?.darkMode ? "dark" : "light";
    this._connect();
    this._update();
  }

  connectedCallback() {
    this._translations.connect();
    this._connect();
  }

  disconnectedCallback() {
    this._translations.disconnect();
    this._disconnect();
  }

  _disconnect() {
    const session = this._session;
    this._session = null;
    session?.unsubscribe?.().catch(() => {});
  }

  _connect() {
    const hass = this._hass;
    if (!this.isConnected || !hass?.connection || this._session?.connection === hass.connection) return;
    this._disconnect();
    this._entities = {};
    this._host.hidden = true;
    this._summary.textContent = "Načítám schéma…";
    const session = this._session = { connection: hass.connection };
    const updateLayout = ({ layout }) => {
      if (this._session !== session) return;
      this._diagram.init({ layout });
      this._host.hidden = false;
      this._stateKey = null;
      this._update();
    };
    hass.connection.subscribeMessage(updateLayout, { type: "ems_esp_boiler_monitor/layout/subscribe" })
      .then((unsubscribe) => {
        if (this._session === session) session.unsubscribe = unsubscribe;
        else return unsubscribe();
      })
      .catch(() => {
        if (this._session === session) this._summary.textContent = "Schéma se nepodařilo načíst.";
      });
    hass.callWS({ type: "ems_esp_boiler_monitor/readings" }).then(({ entities }) => {
      if (this._session !== session) return;
      this._entities = entities;
      this._update();
    }).catch(() => {
      if (this._session !== session) return;
      this._entities = {};
      this._update();
    });
  }

  _reading(binding) {
    const id = binding?.includes(".") ? binding : this._entities[binding];
    return this._hass?.states?.[id];
  }

  _describe(reading) {
    if (!reading) return "—";
    const unit = reading.attributes?.unit_of_measurement ?? "";
    const kind = unit || (active(reading.state) !== null ? "bool" : "text");
    return labelValue(reading.state, kind, reading.attributes);
  }

  _update() {
    if (this._host.hidden) return;
    const key = JSON.stringify(Array.from(this._diagram.readingBindings(),
      (binding) => this._reading(binding)?.state ?? null));
    if (key !== this._stateKey) {
      this._stateKey = key;
      this._diagram.draw();
    }
    const text = [["supply", "Výstup"], ["return", "Zpátečka"], ["modulation", "Hořák"]]
      .map(([binding, label]) => label + " " + this._describe(this._reading(binding))).join(" · ");
    if (this._summary.textContent !== text) this._summary.textContent = text;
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
if (!customElements.get("ems-esp-boiler-schema-card")) {
  customElements.define("ems-esp-boiler-schema-card", EmsEspBoilerSchemaCard);
  (window.customCards ??= []).push({
    type: "ems-esp-boiler-schema-card",
    name: "EMS-ESP Schéma topení",
    description: "Kompaktní živé hydraulické schéma z editoru.",
  });
}

