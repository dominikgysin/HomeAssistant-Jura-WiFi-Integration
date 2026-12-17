"""Consistency of the translations and icons."""

from __future__ import annotations

from collections.abc import Iterator
import json
from pathlib import Path
import re
from typing import Any
from unittest.mock import AsyncMock, MagicMock, patch

from jura_connect import iter_profiles, load_profile
import yaml

from custom_components.jura_wifi import FRONTEND_MODULES, FRONTEND_PATH, async_setup
from custom_components.jura_wifi.api import (
    BREW_EXTRACTION,
    BREW_OPTIONS,
    BREW_PRESELECTIONS,
    EXTRACTION_PRESELECTIONS,
)
from custom_components.jura_wifi.binary_sensor import (
    ALERT_DESCRIPTIONS,
    RECOMMENDATION_DESCRIPTIONS,
)
from custom_components.jura_wifi.button import MAINTENANCE_PROGRAMS
from custom_components.jura_wifi.sensor import (
    DOUBLE_ICON,
    DRINK_ICONS,
    PRODUCT_LABELS,
    drink_icon,
    product_translation,
)
from custom_components.jura_wifi.settings import (
    KNOWN_SETTINGS,
    setting_platform,
    setting_translation,
)
from custom_components.jura_wifi.status import STATUSES
from homeassistant.core import HomeAssistant

COMPONENT = Path(__file__).parents[1] / "custom_components" / "jura_wifi"
LANGUAGES = ("en", "de", "fr", "it", "gsw", "nl")


def _load(name: str) -> dict[str, Any]:
    return json.loads((COMPONENT / name).read_text(encoding="utf-8"))


def _keys(data: dict[str, Any], prefix: str = "") -> Iterator[str]:
    for key, value in data.items():
        name = f"{prefix}.{key}" if prefix else key
        if isinstance(value, dict):
            yield from _keys(value, name)
        else:
            yield name


def test_german_has_every_key_of_the_english_translation() -> None:
    """Neither language misses a string of the other."""
    english = set(_keys(_load("translations/en.json")))
    german = set(_keys(_load("translations/de.json")))
    assert english == german


def test_french_has_every_key_of_the_english_translation() -> None:
    """Neither language misses a string of the other."""
    english = set(_keys(_load("translations/en.json")))
    french = set(_keys(_load("translations/fr.json")))
    assert english == french


def test_italian_has_every_key_of_the_english_translation() -> None:
    """Neither language misses a string of the other."""
    english = set(_keys(_load("translations/en.json")))
    italian = set(_keys(_load("translations/it.json")))
    assert english == italian


def test_swiss_german_has_every_key_of_the_english_translation() -> None:
    """Neither language misses a string of the other."""
    english = set(_keys(_load("translations/en.json")))
    swiss_german = set(_keys(_load("translations/gsw.json")))
    assert english == swiss_german


def test_dutch_has_every_key_of_the_english_translation() -> None:
    """Neither language misses a string of the other."""
    english = set(_keys(_load("translations/en.json")))
    dutch = set(_keys(_load("translations/nl.json")))
    assert english == dutch


def test_every_status_is_translated_and_has_an_icon() -> None:
    """A new status needs its label in every language and its icon."""
    for language in LANGUAGES:
        states = _load(f"translations/{language}.json")["entity"]["sensor"]["status"][
            "state"
        ]
        assert set(states) == set(STATUSES), language
    icons = _load("icons.json")["entity"]["sensor"]["status"]["state"]
    assert set(icons) == set(STATUSES)


def _literal_translation_keys() -> set[str]:
    """Return the keys of the messages that the code raises its errors with."""
    keys: set[str] = set()
    for name in ("__init__.py", "api.py", "coordinator.py"):
        source = (COMPONENT / name).read_text(encoding="utf-8")
        keys.update(re.findall(r'translation_key="(\w+)"', source))
        keys.update(re.findall(r'BrewOptionError\(\s*"(\w+)"', source))
    return keys


