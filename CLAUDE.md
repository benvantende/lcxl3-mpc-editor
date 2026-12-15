# Notes for Claude

Context for working on this repository. The user-facing documentation is in `README.md` and `docs/user-guide.md`; what is known about the controller's protocol is in `docs/protocol-notes.md`. Read those before changing behaviour.

## What this is

A single-file, dependency-free browser editor (`xl3mode.html`) for Novation Launch Control XL 3 custom modes, used with an Akai MPC Live III. The owner runs it in Chrome on a Chromebook (default window about 1200 px wide) and on a Linux PC.

## Working on the code

- Edit `src/editor.html`. Never edit `xl3mode.html` by hand: it is built.
- Web app: `node tools/build-site.mjs` builds `site/` (index.html, manifest, icons, `sw.js` named after the build stamp). The "Web app" workflow publishes it on GitHub Pages (https://benvantende.github.io/xl3mode/) after every push to main that touches the editor. The page detects the web app with `WEBAPP` (http/https, not the hosted artifact): service worker, update card, auto-connect when MIDI is already allowed.
- Build: `node tools/build.mjs`. Every build stamps the version (`version YYYY-MM-DD HH:MM`) into the tooltip of the info icon next to the title; the owner uses it to check which copy they have.
- Test: `node --test` (Node 18+, no packages). Commit `src/editor.html` and the rebuilt `xl3mode.html` together.
- The code between `/*CORE-START*/` and `/*CORE-END*/` must stay free of the page (`document`, `window`), so the tests and the build can run it under Node.
- Icons: `<script id="icons">` is the owner's shared Lucide set (`icon(name)`, `hydrateIcons()`), copied in by `sync-icons.sh` in the owner's Claude folder: never edit it here; a new shape goes into that master first. The build fills `<meta name="app-version">` from `__VERSION__`.
- MIDI: `<script id="midi-core">` is the owner's shared `midi-core.js` (`MidiCore`, `createPacer`, …), copied in by `sync-midi.sh` in the owner's Claude folder: never edit it here. The LCXL3 port choice and slot traffic sit between `/*MIDI-START*/` and `/*MIDI-END*/`, also free of the page; `tests/midi.test.mjs` runs them against a virtual controller.
- No frameworks, no npm packages, no external scripts. The only external resource is the Google Fonts stylesheet, with system fonts as fallback (also offline). The web app adds `manifest.webmanifest`, `icons/` and `sw.js` next to the page; a local file works without them.
- Check the layout at 1200 px wide with a scrollbar (about 1185 px of page): the controller area must not scroll sideways. Three columns need at least 1122 px; below 1120 px the mode list moves above.

## Testing without the controller

There is no hardware here. To test the MIDI side, open `xl3mode.html` in headless Chrome and replace `navigator.requestMIDIAccess` before clicking Connect with a fake that:

- offers a main port and a DAW port (for example "LCXL3 1 MIDI" and "LCXL3 1 DAW");
- answers a read (`… 40 <half> <slot> F7`) with that half, command byte `10`;
- acknowledges a write (`… 45 <half> <slot> …`) with `… 15 <half> …`, but only for the active slot;
- tracks the active mode from `B6 1E <v>` on the DAW port and answers `B7 1E 00` with `B6 1E <active>`.

Real behaviour can still differ: say so, and ask the owner to try it on the hardware.

## Third-party content

The owner has a personal MPC example set (from a third-party "MidiMap Files" download, licence unknown) and MPC projects. They must never be committed. Keep them in `example/` (ignored by git) and embed them only in a personal build:

```sh
node tools/build.mjs --example example/syx --project example/project.xpj --out my-xl3mode.html
```

## Conventions the owner has asked for

- Brand: logo mark + word mark **xl3mode** ("xl3" in the accent colour, Montserrat), then "LCXL3 Mode Editor" as tagline, top left. Logo mark: `brand/logo-mark.svg` (house style: dark tile, light shapes, one in the brand colour), with a copy inline in the header. Word mark: `brand/word-mark.svg`, made by `sh brand/make-brand.sh`.
- Status messages come in with a small glow, stay calm gold for a few seconds, then fade to a quiet colour that stays readable (errors stay a soft red).

- Say "mode", not "page" (the controller's Page buttons are the exception).
- Control captions read `CC13·CH01`: no spaces, two-digit numbers.
- A set always has exactly 15 modes plus a read-only "Mode 16 [Default]". There is "Clear mode", no "Remove".
- Anything that replaces the whole set asks for confirmation first, with Cancel as the default.
- Icon-only buttons get a hover text (`title`) and an `aria-label`. Hover texts are set with `title`; the page shows them in its own tooltip card (rose left edge, `--tip: #ff5c8a`, like the owner's xd500 and 12card apps; the update card shares it; the owner's manual build takes its colours from `--tip`), never as the browser's tooltip.
- Every change to the editor also updates `docs/user-guide.md` and `README.md` where they describe it, and `CHANGELOG.md`.
- Don't send files to the owner in the chat (no file cards for the source, builds, tests or docs). Deliver changes through git: commit and push to main without asking (this repo only: the owner runs the web app from GitHub Pages on another machine, so a push is how a change reaches him), and the owner pulls. Only write into the owner's folders where a tool can do it without sending the files to the chat.

## Known facts and open ideas

- Writes are only accepted for the controller's active slot; the editor switches slots before writing.
- A mode's Output Port (USB / DIN 1 / DIN 2 / All) and the rest of its routing (Merge, Merge filter, Merge out) are not in the mode data and have no MIDI message (Novation Components can't set them either); the owner didn't want a record of them in the editor. The controller's global settings (hold Track < >) are feature controls on the DAW port (CC 100 Global MIDI channel, 120 MIDI Thru, 121 encoder curve, 111 LED, 112 screen brightness, 113 display timeout; asked for with `B7 cc 00`, answered `B6 cc v`; confirmed on the hardware). The editor reads only the Global MIDI channel (`chOf`: controls set to Global) and the LED brightness (Wake), see `FEAT`; saved with the session as `settings`.
- Owner's wiring: USB to the computer, MIDI Out (DIN 1) to MPC MIDI In 1, MPC MIDI Out A to MIDI In, Out 2/Thru to an OP-Z. Every mode stays on Output Port **All**: with DIN 1 the MPC works but the editor gets no live values over USB (this looked like a fault once). Devices are kept apart by MIDI channel; MIDI Thru off; Merge off.
- The MPC does not send changed values back out over MIDI. Loading an `.xpj` sends the values saved in it to the controller instead.
- Parked: editing MPC MIDI Learn assignments in the `.xpj` (only worth it for bulk changes such as keeping CC changes in step, copying pad assignments, or repairs).
- Releases: add a section to `CHANGELOG.md`, then run the Release workflow (Actions tab, Run workflow, version such as `1.1.0`) or push a tag such as `v1.1.0`. It tests, and publishes the release with `xl3mode.html` attached and that section as notes. Pushing tags from a Claude session on claude.ai was refused; ask the owner to run the workflow instead.
