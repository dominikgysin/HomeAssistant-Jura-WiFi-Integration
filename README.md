<p align="center">
  <img src="https://raw.githubusercontent.com/dominikgysin/HomeAssistant-Jura-WiFi-Integration/main/custom_components/jura_wifi/brand/icon@2x.png" alt="JURA Wi-Fi Connect logo" width="128">
</p>

# JURA Wi-Fi Connect for Home Assistant

Local integration for JURA coffee machines with a **Wi-Fi Connect** dongle (the
one the J.O.E. app uses). It talks directly to the dongle on TCP port 51515. No
cloud, no JURA account.

It reads the state, the counters and the maintenance needs of the machine, and
it can brew your drinks and start the maintenance programs. Optionally it also
shows and changes the settings of the machine.

The setup, the entities, the action *Brew with options* and the error messages
are available in English, German, French, Italian and Swiss German (Bernese).

It is built on the reverse-engineered
[`jura-connect`](https://github.com/makefu/jura-connect) library (MIT), which
bundles the machine profiles of the J.O.E. app. This project is not affiliated
with JURA. The logo is an original drawing and not related to any JURA logo.

## Status

| Area | State |
| --- | --- |
| JURA E8 (SDS) with Wi-Fi Connect V2 | pairing, status, counters, maintenance values and the stored drink recipes verified on a real machine (read-only), also while the machine is in energy-saving mode |
| Home Assistant side (config flow, entities, offline handling, cache of the last values) | automated tests pass on Home Assistant 2025.10, 2026.10 and 2026.11.1 (on 2026.11.1 with a local workaround for `pytest-homeassistant-custom-component`, which has no release for 2026.11 yet and fails at import there); the integration runs in a Home Assistant against the real E8. 0.5.3 has run there on Home Assistant 2026.11.1 since 2026-11-10 without errors or warnings from the integration: polling, an automation that writes the switch-off time at every switch-on and an automation that presses the button for the coffee system rinse |
| Seen working on the real E8 with 0.5.0 and 0.5.1 | a counter for every product the machine reports, the double drinks included (together they make up the total of the machine); polling every 15 s while the machine is active (the status was back to `ready` one poll after a drink); the last counters and maintenance values after a restart while the machine was off, with `last_seen` on the status; filter wear *unavailable* on a machine that does not report it; the status `programming` while the menu of the machine was open; going offline when the machine switched itself off and online again when it was switched on, without an error; the six settings read from the machine; writing a setting: the switch-off time was changed from 1 h to 4 h in Home Assistant, and the machine still reported 4 h when it was read again after a restart of Home Assistant (the other settings are written with the same command) |
| Brew buttons, maintenance programs, cancel | the commands are tested end to end against the dongle simulator of the library (real protocol over TCP). On a real E8 (SDS) the **brew button (Coffee)**, the **milk system rinse** and the **coffee system rinse** were run through this integration on 2026-10-09: each press was followed by machine activity and counter changes. The other drinks use the same command. Cleaning, descaling, filter change, milk system cleaning and cancel were **not yet run on a real machine** |
| Cold extraction (`extraction: cold`) | run on a real Z10 (INTB, EF1106) on 2026-11-11: a latte macchiato was brewed cold and the status showed `brewing` until it was done. Machines of the old protocol (EF545, ...) use a different encoding that is covered by the library simulator only |
| Brew with parameters (strength, water amount, temperature, milk foam time, milk break, bypass) | covered by the library simulator only (real protocol over TCP) and **not yet run on a real machine** |
| Extra Shot and milk duration (`extra_shot`, `milk_time`) | run on a real Z10 (INTA, EF545) with a latte macchiato, reported on 2026-12-05: Extra Shot made two grinds and pours, `milk_time: 10` about 10 seconds of plain milk, and the two together did both. No other drink and no other machine has been reported yet |
| Ground coffee (`ground_coffee`) | a real E8 (INTA, EF538) made a coffee with the ground coffee from the funnel, reported on 2026-12-31. It ran 0.7.0 with a change by its owner that sent the same preselection; the field itself has **not been run on a real machine yet**. The other drinks and the different encoding of the newer protocol (EF1106, ...) are covered by automated tests only |
| Grinder selection (`grinder_ratio`) | run on a real J8 twin (EF1060) with 0.8.0b8, reported on 2027-01-02: one espresso with `100_0` used the left grinder, one with `0_100` the right one. `50_50` has only been run there using 0.7.0 with a change by the owner, reported on 2026-12-26, and, for an espresso, with a test build on 2026-12-28, which also sent a grind setting; this integration sends none. Several other drinks have been run there as well, but only with that change by the owner. For the GIGA 6 (EF566), the documentation of the library confirms `100_0` and `0_100`. The other mixtures and the other machines are covered by automated tests only |
| Dashboard card (`custom:jura-card`) | run with the installed 0.8.0b9 on Home Assistant 2026.12.4 with the real E8 (EF1120) on 2027-01-02, with a real alert for the empty water tank. An offline machine and the other alerts were checked with simulated states only, see [Dashboard card](#dashboard-card) |
| The status `switching_off` | seen on the real E8 three times (2026-11-03, 2026-11-04 and 2026-11-10), each time when the machine was switched off before its switch-off time had run out: the status was `switching_off` for about 16 minutes, then the dongle went away (`offline`). On 2026-11-10 the machine first ran its own rinse (`maintenance` for a few seconds). When it switched itself off after its switch-off time (4 h, on 2026-11-11 and 2026-11-13), it went straight to `offline`, without `switching_off` |
| Setup step for the area and the options (new in 0.5.0) | covered by the automated tests on all three Home Assistant versions; not yet run in a real setup |
| Busy machine (menu, brewing, maintenance program) | the machine then pushes progress frames instead of status frames; seen on the real E8 as `brewing` and `programming`, and covered by tests using one frame captured from a real E8 in its menu |
| Model detection, and filling in entries of older versions | article number, firmware, production date and machine number announced by UDP broadcast (same network as the dongle only), article number or model list as fallback. The UDP part is verified on a real E8: an entry of 0.1.0 got its article number, firmware and model from it. The serial number is made of the production date and the machine number, as on the type plate; this was checked against the type plate of one E8 |
| Other models | profiles for ~330 variants are bundled, untested |

Requires Home Assistant **2025.10 or newer**.

What changed in each version is listed in the
[changelog](https://github.com/dominikgysin/HomeAssistant-Jura-WiFi-Integration/blob/main/CHANGELOG.md)
and in the notes of the
[releases](https://github.com/dominikgysin/HomeAssistant-Jura-WiFi-Integration/releases).
HACS and the Marketplace show these notes when they offer an update.

## Installation

### Marketplace or HACS (recommended)

The integration is in the default list of HACS as **JURA Wi-Fi Connect**; no
custom repository is needed.

- **Home Assistant 2026.11 and newer** has HACS built in as the **Marketplace**
  (the HACS installer stops at 2026.11). Prepare the machine as in steps 1 and 2
  of [Setup](#setup), open *Settings → Marketplace*, search for **JURA Wi-Fi
  Connect** and select **Install**. This opens the setup directly, without a
  restart. Updates need a restart, which a repair offers.
- **Home Assistant 2025.10 to 2026.10 with HACS:** search for **JURA Wi-Fi
  Connect** in HACS, press **Download**, restart Home Assistant and continue
  with [Setup](#setup).

### Manual

Copy `custom_components/jura_wifi` into the `custom_components` folder of your
Home Assistant configuration and restart Home Assistant.

### Setup

> [!IMPORTANT]
> **Leave the settings menu on the machine before you pair.** The display has to
> show the start screen. While a menu is open the machine cannot show the
> connection request and refuses the connection, which Home Assistant reports as
> "The machine refused the connection request" (or "…is in its settings menu").

1. The Wi-Fi Connect dongle has to be connected to your Wi-Fi already (set it up
   once with the J.O.E. app). Close the **J.O.E. app** afterwards: the dongle
   serves one connection at a time.
2. Switch the machine on and leave its display on the **start screen** (no menu
   open).
3. *Settings → Devices & services → Add integration → JURA Wi-Fi Connect*.
4. Enter the **IP address of the dongle** (give it a fixed lease in your router).
5. Confirm the **connection request with OK** on the machine within 60 seconds.
   Home Assistant stores the credentials issued by the machine; the request only
   appears once.
6. The **exact model is read from the machine** and kept in the
   [Model sensor](#entities). The machine announces its article number, its
   firmware, its production date and its machine number by UDP broadcast, which
   does not leave the local network; the last two make up the serial number on
   its type plate. If Home Assistant is in another network than the dongle (VLAN,
   routed subnet) the setup asks for the **article number** instead: it is shown
   in the J.O.E. app next to the machine name and on the type plate on the
   underside of the machine (for example `15833` = E8 (SDS)). Leave it empty to
   pick the model from a list as a last resort.
7. A last step asks for the **area** of the machine (optional) and for the
   [options](#options): update interval, brew buttons, maintenance buttons and
   machine settings. Everything except the area can be changed later. The
   area is applied once, when the device of the machine is created, so that all
   of its entities get the same prefix in their entity IDs (Home Assistant 2026
   puts the name of the area in front). It is never applied again: whatever you
   change on the device afterwards stays.

## Entities

| Entity | Notes |
| --- | --- |
| Model (sensor) | diagnostic; the exact model, e.g. `E8 (SDS)`. Attributes: article number, machine profile (e.g. `EF1120`), firmware if known, and how the model was found (`discovery`, `article_number` or `manual`). The device page shows the same as model, model ID, firmware and serial number. |
| Status (sensor) | `offline`, `attention`, `rinsing`, `heating_up`, `brewing`, `maintenance`, `programming`, `busy`, `switching_off`, `energy_saving`, `ready`. The raw alerts are available as attributes; while the machine is brewing, running a maintenance program or showing its programming menu the attributes `activity` and `activity_detail` (drink or program) are set instead. While the machine is `offline`, the attribute `last_seen` holds the time of the last poll in which it answered (ISO 8601, UTC). It is kept over restarts of Home Assistant and does not change while the machine stays offline, so it changes only together with the status; while the machine is online or busy there is no `last_seen`. |
| Connection (binary sensor) | diagnostic; off while the machine does not answer |
| Problem sensors | water tank empty, grounds container full/missing, drip tray full/missing, beans empty, cleaning / descaling / filter / milk system rinse / milk system cleaning due, and the alerts that block the machine: system fill needed, tap open, front cover open, machine error |
| Hardware state sensors | disabled by default: outlet missing, rear cover missing, water tank removal requested, ventilation closed, powder cover open. Diagnostic and disabled by default: filter detected, keys locked, remote screen active |
| Maintenance recommended (binary sensors) | cleaning, descaling and filter change: on once the maintenance percent reaches the threshold of the machine profile (80 % on the E8), as the J.O.E. app recommends it. The machine asks for the maintenance itself later, which the *due* sensors show. Only for the maintenance the profile gives a threshold for |
| Total brews, one counter per product | `total_increasing`, keep their last value while the machine is off, and when a reply of the machine with the counters cannot be read. A counter exists for every product the machine reports, including the double drinks (*2x Espresso*, *2x Coffee*) that some profiles do not offer as a drink; the counter of the powder product is disabled by default. The values are read from the machine, nothing is counted in Home Assistant. The machine counts a double drink twice in its total, so the single counters add up to less than the total |
| Cleaning need, descaling need, filter wear | percent of the interval used (filter wear is disabled by default). An indicator that the machine does not report, such as the filter on an E8 without one, is *unavailable* |
| Maintenance cycle counters | diagnostic, disabled by default |
| Brew buttons | one per drink, only if enabled in the options, see [Controls](#controls) |
| Maintenance buttons | one per maintenance program of the machine and one for the coffee system rinse, only if enabled in the options; in the configuration section of the device |
| Cancel button | only together with one of the two sets above |
| Machine settings (number, select, switch) | one per setting the machine profile declares, only if *Machine settings* is enabled in the options; in the configuration section of the device, see [Machine settings](#machine-settings) |

Entities are created from the machine profile, so only what your model supports
shows up.

## Controls

The buttons are off by default, because pressing one makes the machine do
something. Switch them on under *Settings → Devices & services → JURA Wi-Fi
Connect → Configure* (or at the setup):

- **Brew buttons** adds a button per drink, and with them the action
  [Brew with options](#brew-with-options).
- **Maintenance buttons** adds a button per maintenance program.

Both also add a **cancel button**.

### Brewing

A press brews the drink with the recipe that is stored on the machine, **if the
machine hands it out**: the one you get when you select the drink at its display,
including what you have adjusted there (strength, grinder, amount, foam time and so
on). The recipe is read from the machine at the moment of the press. If the machine
does not hand it out, or its answer cannot be used, the drink gets the **factory
recipe** of the machine profile, and what you have adjusted at the display has no
effect.

| Machine | Stored recipes |
| --- | --- |
| E8 (EF1120) | handed out, seen on a real machine |
| S8 EB (EF1091), Z10 (EF545), J8 twin (EF1060) | **not handed out**, seen on real machines: always the factory recipe |
| All others, the Z10 of type EF1106 among them | not known |

The integration asks every machine before every drink. When it has to use the
factory recipe, it writes a warning to the log of Home Assistant, which is not
repeated for every drink. The diagnostics show the result of the last request as
`last_recipe_read`. To get your own values on such a machine, pass them with the
action [Brew with options](#brew-with-options).

> [!WARNING]
> **Decaf in one of two hoppers?** On a machine that does not hand its recipes out,
> such as the J8 twin (EF1060), a button uses the grinder of the factory recipe,
> **not the one selected at the display**. On the J8 twin that is the right grinder
> for espresso, espresso doppio, espresso macchiato, cortado, americano, cappuccino
> and latte macchiato, and the left one for coffee, barista lungo, flat white, milk
> coffee and sweet latte. To be sure of the beans, pass `grinder_ratio` with the
> action [Brew with options](#brew-with-options).

- Put a **cup under the spout** first. The machine cannot tell whether there is
  one. For milk drinks the milk system has to be connected.
- Drinks that are blocked by an active alert (for example an empty water tank)
  are refused, and so is a second drink while the machine is busy.
- A machine in energy-saving mode is woken up by the command. If it ignores the
  first one while it wakes, the command is sent a second time; if it still does
  not start, press the button again.
- Use `button.press` in scripts and automations, or the action below to change
  single parameters of the recipe.

### Brew with options

The action **Brew with options** (`jura_wifi.brew`) brews a drink with single
parameters of its recipe changed, for this drink only. Its target is a **brew
button** of this integration; the drink is the one of the button. It needs the
*Brew buttons* option.

| Field | Meaning |
| --- | --- |
| `strength` | coffee strength, one of the levels the machine offers for the drink |
| `water_amount` | amount of water in ml |
| `temperature` | `low`, `normal` or `high` |
| `milk_time` | seconds of unfoamed milk |
| `milk_foam_time` | seconds of milk foam |
| `extra_shot` | `true` to request the native Extra Shot preselection |
| `ground_coffee` | `true` to brew from the ground coffee in the funnel instead of beans |
| `grinder_ratio` | on machines with two grinders: `"100_0"` (left only), `"75_25"`, `"50_50"`, `"25_75"` or `"0_100"` (right only), as far as the drink offers it |
| `milk_break` | seconds of pause between the milk and the coffee |
| `bypass` | ml of water that bypass the coffee, as for an Americano |
| `extraction` | `hot` (the recipe as it is) or `cold` (cold extraction, *cold brew*) |

All fields are optional. **Whatever is not given stays as stored on the
machine**, or comes from the factory recipe if the machine does not hand its recipe
out (see [Brewing](#brewing)). Only the parameters that the profile of the machine
defines for the drink are accepted, and only within the range, the step or the values it
declares (an espresso takes 15 to 80 ml in steps of 5, for example); anything
else is refused with a message that says what is allowed, before anything is
sent to the machine. The guards are those of the buttons: the machine has to be
online and idle and the drink must not be blocked by an alert. Extra Shot is
available only where the drink profile declares it. The action checks the
combination before connecting: for example, the Z10 EF545 offers Cold Brew and
Extra Shot separately, but not together. For `extra_shot` and
`milk_time`, omitted recipe parameters use the saved settings where the
machine provides them; otherwise the factory profile defaults apply.
Other preselections (double drinks, light brew, sweet foam, ...) are not
added by this action.

`extraction: cold` brews the drink with the **cold extraction** (*cold brew*)
preselection of the J.O.E. app; the rest of the recipe is as given, as stored on
the machine or from the factory recipe, as above.
It is accepted only for the drinks whose profile declares
cold brew, such as the coffee drinks of the Z10, and not together with
`temperature`. The machine setting *Brewing mode* does not apply to drinks that
are started remotely, so a cold drink needs this field. Machines with the newer
protocol (the Z10 of type EF1106 among them) get the cold brew as a flag next to
the recipe; older ones (EF545, ...) get it in place of the temperature. Both
encodings come from the J.O.E. app. The newer one was **verified on a real Z10
(INTB, EF1106)** on 2026-11-11: a latte macchiato with `extraction: cold` was
brewed cold, with the display of the machine in its cold brew colour. The older
one has **not been run on a real machine yet**.

`ground_coffee: true` brews the drink from **ground coffee** instead of beans.
**Fill the ground coffee into the funnel first.** The amount you fill in sets the
strength, so `strength` is refused together with it, and so is `grinder_ratio`,
because ground coffee needs no grinder; `temperature` and the other parameters of the
recipe can be changed as usual. What a machine does when it is started this way with
an empty funnel is not known yet.

- It is accepted only for the drinks whose profile declares ground coffee. The
  profile of the E8 of type EF1120, for example, declares it for none of them.
- Older machines get it as a strength of zero, those with the newer protocol as a
  flag next to the recipe. Some older ones (the E8 of type EF538 among them) declare
  it for the double drinks *2 Espressi* and *2 Coffee* as well, but have no strength
  for them. The command would be the same as for beans, so the action refuses it.
- Together with `extraction: cold` it is accepted only where the profile allows the
  two, such as the espresso and the coffee of the ENA 5. No bundled profile allows it
  with `extra_shot`.

`grinder_ratio` selects the **grinder** on machines with two of them. The first number
is the share of the left grinder in percent, the second that of the right one.

- It is accepted only for the drinks whose profile declares it, and only with the
  values given there: the J8 twin (EF1060) takes `"100_0"`, `"50_50"` and `"0_100"`,
  the GIGA 6 (EF566) `"75_25"` and `"25_75"` as well.
- **Keep the quotes in YAML.** Without them YAML reads `100_0` as the number 1000,
  which the action refuses.
- Without this field the drink gets the grinder of the stored or the factory recipe,
  see the warning in [Brewing](#brewing).
- The grind setting (how fine the beans are ground) cannot be changed with this action.

```yaml
action: jura_wifi.brew
target:
  entity_id: button.jura_e8_sds_brew_cappuccino
data:
  strength: 6
  water_amount: 60
  temperature: high
  milk_foam_time: 25
```

```yaml
action: jura_wifi.brew
target:
  entity_id: button.jura_z10_brew_coffee
data:
  extraction: cold
  water_amount: 70
```

```yaml
action: jura_wifi.brew
target:
  entity_id: button.jura_e8_inta_brew_coffee
data:
  ground_coffee: true
  temperature: high
```

```yaml
action: jura_wifi.brew
target:
  entity_id: button.jura_j8_twin_ea_brew_espresso
data:
  grinder_ratio: "0_100"
```

The entity ID depends on the name of your device. On real machines the action has
been run with `extraction: cold` (a Z10 of type EF1106), with `extra_shot` and
`milk_time` (a Z10 of type EF545) and with `grinder_ratio` (a J8 twin of type EF1060,
for an espresso). The command that `ground_coffee` sends has been run on an E8 of
type EF538, for a coffee. The other fields have not been run on a real machine yet,
see [Status](#status).

### Maintenance programs

A press **starts** the program (cleaning, descaling, filter change, milk system
rinse, milk system cleaning, as far as your model has them). The machine then
leads you through it **on its display** and waits there for what it needs: empty
the drip tray, insert the tablet, confirm. Home Assistant does not confirm
anything on its own.

Cleaning and descaling take a long time and need the tablet or the descaler to
be at hand, and a program should be run to its end. They only make sense when
you are at the machine. The status sensor shows `maintenance` while one runs.

The **coffee system rinse** (*Rinse coffee system*) is the simple one: it needs
no tablet and no confirmation. It starts at once and runs for about a minute with
water coming out of the coffee spout, so put a cup or the drip tray under it
first. The machine counts it in *Coffee system rinses performed*. The machine
profile of the E8 does not list this program (only the GIGA 6 profiles do), but a
real E8 (SDS) runs it when it gets the command of the J.O.E. app; the button is
therefore offered for every machine. A machine that does not know the command
reports a failed start.

### Cancel

The cancel button sends the cancel command of the J.O.E. app: it stops the drink
that is running or the current step of a maintenance program. It is available
while the machine is busy, which is when it is needed.

## Machine settings

The option **Machine settings** (off by default) adds entities for the settings
that the profile of your machine declares. The E8 (SDS) declares six: water
hardness (1 to 30), switch-off time (15 minutes to 9 hours), units (ml or oz),
language (11 languages), brewing mode (ask, classic, light, sweet) and quality
assistant (on or off). They are numbers, selects and a switch in the
configuration section of the device; a machine gets only the settings its
profile declares.

- The values are **read from the machine** at the first poll, then about every
  10 minutes while the machine is on, and after every change. They are not read
  with every poll. A change made at the display of the machine or in the J.O.E.
  app shows up at the next read.
- A change is **written** to the machine with its checksummed setting command,
  and the value that the machine stores is read back and shown. It needs the
  machine to be **on and idle**: while it is brewing, running a program or
  showing its menu Home Assistant refuses the change and says why.
- The values are not kept over a restart. While the machine is off the entities
  are unavailable.
- Reading and writing the settings works on a real E8: the switch-off time was
  changed from 1 hour to 4 hours, and the machine still reported 4 hours when it
  was read again after a restart of Home Assistant. The other settings are written
  with the same command, see [Status](#status). Try a change that is easy to undo
  first and look at the display of the machine.

### No front panel lock

Up to 0.5.2 *Machine settings* also added a switch **Front panel lock**. It sent
the two commands that the profile of the E8 calls *Remote Screen* and *Release
Keys*. On a real E8 the machine accepted the command, but its keys stayed usable
and it never reported the alerts *keys locked* or *remote screen*, so the switch
went back to off at the next poll. The profile lists the two commands as the first
and the last step of reading the statistics of the machine. That looks like a short
hold while the J.O.E. app reads the counters, not like a lasting lock (an
interpretation of the profile, not verified). 0.5.3 removed the switch, and the
update removes its entity from Home Assistant. The binary sensors *keys locked* and
*remote screen active* stay.

## Dashboard card

The compact maintenance card was made by
[@laurensdehoorne](https://github.com/laurensdehoorne) and comes from
[PR #10](https://github.com/dominikgysin/HomeAssistant-Jura-WiFi-Integration/pull/10).
It is part of the integration since 0.8.0, which loads it automatically. **After
installing or updating the integration and restarting Home Assistant, reload the
browser or restart the app** to see the card.

Edit a dashboard and search for **JURA** under *Add card*, or add it in YAML:

```yaml
type: custom:jura-card
# Set the device ID when using more than one machine.
# device: 0123456789abcdef0123456789abcdef
```

- The **header** shows the machine, its connection and its status, and opens the
  device page.
- The **tiles** show the milk system, descaling, the filter and cleaning, and open the
  related entity. If the machine reports nothing about descaling, the filter or
  cleaning, that tile is left out. The milk system has no percentage, and its tile
  shows a dash while its state is not known.
- The sensor **filter wear** is disabled by default. Without it, the filter tile shows
  only *OK*, *Recommended* or *Due now*; enable the sensor to see the percentage.
- **Active alerts**, such as an empty water tank, appear below the tiles and open the
  related entity.
- The card follows the language of the user and the theme; Swiss German uses the
  German texts.

The card was tested with the installed v0.8.0b9 on Home Assistant 2026.12.4 with a real
E8 (EF1120) on 2027-01-02. The integration was installed through HACS (Marketplace), and
after a restart it loaded the card, which was in the card picker with a preview. The
card was checked in the light and the dark theme, at phone, tablet and desktop width.
With the live values of this machine, status, milk system, descaling and cleaning were
right, and there was no filter tile, because the machine reports no value for it. A real
alert for the empty water tank appeared on the card. An offline machine and the other
alerts were checked with **simulated states only**.

## Examples

### Brews per day

The total of the machine (and every counter of a drink) is a
`total_increasing` sensor, which the
[Utility Meter](https://www.home-assistant.io/integrations/utility_meter/) takes
as its source. In `configuration.yaml`, or as a helper in the user interface:

```yaml
utility_meter:
  jura_brews_per_day:
    name: Brews per day
    source: sensor.jura_e8_sds_total_brews
    cycle: daily
```

The machine counts a double drink twice in its total. The counters of single
drinks work the same way, for example `sensor.jura_e8_sds_espresso_count`.

### Notifications

Replace `notify.mobile_app_your_phone` by your notification service and the
entity IDs by those of your device.

```yaml
automation:
  - alias: Coffee machine - water tank empty
    triggers:
      - trigger: state
        entity_id: binary_sensor.jura_e8_sds_water_tank_empty
        to: "on"
        for: "00:01:00"
    actions:
      - action: notify.mobile_app_your_phone
        data:
          title: Coffee machine
          message: The water tank is empty.

  - alias: Coffee machine - grounds container full
    triggers:
      - trigger: state
        entity_id: binary_sensor.jura_e8_sds_grounds_container_full
        to: "on"
        for: "00:01:00"
    actions:
      - action: notify.mobile_app_your_phone
        data:
          title: Coffee machine
          message: The grounds container is full.

  - alias: Coffee machine - cleaning due
    triggers:
      - trigger: state
        entity_id: binary_sensor.jura_e8_sds_cleaning_recommended
        to: "on"
    actions:
      - action: notify.mobile_app_your_phone
        data:
          title: Coffee machine
          message: The machine should be cleaned soon.
```

The *recommended* sensor turns on first (at 80 % on the E8); the *due* sensor
(`binary_sensor.jura_e8_sds_cleaning_due`) follows when the machine itself asks
for the cleaning. The same works for descaling and the filter change.

## Options

*Settings → Devices & services → JURA Wi-Fi Connect → Configure*

- **Update interval** (30 to 900 s, default 60). One session with the dongle
  takes about 1.5 s. While the machine reports an activity (brewing, a
  maintenance program, its menu, busy) it is polled every 15 s instead, so that
  the status does not linger after the drink is done; the pause between two
  sessions still applies. A shorter interval than 15 s is kept as it is.
- **Brew buttons**, **Maintenance buttons** and **Machine settings** (all off by
  default), see [Controls](#controls) and [Machine settings](#machine-settings).
  Switching one off removes its entities again. The same options are asked once
  at the setup.

## Things to know

- The dongle accepts **one connection at a time**. While Home Assistant polls
  (about 1.5 s per minute, more often while the machine is active) the J.O.E.
  app may fail to connect; just retry. A session opened right after another one
  is rejected by the dongle, so the integration waits at least 10 s between
  sessions.
- With the machine **switched off** the dongle is unreachable: the status shows
  `offline`. **Energy-saving mode** is fine, the dongle stays reachable and a
  brew wakes the machine up. When the E8 was switched off **before its
  switch-off time had run out**, the status was `switching_off` for about 16
  minutes before the dongle disappeared (once after a rinse of its own, shown as
  `maintenance`). When it **switched itself off** after its switch-off time, it
  went straight to `offline`.
- Home Assistant **remembers the last counters and maintenance values** that the
  machine reported, and the time it was last seen, and shows them after a restart
  while the machine is switched off, instead of *unknown*. The machine stays the
  only source: nothing is counted in Home Assistant, and the entities still show
  the machine as offline (status `offline` with its attribute `last_seen`,
  connection off, alerts unavailable). The values are written a few minutes after
  a poll and when the integration is unloaded, and are removed with the
  integration.
- Only a wrong hash or a wrong PIN, which means the dongle does not know the
  pairing any more, asks you to pair again. A machine that aborts or rejects a
  connection for another reason is treated like an unreachable machine and
  polled again.
- The log (level info) says once when the machine becomes unreachable and once
  when it is reachable again.
- **Enabling or disabling an entity reloads the integration.** Home Assistant does
  that about 30 seconds after the change (core behaviour, not specific to this
  integration), and saving the options reloads it as well. All entities of the
  machine are `unavailable` for a few seconds meanwhile (2 to 14 s measured).
- While the machine **brews, runs a maintenance program or shows its
  programming menu** it does not send its status, only what it is doing. The
  status then shows `brewing`, `maintenance` or `programming`, all other
  entities keep the values of the last full poll, and the buttons refuse to
  start something else (the cancel button still works).
- **A short drink or rinse may not show in the status.** While the machine is
  idle it is polled at the update interval, and every 15 s only once it was seen
  busy, so what starts and ends between two polls never shows as `brewing` or
  `maintenance`. The counters are always right, because the machine keeps them:
  build automations on a change of the total, of a drink counter or of a
  maintenance counter rather than on the status. A shorter update interval (30 s
  at least) narrows the gap, but it occupies the dongle more often, and the
  J.O.E. app gets through less often.
- The **last pressed time of a button** is lost when Home Assistant restarts
  while the machine is off: Home Assistant restores the state of a button only if
  it was not *unavailable*, and the buttons are unavailable while the machine is
  off.
- **Pairing is refused?** Leave the settings menu on the machine, close the
  J.O.E. app and try again. Home Assistant tells you when it sees that the
  machine is in its menu or busy; the reason of a refusal is also in the log.
- If the dongle gets a new IP address, use *Reconfigure* on the integration.
- **Entries from older versions** (set up with 0.1.0) lack the article number,
  the firmware and the serial number. Where the UDP discovery reaches the dongle
  they are filled in as soon as the machine is reachable, which also shows
  firmware, model ID and serial number on the device. Where it does not,
  *Reconfigure* has an optional **article number** field. It has to belong to the
  model that is set up: the machine type decides which profile is used and is
  never changed silently. To change it, set the machine up again.
- The **serial number** is the one on the type plate: the production date
  (YYYYMMDD) followed by the machine number with six digits, both from the UDP
  discovery reply. It identifies the entry where it is known (instead of the IP
  address) and is shown on the device. 0.5.0 and 0.5.1 took another field of the
  reply for it; 0.5.2 drops that number when it is installed and fills in the
  right one as soon as the dongle answers the discovery, with nothing to do for
  you. The identifiers of the device and of all entities stay as they were, so
  nothing is lost on an update.
- If the machine forgets the pairing (for example after a dongle reset) Home
  Assistant asks to pair again.
- The **logo** needs Home Assistant 2026.3 or newer; older versions show the
  grey "icon not available" placeholder for every custom integration. The
  browser keeps brand images for up to a day: if the placeholder is still there
  after an update, reload the page once or twice (the image is refreshed in the
  background) or clear the site data of Home Assistant in the browser.
- **HACS 2.0.5 and older show the grey placeholder** instead of the logo on Home
  Assistant before 2026.11, in their list and in the update entry (Settings →
  Updates). They still ask the old brands server for the icon, which no longer
  takes custom integrations since Home Assistant 2026.3
  ([hacs/integration#5171](https://github.com/hacs/integration/issues/5171)).
  The logo is shipped correctly: the pages of Home Assistant (integration, device)
  show it. On Home Assistant 2026.11 the update entry of the Marketplace takes the
  icon from Home Assistant (`/api/brands/integration/jura_wifi/icon.png`), which
  serves the logo of this integration, so the logo shows there.
- Debug logging: `logger: logs: custom_components.jura_wifi: debug` and
  `jura_connect: debug`. Diagnostics downloads contain the state of the
  coordinator, the versions of the integration and the library, the profile of the
  machine and the result of the last request for a stored recipe, and redact
  the address, the credentials, the serial number and
  the area.

## Development

```
pip install -r requirements_test.txt   # current Home Assistant needs Python 3.14
pytest
ruff check . && ruff format --check .
```

The Home Assistant test plugin needs a POSIX system (Linux, macOS, WSL or a dev
container). The tests include end-to-end runs against the dongle simulator of
the `jura-connect` library: real protocol over TCP on the loopback address.

The brand images in `custom_components/jura_wifi/brand` are drawn by
`scripts/make_brand_images.py` (needs Pillow). The README points to the icon by
its absolute address and avoids `<picture>`, because HACS shows relative images
broken and `<picture>` as text.

The workflows in `.github/workflows` check the repository with
[hassfest](https://developers.home-assistant.io/blog/2020/04/16/hassfest/) and the
[HACS action](https://hacs.xyz/docs/publish/action) on every push and every
night. HACS requires both to pass, without ignored checks, before it takes an
integration into its default list, so keep them green.

## Releases

The versions follow [Semantic Versioning](https://semver.org/) and every change
is listed in the [changelog](https://github.com/dominikgysin/HomeAssistant-Jura-WiFi-Integration/blob/main/CHANGELOG.md). HACS offers the latest
[GitHub release](https://github.com/dominikgysin/HomeAssistant-Jura-WiFi-Integration/releases),
so a change reaches the users when it is released, not when it is pushed.

To make a release:

1. Move the entries under *Unreleased* in `CHANGELOG.md` into a new section
   `## [x.y.z] - date` and add its link at the bottom.
2. Set the same version in `custom_components/jura_wifi/manifest.json` and in
   `pyproject.toml`. A test fails if these and the changelog differ.
3. Commit and push to `main`.
4. Create the release from the text of the changelog:

   ```
   python scripts/release_notes.py x.y.z | gh release create vx.y.z --target main --title vx.y.z --notes-file -
   ```

   Create the release only after the workflows of that commit have passed.

## License

[MIT](https://github.com/dominikgysin/HomeAssistant-Jura-WiFi-Integration/blob/main/LICENSE).

## Credits

Protocol and machine profiles by the `jura-connect` project, which in turn
derives them from the J.O.E. app. JURA and J.O.E. are trademarks of JURA
Elektroapparate AG.
