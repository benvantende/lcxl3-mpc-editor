// Run with: node --test tests/
// Tests the built-in Korg Minilogue XD map on MIDI channel 9 and its place in the lookup order:
// project MIDI Learn > .xmm Q-Link > OP-Z (ch 5-8) > Minilogue XD (ch 9).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(root, "src", "editor.html"), "utf8");
const core = html.slice(html.indexOf("/*CORE-START*/"), html.indexOf("/*CORE-END*/"));
const X = new Function(core + "; return { xdLabel, ccTarget, MINILOGUE_XD };")();

// The CCs in Korg's minilogue xd MIDI implementation (sound parameters; not bank select, data entry, NRPN or LSB).
const KORG = [5, 16, 17, 18, 19, 20, 21, 22, 23, 24, 26, 27, 28, 29, 33, 34, 35, 36, 37, 39, 40, 41, 43, 44, 48, 49, 50, 51, 53, 54,
  56, 57, 58, 80, 81, 83, 84, 88, 89, 90, 92, 93, 94, 96, 103, 104, 105, 106, 107, 108, 109, 110];

test("channel 9 names the Minilogue XD's CCs", () => {
  assert.equal(X.xdLabel(9, 43), "Minilogue XD (Ch 9) · Cutoff");
  assert.equal(X.xdLabel(9, 44), "Minilogue XD (Ch 9) · Resonance");
  assert.equal(X.xdLabel(9, 34), "Minilogue XD (Ch 9) · VCO 1 Pitch");
  assert.equal(X.xdLabel(9, 5), "Minilogue XD (Ch 9) · Portamento Time");
  assert.equal(X.xdLabel(9, 110), "Minilogue XD (Ch 9) · Reverb Dry/Wet");
});

test("the map has exactly Korg's CCs: delay on/off is 93, reverb on/off 94, and there is no 95", () => {
  assert.deepEqual(Object.keys(X.MINILOGUE_XD).map(Number), KORG);
  assert.equal(X.xdLabel(9, 92), "Minilogue XD (Ch 9) · Mod FX On/Off");
  assert.equal(X.xdLabel(9, 93), "Minilogue XD (Ch 9) · Delay On/Off");
  assert.equal(X.xdLabel(9, 94), "Minilogue XD (Ch 9) · Reverb On/Off");
  for (const cc of [0, 6, 25, 32, 95, 111, 127]) assert.equal(X.xdLabel(9, cc), null, "CC " + cc);
});

test("only channel 9", () => {
  for (const ch of [1, 5, 8, 10, 16]) assert.equal(X.xdLabel(ch, 43), null, "ch " + ch);
  assert.equal(X.ccTarget({}, 10, 43), null);
});

test("lookup order: project MIDI Learn, then .xmm Q-Link, then OP-Z, then Minilogue XD", () => {
  assert.deepEqual(X.ccTarget({}, 9, 43), { from: "xd", s: "Minilogue XD (Ch 9) · Cutoff" });
  assert.equal(X.ccTarget({}, 9, 43, { "9:43": 3 }, null).from, "qlink", "a Q-Link learned on 9:43 wins");
  const list = [{ s: "Synths (Submix) · Volume", v: 0.5, u: "vol" }];
  assert.equal(X.ccTarget({ "9:43": list }, 9, 43, { "9:43": 3 }, null).from, "mpc", "the project's own MIDI Learn wins");
  assert.equal(X.ccTarget({}, 5, 3).from, "opz", "channels 5-8 stay OP-Z");
});
