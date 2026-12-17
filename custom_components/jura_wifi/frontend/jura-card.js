// A dashboard card with the maintenance of a JURA machine at a glance, like the start
// page of the J.O.E. app: `type: custom:jura-card`.
//
// The entities are found by their translation key, so renaming them does not matter.

const TEXTS = {
  en: {
    description: "The maintenance of your coffee machine at a glance",
    device: "Machine",
    none: "No JURA machine found",
    milk: "Milk system",
    filter: "Filter",
    cleaning: "Cleaning",
    descaling: "Descaling",
    ok: "OK",
    recommended: "Recommended",
    due: "Due now",
    rinse: "Rinse now",
  },
  de: {
    description: "Die Pflege der Kaffeemaschine auf einen Blick",
    device: "Maschine",
    none: "Keine JURA-Maschine gefunden",
    milk: "Milchsystem",
    filter: "Filter",
    cleaning: "Reinigung",
    descaling: "Entkalkung",
    ok: "OK",
    recommended: "Empfohlen",
    due: "Jetzt nötig",
    rinse: "Jetzt spülen",
  },
  fr: {
    description: "L'entretien de la machine à café en un coup d'œil",
    device: "Machine",
    none: "Aucune machine JURA trouvée",
    milk: "Système de lait",
    filter: "Filtre",
    cleaning: "Nettoyage",
    descaling: "Détartrage",
    ok: "OK",
    recommended: "Recommandé",
    due: "Nécessaire",
    rinse: "À rincer",
  },
  it: {
    description: "La manutenzione della macchina da caffè a colpo d'occhio",
    device: "Macchina",
    none: "Nessuna macchina JURA trovata",
    milk: "Sistema latte",
    filter: "Filtro",
    cleaning: "Pulizia",
    descaling: "Decalcificazione",
    ok: "OK",
    recommended: "Consigliato",
    due: "Necessario",
    rinse: "Da sciacquare",
  },
  nl: {
    description: "Het onderhoud van je koffiemachine in één oogopslag",
    device: "Machine",
    none: "Geen JURA-machine gevonden",
    milk: "Melksysteem",
    filter: "Filter",
    cleaning: "Reiniging",
    descaling: "Ontkalking",
    ok: "OK",
    recommended: "Aanbevolen",
    due: "Nu nodig",
    rinse: "Nu spoelen",
  },
};

// What each tile shows: the percentage, the recommendation of the machine's profile and
// the alerts. A machine reports no percentage for its milk system.
const TILES = [
  {
    name: "milk",
    icon: "mdi:cup-water",
    due: "milk_clean_due",
    rinse: "milk_rinse_due",
  },
  {
    name: "descaling",
    icon: "mdi:flask-outline",
    percent: "descaling_need",
    recommended: "descaling_recommended",
    due: "descaling_due",
  },
  {
    name: "filter",
    icon: "mdi:filter",
    percent: "filter_wear",
    recommended: "filter_change_recommended",
    due: "filter_change_due",
  },
  {
    name: "cleaning",
    icon: "mdi:spray-bottle",
    percent: "cleaning_need",
    recommended: "cleaning_recommended",
    due: "cleaning_due",
  },
];

// Alerts that a person has to do something about, shown below the tiles while they are on.
const ALERTS = [
  "water_tank_empty",
  "beans_empty",
  "grounds_container_full",
  "grounds_container_missing",
  "drip_tray_full",
  "drip_tray_missing",
  "system_fill_needed",
  "tap_open",
  "front_cover_open",
  "machine_error",
];

