const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

class Element {
  constructor(tag = "") {
    this.tag = tag;
    this.children = [];
    this.style = {};
    this.attributes = {};
    this.listeners = {};
  }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = children; }
  setAttribute(name, value) { this.attributes[name] = value; }
  addEventListener(name, callback) { this.listeners[name] = callback; }
  dispatchEvent(event) { this.event = event; }
  attachShadow() { return (this.shadowRoot = new Element("shadow")); }
}

global.HTMLElement = Element;
global.document = { createElement: (tag) => new Element(tag), querySelector: () => null };
global.window = { customCards: [], dispatchEvent() {} };
Object.defineProperty(global, "navigator", { value: { language: "en" }, configurable: true });
global.CustomEvent = class {
  constructor(type, options = {}) { this.type = type; Object.assign(this, options); }
};
const registered = new Map();
global.customElements = {
  whenDefined: () => Promise.resolve(),
  get: (name) => registered.get(name),
  define: (name, value) => registered.set(name, value),
};

const source = fs.readFileSync(
  path.join(__dirname, "..", "custom_components", "jura_wifi", "frontend", "jura-card.js"),
  "utf8",
);
vm.runInThisContext(source);

function find(node, predicate) {
  if (typeof node === "string") return undefined;
  if (predicate(node)) return node;
  for (const child of node.children) {
    const result = find(child, predicate);
    if (result) return result;
  }
}

function fixture() {
  const entries = [
    ["status", "sensor.status", "ready"],
    ["connectivity", "binary_sensor.connected", "on"],
    ["cleaning_need", "sensor.cleaning", "25"],
    ["cleaning_recommended", "binary_sensor.recommended", "off"],
    ["cleaning_due", "binary_sensor.cleaning_due", "off"],
    ["milk_rinse_due", "binary_sensor.rinse", "on"],
    ["water_tank_empty", "binary_sensor.water", "on"],
  ];
  return {
    locale: { language: "en" },
    devices: { first: { name: "JURA" }, second: { name: "Second" } },
    entities: Object.fromEntries(entries.map(([key, id]) => [id, {
      platform: "jura_wifi", device_id: "first", translation_key: key, entity_id: id,
    }])),
    states: Object.fromEntries(entries.map(([, id, state]) => [id, {
      state, attributes: { friendly_name: id },
    }])),
    formatEntityState: (state) => state.state,
    localize: () => "",
  };
}

test("card renders maintenance, alerts and entity details without issuing commands", async () => {
  await Promise.resolve();
  const Card = registered.get("jura-card");
  assert.ok(Card);
  const card = new Card();
  card.setConfig({});
  card.hass = fixture();
  const cleaning = find(card.shadowRoot, (el) => el.className === "tile ok");
  const milk = find(card.shadowRoot, (el) => el.className === "tile due");
  const alert = find(card.shadowRoot, (el) => el.className === "alert");
  assert.equal(cleaning.attributes["aria-label"], "Cleaning, OK, 25");
  assert.equal(milk.attributes["aria-label"], "Milk system, Rinse now");
  assert.ok(alert);
  assert.equal(find(card.shadowRoot, (el) => el.className === "fill").style.width, "25%");
  alert.listeners.click();
  assert.equal(card.event.type, "hass-more-info");
  assert.equal(card.event.detail.entityId, "binary_sensor.water");
});

test("card handles unknown values and an explicitly selected device", async () => {
  await Promise.resolve();
  const Card = registered.get("jura-card");
  const card = new Card();
  const hass = fixture();
  hass.states["sensor.cleaning"] = { state: "unavailable", attributes: {} };
  hass.states["binary_sensor.recommended"] = { state: "unavailable", attributes: {} };
  card.setConfig({});
  card.hass = hass;
  assert.equal(find(card.shadowRoot, (el) => el.className === "tile ok"), undefined);
  card.setConfig({ device: "second" });
  assert.ok(find(card.shadowRoot, (el) => el.className === "title" && el.children.includes("Second")));
  assert.equal(find(card.shadowRoot, (el) => el.className === "alert"), undefined);
});
