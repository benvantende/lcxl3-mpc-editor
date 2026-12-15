<h1><img src="brand/logo-mark.svg" width="48" alt=""> <img src="brand/word-mark.svg" height="48" alt="xl3mode"></h1>

**LCXL3 Mode Editor**

A browser-based editor for the custom modes of the **Novation Launch Control XL 3**, made for playing an **Akai MPC** with it (tested with an MPC Live III).

Use it **online at [benvantende.github.io/xl3mode](https://benvantende.github.io/xl3mode/)** in Chrome or Edge, and install it as an app if you like: it then has its own window, works offline and updates itself. Or download the single file `xl3mode.html` and open it: there is nothing to install either way. Everything runs in your browser; your modes and projects are never uploaded.

> **Status:** tested with one Launch Control XL 3 and an MPC Live III. It works for me, but there are no guarantees: make a backup of your modes before sending anything (step 3 below).

![The editor with an MPC project opened](docs/images/07-mpc-project.png)

## Quick start

1. Open **[benvantende.github.io/xl3mode](https://benvantende.github.io/xl3mode/)** in **Chrome** or **Edge** (or Chrome on a Chromebook). Or download `xl3mode.html` from the [latest release](https://github.com/benvantende/xl3mode/releases/latest) and open that.
2. Plug in the controller with a USB cable that carries data, click **Connect** and allow MIDI.
3. Click **Read all** (reads all 15 slots), then **Save all modes** to keep a backup.
4. Click a control, change it on the right, and click **Send mode**.

**New to this? Read the [step-by-step user guide](docs/user-guide.md).** It covers everything from downloading the file to using the controller with an MPC, with screenshots and a troubleshooting section.

## What it does

- **Edit all 15 custom modes** on a drawing of the controller: label, message type (CC, note, program change or off), CC number, MIDI channel, value range, button behaviour (momentary or toggle), relative and bipolar encoders, and LED colours. Shift-click to change several controls at once.
- **Read and write the controller directly** over USB: read one slot or all 15, send one mode or all of them. Slots that already hold the same mode are skipped, and every send is read back and checked.
- **Undo a send.** Before each send, the editor copies what was in the slots it overwrites. **Undo send** puts it back, also after a reload.
- **See every setting at a glance.** The gear opens **Settings**: each mode's routing (Merge, Merge filter, Merge out, Output Port) and the controller's global settings in one window, with warnings when a setting stops a mode from reaching USB or the MPC. Click a value for the next choice. The controller's global settings (Global MIDI channel, MIDI Thru, encoder response, LED and screen brightness, display timeout) are read from it when it connects and sent to it when you change them; the routing and Fader pickup have no MIDI message, so for those it is your record. Controls set to Global use the Global MIDI channel.
- **Follow the controller's mode.** Selecting a mode in the editor switches the controller to it, and switching on the controller selects it in the editor.
- **Show what the MPC does with each control.** Load an MPC project (`.xpj`) and the editor shows, per control, which MIDI Learn assignment it drives, with the value saved in the project (volume in dB, pan as left/right). With the MPC's global MIDI Learn map (`.xmm`) it also names the Q-Link a control moves, and what that Q-Link drives in the project.
- **Name OP-Z parameters.** A CC on channel 5–8 is shown as the OP-Z track and parameter it reaches (`OP-Z Bass (Ch 5) · Filter Cutoff`), unless a loaded MPC project assigns it.
- **Name Minilogue XD parameters.** A CC on channel 9 is shown as the Korg Minilogue XD parameter it reaches (`Minilogue XD (Ch 9) · Cutoff`), from Korg's MIDI implementation.
- **Start a session in sync.** Loading a project also sends the saved values of every encoder and button assignment to the controller (as soon as it is connected). Faders get a mark showing where to put them.
- **Full screen:** one click gives the mode list, the controls and the side panel the whole screen.
- **Save and open sets** as `.syx` files or as a timestamped `.zip` of all 15 modes. In Chrome and Edge the file dialog starts in the folder you used last (such as Google Drive/LCXL3). The session is kept in the browser between visits.
- **Mode 16 [Default]** is shown read-only, with the CCs listed in Novation's user guide (CC 13–52 on channel 16).

## Requirements

- **A Chromium-based browser:** Chrome, Edge, Brave, or Chrome on ChromeOS. The editor needs Web MIDI with SysEx, which Safari does not offer.
- **The Launch Control XL 3 on USB**, with a cable that carries data (a charge-only cable lights the controller but shows no MIDI ports).
- **Close Novation Components** while the editor is connected, so the two don't compete for the same port.

Editing and saving files works without a controller.

## Opening the editor

Opening `xl3mode.html` straight from your Downloads folder usually works. If the browser refuses MIDI for a page opened as a file, serve the folder instead:

```sh
python3 -m http.server 8000
# then open http://localhost:8000/xl3mode.html
```

Browsers only allow MIDI on `localhost` or `https://`. Serving from another machine on your network over plain `http://` needs that address added under `chrome://flags/#unsafely-treat-insecure-origin-as-secure`.

### Port menus

The editor picks the ports itself; they are not per-mode settings. They are in **Settings** (the **gear** button next to Connect), in the **Editor & connection** card. Settings opens by itself if no Launch Control XL 3 port is found.

| Menu | What it's for | Default |
|---|---|---|
| **MIDI in** | Where the editor listens: replies when reading slots, live fader and knob values. | The controller's main MIDI port, e.g. "LCXL3 1 MIDI" |
| **MIDI out** | Where the editor sends from: reading and writing modes, and the values of a loaded MPC project. | The same main MIDI port |
| **Mode switch** | The controller's second (DAW) port: switches modes and follows the controller's mode. | The controller's DAW port, e.g. "LCXL3 1 DAW" |

On ChromeOS and Linux both directions of a port carry the same name (for example "LCXL3 1 LCXL3 1 MIDI In" in both menus). That is expected.

## Using it with an MPC

- Connect the controller's USB to the computer running the editor, and its **MIDI Out** socket to an MPC **MIDI In** with a 5-pin cable.
- On the controller, set each mode's **Output Port** to **All** or **DIN 1** (hold Shift, press Mode). This setting is stored on the controller, not in the mode data, so the editor cannot change it.
- On the MPC, the controller arrives as "MIDI In A"; a DIN cable carries no device name.
- To see what each control drives, load the project's `.xpj` file in the editor. The editor only reads the project.
- To skip copying by hand: `sync-mpc-projects.sh` copies the MPC's projects, and your own MIDI Learn files (`.xmm`), to your computer over SSH (MPC OS 3.10 Enhancements), and the editor watches that folder and loads each new save by itself. Save on the MPC, and a few seconds later the controller has the project's values. See section 8.3 of the [user guide](docs/user-guide.md). On a Chromebook the script runs in the Linux terminal.
- Without SSH: copy the `.xpj` from the MPC in Controller mode over USB, or with a USB stick or SD card.
- The MPC does not send changed values back out, so values changed on the MPC itself are not shown on the controller.

## Limitations

- The controller's **Output Port** and other per-mode MIDI settings, and its global settings, are not part of the mode data and cannot be read or sent from here; **Settings** keeps them as a record, with warnings. The global settings are read and sent as feature controls, except Fader pickup.
- **Mode 16** cannot be read from the controller; the editor shows the layout from Novation's user guide.
- The colour swatches are an approximation of the controller's palette.
- The protocol was not published by Novation; see [docs/protocol-notes.md](docs/protocol-notes.md) for what this editor relies on.

## Building

`xl3mode.html` is built from `src/editor.html` with Node.js 18 or newer, with no packages to install:

```sh
node tools/build.mjs                      # xl3mode.html with 15 empty modes
node --test                               # run the tests
```

To embed your own example set and MPC project (for your own copy, not for publishing):

```sh
node tools/build.mjs --example path/to/syx-folder --project path/to/project.xpj --out my-xl3mode.html
```

The `example/` folder is ignored by git, so you can keep a personal set there.

## Credits

- The control record layout, the colour palette and the mode-switch messages follow [XL View](https://github.com/redemprez/XL-View) by redemprez (MIT). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
- The SysEx read and write commands are also documented by the [audiocontrol](https://github.com/audiocontrol-org/audiocontrol) project (Apache-2.0); no code from it is used.
- The Mode 16 layout comes from the Launch Control XL 3 user guide.

Novation and Launch Control are trademarks of Focusrite Group PLC; Akai and MPC are trademarks of inMusic Brands. This project is not affiliated with either.

## License

[MIT](LICENSE)
