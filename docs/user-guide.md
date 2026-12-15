# User guide

This guide takes you from nothing to a working setup, one step at a time. No technical knowledge is needed. Each part ends with what you should see, so you know it worked before going on.

**Contents**

1. [What you need](#1-what-you-need)
2. [Get the editor](#2-get-the-editor)
3. [Connect the controller](#3-connect-the-controller)
4. [Load what is on the controller](#4-load-what-is-on-the-controller)
5. [Find your way around](#5-find-your-way-around)
6. [Change a control and send it](#6-change-a-control-and-send-it)
7. [Save and open sets of modes](#7-save-and-open-sets-of-modes)
8. [Use it with an Akai MPC](#8-use-it-with-an-akai-mpc)
9. [Settings, Follow mode and Mode 16](#9-settings-follow-mode-and-mode-16)
10. [Troubleshooting](#10-troubleshooting)
11. [Words used in this guide](#11-words-used-in-this-guide)

---

## 1. What you need

- **A Novation Launch Control XL 3.**
- **A USB cable that carries data.** The cable that came with the controller works. Some phone charging cables only carry power: the controller lights up, but the computer never sees it.
- **A computer with Chrome or Edge**, or a Chromebook. Windows, macOS, Linux and ChromeOS all work. Safari and Firefox do not, because they can't talk to MIDI devices the way the editor needs.
- **Optional: an Akai MPC**, if you want to see what each control does in your MPC project ([part 8](#8-use-it-with-an-akai-mpc)).

You do not need to install anything.

## 2. Get the editor

There are two ways to use the editor. Both are the same editor.

**Online, as an app (recommended):**

1. Open **[benvantende.github.io/xl3mode](https://benvantende.github.io/xl3mode/)** in Chrome or Edge.
2. To install it as an app: click the install icon at the right of the address bar (a screen with an arrow), or open the browser menu (⋮) and choose **Install xl3mode** (on a Chromebook: **Cast, save and share > Install page as app**). It then has its own window and an icon in the launcher or start menu, and works without internet once opened.
3. **Updates:** when a new version is out, a card at the bottom right says "A new version of xl3mode is ready". Click **Update now** (not while sending to the controller). Your session stays.

Online, Chrome remembers that you allowed MIDI, so the editor connects to the controller by itself when you open it. It also remembers the MPC projects folder (choose **Allow on every visit** when asked).

Everything still runs on your own computer: your modes, `.syx` files and MPC projects are never uploaded. The online editor and a downloaded file each keep their own last session; switching between them, open your modes once in the new one.

**As a file:** the whole editor is also one file, `xl3mode.html`.

1. Go to the [latest release](https://github.com/benvantende/xl3mode/releases/latest) on GitHub.
2. Under **Assets**, click **`xl3mode.html`**. The file lands in your Downloads folder.
3. Open it in **Chrome or Edge**:
   - **Windows or macOS:** right-click the file, choose **Open with**, then Chrome or Edge.
   - **Chromebook:** open the **Files** app, go to **Downloads**, and double-click the file.
   - **Any computer:** you can also drag the file onto an open Chrome window.

**You should see** the editor with 15 modes named "Mode 1" to "Mode 15" on the left and a drawing of the controller in the middle. The orange bar near the top says "Started with 15 empty modes".

![The editor when opened for the first time](images/01-first-open.png)

The version is in the tooltip of the small **info** icon next to the title (top left, after the xl3mode logo): hover over it to see something like `version 2026-11-18 14:45`. When you download a newer version, check that this changes.

## 3. Connect the controller

1. **Close Novation Components** if it is open in another tab. Only one program at a time can talk to the controller.
2. Plug the controller into the computer with the USB cable. Its screen and lights come on.
3. In the editor, click **Connect** (top left, in the "Controller" row). Until you do, the button pulses softly as a reminder.
4. The browser asks whether the page may use your MIDI devices. Click **Allow**.

**You should see** a green dot and **Connected**. The buttons in the row below become clickable.

![The controller row after connecting](images/02-connected.png)

The editor picks the MIDI ports for you, and you normally never touch them. They are in the **Settings** window: click the **gear** button next to Connect, and the **Editor & connection** card has the three menus (**MIDI in**, **MIDI out** and **Mode switch**). Hover over a label to see what it is for. If the editor can't find the controller, Settings opens by itself; if the menus show only "Midi Through", the computer does not see the controller: see [Troubleshooting](#10-troubleshooting).

## 4. Load what is on the controller

The controller holds 15 modes of its own. Before changing anything, load them into the editor and keep a copy.

1. Click **Read all**, in the Controller row. The orange bar counts through the slots; this takes a few seconds.
2. Click **Save all modes (.zip)** (top right). Your browser saves a file such as `LCXL3 modes 2026-11-18 15.02.11.zip`.

**You should see** "All 15 modes loaded from the controller." and the mode names from your controller in the list on the left.

![After reading all 15 slots](images/03-read-all.png)

Keep that zip somewhere safe. It is your backup: whatever you do later, you can open it again and send it back (see [part 7](#7-save-and-open-sets-of-modes)).

## 5. Find your way around

- **Mode Select (left):** the 15 modes. Click one to show it. A small orange dot means it has changes that are not saved yet.
- **The controller (middle):** the 24 knobs, 8 faders and 16 buttons of the selected mode. Under each control:
  - its **label**, the text the controller shows on its screen;
  - what it sends, such as **CC13·CH01**: control change number 13 on MIDI channel 1;
  - a **value box** showing the control's value (0–127) as the controller last sent it; "–" means it hasn't been moved yet. With an MPC project loaded, an untouched control shows the project's value in orange, and a value in red means the controller differs from the project. While you turn a control, its value slides up and a second line shows the project's value, with ✓ in green when they match. It slides back a moment after you stop. The box always keeps the same size, so nothing around it moves.
- **The side panel (right):** the details of the control you clicked, where you change it.
- **The orange bar:** tells you what just happened. Red means something went wrong, with what to do about it.
- **Above the controller:** the mode's name, and buttons to change the whole mode. Hover over each for its name:
  - **Move to channel:** puts every control in this mode on one MIDI channel.
  - **Revert mode** (circular arrow): undoes all changes to this mode since it was opened or read.
  - **Move mode up / down** (arrows): swaps it with the mode above or below.
  - **Default settings** (grid, next to Clear mode): copies the settings of **Mode 16 [Default]**, the controller's built-in default mode, into this mode, on the mode's own MIDI channel: knobs CC 13–36, faders CC 5–12, buttons CC 37–52, with Mode 16's LED colours and no labels. Mode 11 gets channel 11, mode 3 channel 3, and so on. Handy after clearing a mode, as a starting point. The mode keeps its name; Revert undoes it.
  - **Clear mode** (eraser): sets every control to **Off** (it sends nothing and its LEDs stay dark) and removes all labels. This changes the editor only: click **Send mode** to clear the mode on the controller too. Revert undoes it.
- **The Controller row (under the title):** the connection, then the controller buttons: **Read all**, **Read slot**, **Send mode**, **Send all** and **Undo send**. Hover over a button for what it does exactly.
- **Sleep** (moon, next to the gear): dims all the controller's lights, for example when you take a break. The button turns into a sun. Touch any knob, fader or button on the controller, or click the sun, and the lights wake at the **LED brightness** set in Settings (waking by touch works while the editor is open and connected). It also goes to sleep by itself after 5 minutes without a knob, fader or button moving; switch that off in Settings (**Auto sleep**). The controller keeps this brightness setting even after it is switched off, so wake it here (or set the brightness on the controller itself).
- **Full screen** (the square-corners button at the right of the Controller row): hides the title bar, the Controller row and the message bar, so the mode list, the controls and the side panel get the whole screen. Only the controls scroll; the mode list and the side panel stay in place. Handy on the Chromebook next to the MPC. Press **Esc**, or the button in the top right corner, to go back.

## 6. Change a control and send it

Changes in the editor stay in the editor until you send them. You can try things freely.

1. Click a mode on the left, then click a knob, fader or button in the drawing.
2. In the side panel, change what you want:
   - **Label on the controller display:** the name shown on the controller's screen, up to 19 characters (the most it shows).
   - **Message:** usually **CC**. Choose **Off** for a control that should send nothing.
   - **CC number** and **MIDI channel:** what the control sends. These must match what the receiving device (for example your MPC) has learned.
   - **Minimum value / Maximum value:** the range it sends, normally 0 to 127.
   - **Button behaviour** (buttons only): **Momentary** sends "on" while held, **Toggle** switches on and off with each press.
   - **LED colour:** click a colour swatch.

   **Several controls at once:** hold **Shift** and click more controls of the same kind (encoders, faders or buttons). The side panel then changes all of them together. Fields where they differ show **mixed**; leave those alone to keep each control's own value. Click a control without Shift to go back to one.

   ![Four encoders selected with Shift-click](images/09-multi-select.png)
3. Click **Send mode** (its hover text names the slot), and confirm in the dialog.

![Changing a knob's label](images/04-edit-control.png)

![The dialog before sending](images/05-send-dialog.png)

**You should see** "Slot N written and read back correctly." The controller may briefly switch to that mode while it is being written; this is normal.

![The message after a successful send](images/06-sent.png)

**Made a mistake?** Click **Undo send**: the slot gets back exactly what it had before. This still works after closing the editor, until your next send. To keep versions of your modes, use **Save this mode** or **Save all modes** (part 7).

To send all 15 modes at once, use **Send all**. The editor first checks each slot: slots that already hold the same mode are left alone, so only real changes are written. The controller steps through its modes while this happens, then returns to the mode you were on. The message tells you how many modes were sent and how many were already the same.

## 7. Save and open sets of modes

- **Save this mode (.syx):** saves the selected mode as one file.
- **Save all modes (.zip):** saves all 15, with the date and time in the file name.
- **Open modes (.syx or .zip):** opens files you saved before. You can also drag files onto the editor. A dialog asks where they go:
  - one file replaces the mode you have selected;
  - several files replace that many modes, starting at the selected one;
  - **Replace all modes** replaces the whole set.

  Nothing is sent to the controller until you send it.
- **New empty set** (under the mode list): starts over with 15 empty modes. It asks first.

In Chrome and Edge, saving and opening use a file dialog that starts in the folder you used last for mode files, for example **Google Drive > LCXL3** on a Chromebook. Pick that folder once, by saving there or by opening a file from it, and the editor goes back to it every time, also after closing it. You can change the file name in the dialog. Click **Cancel** to save nothing. In other browsers the file goes to your Downloads folder.

The editor remembers your modes between visits, in this browser on this computer. It is a convenience, not a backup: clearing the browser's data removes it. Use **Save all modes** for anything you want to keep.

## 8. Use it with an Akai MPC

This part is optional. It explains how to play the MPC with the controller, and how the editor shows what each control does there.

### 8.1 Connect the controller to the MPC

The controller's USB goes to your computer (for the editor and its power). The MIDI signal goes to the MPC over a **5-pin MIDI cable**:

1. Connect the controller's **MIDI Out** socket to one of the MPC's **MIDI In** sockets. Use **MIDI Out**, not **Out 2/Thru**.
2. **Tell each mode to send over the cable.** This setting lives on the controller itself and the editor can't change it:
   1. Switch the controller to the mode.
   2. Hold **Shift** and press **Mode**.
   3. Press **Page ▲▼** until you see **Output Port**.
   4. Press **Track ◀▶** until it says **All**.
   5. Press **Mode** to leave.

   Repeat this for every mode you want to use with the MPC.
3. On the MPC, check in its MIDI preferences that the MIDI input you used is switched on.

On the MPC, the controller shows up as "MIDI In A" (or B), not by name: a MIDI cable carries no device names. To check that it works, open **MIDI Learn** on the MPC, switch Learn on and move a control on the controller: the MPC should react.

### 8.2 Teach the MPC what each control does

The MPC decides what a control does through **MIDI Learn**. You do this on the MPC: select a parameter, switch Learn on, move the control. The editor does not change this.

### 8.3 See your MPC project in the editor

The editor can read an MPC project and show, for each control, what it drives and the value saved in the project.

1. **Get the project file to your computer.** On the MPC, save the project. Then either:
   - connect the MPC to the computer with USB-C and enter **Controller mode**; its drives appear on the computer; or
   - save the project to a USB stick or SD card and move that to the computer.

   You only need the file ending in **`.xpj`**, not the folder next to it.
2. In the editor, click **Load MPC project (.xpj)** and choose the file.

**You should see** "Loaded N assigned CCs from …", and in the value box of each assigned control an orange **MPC** value. Click a control: the side panel lists what it drives in the MPC, with the value in plain terms (volume in dB, pan as left or right).

![An MPC project opened in the editor](images/07-mpc-project.png)

The editor only reads the project; it never changes it.

**Q-Links and Submixes.** The MPC's Q-Links are not learned in the project but in a global **MIDI Learn map** (a `.xmm` file in the MPC's **Midi Learn** folder). To see which control moves which Q-Link, give the editor that map: click **Load MPC project (.xpj)** and choose the `.xmm` file (or drag it onto the editor). The side panel then shows **MPC Q-Link**, for example **Q-Link 1**. With a project loaded too, it adds the project's Q-Link mode and what the Q-Link drives in Project mode, for example **Q-Link 1 · Screen mode (Project bank 1: Master Out · Volume — 78)**: in Screen mode the Q-Links follow the MPC's screen, so the Project-mode target is what they do on the Project Q-Link screen. The project's own MIDI Learn comes first, then the Q-Link, then the OP-Z names (channel 5–8), then the Minilogue XD names (channel 9). Submixes are marked, as in **Drums (Submix) · Send 1**, because a track can have the same name. A control set to Global CC 102 with nothing behind it shows **Unassigned filler (CC 102)**.

**OP-Z tracks.** A control that sends a CC on channel 5–8 also shows which Teenage Engineering OP-Z parameter it reaches, from a map built into the editor: channel 5 is the OP-Z's Bass track, 6 Lead, 7 Arp and 8 Chord, and CC 1–18 are Param 1 and 2, Filter Cutoff and Resonance, Envelope Attack/Decay/Sustain/Release, LFO Depth/Rate/Destination/Shape, FX 1 and 2 Send, Pan, Level, Portamento and Note Style (for example **OP-Z Bass (Ch 5) · Filter Cutoff**). This works without an MPC project too. When a loaded project assigns the same channel and CC, the project's target is shown instead. The OP-Z map has no values, so nothing extra is sent to the controller.

**Korg Minilogue XD.** A control that sends a CC on channel 9 shows the Minilogue XD parameter it reaches, for example **Minilogue XD (Ch 9) · Cutoff**, under the heading **Minilogue XD (built-in map)**. Set the Minilogue XD to receive on channel 9 (its global MIDI settings). Like the OP-Z names it is only a name: nothing is sent for it, and the project's own MIDI Learn and the Q-Links come first.

#### Faster: copy projects from the MPC over the network

If the MPC is on the same network as your computer, the script **`sync-mpc-projects.sh`** (in the repository, next to `xl3mode.html`) copies the MPC's projects for you over SSH. No Controller mode, no USB stick. It only reads from the MPC, copies only new or changed projects into an **`MPC projects`** folder next to the script, and never deletes anything.

**Your MIDI Learn files come along.** The script also copies your own MIDI Learn mappings (`.xmm` files, from **MPC Documents > Midi Learn** on the MPC) into **`MPC projects/Midi Learn`**, also only new or changed ones. The MPC's factory mappings are left alone. It also tells you which mapping the MPC has active, for example "Active MIDI Learn mapping on the MPC: LCXL3 MPC.xmm". So you have a copy of every mapping you made, next to the projects that use it. With **Load the latest MPC project**, the editor also reads these maps: it uses the one the MPC has active (the script notes its name in `Midi Learn/active.txt`), or else the one with the most assignments.

What you need:

- **SSH switched on** on the MPC: on MPC OS 3.10 or later, Menu > Preferences > Enhancements, then the developer panel. Look up the MPC's IP address there or in your router.
- **A terminal on the computer that runs the editor.** On a Chromebook, switch on the Linux development environment (Settings > About ChromeOS > Developers) and open **Terminal**. Put the script in **Linux files**, or in a folder you share with Linux (right-click the folder in Files > Share with Linux), so the browser and the script see the same folder. If `ssh` is missing, install it with `sudo apt install openssh-client`.

Then:

1. In the terminal, go to the folder with the script and run it once with the MPC's address:
   ```sh
   sh sync-mpc-projects.sh 192.168.1.50
   ```
   It remembers the address; after that `sh sync-mpc-projects.sh` is enough. It looks in the TRACKS folder of a drive the MPC shows as **MPC SSD** and in the MPC's internal **MPC Documents**. A drive shows up as `/media/<its name on the MPC>`; if your projects are somewhere else, give the folders yourself: `MPC_ROOTS="/media/MY SD/Projects:/nvme/MPC Documents" sh sync-mpc-projects.sh`.
2. To pick up every save straight away, leave it running with **`--watch`**: it checks the MPC every 5 seconds. Stop it with Ctrl+C.
3. In the editor, click the **refresh** button (Load the latest MPC project, next to Load MPC project). The first time, choose the `MPC projects` folder; Chrome may ask whether the editor may view it (choose **Allow on every visit** if offered). The **folder** button next to it chooses another folder.

**You should see** "Loaded N assigned CCs from … (saved …)" with the project's folder and when it was saved on the MPC. With the controller connected, its values are sent straight away (8.4).

From then on the refresh button is **green**: the editor watches the folder. When the sync script copies a newer save, the editor loads it by itself within a few seconds, the button turns once, and the message says "… saved on the MPC at …". So with the script running: **save on the MPC, and the controller follows**. Click the button any time to load the newest project yourself. If the editor is reopened and Chrome still allows the folder, it goes back to watching without a click; otherwise click the button once.

**Load MPC project (.xpj)** also opens in that folder, for loading an older project.

The refresh and folder buttons need Chrome's folder access. They don't appear in browsers without it; there, use **Load MPC project (.xpj)**.

### 8.4 Start a session with matching values

The controller remembers its own values per mode, which may not match your MPC project. Loading the project lines them up for you:

1. Load the MPC project (8.3). If the controller is connected, all knob and button values from the project are sent to it straight away. If it isn't connected yet, they are sent as soon as you click **Connect**.
2. **Faders** can't be moved for you. Each fader has a mark at the position the project holds. Move the fader until its mark turns **green**, or until it shows **✓**.

Sending values only changes what the controller shows and sends from; it doesn't change your modes. The MPC does not send its values back out, so if you change something on the MPC's own screen, the controller won't follow. Load the project again to send its values once more.

## 9. Settings, Follow mode and Mode 16

The **gear** button next to Connect opens **Settings**: one window, in place of the modes, with everything the controller and the editor are set to. It is there to see at a glance why something might not work, for example a mode that sends nothing to the MPC. Click the gear again, **Back to the modes** or press **Esc** to go back; the selected mode and your edits stay as they are.

Every value is a small button: **click it for the next choice**. Shift-click or right-click goes back one, and the mouse wheel steps through (handy for channels 1–16). A value in **gold** is not the controller's factory default. Hover over a value for what it does and its default.

**The controller's global settings are read from it.** When the controller connects, xl3mode asks it for **Global MIDI channel**, **MIDI Thru**, **Encoder response**, **LED brightness**, **Screen brightness** and **Display timeout**, and fills in the cards (their badge then says **From the controller**). Change one of them here and it goes straight to the controller; change it on the controller and xl3mode follows. Changed while the controller is away, it is sent when it next connects. Without a connection the cards show what was saved last time (**Saved in xl3mode**).

**The routing and Fader pickup can't be read or sent** (there is no MIDI message for them, and they are not in the mode data). For those, Settings keeps your record of what the controller is set to: change a value here when you change it on the controller.

What xl3mode does with them itself:

- **Global MIDI channel**: the channel of every control set to **Global**. The side panel looks those controls up in the MPC project on this channel, shows their live values from it, and sends a project's values on it. (Before, the editor assumed channel 1.)
- **LED brightness**: **Wake** comes back to this level.
- **Follow mode** and **Auto sleep** are the editor's own switches (below).

The cards:

| Card | On the controller | What's in it |
|---|---|---|
| **Custom mode routing** | In the mode: hold **Shift**, press **Mode** | One row per mode: **Merge** (On), **Merge filter** (Off or a channel), **Merge out** channel (As input or a channel) and **Output Port** (USB, DIN 1, DIN 2, All). Click a mode number to select that mode. **Copy routing to all 15 modes** gives every mode the selected mode's routing (it asks first). |
| **Global MIDI & Thru** | Hold **Track ◀** and **Track ▶** for 300 ms | **Global MIDI channel** (1), **MIDI Thru** (Off) |
| **Controls & feel** | Same | **Encoder response** (Medium), **Fader pickup** (Jump, a record only) |
| **Display & LEDs** | Same | **LED brightness** (8), **Screen brightness** (8), **Display timeout** (3) |
| **Editor & connection** | – | The MIDI port menus (once connected), **Follow mode**, **Auto sleep** |

The default is in brackets. The controller keeps routing **with the slot**, not with the mode: moving a mode up or down in the editor doesn't take its routing along.

**Warnings.** A warning sign on a routing row, and a box under the table for the selected mode, tell you when a setting gets in the way of the usual setup (controller USB to the editor, controller MIDI Out to the MPC, MPC MIDI Out back to the controller):

- **Output Port DIN 1 or DIN 2**: the controls send nothing over USB, so the editor shows no live values for that mode.
- **Output Port USB**: nothing goes out of the MIDI sockets, so the MPC gets nothing.
- **Merge On**: MIDI from the MPC comes back out with the controls; with the MPC connected both ways this can make a MIDI feedback loop.
- **MIDI Thru On**: DIN Out 2/Thru passes MIDI In straight through, which replaces what the modes send there.

- **Follow mode** (in Settings, **On** by default): when ticked, clicking a mode in the editor switches the controller to it, and switching modes on the controller selects the same mode in the editor. Untick it to look through modes in the editor without the controller changing, for example while you're playing.
- **Mode 16 [Default]** is the controller's built-in mode. It can't be read, edited or cleared. The editor shows its layout from Novation's user guide (CC 13–52 on channel 16), greyed out, for reference.

![Mode 16, shown read-only](images/08-mode16.png)

## 10. Troubleshooting

| What you see | What to do |
|---|---|
| The menus after **Connect** only show "Midi Through" | The computer doesn't see the controller. Try another USB cable (it may be charge-only), connect directly instead of through a hub, and close Novation Components. Then click **Rescan**. |
| "This browser cannot talk to MIDI devices" | Use Chrome or Edge. |
| "MIDI access was refused" | You clicked Block, or the browser doesn't allow MIDI for a file. Click the icon at the left of the address bar and allow MIDI, then reload. If that doesn't help, see [serving from your computer](#serving-the-editor-from-your-computer). |
| "The controller did not answer" | Close Novation Components and anything else using the controller, unplug and replug it, click **Rescan**, and try again. |
| "Read-back differs" after sending | The controller took the mode but it doesn't fully match. Read that slot again (**Read slot**) and compare. |
| The MPC doesn't react over the MIDI cable | Check the cable goes from **MIDI Out** (not Out 2/Thru) to an MPC **MIDI In**, and set the mode's **Output Port** to **All** on the controller ([8.1](#81-connect-the-controller-to-the-mpc)). |
| My changes are gone after opening the editor on another computer | The editor remembers your modes per browser and computer. Save a zip on one and open it on the other. |
| Both port menus show the same name, such as "LCXL3 1 LCXL3 1 MIDI In" | Normal on ChromeOS and Linux: both directions of a port share one name. |

### Serving the editor from your computer

Some browsers don't allow MIDI for a page opened straight from a file. Serving it from your own computer solves that. With Python installed, open a terminal in the folder that holds `xl3mode.html` and run:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000/xl3mode.html` in Chrome. Close the terminal to stop it.

## 11. Words used in this guide

- **Mode** (or custom mode): one complete layout of what every knob, fader and button sends. The controller holds 15 of your own, plus Mode 16.
- **Slot:** one of the 15 places on the controller where a mode is stored.
- **CC** (control change): the most common MIDI message for knobs and faders. Each has a number from 0 to 127.
- **MIDI channel:** 1 to 16. The sender and the receiver must agree on it.
- **MIDI Learn:** how the MPC links an incoming CC to one of its parameters.
- **`.syx` file:** one mode, saved as a file.
- **`.xpj` file:** an MPC project.
