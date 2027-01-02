# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), the versions follow
[Semantic Versioning](https://semver.org/). While the major version is 0, a minor
version may change behaviour.

## [Unreleased]

### Added

- **Extra Shot** for the action *Brew with options* (`jura_wifi.brew`): the new
  field `extra_shot` brews the drink with the Extra Shot preselection of the J.O.E.
  app, for the drinks whose profile declares it; other drinks refuse it.
- **Milk duration** for the same action: the new field `milk_time` sets the seconds
  of unfoamed milk, for the drinks whose profile has this parameter and within the
  range it declares. The milk foam time (`milk_foam_time`) stays a field of its own.
- A combination of preselections that the profile of the machine does not allow,
  such as `extraction: cold` together with `extra_shot` on the Z10 (EF545), is
  refused with a message before the integration connects to the machine.
- Extra Shot, `milk_time` and the two together were confirmed on a real Z10 (EF545)
  by the contributor of the feature.
- **Ground coffee** for the same action: the new field `ground_coffee` brews the
  drink from the ground coffee in the funnel instead of beans, for the drinks whose
  profile declares it. `temperature` can be set together with it. `strength` is
  refused, because the amount of ground coffee sets the strength. The field is also
  refused for the double drinks of some machines (*2 Coffee* of the E8 EF538, for
  example), where the command would be the same as for beans.
- A user brewed a coffee from ground coffee on a real E8 (EF538) with the same
  preselection. The field itself, the other drinks and the machines with the newer
  protocol have not been tried on a real machine yet.
- **Grinder selection** for the same action, on machines with two grinders: the new
  field `grinder_ratio` takes the share of the left and the right grinder, from
  `"100_0"` (left only) to `"0_100"` (right only), for the drinks whose profile
  declares it and with the values given there. It is refused together with
  `ground_coffee`, which needs no grinder. In YAML the value needs its quotes.
- The field was run on a real J8 twin (EF1060): one espresso with `"100_0"` used the
  left grinder, one with `"0_100"` the right one. `"50_50"` and several other drinks
  were only run there with a change by the owner or a test build. Most other machines
  with two grinders have not been tried yet.

### Changed

- **A drink that gets the factory recipe is reported.** Not every machine hands out
  the recipes that are stored on it. The drink then gets the factory recipe of the
  machine profile, which happened without a word until now. It is a warning in the
  log now, not repeated for every drink, and the diagnostics show the result of the
  last request for a recipe (`last_recipe_read`). The report changes nothing about
  what is sent to the machine.
- **A stored grinder selection is used.** If a machine with two grinders hands out its
  recipes, a brew button, and the action without `grinder_ratio`, now take over the
  grinder that is stored for the drink. Until now they always used the one of the
  factory recipe. It is not known yet which machines with two grinders do hand them
  out; the J8 twin (EF1060) does not. The README warns about what this means with
  decaf in one of the hoppers.
- The README and the texts of the setup, the options and the action
  *Brew with options* no longer promise the stored recipe on every machine. The
  README lists what is known: the E8 (EF1120) hands its recipes out, the S8 EB
  (EF1091), the Z10 (EF545) and the J8 twin (EF1060) do not.

## [0.8.0b9] - 2027-01-02

### Dashboard card test build

- Opt-in prerelease from `main` with the dashboard card added. v0.7.0 remains the
  stable release.
- **New:** the maintenance dashboard card (`custom:jura-card`) by
  [@laurensdehoorne](https://github.com/laurensdehoorne), from
  [PR #10](https://github.com/dominikgysin/HomeAssistant-Jura-WiFi-Integration/pull/10).
  It shows the status of the machine, the milk system, descaling, the filter,
  cleaning and the active alerts. It is the same card as in v0.8.0b3, now together
  with everything from v0.8.0b8. The other features from PR #10 are not included.
- The card was rendered on Home Assistant 2026.12.4 with the live values of a real E8
  (EF1120), at phone, tablet and desktop width in the light theme. Alerts and an
  offline machine were checked with simulated states only. The dark theme has not been
  checked, and loading the card from the installed v0.8.0b9 has not been tried on a
  real system yet.

### Also included, as in v0.8.0b8

- **Grinder selection:** `grinder_ratio` for the action `jura_wifi.brew` selects the
  grinder on machines with two of them, from `"100_0"` (left only) to `"0_100"` (right
  only). The owner of a J8 twin (EF1060) confirmed both for an espresso with v0.8.0b8
  ([#12](https://github.com/dominikgysin/HomeAssistant-Jura-WiFi-Integration/issues/12)).
- **Ground coffee:** `ground_coffee: true` for the same action brews from the ground
  coffee in the funnel. The field has not been run on a real machine yet.
- **Extra Shot and milk duration:** `extra_shot` and `milk_time` for the same action,
  confirmed on a Z10 (EF545).
- **Stored recipes:** not every machine hands them out. The S8 EB (EF1091), the Z10
  (EF545) and the J8 twin (EF1060) do not, so their drinks get the factory recipe, not
  what was adjusted at the display. This is the known issue of v0.8.0b3; it is now
  reported by a warning in the log. On machines with two grinders that do hand their
  recipes out, the brew buttons use the stored grinder selection.

## [0.8.0b8] - 2027-01-01

### Grinder selection test build

- Opt-in prerelease from `main`. v0.7.0 remains the stable release.
- **New:** `grinder_ratio` for the action `jura_wifi.brew` selects the grinder on
  machines with two of them, from `"100_0"` (left only) to `"0_100"` (right only).
  The field has not been run on a real machine yet.
- **Changed:** the brew buttons use the grinder selection stored on the machine, if
  it hands its recipes out. On machines that do not, such as the J8 twin (EF1060),
  they use the grinder of the factory recipe, not the one selected at the display.
- Also included: everything from v0.8.0b7.
- **Not included:** the dashboard card from v0.8.0b3. Stay on that version if you
  use the card.

## [0.8.0b7] - 2026-12-31

### Ground coffee test build

- Opt-in prerelease from `main`. v0.7.0 remains the stable release.
- **New:** `ground_coffee: true` for the action `jura_wifi.brew` brews from the
  ground coffee in the funnel. The field has not been run on a real machine yet.
- Also included: Extra Shot and `milk_time` (confirmed on a Z10, EF545), and a log
  warning when a drink gets the factory recipe instead of the stored one.
- **Not included:** the dashboard card from v0.8.0b3. Stay on that version if you
  use the card.

## [0.7.0] - 2026-11-28

### Added

- **French translation** (`translations/fr.json`): the setup and options forms, the
  names of the entities and their states, the action *Brew with options* and the
  error messages. The checks of the translations cover French as well.
- **Italian translation** (`translations/it.json`), with the same scope as the
  French one. The checks of the translations cover Italian as well.
- **Swiss German translation** (`translations/gsw.json`), in Bernese dialect like
  the Swiss German of Home Assistant itself, with the same scope as the French one.
  The checks of the translations cover it as well, and the hint to leave the settings
  menu is now checked in every language. Together with German, French and Italian,
  the integration speaks all the national languages of Switzerland that Home
  Assistant offers; it has no Romansh.

### Changed

- README: below the required Home Assistant version, a line links the changelog and
  the release notes, which HACS and the Marketplace show when they offer an update.
- README: the introduction names the languages of the integration: English, German,
  French, Italian and Swiss German (Bernese).

## [0.6.0] - 2026-11-13

### Added

- **Cold extraction** for the action `jura_wifi.brew`: the new field `extraction`
  (`hot` or `cold`) brews a drink with the cold brew preselection of the J.O.E. app,
  for the drinks whose profile declares it (for example the coffee drinks of the Z10).
  The machine setting *Brewing mode* does not apply to drinks started remotely, so a
  Z10 brewed them hot. A cold drink takes no `temperature`; on machines of the old
  protocol the stored temperature is left out, as the cold brew takes its place. The
  encoding comes from the J.O.E. app. It was verified on a real Z10 (INTB, EF1106),
  which brewed a cold latte macchiato; the encoding of the old protocol has not been
  run on a real machine yet.

### Changed

- Ready for **Home Assistant 2026.11**: the area chosen in the setup is passed to the
  device info when it is created instead of being set on it afterwards. Since 2026.11
  `DeviceInfo` is a dataclass, and setting its keys afterwards only works through a
  compatibility layer. The behaviour stays the same, also on 2025.10.
- The manifest declares the category *appliances_cleaning.cooking*, the same as the
  core integration La Marzocco; the HACS action asked for a category.
- README: the installation from the default list of HACS, without a custom
  repository, and from the **Marketplace** that Home Assistant 2026.11 has built in.
  The status table and the notes now say that the action `jura_wifi.brew` has run on a
  real machine only with `extraction: cold`; that the E8 showed `switching_off` for
  about 16 minutes when it was switched off before its switch-off time had run out,
  but went straight to offline when it switched itself off; that 0.5.3 has run on
  Home Assistant 2026.11.1 without errors or warnings from the integration; and that
  the automated tests pass on 2026.11.1 too, with a local workaround for
  `pytest-homeassistant-custom-component`, which has no release for 2026.11 yet. The
  note on the logo says that the update entry of the Marketplace shows it.

## [0.5.3] - 2026-10-10

### Removed

- The switch **Front panel lock** that 0.5.0 added with *Machine settings*. On a real
  E8 the machine accepted the lock command, but its keys stayed usable and it never
  reported the alerts *keys locked* or *remote screen*, so the switch went back to off
  at the next poll. The profile of the E8 lists the two commands (*Remote Screen* and
  *Release Keys*) as the first and the last step of reading the statistics of the
  machine. That looks like a short hold while the J.O.E. app reads the counters, not
  like a lasting lock; this is an interpretation of the profile, not verified. The lock
  and release commands are gone as well, including the release while the machine is
  busy that 0.5.2 added, and the texts of the option no longer mention the lock.
- The existing entity is removed from the entity registry when the entry is set up,
  with *Machine settings* on or off, whether it is enabled or disabled, also while the
  machine is off. Nothing else is removed: the binary sensors *keys locked* and *remote
  screen active* stay. A dashboard card or an automation that used the switch has to
  be changed.

### Changed

- README: writing a setting has now been seen working on a real E8. The switch-off
  time was changed from 1 h to 4 h in Home Assistant, and the machine still reported
  4 h when it was read again after a restart of Home Assistant (the settings are not
  cached). The front panel lock is no longer listed among what has not been run on a
  real machine.

## [0.5.2] - 2026-10-10

### Fixed

- The **serial number** is now the one on the type plate of the machine: the
  production date (YYYYMMDD) followed by the machine number with six digits, both
  from the UDP discovery reply. 0.5.0 and 0.5.1 took another 16-bit field of the reply
  for it, which the library calls `serial_number` but which is not the number on the
  type plate. The composition was checked against the type plate of one E8.
- Entries of 0.5.0 and 0.5.1 are corrected without anything to do. The update drops
  the wrong number from the entry and from the device, and the entry is known by its
  IP address again, as before 0.5.0. As soon as the dongle answers the discovery
  (while the machine is on), the entry, its ID and the device get the serial number of
  the type plate. The identifiers of the device and the IDs of all entities do not
  depend on it and stay as they were, so no entity and no history is lost. The config
  entry moves to version 1.2, which 0.5.1 can still load.
- When the reply of the machine with the counters cannot be read, the total and the
  product counters keep their last values instead of becoming unknown, and the cache
  keeps them as well. The reason is logged at debug level. This was never seen on the
  real E8.

### Changed

- The **front panel lock** can be released whenever the machine answers, also while it
  brews or runs a program, for example a drink started in the J.O.E. app while the keys
  are locked. Locking still needs an idle machine. A busy machine does not report its
  alerts, so the switch shows the release until the machine is idle again. Like the
  lock itself, this has only been run against the simulator of the library.
- README: the status table tells what was seen working on the real E8 with 0.5.0 and
  0.5.1 and what has only been run against the simulator. The note on switching off
  no longer says that the E8 always counts down first: it was also seen going from
  energy saving straight to offline. New notes recommend automations on the counters
  rather than on the status `brewing` (a short drink can start and end between two
  polls), and explain that the last pressed time of a button is lost when Home
  Assistant restarts while the machine is off.

## [0.5.1] - 2026-10-10

### Removed

- The sensor **Last seen** that 0.5.0 added. It wrote a new state at every poll: on a
  real E8 that were 62 state changes an hour, about 1,500 a day, one per poll. It was
  the only entity that wrote continuously (every other entity changes only when
  something about the machine changes), and it filled the logbook and the activity
  card of the device. The entity is removed from the entity registry when the entry is
  set up, whether it is enabled or disabled, and nothing else is removed. A dashboard
  card or an automation that used it has to use the attribute below.

### Added

- The status sensor has the attribute `last_seen` while the machine is offline: the
  time of the last poll in which the machine answered (ISO 8601, UTC). It does not
  change while the machine stays offline, so it only changes together with the status.
  It is restored from the cache when Home Assistant restarts while the machine is
  switched off. While the machine is online or busy the attribute is not there. The
  time is still part of the diagnostics.
- README: a note that enabling or disabling an entity (Home Assistant reloads the
  integration about 30 seconds later, core behaviour) and saving the options reload
  the integration, and that all entities are unavailable for a few seconds meanwhile
  (2 to 14 s measured). The entity table describes the attribute.

## [0.5.0] - 2026-10-09

### Added

- **Machine settings** (option *Machine settings*, off by default, also asked in the
  setup). The settings that the machine profile declares become entities in the
  configuration section of the device. On the E8 these are the water hardness
  (number), the switch-off time, the units, the language and the brewing mode
  (selects) and the quality assistant (switch). The values are read from the machine
  at the first poll, every ten minutes and after each change, and written with the
  checksummed setting write of the library. A change needs the machine to be on and
  idle, and the value is read back from the machine. A machine that knows steps
  instead of 1 to 30 for the water hardness (ENA 4, E4, D4) gets a select for it, and
  a setting without a translation is named the way its profile names it.
- **Front panel lock** (switch, same option): locks the keys and the display of the
  machine with the lock and release commands of the J.O.E. app (`@TS:01`, `@TS:00`).
  The state follows the alerts `LockedKeys` and `RemoteScreen`. Only machines whose
  profile declares both commands get it.
- **Action `jura_wifi.brew`** (needs the brew buttons): brews the drink of a brew
  button with single parameters of its recipe changed for this drink only (strength,
  water amount, temperature, milk foam time, milk break, bypass). Only the parameters
  that the profile defines for the drink are accepted, within its range, step or
  items; anything else is refused with a translated message. What is not given stays
  as stored on the machine. The same guards as for the buttons apply: the machine has
  to be online and idle and the drink must not be blocked.
- The setup asks for the **area** (optional), the update interval, the brew buttons,
  the maintenance buttons and the machine settings before it creates the entry. The
  area is applied when the device is created, so that all of its entities get the
  same entity ID prefix, and is never applied again, so a later change of the area
  stays.
- Sensor **Last seen** (diagnostic): the time of the last poll that the machine
  answered. It survives a restart of Home Assistant.
- The values that the machine reported last (counters and maintenance values) are
  kept and shown after a restart of Home Assistant while the machine is switched off,
  instead of `unknown`. The entities still show the machine as offline, and nothing
  is counted by the integration: the machine stays the only source of every value.
- More binary sensors, for the alerts that the profile declares: system fill needed,
  tap open, front cover open and machine error (the alerts that block the machine);
  outlet missing, rear cover missing, water tank removal requested, ventilation
  closed, powder cover open, filter detected, keys locked and remote screen active
  (disabled by default). Plus *Cleaning*, *Descaling* and *Filter change recommended*,
  which turn on when the maintenance percent reaches the threshold that the profile
  declares (80 on the E8), like the J.O.E. app recommends it.
- Status **switching off**. The E8 counts down for about a quarter of an hour before
  it switches off and the status showed `busy` meanwhile (alert
  `switch_off_delay_active`).
- The reconfiguration offers an optional article number, for a machine whose dongle
  cannot be reached by UDP. It has to belong to the model that is set up: the machine
  type is never changed.
- Diagnostics: the state of the coordinator (last update, interval, failures in a
  row, online or offline since), the versions of the integration and of the library,
  the profile code and the settings read from the machine. The address, the
  credentials and now the serial number stay redacted.
- The serial number of the machine, as the discovery reports it, is shown on the
  device.

### Changed

- The poll interval is 15 seconds while the machine reports an activity (brewing, a
  maintenance program, its menu), and the configured interval otherwise. `brewing`
  and `maintenance` used to linger up to about 80 seconds after the drink was done.
  The pause of 10 seconds between two sessions with the dongle still applies.
- A config entry is identified by the serial number of the machine instead of the
  address of the dongle when the serial number is known. Entries of earlier versions
  get it when the machine answers the discovery. Device identifiers and entity IDs are
  unchanged, so nothing is lost on an update.
- Entries created by 0.1.0 to 0.4.1 get the article number, the firmware, the serial
  number and the source of the model from the discovery when it works, in the
  background once the machine answers. The device then shows the firmware and the
  article number as model ID. The machine type is never changed.
- Home Assistant logs at INFO, once per change, when the machine becomes unreachable
  and when it is reachable again. It used to be only visible at DEBUG.
- *Filter wear* is unavailable instead of unknown when the machine does not report
  the indicator, as the E8 does without a filter.

### Fixed

- A machine that refused a connection with a state other than a wrong credential or
  PIN (`ABORTED`, `REJECTED:<code>`) was treated like rejected credentials: Home
  Assistant stopped polling until the machine was paired again. Only `WRONG_HASH`
  and `WRONG_PIN` count as rejected credentials now; any other refusal is handled like
  an unreachable machine.
- The brew counters missed the products that the profile does not offer as a drink
  but that the machine counts: 2x Espresso, 2x Coffee and the powder product on the
  E8 (disabled by default). The counters of the drinks added up to less than the
  total.

## [0.4.1] - 2026-10-09

### Added

- MIT license.
- GitHub workflows that check the repository with hassfest and the HACS action
  on every push and every night. HACS requires both to pass before it takes an
  integration into its default list.

### Changed

- The manifest no longer lists `ifaddr`. Home Assistant itself requires it (the
  same version is installed with every Home Assistant), and hassfest rejects it in
  the manifest of a custom integration.

The behaviour of the integration is unchanged.

## [0.4.0] - 2026-10-09

### Added

- Button **Rinse coffee system** (option **Maintenance buttons**). The machine
  profile of the E8 does not list this program, only the GIGA 6 profiles do, but a
  real E8 (SDS) starts it with the command of the J.O.E. app (`@TG:22`): it
  acknowledges the command, rinses for about a minute while it reports its
  progress, and counts the rinse. The rinse asks for no confirmation and starts at
  once, so put a cup under the spout first. The status shows `maintenance` with
  the detail `coffee_rinse` meanwhile. The button is offered for every machine that
  has the maintenance buttons; a machine that does not know the command reports a
  failed start.

### Fixed

- The README shows its logo in HACS: the image has an absolute address now and
  the `<picture>` element, which HACS displays as text, is gone. The link to the
  changelog works in HACS as well.

## [0.3.0] - 2026-10-09

### Added

- Maintenance buttons (option **Maintenance buttons**): one button per
  maintenance program that the machine profile declares (cleaning, descaling,
  filter change, milk system rinse, milk system cleaning). Only the start is
  sent; the machine asks for the confirmations on its display. The buttons are in
  the configuration section of the device.
- Cancel button (the cancel command of the J.O.E. app) next to the brew or
  maintenance buttons. It also works while the machine is busy.
- Pairing recognizes a machine that is in its settings menu or busy, because it
  cannot show the connect prompt then, and says so. Every text that asks to pair
  tells to leave the settings menu first.
- Icon and logo (light and dark) in `custom_components/jura_wifi/brand`, shown by
  Home Assistant 2026.3 and newer, and the script that draws them.
- End-to-end tests against the dongle simulator of the `jura-connect` library.
- This changelog and tagged GitHub releases, so that HACS shows a version number
  instead of a commit hash.

### Changed

- Brew buttons use the recipe that is stored on the machine, as set at its
  display, instead of the factory recipe. It is read in the same session; a
  machine that does not hand out its recipes gets the factory recipe.
- The status shows what a button has started right away, and a poll follows a few
  seconds later.
- Buttons of an option that is switched off again are removed instead of staying
  behind as unavailable entities.
- The settings menu is recognized whatever the byte after its state looks like.

## [0.2.1] - 2026-10-09

### Added

- Status states `brewing`, `maintenance`, `programming` and `busy`, with the
  activity as attribute. The values of the last full poll stay, and the brew
  buttons refuse to start another drink meanwhile.
- Checks that the English and German translations and the icons stay in sync.

### Fixed

- A machine that brews, runs a maintenance program or sits in its menu is
  reported online instead of offline. It pushes progress frames instead of status
  frames, which used to count as failed polls.

## [0.2.0] - 2026-10-09

### Added

- The exact model is read from the machine after pairing: article number and
  firmware from the UDP discovery reply, like the J.O.E. app does. If the machine
  does not answer, the article number is asked for, and the list of all models is
  the last resort.
- Model sensor (diagnostic); the device shows model, model ID and firmware.
- The reason of a refused pairing is logged and shown in the retry form.

### Changed

- The setup form only asks for the IP address of the dongle.

## [0.1.0] - 2026-10-09

### Added

- First release: config flow with pairing, reauthentication and reconfiguration;
  status, problem and maintenance sensors and brew counters; opt-in brew buttons
  with the factory recipes; diagnostics; English and German translations.

[Unreleased]: https://github.com/dominikgysin/HomeAssistant-Jura-WiFi-Integration/compare/v0.8.0b9...HEAD
[0.8.0b9]: https://github.com/dominikgysin/HomeAssistant-Jura-WiFi-Integration/compare/v0.8.0b8...v0.8.0b9
[0.8.0b8]: https://github.com/dominikgysin/HomeAssistant-Jura-WiFi-Integration/compare/v0.8.0b7...v0.8.0b8
[0.8.0b7]: https://github.com/dominikgysin/HomeAssistant-Jura-WiFi-Integration/compare/v0.7.0...v0.8.0b7
[0.7.0]: https://github.com/dominikgysin/HomeAssistant-Jura-WiFi-Integration/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/dominikgysin/HomeAssistant-Jura-WiFi-Integration/compare/v0.5.3...v0.6.0
[0.5.3]: https://github.com/dominikgysin/HomeAssistant-Jura-WiFi-Integration/compare/v0.5.2...v0.5.3
[0.5.2]: https://github.com/dominikgysin/HomeAssistant-Jura-WiFi-Integration/compare/v0.5.1...v0.5.2
[0.5.1]: https://github.com/dominikgysin/HomeAssistant-Jura-WiFi-Integration/compare/v0.5.0...v0.5.1
[0.5.0]: https://github.com/dominikgysin/HomeAssistant-Jura-WiFi-Integration/compare/v0.4.1...v0.5.0
[0.4.1]: https://github.com/dominikgysin/HomeAssistant-Jura-WiFi-Integration/compare/v0.4.0...v0.4.1
[0.4.0]: https://github.com/dominikgysin/HomeAssistant-Jura-WiFi-Integration/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/dominikgysin/HomeAssistant-Jura-WiFi-Integration/compare/v0.2.1...v0.3.0
[0.2.1]: https://github.com/dominikgysin/HomeAssistant-Jura-WiFi-Integration/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/dominikgysin/HomeAssistant-Jura-WiFi-Integration/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/dominikgysin/HomeAssistant-Jura-WiFi-Integration/releases/tag/v0.1.0
