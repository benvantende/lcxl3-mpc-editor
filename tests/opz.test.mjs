// Run with: node --test tests/
// Tests the built-in OP-Z map for MIDI channels 5-8 and that MPC project targets take priority.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(root, "src", "editor.html"), "utf8");
const core = html.slice(html.indexOf("/*CORE-START*/"), html.indexOf("/*CORE-END*/"));
const X = new Function(core + "; return { opzLabel, ccTarget };")();

test("channels 5-8 are the OP-Z Bass, Lead, Arp and Chord tracks", () => {
  assert.equal(X.opzLabel(5, 3), "OP-Z Bass (Ch 5) · Filter Cutoff");
  assert.equal(X.opzLabel(6, 16), "OP-Z Lead (Ch 6) · Level");
  assert.equal(X.opzLabel(7, 9), "OP-Z Arp (Ch 7) · LFO Depth");
  assert.equal(X.opzLabel(8, 18), "OP-Z Chord (Ch 8) · Note Style");
  assert.equal(X.opzLabel(5, 17), "OP-Z Bass (Ch 5) · Portamento");
});

test("every CC 1-18 on channels 5-8 has a name; other channels and CCs have none", () => {
  for (let ch = 5; ch <= 8; ch++) for (let cc = 1; cc <= 18; cc++) assert.ok(X.opzLabel(ch, cc), ch + ":" + cc);
  assert.equal(X.opzLabel(5, 0), null);
  assert.equal(X.opzLabel(5, 19), null);
  assert.equal(X.opzLabel(5, 37), null);
  assert.equal(X.opzLabel(1, 3), null);
  assert.equal(X.opzLabel(9, 3), null);
});

test("without an MPC project, channels 5-8 show the OP-Z name", () => {
  assert.deepEqual(X.ccTarget({}, 5, 3), { from: "opz", s: "OP-Z Bass (Ch 5) · Filter Cutoff" });
  assert.equal(X.ccTarget({}, 1, 3), null);
});

test("an MPC project target for the same channel and CC wins over the OP-Z map", () => {
  const list = [{ s: "Drum1 › Pad A05 · Tune", v: 0.5, u: "pct" }];
  const t = X.ccTarget({ "5:3": list, "5:4": [] }, 5, 3);
  assert.equal(t.from, "mpc");
  assert.equal(t.list, list);
  // a CC the project does not assign (or assigns to nothing) still shows the OP-Z name
  assert.equal(X.ccTarget({ "5:3": list, "5:4": [] }, 5, 4).from, "opz");
  assert.equal(X.ccTarget({ "5:3": list }, 6, 3).s, "OP-Z Lead (Ch 6) · Filter Cutoff");
});