def test_every_error_the_code_raises_is_translated() -> None:
    """Exceptions with a translation key need a message in every language."""
    used = _literal_translation_keys()
    assert {
        "brew_failed",
        "maintenance_failed",
        "cancel_failed",
        "setting_failed",
        "not_a_brew_button",
        "brew_option_unsupported",
        "brew_option_range",
        "brew_option_step",
        "brew_option_choice",
        "brew_extraction_unsupported",
        "brew_option_conflict",
        "brew_combination_unsupported",
    } <= used
    for language in LANGUAGES:
        assert used <= set(_load(f"translations/{language}.json")["exceptions"])


def test_every_message_has_the_placeholders_that_the_code_fills() -> None:
    """A message that names a placeholder the code does not give shows it raw."""
    given = {
        "brew_option_unsupported": {"product", "option"},
        "brew_option_range": {"product", "option", "minimum", "maximum"},
        "brew_option_step": {"product", "option", "minimum", "step"},
        "brew_option_choice": {"product", "option", "allowed"},
        "brew_extraction_unsupported": {"product", "option", "extraction"},
        "brew_option_conflict": {"product", "option", "extraction"},
        "brew_combination_unsupported": {"product", "options"},
        "setting_failed": {"setting", "error"},
        "not_a_brew_button": set(),
    }
    for language in LANGUAGES:
        messages = _load(f"translations/{language}.json")["exceptions"]
        for key, names in given.items():
            used = set(re.findall(r"{(\w+)}", messages[key]["message"]))
            assert used <= names, (language, key)


def test_every_control_button_has_a_name_and_an_icon() -> None:
    """The buttons are named by translation key, in every language."""
    keys = {"brew", "cancel", *(f"start_{name}" for name in MAINTENANCE_PROGRAMS)}
    for language in LANGUAGES:
        buttons = _load(f"translations/{language}.json")["entity"]["button"]
        assert keys <= set(buttons), language
    assert keys <= set(_load("icons.json")["entity"]["button"])


def test_every_option_is_labelled_and_described() -> None:
    """The options form explains each switch in every language."""
    for language in LANGUAGES:
        translations = _load(f"translations/{language}.json")
        for form in (
            translations["options"]["step"]["init"],
            translations["config"]["step"]["options"],
        ):
            for key in (
                "scan_interval",
                "enable_brewing",
                "enable_maintenance",
                "enable_settings",
            ):
                assert form["data"][key], (language, key)
                assert form["data_description"][key], (language, key)
        setup = translations["config"]["step"]["options"]
        assert setup["data"]["area"], language
        assert setup["data_description"]["area"], language


def test_the_reconfiguration_explains_the_article_number() -> None:
    """The optional field has a label and a hint in every language."""
    for language in LANGUAGES:
        form = _load(f"translations/{language}.json")["config"]["step"]["reconfigure"]
        assert form["data"]["article_number"], language
        assert form["data_description"]["article_number"], language


# The reasons the config flow can give for a failed pairing or address.
FLOW_ERRORS = [
    "cannot_connect",
    "invalid_auth",
    "pairing_timeout",
    "pairing_rejected",
    "machine_in_menu",
    "machine_busy",
    "wrong_pin",
    "unknown_article",
    "article_other_model",
    "unknown",
]


def test_every_error_of_the_config_flow_is_translated_and_used() -> None:
    """A reason that the flow gives needs a text, and a text needs a reason."""
    source = (COMPONENT / "config_flow.py").read_text(encoding="utf-8")
    for language in LANGUAGES:
        errors = _load(f"translations/{language}.json")["config"]["error"]
        assert set(errors) == set(FLOW_ERRORS), language
    for error in FLOW_ERRORS:
        assert f'"{error}"' in source, error


def test_every_setting_of_the_e8_is_named_and_its_values_are_translated() -> None:
    """The entities of the machine settings read as words, not as keys."""
    profile = load_profile("EF1120")
    for language in LANGUAGES:
        entity = _load(f"translations/{language}.json")["entity"]
        for definition in profile.settings:
            platform = setting_platform(definition)
            assert platform is not None, definition.name
            assert definition.name in KNOWN_SETTINGS[platform]
            texts = entity[platform][f"setting_{definition.name}"]
            assert texts["name"], (language, definition.name)
            if platform == "select":
                assert {item.name for item in definition.items} <= set(
                    texts["state"]
                ), (language, definition.name)
        # the generic names that any other setting of any other machine gets
        for platform in ("number", "select", "switch"):
            assert entity[platform]["setting_other"]["name"] == "{setting}"