const STYLE = `
  ha-card { container-type: inline-size; padding: 12px; font-size: 14px; line-height: 20px; }
  .head {
    display: flex; align-items: center; gap: 8px; width: 100%; margin-bottom: 8px;
    padding: 0; border-color: transparent;
  }
  .head ha-icon, .name ha-icon { flex: none; color: var(--state-icon-color); }
  .title { flex: 1; min-width: 0; font-size: 16px; font-weight: 500; }
  .status { color: var(--secondary-text-color); }
  .dot {
    display: inline-block; width: 8px; height: 8px; margin-inline-end: 6px;
    border-radius: 50%; background: var(--disabled-color, #bdbdbd);
  }
  .dot.on { background: var(--success-color, #43a047); }
  .tiles { display: flex; flex-wrap: wrap; gap: 8px; }
  button {
    min-width: 0; font: inherit; color: inherit; text-align: start; background: none;
    cursor: pointer; border: 1px solid var(--divider-color); border-radius: 8px;
  }
  button:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
  .tile { box-sizing: border-box; flex: 1 1 calc(50% - 4px); padding: 6px 8px; }
  @container (min-width: 640px) {
    .tile { flex-basis: 0; }
  }
  .name { display: flex; align-items: center; gap: 6px; }
  .name ha-icon { --mdc-icon-size: 18px; }
  .title, .label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .label { flex: 1; min-width: 0; }
  .value { flex: none; color: var(--secondary-text-color); }
  .name .warn { --mdc-icon-size: 16px; }
  .recommended .warn { color: var(--warning-color, #ffa600); }
  .due .warn { color: var(--error-color, #db4437); }
  .bar {
    height: 4px; margin-top: 4px; overflow: hidden;
    border-radius: 2px; background: var(--divider-color);
  }
  .fill { height: 100%; border-radius: 2px; background: var(--success-color, #43a047); }
  .recommended .fill { background: var(--warning-color, #ffa600); }
  .due .fill { background: var(--error-color, #db4437); }
  .alerts { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
  .alert {
    display: flex; align-items: center; gap: 6px; padding: 2px 8px;
    border-color: var(--warning-color, #ffa600);
  }
  .alert ha-icon { --mdc-icon-size: 16px; color: var(--warning-color, #ffa600); }
`;

const texts = (hass) => {
  const language = (hass?.locale?.language || hass?.language || "en").split("-")[0];
  return TEXTS[language === "gsw" ? "de" : language] || TEXTS.en;
};

const element = (tag, className, ...children) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children);
  return node;
};

const icon = (name) => {
  const node = document.createElement("ha-icon");
  node.icon = name;
  return node;
};

class JuraCard extends HTMLElement {
  static getStubConfig() {
    return {};
  }

  static getConfigForm() {
    return {
      schema: [
        { name: "device", selector: { device: { integration: "jura_wifi" } } },
      ],
      computeLabel: () => texts(document.querySelector("home-assistant")?.hass).device,
    };
  }

  setConfig(config) {
    this._config = config;
    this._shown = undefined;
    if (this._hass) this.hass = this._hass;
  }

