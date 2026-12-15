// Run with: node --test tests/
// Tests the Settings window's logic: the Global MIDI channel, the saved settings and the routing warnings
// (no browser, no dependencies).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(root, "src", "editor.html"), "utf8");
const core = html.slice(html.indexOf("/*CORE-START*/"), html.indexOf("/*CORE-END*/"));
const midiPart = html.slice(html.indexOf("function ccKey"), html.indexOf("// Send a burst paced"));
const blank = html.slice(html.indexOf("function blankPayload"), html.indexOf("async function swapSet"));
const X = new Function(core + ";" + midiPart + ";" + blank +
  "; return { parseSyx, emitSyx, findCtl, view, ccTarget, ccKey, ccMessages, blankMode, chOf, ledValue, cycle, defaultSettings, normSettings, routeIssues, FEAT, featSet, featAsk, featReply };")();
const same = (a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b)) === 0;

// A mode whose first encoder is CC 20 on "Global"
function globalMode() {
  const m = X.blankMode(1), t = X.findCtl(m, 0x10);
  t.p[4] |= 64; t.p[6] = 20;
  return m;
}

test("Global controls use the Global MIDI channel, other controls their own", () => {
  const g = X.view(X.findCtl(globalMode(), 0x10)), m5 = X.blankMode(5), t5 = X.findCtl(m5, 0x10);
  t5.p[4] &= ~64; t5.p[3] = (t5.p[3] & 0xf0) | 4; // channel 5, not Global
  const own = X.view(t5);
  assert.equal(X.chOf(g, 7), 7);
  assert.equal(X.chOf(g), 1, "no Global channel set: channel 1, as before");
  assert.equal(X.chOf(g, 0), 1, "out of range falls back to 1");
  assert.equal(X.chOf(own, 7), 5);
  assert.equal(X.ccKey(g, 7), "7:20");
});

test("ccTarget looks a Global control up on the Global MIDI channel", () => {
  const targets = { "7:20": [{ s: "Track 1 Volume", v: 0.5 }] };
  const g = X.view(X.findCtl(globalMode(), 0x10));
  assert.equal(X.ccTarget(targets, X.chOf(g, 1), 20, {}, null), null);
  assert.equal(X.ccTarget(targets, X.chOf(g, 7), 20, {}, null).from, "mpc");
});

test("project values for Global controls are sent on the Global MIDI channel", () => {
  const { msgs } = X.ccMessages([globalMode()], (v) => (v.glob ? 64 : null), 7);
  assert.deepEqual(msgs, [{ bytes: [0xB6, 20, 64], key: "7:20" }]);
});

test("settings: defaults, and a save survives a round trip through JSON", () => {
  const d = X.defaultSettings();
  assert.equal(d.globalCh, 1); assert.equal(d.thru, false); assert.equal(d.enc, "Medium"); assert.equal(d.pickup, "Jump");
  assert.deepEqual([d.led, d.screen, d.timeout], [8, 8, 3]);
  assert.equal(d.routing.length, 15);
  assert.deepEqual(d.routing[0], { merge: true, filter: 0, outCh: 0, port: "All" });
  const s = X.defaultSettings();
  s.globalCh = 9; s.thru = true; s.led = 3; s.follow = false; s.routing[4] = { merge: false, filter: 2, outCh: 16, port: "DIN 1" };
  const session = JSON.parse(JSON.stringify({ v: 1, settings: s }));
  assert.deepEqual(X.normSettings(session.settings), s);
});

test("settings: an old session without them, or damaged values, fall back to the defaults", () => {
  assert.deepEqual(X.normSettings(undefined), X.defaultSettings());
  const n = X.normSettings({ globalCh: 40, enc: "Turbo", led: 2.5, routing: [{ port: "MIDI", filter: 3 }, null] });
  assert.equal(n.globalCh, 1); assert.equal(n.enc, "Medium"); assert.equal(n.led, 8);
  assert.deepEqual(n.routing[0], { merge: true, filter: 3, outCh: 0, port: "All" });
  assert.deepEqual(n.routing[1], X.defaultSettings().routing[1]);
  assert.equal(n.routing.length, 15);
});

test("cycle steps to the next and previous choice, wrapping round", () => {
  const l = ["USB", "DIN 1", "DIN 2", "All"];
  assert.equal(X.cycle(l, "All", 1), "USB");
  assert.equal(X.cycle(l, "USB", -1), "All");
  assert.equal(X.cycle(l, "DIN 1", 1), "DIN 2");
  assert.equal(X.cycle([false, true], false, 1), true);
});

test("LED brightness 1-10 maps onto CC 111 values, 10 is full", () => {
  assert.equal(X.ledValue(10), 127);
  assert.equal(X.ledValue(1), 13);
  assert.equal(X.ledValue(8), 102);
  assert.equal(X.ledValue(99), 127);
});