def test_every_setting_of_every_bundled_profile_is_named_and_has_an_icon() -> None:
    """A machine that declares the hardness as a list, not as a range, is named too.

    The name of an entity depends on the kind of entity it becomes. Without the
    translation of that kind it would be named after the device alone.
    """
    icons = _load("icons.json")["entity"]
    for language in LANGUAGES:
        entity = _load(f"translations/{language}.json")["entity"]
        for profile in iter_profiles():
            for definition in profile.settings:
                platform = setting_platform(definition)
                if platform is None:
                    continue
                where = (language, profile.code, definition.name, platform)
                key, placeholders = setting_translation(definition)
                texts = entity[platform][key]
                assert texts["name"], where
                assert set(re.findall(r"{(\w+)}", texts["name"])) == set(
                    placeholders
                ), where
                assert icons[platform][key]["default"], where
                if platform == "select" and key != "setting_other":
                    assert {item.name for item in definition.items} <= set(
                        texts["state"]
                    ), where


def test_the_hardness_of_a_machine_with_steps_is_a_list() -> None:
    """The ENA 4, E4 and D4 know four (three) hardness steps, not 1 to 30."""
    for code, steps in (("EF1013", 4), ("EF1031", 4), ("EF529", 3)):
        hardness = next(s for s in load_profile(code).settings if s.name == "hardness")
        assert setting_platform(hardness) == "select", code
        assert len(hardness.items) == steps, code
        assert setting_translation(hardness) == ("setting_hardness", {}), code
    # the E8 sets it as a number
    e8 = next(s for s in load_profile("EF1120").settings if s.name == "hardness")
    assert setting_platform(e8) == "number"
    assert setting_translation(e8) == ("setting_hardness", {})


def test_a_setting_without_a_translation_is_named_by_its_profile() -> None:
    """The settings that only some machines have show the name the profile gives."""
    coffee_eye = next(
        setting
        for profile in iter_profiles()
        for setting in profile.settings
        if setting.name == "coffee_eye"
    )
    key, placeholders = setting_translation(coffee_eye)
    assert key == "setting_other"
    assert placeholders == {"setting": coffee_eye.raw_name}


def test_every_setting_of_the_s8_is_named() -> None:
    """The S8 (EB) declares settings that the E8 does not have."""
    for definition in load_profile("EF1151").settings:
        assert setting_translation(definition) == (f"setting_{definition.name}", {})


def test_every_product_of_every_bundled_profile_is_named_and_has_an_icon() -> None:
    """A product is named by its own text or by the name of its profile.

    Two products of one machine must not end up with the same name. A few profiles
    list the very same product twice, which counts once.
    """
    icons = _load("icons.json")["entity"]
    for language in LANGUAGES:
        entity = _load(f"translations/{language}.json")["entity"]
        for platform, shared in (("sensor", "product_brews"), ("button", "brew")):
            for profile in iter_profiles():
                names: dict[str, str] = {}
                for product in profile.products:
                    key, placeholders = product_translation(shared, product)
                    assert icons[platform][key]["default"], (platform, key)
                    text = entity[platform][key]["name"]
                    names[product.name] = text.format(**placeholders)
                assert len(names) == len(set(names.values())), (language, profile.code)


def test_the_labels_of_the_products_are_the_english_names() -> None:
    """The error messages call a product the way its English entities do."""
    entity = _load("translations/en.json")["entity"]
    for name, label in PRODUCT_LABELS.items():
        assert entity["sensor"][f"product_brews_{name}"]["name"] == f"{label} count"
        assert entity["button"][f"brew_{name}"]["name"] == (
            f"Brew {label[0].lower()}{label[1:]}"
        )


