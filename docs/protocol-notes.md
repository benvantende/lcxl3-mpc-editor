# Protocol notes

Novation has not published the custom mode protocol of the Launch Control XL 3. This is what the editor relies on, from the projects credited in the README and from testing with a controller on firmware current in November 2026. Treat it as observed behaviour, not a specification.

## Ports

The controller shows two USB MIDI ports (plus its DIN sockets, when used as an interface):

- **Main MIDI port:** custom mode data (SysEx) and the controls' CC messages.
- **DAW port:** mode switching and mode reporting.

## Custom mode data (main port)

All messages start with `F0 00 20 29 02 15 05 00`.

| Action | Message | Answer |
|---|---|---|
| Read half of a slot | `… 40 <half> <slot> F7` | `… 10 <half> …` with that half's data |
| Write half of a slot | `… 45 <half> <slot> <data> F7` | `… 15 <half> …` |

- `<slot>` is 0–14 for modes 1–15. `<half>` is `00` (encoders) or `03` (faders and buttons).
- After the command bytes come `20 <length> <name>`, then records:
  - `40+n <id> <n bytes>`: a control. `<id>` is `10`–`27` for the encoders, `28`–`2F` for the faders, `30`–`3F` for the buttons. The first byte is the message type (`01` note, `02` CC, `03` program change, `05`/`06`/`0A` 14-bit and NRPN, `0C` keystroke; no bytes means off).
  - `60+n <id> <n bytes>`: that control's label.
  - Records below `40` hold mode settings. The editor keeps them unchanged.
- Answers trim trailing zero bytes from control records, so compare by meaning, not byte for byte.

**Writes only land on the active slot.** Writing a slot that is not the controller's current mode was not acknowledged in testing. The editor therefore switches the controller to each slot before writing it and back afterwards.

## Mode switching (DAW port)

| Purpose | Message |
|---|---|
| Enable reporting | `9F 0B 7F` |
| Switch to mode n | `B6 1E <v>` |
| Ask for the current mode | `B7 1E 00` |
| Report of the current mode | `B6 1E <v>` |

`<v>` is 6–9 for modes 1–4 and 18–29 for modes 5–16.

## Not in the mode data

- **Output Port** (USB, DIN 1, DIN 2, All) and the other per-mode settings from the controller's Shift + Mode menu: reading a slot after changing Output Port gave identical bytes. These stay on the controller. The settings records (below `40`) in 15 slots read back in November 2026 were the same in every slot apart from `00`, `01` and `02` in the second half (`00 03`, `01 1a`, `02 1a` in factory-named slots, zeros in slots written by the editor), which can't hold Merge, Merge filter or Output Port.
- **Mode 16 [Default]** cannot be read. According to the user guide it sends CC 13–36 (encoders), 5–12 (faders) and 37–52 (buttons) on channel 16.

## MPC projects

An MPC `.xpj` file is gzip-compressed JSON. MIDI Learn assignments are in `data.midiLearnSettings.controls`; each has a `mapping` (channel, CC as `data1`) and a `control` with its `targetData` and last value (`controlValue`, 0–1). The editor only reads these.

## Global settings (feature controls)

The programmer's reference guide lists the controller's global settings as feature controls on channel 7 of the DAW port. Set one with `B6 <cc> <v>`; ask for it with the same message on channel 8, `B7 <cc> 00`; answers (and confirmations) come back as `B6 <cc> <v>`. All of these are kept after a power cycle. The editor asks for the Global MIDI channel and the LED brightness on connect and follows changes reported by the controller; it doesn't set any of them (except the LED brightness for Sleep).

| Setting | CC | Values | Controller's 1–10 level |
|---|---|---|---|
| Global MIDI channel | 100 (`64`) | 0–15 = channel 1–16 | |
| MIDI Thru (DIN Out 2) | 120 (`78`) | off / on | sends 0 / 127, reads > 0 as on |
| Encoder curve | 121 (`79`) | Slow 0, Medium 1, Fast 2 | |
| LED brightness | 111 (`6F`) | 0–127 | level × 12.7 |
| Screen brightness | 112 (`70`) | 0–127 | level × 12.7 |
| Display timeout | 113 (`71`) | 0–99 tenths of a second | level × 10 |

How the controller's 1–10 levels map onto these ranges is not in the guide; the editor's mapping matched the controller's own Settings menu in testing (screen brightness 6, LED brightness 8, display timeout 10). The guide gives no feature control for the Custom Mode Fader pickup type (only a DAW-mode one, CC 70) and none for the per-mode routing. Novation Components (the online editor) has no Output Port setting either and only sends modes; it doesn't read them.

Confirmed on hardware (December 2026): asking on connect works; the controller answered Global MIDI channel, encoder curve, screen brightness and display timeout, and the values matched its menu.

## LED brightness (Sleep)

Novation's Launch Control XL 3 programmer's reference guide (version 1.0) lists the global LED brightness as feature control CC 111 (6Fh) on channel 7, sent to the DAW port: `B6 6F <0–127>`, 0 the minimum and 127 the maximum. It is non-volatile: the controller keeps it after a power cycle. Feature controls are enabled in standalone mode with `9F 0B 7F` (disable: `9F 0B 00`). The editor's Sleep button sends `9F 0B 7F` then `B6 6F 00`, and Wake sends `B6 6F 7F`. The Settings window's LED brightness (1–10) sends `B6 6F <n × 12.7, rounded>` (10 = 127), and Wake returns to that level. Confirmed on hardware: not yet.
