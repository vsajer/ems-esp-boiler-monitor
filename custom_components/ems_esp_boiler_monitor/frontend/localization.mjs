import rows from "./heating-languages.mjs";

const LANGUAGES = ["cs", "en", "de", "pl", "sk"];
const LOCALES = { cs: "cs-CZ", en: "en-GB", de: "de-DE", pl: "pl-PL", sk: "sk-SK" };
const messages = new Map(rows.trim().split("\n").map((line) => {
  const [source, ...translations] = line.split("|");
  return [source, translations];
}));
const escapeRegex = (text) => Array.from(text, (character) =>
  "\\^$.*+?()[]{}|".includes(character) ? "\\" + character : character).join("");
const alternation = [...messages.keys()].sort((a, b) => b.length - a.length).map(escapeRegex).join("|");
const fragments = new RegExp("(?<![\\p{L}\\p{N}_])(?:" + alternation + ")(?![\\p{L}\\p{N}_])", "gu");
const countMessage = /^(\d+) z (\d+) nalezených hodnot je dostupných\.$/;
const attributes = ["aria-label", "title", "placeholder"];
const ignored = "style,script,[data-untranslated]";
let activeLanguage = "cs";
const formatters = new Map();

export function languageFor(language) {
  const base = (language || "cs").toLowerCase().split(/[-_]/)[0];
  return LANGUAGES.includes(base) ? base : "en";
}

export function currentLocale() {
  return LOCALES[activeLanguage];
}

function formatter(type, options) {
  const key = activeLanguage + ":" + type + ":" + JSON.stringify(options);
  if (!formatters.has(key)) {
    formatters.set(key, type === "number" ? new Intl.NumberFormat(currentLocale(), options)
      : new Intl.DateTimeFormat(currentLocale(), options));
  }
  return formatters.get(key);
}

export const formatNumber = (value, options) => formatter("number", options).format(value);
export const formatDate = (value, options) => formatter("date", options).format(value);

export function translate(text, language = activeLanguage) {
  if (typeof text !== "string" || language === "cs") return text;
  const index = LANGUAGES.indexOf(languageFor(language)) - 1;
  const count = text.match(countMessage);
  if (count) {
    const [, available, total] = count;
    return [
      `${available} of ${total} discovered readings are available.`,
      `${available} von ${total} gefundenen Werten sind verfügbar.`,
      `Dostępne odczyty: ${available} z ${total} wykrytych.`,
      `${available} z ${total} nájdených hodnôt je dostupných.`,
    ][index];
  }
  return messages.get(text)?.[index] ?? text.replace(fragments, (part) => messages.get(part)?.[index] ?? part);
}

export class LocalizedView {
  constructor(root) {
    this.root = root;
    this.language = "cs";
    this.texts = new WeakMap();
    this.attributes = new WeakMap();
    this.observer = new MutationObserver((changes) => {
      for (const change of changes) {
        if (change.type === "attributes") this.attribute(change.target, change.attributeName);
        else if (change.type === "characterData") this.text(change.target);
        else for (const child of change.addedNodes) this.walk(child);
      }
    });
  }

  setLanguage(language) {
    const next = languageFor(language);
    activeLanguage = next;
    if (this.language === next) return;
    this.language = next;
    this.root.querySelector("main")?.setAttribute("lang", next);
    this.walk(this.root);
    for (const card of window.customCards || []) {
      const source = {
        "ems-esp-boiler-card": ["Přehled topení", "Živé hodnoty a historie plynového kotle připojeného přes EMS‑ESP."],
        "ems-esp-boiler-schema-card": ["EMS-ESP Schéma topení", "Kompaktní živé hydraulické schéma z editoru."],
      }[card.type];
      if (source) [card.name, card.description] = source.map((text) => translate(text, next));
    }
  }

  connect() {
    this.walk(this.root);
    this.observer.observe(this.root, { subtree: true, childList: true, characterData: true,
      attributes: true, attributeFilter: attributes });
  }

  disconnect() {
    this.observer.disconnect();
  }

  walk(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      this.text(node);
      return;
    }
    if (node.nodeType === Node.ELEMENT_NODE) {
      if (node.closest(ignored)) return;
      for (const attribute of attributes) if (node.hasAttribute(attribute)) this.attribute(node, attribute);
    }
    for (const child of node.childNodes) this.walk(child);
  }

  text(node) {
    if (!node.data.trim() || node.parentElement?.closest(ignored)) return;
    const entry = this.texts.get(node);
    const source = entry?.output === node.data ? entry.source : node.data;
    const output = translate(source, this.language);
    if (output !== source || entry) this.texts.set(node, { source, output });
    if (output !== node.data) node.data = output;
  }

  attribute(element, name) {
    if (element.closest(ignored)) return;
    const value = element.getAttribute(name);
    if (!value) return;
    const entries = this.attributes.get(element) ?? new Map();
    const entry = entries.get(name);
    const source = entry?.output === value ? entry.source : value;
    const output = translate(source, this.language);
    if (output !== source || entry) {
      entries.set(name, { source, output });
      this.attributes.set(element, entries);
    }
    if (output !== value) element.setAttribute(name, output);
  }
}
