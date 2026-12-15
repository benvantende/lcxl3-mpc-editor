# Changelog

## Unreleased

- **Settings.** The gear next to Connect now opens one Settings window, in place of the modes, with every setting in cards: **Custom mode routing** (Merge, Merge filter, Merge out channel and Output Port for all 15 modes in one table, with **Copy routing to all 15 modes**), **Global MIDI & Thru**, **Controls & feel**, **Display & LEDs**, and **Editor & connection** (the MIDI port menus, Follow mode and Auto sleep, which were in the gear's floating panel). Each value is a small button: click for the next choice, Shift-click or right-click for the one before, the mouse wheel steps through. Gold marks a value that isn't the controller's default. Esc, the gear or **Back to the modes** closes it.
- Warnings for the rig: a routing row shows a warning sign when its Output Port leaves out USB (no live values in the editor) or the MIDI sockets (nothing reaches the MPC), or when MIDI Thru takes over DIN 2; the selected mode's warnings, and Merge's feedback-loop note, show under the table. MIDI Thru On shows its own warning.
- **Global settings come from the controller.** On connect, xl3mode asks the controller for its Global MIDI channel, MIDI Thru, encoder response, LED brightness, screen brightness and display timeout (feature controls CC 100, 120, 121, 111, 112, 113 on the DAW port) and fills in the cards; a change in xl3mode goes straight to the controller, and a change on the controller shows in xl3mode. The card badge says whether the values came from the controller. Confirmed on the hardware. While Sleep has the lights dimmed, LED brightness is read again when they wake.
- The routing (Merge, Merge filter, Merge out, Output Port) and Fader pickup have no MIDI message and aren't in the mode data, so Settings keeps them as a record. Everything is saved with the session.
- **Global MIDI channel:** controls set to Global use it in the side panel (MPC project and Q-Link look-up, live values) and when a project's values are sent. Before, the editor assumed channel 1. The channel menu says "Global (channel n, from Settings)", and the fader behaviour "Use the controller setting" shows the Fader pickup set in Settings.
- Wake (after Sleep) comes back to the LED brightness from Settings instead of full brightness.

## 1.4.0 — 2026-12-14

- **Minilogue XD names:** a control that sends a CC on channel 9 shows the Korg Minilogue XD parameter (from Korg's MIDI implementation, for example "Minilogue XD (Ch 9) · Cutoff") under "Minilogue XD (built-in map)". The project's MIDI Learn, Q-Links and OP-Z names come first. Only a name: nothing is sent for it.

## 1.3.0 — 2026-12-14

- **Q-Links in the side panel.** The editor reads the MPC's global MIDI Learn map (`.xmm`): load it with **Load MPC project** or drag it in, or let **Load the latest MPC project** find it in the folder (the active mapping, else the one with the most assignments). A control learned as a Q-Link shows **Q-Link 1–16**; with a project loaded also its Q-Link mode and what the Q-Link drives in Project mode (banks 1 and 2), for example "Q-Link 1 · Screen mode (Project bank 1: Master Out · Volume — 78)". The map is kept with the session. Order: project MIDI Learn, then Q-Link, then OP-Z names.
- Submix targets are marked, for example "Drums (Submix) · Send 1", as a track can have the same name. Inserts on returns now show their effect's name instead of "?".
- A control on Global CC 102 with nothing behind it says "Unassigned filler (CC 102)".
- `sync-mpc-projects.sh` writes the active mapping's name to `MPC projects/Midi Learn/active.txt`, for the editor.
- `sync-mpc-projects.sh` also copies your own MIDI Learn files (`.xmm`, from `MPC Documents/Midi Learn` on the MPC) into `MPC projects/Midi Learn`, only new or changed ones; the MPC's factory mappings are left alone. It also says which mapping the MPC has active (read from its settings, which are never copied).

## 1.2.0 — 2026-12-14

- Hover texts, the gear panel and the update card have a rose left edge (was white, and gold on the update card): xl3mode's own colour among the owner's apps.
- **Save and open remember the folder.** In Chrome and Edge, **Save this mode**, **Save all modes** and **Open modes** use the browser's own file dialog, which starts in the folder you used last for mode files (for example `Google Drive/LCXL3` on a Chromebook), also after closing the editor. You can choose the name and folder when saving, and opening a file from a folder makes it the starting place for the next save. Cancelling the dialog saves nothing and shows no error. Where the dialog is not available (other browsers), saving downloads the file as before.
- **OP-Z names:** a control that sends a CC on channel 5–8 shows the OP-Z track (5 Bass, 6 Lead, 7 Arp, 8 Chord) and parameter (CC 1–18, from Param 1 to Note Style) in the side panel, for example "OP-Z Bass (Ch 5) · Filter Cutoff". A loaded MPC project's assignment for the same channel and CC takes priority. Only a name: nothing is sent to the controller for it.
- Icons come from the owner's shared Lucide set (the same file as in the owner's other apps), and the page carries its version in `<meta name="app-version">` too. The icons look the same as before.
- Talking to the controller now uses the same MIDI core as the owner's other MIDI apps (built into the page, so the single file still works offline and as a local file). Requests to the controller wait their turn one at a time. When an MPC project is loaded, its values go to the controller paced (at most 4 every 10 ms) instead of in one burst, and the editor waits until the last one is out before it switches modes back. If the controller is unplugged while values are being sent, the editor now says so instead of staying busy.
- **Default settings** button next to Clear mode: copies the settings of Mode 16 [Default] into the selected mode on that mode's own channel (knobs CC 13–36, faders CC 5–12, buttons CC 37–52, Mode 16's LED colours; mode 11 gets channel 11), for example after clearing a mode.
- **Sleep** button next to the gear: dims all the controller's lights (its global LED brightness). Touching any knob, fader or button wakes them at full brightness, as does clicking the button again. It also sleeps by itself after 5 minutes without activity (a switch in the gear panel, on by default).
- **Clear mode** now really empties a mode: every control is set to Off (sends nothing, LEDs dark) and all labels go. Before, it reset the controls to the plain starting layout, which looked as if nothing happened on an already plain mode.
- The fader mark (where to put a fader to match the MPC project) now lies under the fader cap: the cap slides over it, and only the two arrows show beside it when it is in place.
- Status messages fade further: after a few seconds they settle to a quiet colour that stays readable.
- The Controller row and the controller buttons share one line. The buttons have short names (**Read all**, **Read slot**, **Send mode**, **Send all**, **Undo send**) with the full explanation in their hover text. The gear button opens a floating panel with the MIDI ports and the Follow mode checkbox (still ticked by default), so nothing in the page moves.
- **Full screen:** a new button at the right of the Controller row gives the mode list, the controls and the side panel the whole screen (the title bar, Controller row and message bar are hidden). Only the controls scroll, without a visible scrollbar; the mode list and side panel stay in place. Esc goes back.
- Browser dark modes (Chrome's automatic dark mode for websites, Dark Reader) no longer recolour the editor: it tells them it is dark already. They had changed the button edges and the logo.
- **Web app:** xl3mode is online at https://benvantende.github.io/xl3mode/ and can be installed as an app (own window, works offline). A new version shows "A new version of xl3mode is ready" with an **Update now** button. Online, the editor connects to the controller by itself when Chrome already allows MIDI; as a local file, the Connect button still pulses until clicked. The single file `xl3mode.html` stays available in the releases.
- The editor file is now called **`xl3mode.html`** (was `LCXL3.html`), and the repository is `benvantende/xl3mode`. Releases attach `xl3mode.html`.
- New name and brand: **xl3mode**. Logo mark and word mark top left, with "LCXL3 Mode Editor" next to them. The version moved into the tooltip of the info icon next to the title, to make room.
- Status messages are calmer: they come in with a small glow and settle to a softer colour that stays readable.
- Control labels are limited to 19 characters, the most the controller shows. The label under each control in the editor shows at most 19 characters too, as on the controller.
- The Connect button pulses softly until you click it, as a reminder to connect.
- New **Load the latest MPC project** button (refresh icon): loads the newest MPC project in a folder you choose once (the editor remembers it), then keeps watching that folder and loads each newer save by itself; the button is green while it watches. New script `sync-mpc-projects.sh` copies the MPC's projects into that folder over SSH, once or every 5 seconds with `--watch`, so a project saved on the MPC is one click away. "Load MPC project (.xpj)" opens in that folder too. Needs Chrome's folder access.
- Icon buttons use the same Lucide icon set as the xd500 and 12card apps, instead of text symbols.
- Header buttons sit a little closer together, so the extra buttons still fit a 1200 px window.

- Hover texts show in a tooltip card (raised, with a white left edge) instead of the browser's own tooltip, the same style as the owner's other apps. It stays inside the window and also appears on keyboard focus.

- Each control's value now sits in a fixed-size box, styled like the editor's input fields, so changing values no longer make the layout jump. At rest it shows one value (red when the controller differs from the MPC project); while you turn a control the value slides up to show the project's value underneath.

## 1.1.0 — 2026-11-19

- Shift-click selects several encoders, faders or buttons; the side panel changes them all at once and shows "mixed" where they differ.
- "Send all modes" and "Send this mode" skip slots that already hold the same mode, and report how many were sent. The copy for Undo is now read after switching to the slot, with a retry, which fixes "No copy could be read of slot …".
- One "Load MPC project (.xpj)" button: loading a project also sends its values to the controller, straight away or as soon as it is connected. "Send project values" is gone.
- "Save replaced modes" is gone; "Undo last send" stays. Use "Save this mode" or "Save all modes" to keep versions.
- The MIDI port menus are hidden behind a ⚙ button next to Connect (they open by themselves if no controller port is found).
- Narrower layout, so a 1200 px window with a scrollbar no longer scrolls sideways.

## 1.0.0 — 2026-11-18

First release.

- Edit all 15 custom modes on a drawing of the controller; Mode 16 [Default] shown read-only.
- Read and write the controller over USB, with read-back checks; sends switch the controller to the target slot first.
- Undo the last send, also after a reload; save the replaced modes as a zip.
- Follow mode: the editor and the controller switch modes together.
- Open an MPC project to see each control's MIDI Learn target and saved value; send those values to the controller.
- Save and open single modes (`.syx`) and sets (timestamped `.zip`); session kept in the browser.
- Step-by-step user guide with screenshots and troubleshooting.