  getCardSize() {
    return 3;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6 };
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    const entries = Object.values(hass.entities).filter(
      (entry) => entry.platform === "jura_wifi" && entry.device_id,
    );
    const device = this._config.device || entries[0]?.device_id;
    // translation key -> entity ID; the keys of the entities used here are unique
    this._ids = {};
    for (const entry of entries) {
      if (entry.device_id === device && entry.translation_key) {
        this._ids[entry.translation_key] = entry.entity_id;
      }
    }
    // hass changes with every state in the house, the card only with the machine
    const wanted = ["status", "connectivity", ...ALERTS];
    for (const { percent, recommended, due, rinse } of TILES) {
      wanted.push(percent, recommended, due, rinse);
    }
    const states = wanted.map((key) => hass.states[this._ids[key]]);
    const shown = [device, hass.devices[device], hass.locale, hass.localize, hass.formatEntityState, ...states];
    if (this._shown && shown.every((value, index) => value === this._shown[index])) return;
    this._shown = shown;
    this._device = device;
    this._render(hass.devices[device]);
  }

  _state(key) {
    const state = this._hass.states[this._ids[key]];
    return state && !["unavailable", "unknown"].includes(state.state) ? state : undefined;
  }

  _button(className, key, ...children) {
    const button = element("button", className, ...children);
    button.type = "button";
    button.addEventListener("click", () => {
      const entityId = this._ids[key];
      if (!entityId) return;
      this.dispatchEvent(
        new CustomEvent("hass-more-info", {
          bubbles: true,
          composed: true,
          detail: { entityId },
        }),
      );
    });
    return button;
  }

  _openDevice() {
    // the page of the device in the settings, as the link of the device in the app does
    history.pushState(null, "", `/config/devices/device/${this._device}`);
    window.dispatchEvent(new CustomEvent("location-changed"));
  }

  _tile(tile, text) {
    // a machine without a milk system has none of the entities of that tile
    const keys = [tile.percent, tile.recommended, tile.due, tile.rinse];
    if (!keys.some((key) => this._ids[key])) return undefined;
    const percent = this._state(tile.percent);
    const on = (key) => key !== undefined && this._state(key)?.state === "on";
    let level = "ok";
    let label = text.ok;
    if (on(tile.due)) {
      level = "due";
      label = text.due;
    } else if (on(tile.rinse)) {
      level = "due";
      label = text.rinse;
    } else if (on(tile.recommended)) {
      level = "recommended";
      label = text.recommended;
    } else if (tile.percent && !percent && !this._state(tile.recommended)) {
      // the machine does not report it, so it does not matter now
      return undefined;
    } else if (!tile.percent && !this._state(tile.due) && !this._state(tile.rinse)) {
      level = "unknown";
      label = "–";
    }
    // One line: a percentage says enough while all is well, otherwise a mark goes with it.
    // The text of the state is in the tooltip and in what a screen reader says.
    const formatted = percent && this._hass.formatEntityState(percent);
    const line = element("div", "name", icon(tile.icon), element("span", "label", text[tile.name]));
    if (percent && level !== "ok") {
      const mark = icon("mdi:alert");
      mark.className = "warn";
      line.append(mark);
    }
    line.append(element("span", "value", formatted || label));
    const content = [line];
    if (percent) {
      const fill = element("div", "fill");
      fill.style.width = `${Math.min(100, Math.max(0, Number(percent.state)))}%`;
      content.push(element("div", "bar", fill));
    }
    const target = [tile.percent, tile.recommended, tile.due, tile.rinse].find((key) => this._state(key));
    const button = this._button(`tile ${level}`, target || tile.due, ...content);
    button.title = [text[tile.name], label, formatted].filter(Boolean).join(", ");
    button.setAttribute("aria-label", button.title);
    return button;
  }

  _render(device) {
    const text = texts(this._hass);
    const root = this.shadowRoot || this.attachShadow({ mode: "open" });
    const card = document.createElement("ha-card");
    root.replaceChildren(element("style", "", STYLE), card);
    if (!device) {
      card.append(text.none);
      return;
    }
    const status = this._state("status");
    const online = this._state("connectivity")?.state === "on";
    const line = element("div", "status", element("span", online ? "dot on" : "dot"));
    if (status) line.append(this._hass.formatEntityState(status));
    const head = element(
      "button",
      "head",
      icon("mdi:coffee-maker"),
      element("div", "title", device.name_by_user || device.name),
      line,
    );
    head.type = "button";
    head.addEventListener("click", () => this._openDevice());
    card.append(
      head,
      element("div", "tiles", ...TILES.map((tile) => this._tile(tile, text)).filter(Boolean)),
    );
    const alerts = ALERTS.filter((key) => this._state(key)?.state === "on");
    if (alerts.length) {
      card.append(
        element(
          "div",
          "alerts",
          ...alerts.map((key) => {
            // in the language of the user; the entity is named in that of the system
            const name =
              this._hass.localize(`component.jura_wifi.entity.binary_sensor.${key}.name`) ||
              this._state(key).attributes.friendly_name;
            return this._button("alert", key, icon("mdi:alert"), name);
          }),
        ),
      );
    }
  }
}

window.customCards = window.customCards || [];
window.customCards.push({
  type: "jura-card",
  name: "JURA",
  description: texts({ language: navigator.language }).description,
  preview: true,
});

// The app replaces the registry of the elements while it starts. A card that is defined
// before that is not found by the dashboards, so wait until the app has started.
customElements.whenDefined("home-assistant").then(() => {
  if (!customElements.get("jura-card")) customElements.define("jura-card", JuraCard);
});