test("routing warnings for the rig", () => {
  const s = X.defaultSettings(), lv = (r, st) => X.routeIssues(r, st || s).map((c) => c.lvl + ":" + c.t.split(":")[0]);
  assert.deepEqual(lv({ merge: false, filter: 0, outCh: 0, port: "All" }), []);
  assert.deepEqual(lv({ merge: true, filter: 0, outCh: 0, port: "All" }), ["note:Merge On"]);
  assert.deepEqual(lv({ merge: false, filter: 0, outCh: 0, port: "DIN 1" }), ["warn:Output Port DIN 1"]);
  assert.deepEqual(lv({ merge: false, filter: 0, outCh: 0, port: "USB" }), ["warn:Output Port USB"]);
  const thru = { ...s, thru: true };
  assert.deepEqual(lv({ merge: false, filter: 0, outCh: 0, port: "All" }, thru), ["warn:MIDI Thru is On"]);
  assert.deepEqual(lv({ merge: false, filter: 0, outCh: 0, port: "DIN 1" }, thru), ["warn:Output Port DIN 1"]);
});

test("the mode settings records (below 0x40) survive a round trip unchanged; routing is not among them", () => {
  // As the controller writes them (backup of 16 Nov 2026): 21 00, 00 03, 01 1a, 02 1a, 06 00, 04 40 in the second half.
  const m = X.blankMode(2), bytes = X.emitSyx(m);
  const head = [0x21, 0x00, 0x00, 0x03, 0x01, 0x1a, 0x02, 0x1a, 0x06, 0x00, 0x04, 0x40];
  const frames = []; let i = 0;
  while (i < bytes.length) { const e = bytes.indexOf(0xF7, i); frames.push([...bytes.subarray(i, e + 1)]); i = e + 1; }
  const f = frames[1], at = 12 + f[12] + 1; // after F0, the prefix, command, half, slot, 20 <len> <name>
  f.splice(at, 0, ...head);
  const withSettings = Uint8Array.from(frames.flat());
  const back = X.parseSyx(withSettings);
  assert.ok(same(X.emitSyx(back), withSettings));
  const recs = back.frames[1].toks.filter((t) => t.t === "x").map((t) => [...t.b]);
  assert.deepEqual(recs, [[0x21, 0x00], [0x00, 0x03], [0x01, 0x1a], [0x02, 0x1a], [0x06, 0x00], [0x04, 0x40]]);
});

test("feature controls: set and ask messages for the controller's settings (DAW port)", () => {
  assert.deepEqual(X.featSet("globalCh", 5), [0xB6, 100, 4]);
  assert.deepEqual(X.featSet("thru", true), [0xB6, 120, 127]);
  assert.deepEqual(X.featSet("thru", false), [0xB6, 120, 0]);
  assert.deepEqual(X.featSet("enc", "Fast"), [0xB6, 121, 2]);
  assert.deepEqual(X.featSet("led", 10), [0xB6, 111, 127]);
  assert.deepEqual(X.featSet("screen", 8), [0xB6, 112, 102]);
  assert.deepEqual(X.featSet("timeout", 3), [0xB6, 113, 30]);
  assert.deepEqual(X.featSet("timeout", 10), [0xB6, 113, 99]);
  assert.deepEqual(X.featAsk("globalCh"), [0xB7, 100, 0]);
  assert.deepEqual(Object.keys(X.FEAT).sort(), ["enc", "globalCh", "led", "screen", "thru", "timeout"]);
});

test("feature controls: the controller's answers become settings, and each setting survives a send and read back", () => {
  assert.deepEqual(X.featReply([0xB6, 100, 15]), { k: "globalCh", v: 16 });
  assert.deepEqual(X.featReply([0xB6, 120, 1]), { k: "thru", v: true });
  assert.deepEqual(X.featReply([0xB6, 121, 0]), { k: "enc", v: "Slow" });
  assert.deepEqual(X.featReply([0xB6, 111, 0]), { k: "led", v: 1 });
  assert.deepEqual(X.featReply([0xB6, 113, 47]), { k: "timeout", v: 5 });
  assert.equal(X.featReply([0xB6, 30, 6]), null, "the mode report is not a setting");
  assert.equal(X.featReply([0xB7, 100, 0]), null);
  const s = X.defaultSettings(); s.globalCh = 9; s.thru = true; s.enc = "Slow"; s.led = 3; s.screen = 10; s.timeout = 7;
  for (const k of Object.keys(X.FEAT)) assert.deepEqual(X.featReply(X.featSet(k, s[k])), { k, v: s[k] }, k);
});