def test_every_new_entity_has_a_name_in_every_language() -> None:
    """The entities of the machine settings and the new alerts are named."""
    for language in LANGUAGES:
        entity = _load(f"translations/{language}.json")["entity"]
        for key in (
            "system_fill_needed",
            "tap_open",
            "front_cover_open",
            "machine_error",
            "outlet_missing",
            "rear_cover_missing",
            "water_tank_removal_requested",
            "ventilation_closed",
            "powder_cover_open",
            "filter_detected",
            "keys_locked",
            "remote_screen_active",
            "cleaning_recommended",
            "descaling_recommended",
            "filter_change_recommended",
        ):
            assert entity["binary_sensor"][key]["name"], (language, key)


def test_the_brew_action_is_documented_in_every_language() -> None:
    """The action has a name and a description, and so has each of its fields."""
    definition = yaml.safe_load((COMPONENT / "services.yaml").read_text("utf-8"))
    fields = set(definition["brew"]["fields"])
    assert fields == {
        *(option.key for option in BREW_OPTIONS),
        BREW_EXTRACTION,
        *BREW_PRESELECTIONS,
    }
    assert definition["brew"]["target"]["entity"] == {
        "integration": "jura_wifi",
        "domain": "button",
    }
    for language in LANGUAGES:
        translations = _load(f"translations/{language}.json")
        brew = translations["services"]["brew"]
        assert brew["name"]
        assert brew["description"]
        assert set(brew["fields"]) == fields, language
        for field in brew["fields"].values():
            assert field["name"]
            assert field["description"]
        # the options of the temperature selector are translated
        key = definition["brew"]["fields"]["temperature"]["selector"]["select"][
            "translation_key"
        ]
        assert set(translations["selector"][key]["options"]) == {
            "low",
            "normal",
            "high",
        }
        # and those of the extraction selector
        key = definition["brew"]["fields"][BREW_EXTRACTION]["selector"]["select"][
            "translation_key"
        ]
        assert set(translations["selector"][key]["options"]) == set(
            EXTRACTION_PRESELECTIONS
        )
    assert "brew" in _load("icons.json")["services"]


def test_the_drinks_of_an_s8_have_different_icons() -> None:
    """Every drink is told apart by its icon; the double drinks share theirs."""
    products = {p.name: p for p in load_profile("EF1151").products}
    drinks = [name for name in products if name in DRINK_ICONS]
    assert len(drinks) == 13
    assert len({drink_icon(products[name]) for name in drinks}) == len(drinks)
    assert drink_icon(products["2_espressi"]) == DOUBLE_ICON
    # not a drink with an own icon: the translation key gives it one
    assert drink_icon(products["hotwater_portion"]) is None


def test_the_variants_of_a_drink_share_its_icon() -> None:
    """A big or numbered variant looks like the drink itself."""
    products = {p.name: p for profile in iter_profiles() for p in profile.products}
    for variant, name in (
        ("1_flat_white", "flat_white"),
        ("xl_lungo", "lungo"),
        ("cappuccino_big", "cappuccino"),
        ("coffee_speed_1", "coffee"),
        ("ristretto_only_joe", "ristretto"),
        # two cups of coffee would be wrong for a double milk
        ("2_milk_foam", "milk_foam"),
    ):
        assert drink_icon(products[variant]) == DRINK_ICONS[name]


def test_every_drink_icon_is_drawn() -> None:
    """An icon that the module does not have would show as an empty space."""
    drawn = set(
        re.findall(
            r'^  "([a-z-]+)": \{$',
            (FRONTEND_PATH / "jura-icons.js").read_text(),
            re.MULTILINE,
        )
    )
    used = {*DRINK_ICONS.values(), DOUBLE_ICON}
    assert used == {f"jura:{name}" for name in drawn}


async def test_the_pages_load_the_icons_and_the_card(hass: HomeAssistant) -> None:
    """The modules are served and added to the pages, once the frontend is there."""
    hass.config.components.add("frontend")
    hass.http = MagicMock(async_register_static_paths=AsyncMock())
    with patch("custom_components.jura_wifi.add_extra_js_url") as add_url:
        assert await async_setup(hass, {})
    (paths,) = hass.http.async_register_static_paths.await_args.args
    assert all(Path(path.path).is_file() for path in paths)
    added = [call.args[1].split("?v=")[0] for call in add_url.call_args_list]
    assert added == [path.url_path for path in paths]
    assert added == [f"/jura_wifi/{module}" for module in FRONTEND_MODULES]


