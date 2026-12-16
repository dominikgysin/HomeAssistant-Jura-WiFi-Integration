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
    unreported: "Not reported",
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
    unreported: "Nicht gemeldet",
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
    unreported: "Non signalé",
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
    unreported: "Non segnalato",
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
    unreported: "Niet gemeld",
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
  {
    name: "descaling",
    icon: "mdi:flask-outline",
    percent: "descaling_need",
    recommended: "descaling_recommended",
    due: "descaling_due",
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
  ha-card { padding: 16px; }
  .head { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
  .head ha-icon { --mdc-icon-size: 36px; color: var(--state-icon-color); }
  .title { font-size: 18px; font-weight: 500; line-height: 1.3; }
  .status { color: var(--secondary-text-color); }
  .dot {
    display: inline-block; width: 9px; height: 9px; margin-inline-end: 6px;
    border-radius: 50%; background: var(--disabled-color, #bdbdbd);
  }
  .dot.on { background: var(--success-color, #43a047); }
  .tiles { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); }
  button {
    font: inherit; color: inherit; text-align: start; background: none; cursor: pointer;
    border: 1px solid var(--divider-color); border-radius: 10px;
  }
  button:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
  .tile { display: flex; flex-direction: column; gap: 8px; padding: 12px; }
  .name { display: flex; align-items: center; gap: 8px; font-weight: 500; }
  .name ha-icon { color: var(--state-icon-color); }
  .value { display: flex; justify-content: space-between; gap: 8px; }
  .value span:first-child { color: var(--secondary-text-color); }
  .bar { height: 6px; border-radius: 3px; background: var(--divider-color); overflow: hidden; }
  .fill { height: 100%; border-radius: 3px; background: var(--success-color, #43a047); }
  .recommended .fill { background: var(--warning-color, #ffa600); }
  .due .fill { background: var(--error-color, #db4437); }
  .alerts { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
  .alert {
    display: flex; align-items: center; gap: 8px; padding: 6px 12px;
    border-color: var(--warning-color, #ffa600);
  }
  .alert ha-icon { --mdc-icon-size: 20px; color: var(--warning-color, #ffa600); }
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
    return 5;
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

  _tile(tile, text) {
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
    } else if (!percent && !(tile.percent ? this._state(tile.recommended) : this._state(tile.due))) {
      level = "unreported";
      label = text.unreported;
    }
    const value = element("div", "value", element("span", "", label));
    const content = [
      element("div", "name", icon(tile.icon), element("span", "", text[tile.name])),
      value,
    ];
    if (percent) {
      value.append(element("span", "", this._hass.formatEntityState(percent)));
      const fill = element("div", "fill");
      fill.style.width = `${Math.min(100, Math.max(0, Number(percent.state)))}%`;
      content.push(element("div", "bar", fill));
    }
    const target = [tile.percent, tile.recommended, tile.due].find((key) => this._state(key));
    return this._button(`tile ${level}`, target || tile.due, ...content);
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
    card.append(
      element(
        "div",
        "head",
        icon("mdi:coffee-maker"),
        element("div", "", element("div", "title", device.name_by_user || device.name), line),
      ),
      element("div", "tiles", ...TILES.map((tile) => this._tile(tile, text))),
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
