# Roadmap

One set of files per firmware repository, read by everything that shows or plays a Simple Touch firmware: Synthux Lab, this library, the designer and the uploader. Official and community firmwares follow the same route; only where they are listed differs.

Background, findings and the reasoning behind each step are in [notes.md](notes.md). Finished items are in the [Archive](#archive) at the end. Updated 2026-12-27.

## Where it stands

- **Library**: Official, Community and DIY wiring tabs. Officials (TouchBass, Touch FX, Touch String, Audrey II Touch, TouchBloop) come from `examples/*.json`, community firmwares from the Synthux directory or any public GitHub or Codeberg repository. It opens on the community cards: one per firmware, which opens with its video and sound. README view, creator themes, modes, Play, **Connect to Simple Touch** with the live drawing, **Upload to device…**.
- **Playable**: TouchVink and TouchPlaited, each from its own repository, sha256-pinned. TouchSpore and TouchPlaited over **Connect to Simple Touch** with the live link (TouchPlaited read-only from the page).
- **Web apps**: TouchSpore's, on its own GitHub Pages (exported 2026-11-09, look updated 2026-11-12). TouchPlaited's, as `/play/` on its site, in the site's own theme and built from this repository's `main` on every deploy (2026-11-13).
- **Designer**: modes, combos, per-layout style, fonts per part, OLED placement, **Open repository…**, README files in **Open file…**.
- **Guide**: step by step with a repository check and an **In detail** section per step. The about page describes the project in three parts.
- **Standard**: [SPEC.md](SPEC.md) and a JSON Schema for the label file. The live link is in simple-touch-web's README, in two levels: Follow and Control.
- **TouchPlaited**: the case study is finished (2026-11-14). Labels, faceplate, browser build, its own Play page and the Follow live link.
- **Synthux**: asked on Discord (2026-10-28; Fabio, Roey, Vlad). No answer yet.

## Waiting on Synthux

Their answers choose between the tracks below more than any code does. Questions still open:

1. How does Lab run a firmware: the real firmware as WebAssembly, a JS model, or recordings? Is its source public, and under what licence?
2. May the library link to Lab per firmware (a deep link such as `/touchbass` or `?fw=`), or embed it?
3. Would the official repos take small PRs: the `Setup()` / `Loop()` split, a browser-build workflow, a `simple-touch-labels.json`?
4. May the faceplate artwork (Touch FX, Touch String, …) sit in the firmware repos as SVG or PNG, and under what terms?
5. Fabio: is `simple-touch-manual/3` plus the library's extras acceptable as the shared label format, and who keeps the spec?

**Correction to send** with the follow-up: the `.wasm` can't be a release asset. GitHub release downloads send no CORS header, so no other site can load them (tested 2026-10-28, see notes). The build belongs on a branch of the repository (raw files) or on its Pages, as simple-touch-web's workflow already does.

While waiting, the DevTools check in notes.md (Synthux Lab) needs no answer from them.

## Next

In this order: the cards, then the rest of the library, then the guide with its recipes and template.

### Firmware cards

A card per community firmware, like the [directory's page](https://synthux-academy.github.io/community-instruments/), with more per card: a picture, a video or sound, the release, and Play / Open in Synthux Lab ↗ / Manual / **Upload to device…**. The creator's repository stays the source, so a card is never out of sync for long.

Where each piece comes from:

| Piece | Source |
|---|---|
| Name, author, description, repository | The directory entry (`projects.json`) |
| `firmware` block (asset pattern, hardware, bootloader) | The directory entry. Not copied into the label file. |
| Tags, videos, sounds, card image | A `listing` block in `simple-touch-labels.json`, filled in under **Library card** on the designer's Firmware tab |
| Release, `.bin`, browser build, labels by the creator | The repository itself |

```json
"listing": {
  "tags": ["Synth", "Ambient"],
  "image": "img/card.png",
  "video": [{ "src": "https://youtu.be/…", "text": "A first patch." }, { "src": "media/demo.mp4" }],
  "audio": [{ "src": "media/demo.mp3" }]
}
```

The card image, first that exists: `listing.image` (PNG, JPG or WebP at the panel's aspect ratio, under 500 KB), else the panel drawn in the creator's look with its faceplate, else the blank panel with the labels read from the README.

Loading, in three parts:

1. **Snapshot:** a GitHub Action in this repository writes `community-index.json` with what each card shows. It runs daily and by hand, and commits only when something changed. The page loads this one file first, so the list shows at once whatever its length.
2. **Refresh while read:** the page then reads each visible card's `simple-touch-labels.json` from the repository's raw files (not counted against GitHub's API limit) and updates a card that differs from the snapshot.
3. **On open:** the latest release through GitHub's API, as **Upload to device…** does now. One request per opened firmware stays under the 60 an hour allowed without signing in.

A creator's push can't start the Action (their repository would need a token for ours), so the refresh covers changes between snapshots.

`listing.audio` is a file in the repository (MP3, Ogg, WAV, M4A or FLAC, not stored with Git LFS) or an `https://` link. GitHub's raw files send `audio/mpeg`, byte ranges and a CORS header, so an `<audio>` element plays and seeks them (checked 2026-11-14).

- [ ] The card's picture with the creator's faceplate and labels, without a step by the creator. Now the designer's **Make from the drawing** saves it as `img/card.png` (480 px wide) for `listing.image`. Drawing it in the library would load every card's label file and faceplate, up to a few MB each, so it waits for a snapshot script that can make small pictures.
- [ ] More on an open card: Play and **Upload to device…** beside **Open the manual**.
- [ ] Refresh while read: a visible card reads its repository's label file and updates if it differs from the snapshot. The latest release is read when a firmware is opened.
- [ ] Try the designer's **Library card** section by hand: **Choose file…** for a video, a sound and a picture, **Make from the drawing**, the card under **In the library**, and the Repository kit's card and .zip. Seen in headless Edge: the fields filled from TouchSpore's label file and the card. The file pickers, **Make from the drawing** and the kit were not tried there.
- [ ] Walk through the designer's tour by hand, on desktop and on a phone: **Next**, **Back**, **Close**, Escape.
- [ ] Try the back button by hand: cards, open a card, **Open the manual**, back, forward, and **Library** in the header.
- [ ] Press play on a card's YouTube still, and play TouchPlaited's sound and TouchSpore's clip from their repositories, in a real browser.
- [ ] Tags: a creator can only see the spellings in the last snapshot. Decide whether the library needs a fixed list once more firmware has tags.

### Library

- [ ] Own drawings, by hand: Play with a firmware, a board over **Connect to Simple Touch**, a touch screen, Firefox and Safari. Then an SVG saved by Inkscape, Illustrator, Figma and Affinity.
- [ ] Own drawings: the library card still draws the blank panel. **Make from the drawing** saves a picture for it.
- [ ] Page to board, the light way: in **Connect to Simple Touch** a pad or knob on the page sends the control's own `midi` entry (`CC 20`, `note 36 ch 10`) to the board. Page only: no firmware change and no new key. A control without a `midi` entry sends nothing.
- [ ] `officials.json` (`id, label, repo, example, lab`) in place of the list in `core.js`. Read each official repo's own `simple-touch-labels.json` first, `examples/*.json` as the fallback. No official repository has a label file yet, so this shows nothing new until one does. `EXAMPLES` is read while both pages start, so they have to wait for the file.
- [ ] Firmware switcher in the player: `switchTo(doc)` = stop, set, start, keeping volume, input, lock scroll and full screen. Prev/next in full screen, swipe on a phone, `[` `]` on a keyboard, URL updated with `replaceState`. Preload the next build.
- [ ] Optional bare mode (`player.html?bare`): panel and switcher only, Lab style.
- [ ] Flash from an exported web app: TouchSpore's Pages, **Upload to device…**, on hardware.
- [ ] Check **Upload to device…** with a directory entry that has a `firmware` block. None has one yet (8 entries, 2026-11-14).
- [ ] Lab links (`embed: link-only` with a `url`) for the officials, once Synthux gives deep links and agrees.

### The shared standard

- [ ] Decide: the label file stays a description that needs no running firmware. Proposed:
  - `modes` stays one switch. A mode picked by a tapped pad (FM BleepBloop's P1, TouchPlaited's Recording) stays a `toggle` modifier, as SPEC.md says now.
  - What the board shows at a given moment is the live link's job. One optional `page` byte in the Live frame (0: none, n: the nth of `modifiers` then `combos`) keeps a layer's labels up after the pads are let go (TouchSpore's 2 s window) and follows a tapped mode. Specified in simple-touch-web's README, with no new key in the label file.
- [ ] Tapped combos: `modTypes` takes only single modifiers. The designer has no control for a combo, and the library drops the key.
- [ ] The library does not check `format`. Decide whether a file with another `format` is refused.
- [ ] Offer the format and route to Synthux (one example PR, TouchString), once they have answered.

### Runtime (simple-touch-web)

- [ ] Opt-in pin update: after a build that passes the smoke test, the workflow writes the new `wasm` name and `sha256` into the repository's `simple-touch-labels.json` and commits it. Off by default. A commit made with the workflow's own token starts no other workflow, so a Pages deploy that reads the label file needs its own trigger. Test before the push with a local build on the test bench (`?wasm=/<repo>/build-web/<target>.wasm`).
- [ ] OLED frames inside one pass: only a pass's last frame shows. Queue frames the way LEDs are queued if an animation needs it. No firmware needs it yet.
- [ ] Later: settings persistence through the page (`PersistentStorage` and a journal like TouchPlaited's backed by `localStorage`), as an additive export.

### Guide, recipes and template

The guide stays the route: what to do, in order, with checks. A recipe explains one feature in three parts side by side: the firmware snippet, the README table row, the JSON it becomes. The guide links to a recipe where it now stops at one sentence.

| Guide today | What it says | Recipe it links to |
|---|---|---|
| 1b Make the firmware | Start from TouchBass or Touch String | The template, and reading each control: knob, fader, pad, switch, LED |
| 1d A README, and "A README for any firmware" | A row per control, `P10 + S30`, a heading per mode | The README row of every recipe |
| 3a, line 1 and line 2 | One bullet | Pad as button |
| 3a, **Mod**, hold or tap | One bullet | Pad as modifier: held, and tapped (toggle) |
| 3a, **Held together** | One bullet | A combo of two or three pads |
| 3a, **Modes** | One bullet | Switch as play mode |
| 3a, **MIDI** column | One bullet | MIDI per control: in the firmware, the README and `midi` |
| 4a Setup and loop, 4b The workflow | Split `main()`, add the workflow | The browser build, already done in the template |
| 4c, "drives the OLED" tick | A tick box | OLED: the screen in the firmware, `"oled": true` and the `oled` placement |
| Not in the guide | | Fader or knob with pickup behind a modifier |
| Not in the guide | | Settings and presets: the `device` block and the CCs the firmware echoes |
| Not in the guide | | The live link, Follow level |

Stays in the guide with no recipe: set up (1a), the repository and release (1c, 1e), the directory entry and review (2), your look (3b), the repository kit (3c), approving a build (4c), the web app (5), after the merge (6).

- [ ] The template: a minimal libDaisy firmware for the Simple Touch, as a repository of its own. It reads every control and makes sound, with no layers. Read [SimpleTouchTemplate](https://github.com/chrisades/SimpleTouchTemplate) first, in case it already is that base. Until it exists, step 1b of the guide starts from TouchBass or Touch String.
  - Hardware: every control read (knobs S30–S35, faders S36 and S37, both switches), the user LED, the pressure-sensitive pads as Touch String reads them, audio in and out, and USB MIDI.
  - Repository: the `Setup()` / `Loop()` split, the browser build workflow, a release, a README with a controls table, a `simple-touch-labels.json`. It passes every check in the guide.
- [ ] The recipes in the table above, each a small firmware or a snippet on the template. Where they live (pages of this site, or the template repository's `examples/`) is open.
- [ ] The guide links to each recipe from the step in the table, and gets one line each for the three it doesn't mention.
- [ ] The combined example at the end of the recipes: a small polysynth with 3 voices (sine, saw, square) on DaisySP.
  - P03–P09: notes. P10 and P11: root note down and up.
  - Left switch (SW1): scale, minor / major / lydian. Right switch (SW2): octave.
  - S36 (left fader): output volume. S37 (right fader): filter.
  - S30: detune. S31, S32: attack, decay. S33, S34, S35: level of sine, saw and square.
  - P00 held + S30: reverb. P02 held + S35: delay. P01 is free.
- [ ] TouchVink (new firmware) and TouchPlaited (existing firmware) as the two full examples the recipes link to.
- [ ] Screenshots, one per screen. For the browser-build part: the workflow file, a green run on the Actions tab, the test bench, the designer's **Find builds in the repository** › **Use this build**, Save file, commit `simple-touch-labels.json`, Play in the library.
- [ ] The route for each way in: code it yourself, Plugdata, or hand it to an LLM, without tying the guide to one model or tool.

### Officials in the browser (after Synthux answers)

Fork first, branch `web-build`, never relaxing the own-repo rule silently. Order: TouchString, TouchBass, AudreyTouch, Touch FX (its `Application::loop()` needs one pass split out), TouchBloop.

1. Setup/Loop split, hardware build checked.
2. `node ../simple-touch-web/scripts/build.mjs ../<Official>`, fix gaps, smoke test (AudreyTouch's 32 MiB and Touch FX's 8 MiB SDRAM pools).
3. Upstream as separate small PRs: the split; the workflow; the label file.

If Lab turns out to have its own pipeline, offer the split PR alone, since any browser build needs it.

## In sync?

What can drift between the repos, and where it stands (2026-11-14):

| Piece | Now | Behind |
|---|---|---|
| simple-touch-web tags | `v1.4` newest, `v1` = `v1.4` | |
| Library `vendor/simple-touch-web/` | same as `v1.4` | |
| simple-touch-web `main` | `v1.4` plus the README's two levels of the live link | not pushed |
| `community-index.json` and `community-media/` | 8 firmware and 2 video stills, 2026-11-14 | the workflow runs daily at 04:17 UTC |
| TouchPlaited workflow | `@v1` | |
| TouchPlaited approved build | `8acf93d464ec` (v1.2) | built 2026-10-29; a newer build is on its `simple-touch-web` branch |
| TouchPlaited `/play/` | this repository's `main` at its last Pages deploy | a change to `player.html`'s `</head>` or `<body>` tag stops its site build |
| TouchVink workflow | `@v1` | its approved build is from the first `v1`. A push builds with `v1.4` and a new hash; the approved one stays pinned until it is re-approved |
| TouchSpore web app | exported 2026-11-12 | |
| Web apps exported before 2026-11-09 | their own copy of `core.js` | a label file saved since then shows there without ALL CAPS, turns, `fpDesktop`, `fpLabels`, `design.fonts` or label `style`, and draws a `-` box for a hidden control. No **Upload to device…** and only the **Pad labels** toggle in full screen. Export again to fix |

## Done when

- The library lists every official firmware (Play or Open in Lab) with the community list next to it.
- The full-screen player switches between TouchVink, TouchPlaited and at least one official without a reload.
- At least one official's browser build lives in Synthux's own repository, played from there with a pinned sha256.
- The label format has a written spec that Lab, the library and the uploader can all read.

## Archive

Finished items, newest first, and plans that changed.

### Done

**2026-12-27**
- Changed own drawings: they show up to 20 units outside the device, room for an outline around it.

**2026-12-26**
- Added own drawings to the designer: **Drawing** › **Own** shows an SVG with its layers named after the controls. Labels, Play and the live link follow the layers. Saved as `drawing`, with colours per theme in `panel.own`. Play was tried in headless Chromium with the mouse, without a firmware or a board.
- Added a drawing template with every layer in place, and a list of found and missing layers after an upload.
- Added **Pixel art** to a faceplate's placement: an image's pixels stay sharp. Saved as `fpStyle.pixel`.
- Added **Your own drawing** to the guide.

**2026-11-17**
- Added links to the library card: `listing.links`, up to 4 of `{url, text}` after the repository, which is always first. The small card shows the first two, the open card all of them, a manual lists them under **Sources**, and the downloaded manual under its title. A video link here is only a link. Filled in under **Library card › Links** in the designer. Seen in headless Edge: the designer's fields and card, and the library's preview manual. The library's own cards need the next snapshot.

**2026-11-15**
- Changed the cards on phones: the small card is hidden while it is open, and its row takes its place.
- Added an animation to an opening card: its row grows open and fades in. A row that replaces the last one in the same place only fades. Off with the system's reduced-motion setting.
- Changed the open card on phones: its name sits above the picture and breaks when it is too long. Fixed the line between the card and its row there.

**2026-11-14**
- Added a **Firmware** tab to the designer: name, description, repository, **Browser build** and **Library card** moved there. The Labels tab starts at **Modes**.
- Added a tour to the designer, behind the **i** beside the tabs: 9 steps through the tabs, the preview, the header rows, **Export** and **Publish**. `editor.html?tour` opens it. Seen in headless Edge. Its buttons were not pressed there.
- Changed the open card again: the card keeps its picture and name, faded, and its row repeats the card in full with a larger picture. Card and row share one outline.
- Added history for the cards: **Library** in the header returns to them, and the browser's back button goes from a manual to the cards and back. Not tried in a real browser.
- Changed `listing`: `video` and `audio` are lists of `{src, text}`, up to 6 each, with a description of up to 10 lines. One address as a string still reads. Added `tags` (up to 6). Tags that differ only in capitals or punctuation count as one.
- Changed the open card: the card stays in its place and is marked, and its videos and sounds open as a row under the card's own row. A click on the open card or its row no longer closes it. `?card=<id>` follows the open card.
- Added the **Tag** row above the cards, and tags on the cards.
- Added **Video and sound** under a community manual: the tags, videos and sounds of its label file.
- Changed the designer's **Library card**: tags with suggestions, rows for several videos and sounds with descriptions, **Choose file…** for a video too, **Make from the drawing** for the card image, and the card as the library draws it. The Repository kit shows the same card and lists the files the listing names.
- Added a link to the guide's step 4 under the designer's **Browser build** field.
- Fixed the library dropping `listing` from a label file read from a repository.
- Added media to the firmware repositories: TouchPlaited `media/Touchplaited_demo.mp3` with the tag Synth, TouchSpore `media/TouchSpore_webplayScreenrec.mp4` beside its YouTube video, with the tags Generative and Ambient.
- Added **Library card** to the designer's Labels tab: a video link, and a path or a chosen file for the sound and the card image. A chosen file stays in the browser, plays or shows there, and goes into the Repository kit at its path. `listing.video` also takes a file in the repository.
- Changed the library's home: it opens on the community cards. A click opens a card at the top with **Open the manual**, the video and the sound. `?card=<id>` opens one. Seen in headless Edge with test data: a landscape video, a Short and a sound file.
- Added `listing` to SPEC.md and the schema (`video`, `audio`, `image`). The designer keeps the block on **Save file**. The snapshot saves each YouTube still in `community-media/`, so the page asks YouTube for nothing before a play.
- Added the community cards: the Community tab opens on a card per firmware, with its picture, author, description, Play, live link, OLED, where the labels come from and the latest release. **All firmware** returns to them, and `?all` opens them. Seen in headless Edge at desktop width. Clicking a card was not tried there.
- Added `scripts/community-index.mjs`, the **Community index** workflow and `community-index.json`: a snapshot of the directory's 8 Simple Touch repositories for the cards. The workflow ran once by hand: green, and no commit when nothing changed.
- Settled `listing.audio`: a file in the repository or an `https://` link. GitHub's raw files play and seek in an `<audio>` element.
- Changed the guide's **Later** section: what a new firmware version needs, and how to move the approved browser build on, by hand or in the designer.
- Changed simple-touch-web's README: the live link in two levels, Follow (TouchPlaited) and Control (TouchSpore).
- Finished the TouchPlaited case study. Its items moved here from Next.

**2026-11-13**
- TouchPlaited: `"oled": true`, an `oled` placement (128 × 32, between S30 and S35) and MIDI per control and mode in its label file. Its site's `/play/` is `player.html` with the site's header, assembled by its `build-site.mjs` from a checkout of this repository. Played in the library on desktop and phone: boot film, OLED, LED blinks, MIDI in and out.
- Released simple-touch-web `v1.4` (a `device` block with only `live`). `v1` moved to `v1.4`.
- Added the live link to TouchPlaited: levers, pads, knobs and OLED in **Connect to Simple Touch**, read-only from the page. Checked on hardware on the test bench.
- Fixed a `device` block with only `live`: `parseDevice` dropped a block without settings or presets. The library hides the empty settings box.
- Released simple-touch-web `v1.3` (device source, live link, pad hits, vendored folders without warnings, the build finder in the build branch's README). `v1` moved to `v1.3`.
- Added SPEC.md and `schema/simple-touch-labels.schema.json`: what a firmware repository carries and the label file's format, linked from the about page and the guide.
- Added the directory's `firmware` block to **Upload to device…**: `asset_pattern` narrows the release's `.bin` files, and a `min_bootloader` newer than v6.4 adds a warning. Untested on a real entry: none has the block yet.
- Added the directory's optional `firmware` block to the guide (step 2b): `asset_pattern`, `hardware` and `min_bootloader`, checked against the directory's schema. The directory ignores it for now, and the designer leaves it out.
- Fixed the guide's Plugdata set up: it no longer asks for VS Code. It lists Plugdata and the compiler toolchain it installs, says hvcc translates a patch to C++ for the Daisy, and names what the compile needs (patch, abstractions in its folder, the `simple_touch.json` board file).

**2026-11-12**
- Added detailed steps to the guide: each step has an **In detail** section, folded, with commands and examples filled in from the repository at the top, or from TouchSpore while none is typed. Set up lists Git, the Daisy Toolchain, Python and VS Code per system.
- Added **Check** to the guide's repository field. The guide says when and where to open the directory pull request.
- Added **Open repository…** to the designer: any public GitHub or Codeberg repository, listed in the community directory or not. README files in **Open file…** fill in labels and modes.
- Changed the about page: the project only, in three parts. The route lives in the guide.
- Changed the page look and the designer's header (File, Export and Publish rows).

**2026-11-11**
- Added TouchBloop to the official firmware.
- Changed the library toolbar: Official, Community and DIY wiring tabs.

**2026-11-09**
- Added **Upload to device…** in the library and web app: pulls the latest release's `.bin`, warns when it needs the Daisy bootloader, checks the Daisy's mode and writes over WebUSB. Deployed `proxy/` and set `FIRMWARE_PROXY` in `flash.js`. Checked on hardware: TouchFX and TouchSpore (internal), the Daisy bootloader install, and firmwares that need the bootloader.
- Exported TouchSpore's web app to its `docs/` and GitHub Pages: manual, Play and USB upload.
- Added the live link to **Connect to Simple Touch** (simple-touch-web, 2026-11-08/09): a `device` block with `live`, the Live SysEx `F0 7D 53 54 01 …`, knobs both ways, pad hits on the drawing. TouchSpore sends it. Spec in simple-touch-web's README.
- Added held-together modifiers: `combos` next to `modifiers` (`"P10+P11"`, up to three controls), labels as `m_P10+P11`, sharing the four modifier colours.
- Added OLED place and shape, then per layout: `oled` is `{rows, phone, desktop}` (an older `{x, y, w, rows}` goes for both). The box follows the display's real rows, so a 128 × 32 is 4:1.
- Added per-layout style under Style: `design.names`, `design.caps` as `{phone, desktop}`, quarter turns (`r` in `offsets`), `fpDesktop`, `fpLabels`. Colours take alpha as `#rrggbbaa` (`resolveVars` can't nest `rgba()` brackets in a `var()` fallback).
- Added hiding a control (`"main":"-"`), fonts per part (`design.fonts`) and a style per extra label.
- Added full screen in **Connect to Simple Touch**, with Settings in place of Sound.
- Changed the full screen **Pad labels** toggle into one button: **All labels**, **No pad labels**, **Faceplate**, **No labels**.
- Fixed pads flashing together for 10 s after **▶ Play**: a CC out lights its control only when the value changes.
- Added A README for any firmware to the guide. Fixed the README reader for manuals in a second file.

**2026-10-29**
- Added `guide.html`: from "I have a repository" or "from scratch", libDaisy or Plugdata, through the directory pull request, labels, repository kit, browser build and own page.
- Added **Find builds in the repository** › **Use this build** to the designer, in place of copying the block from the run summary.
- Added modes to the format: `modes` next to `labels`, one switch, a name per position. Designer, library, web app and downloaded manual.
- TouchPlaited: labels, faceplate and the approved build committed to its repository.

**2026-10-28**
- Added import per mode: a README heading that names a switch position (`### Seq (SW2 Up)`) starts a mode section.
- TouchPlaited browser build on branch `browser-build` (85a9ca2): Setup/Loop split, ITCM copy and settings journal left out, `-DTEST` for stmlib. 465 KB, 148× real time headless. Hardware build checked after the split. Workflow `browser-build.yml` on `@v1`, first runs green.
- simple-touch-web `v1.1` (`CC_SOURCES`, `SIMPLE_TOUCH_WEB=1` for make) and `v1.2` (LED changes queued per pass, so TouchPlaited's blinks show while playing; right-click hold; QWERTY / AZERTY). `v1` moved to `v1.2`.

### Changed plans

- **Cards on the Official tab**: dropped 2026-11-14. The cards are for community firmware. The officials keep their list, and may get a card of their own later or stay with the official website.
- **TouchVink vs TouchPlaited comparison in notes.md and the about page**: dropped 2026-11-14 for recipes under Guide.
- **Full page to board for TouchPlaited** (`touch`, knob CCs, `hits`): dropped 2026-11-14. The page sends each control's `midi` entry instead, and the full link stays optional in the standard.
- **Front page in two sections**: done as tabs (2026-11-11). What is left is the card content, under Library.
- **Live labels SysEx sent by TouchPlaited first**: TouchSpore went first, with a `request` message and knob traffic on top of the planned bytes. TouchPlaited follows the same spec.
- **Labels for TouchPlaited from `editor.html?community=touchplaited`**: done through the repository kit (2026-10-29). The approved build went in without `"oled": true`, now under Next.
- **About page as the route for each way in**: the about page now describes the project only (2026-11-12), and the route lives in the guide. The open item moved to Guide.
- **In sync, 2026-10-28**: TouchPlaited had no approved build, and its v1.1 build (`00503220fe68`) had no LED blinks. Both settled on 2026-10-29.