def test_the_card_uses_entities_that_exist() -> None:
    """The card finds its entities by translation key and is translated."""
    card = (FRONTEND_PATH / "jura-card.js").read_text(encoding="utf-8")
    entity = _load("translations/en.json")["entity"]
    known = {*entity["sensor"], *entity["binary_sensor"]}
    tiles = re.findall(r'(?:percent|recommended|due|rinse): "(\w+_\w+)"', card)
    alerts = re.findall(r'"(\w+)"', card.split("const ALERTS = [")[1].split("];")[0])
    assert len(tiles) == 11
    assert len(alerts) == 10
    assert {*tiles, *alerts, "status", "connectivity"} <= known
    blocks = re.findall(r"^  (\w\w): \{\n(.*?)^  \},$", card, re.MULTILINE | re.DOTALL)
    # Swiss German takes the German texts
    assert {language for language, _ in blocks} == set(LANGUAGES) - {"gsw"}
    keys = {tuple(re.findall(r"^    (\w+):", text, re.MULTILINE)) for _, text in blocks}
    assert len(keys) == 1


def test_the_icons_of_the_new_entities() -> None:
    """Entities that no device class gives an icon to have one."""
    icons = _load("icons.json")["entity"]
    for description in (*ALERT_DESCRIPTIONS, *RECOMMENDATION_DESCRIPTIONS):
        icon = icons["binary_sensor"][description.key]
        assert icon["default"], description.key
        # Home Assistant refuses a state icon that is the same as the default
        assert icon["default"] not in icon.get("state", {}).values(), description.key
    assert icons["number"]["setting_hardness"]["default"]
    assert {
        "setting_auto_off",
        "setting_units",
        "setting_language",
        "setting_brewing_mode",
    } <= set(icons["select"])
    assert "setting_quality_assistant" in icons["switch"]


def test_nothing_is_left_of_the_front_panel_lock() -> None:
    """0.5.3 removed the switch; its name, icon and error message went with it."""
    for language in LANGUAGES:
        translations = _load(f"translations/{language}.json")
        assert "front_panel_lock" not in translations["entity"]["switch"], language
        assert "lock_failed" not in translations["exceptions"], language
    assert "front_panel_lock" not in _load("icons.json")["entity"]["switch"]


def test_the_last_seen_sensor_left_no_name_and_no_icon_behind() -> None:
    """The time is an attribute of the status sensor now, not an entity."""
    for language in LANGUAGES:
        sensors = _load(f"translations/{language}.json")["entity"]["sensor"]
        assert "last_seen" not in sensors, language
    assert "last_seen" not in _load("icons.json")["entity"]["sensor"]


def test_everything_that_asks_to_pair_says_to_leave_the_settings_menu() -> None:
    """Pairing fails while the machine is in its menu, so the hint has to be there.

    It is the one mistake that is easy to make: the machine cannot show the prompt
    in the menu and refuses the connection.
    """
    hints = {
        "en": "settings menu",
        "de": "Einstellungsmenü",
        "fr": "menu des réglages",
        "it": "menu delle impostazioni",
        "gsw": "Yystelligsmenü",
        "nl": "instellingenmenu",
    }
    assert set(hints) == set(LANGUAGES)
    for language, hint in hints.items():
        config = _load(f"translations/{language}.json")["config"]
        texts = {
            "first form": config["step"]["user"]["description"],
            "while waiting": config["progress"]["pair"],
            "after a failure": config["step"]["pair_failed"]["description"],
            "pairing again": config["step"]["reauth_confirm"]["description"],
            "refused": config["error"]["pairing_rejected"],
            "not confirmed": config["error"]["pairing_timeout"],
            "detected": config["error"]["machine_in_menu"],
        }
        for where, text in texts.items():
            assert hint in text, (language, where)
