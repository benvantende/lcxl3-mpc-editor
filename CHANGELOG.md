# Changelog

## 1.0.0 — 2026-11-18

First release.

- Edit all 15 custom modes on a drawing of the controller; Mode 16 [Default] shown read-only.
- Read and write the controller over USB, with read-back checks; sends switch the controller to the target slot first.
- Undo the last send, also after a reload; save the replaced modes as a zip.
- Follow mode: the editor and the controller switch modes together.
- Open an MPC project to see each control's MIDI Learn target and saved value; send those values to the controller.
- Save and open single modes (`.syx`) and sets (timestamped `.zip`); session kept in the browser.
- Step-by-step user guide with screenshots and troubleshooting.
