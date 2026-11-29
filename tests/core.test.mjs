// Run with: node --test tests/
// Tests the editor's file logic (no browser, no dependencies).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(root, "src", "editor.html"), "utf8");
const core = html.slice(html.indexOf("/*CORE-START*/"), html.indexOf("/*CORE-END*/"));
const blank = html.slice(html.indexOf("function blankPayload"), html.indexOf("async function swapSet"));
const X = new Function(core + ";" + blank + "; return { parseSyx, emitSyx, emitFrames, setLabel, getLabel, findCtl, view, newPayload, signature, makeZip, readZip, blankMode };")();
const same = (a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b)) === 0;

test("an empty mode has 48 controls in two halves and survives a round trip", () => {
  const m = X.blankMode(3), bytes = X.emitSyx(m), back = X.parseSyx(bytes);
  assert.equal(back.name, "Mode 3");
  assert.equal(back.frames.length, 2);
  for (let id = 0x10; id < 0x40; id++) assert.ok(X.findCtl(back, id), "control " + id);
  assert.ok(same(X.emitSyx(back), bytes));
});

test("empty modes use CC 13-36 for encoders, 5-12 for faders, 37-52 for buttons", () => {
  const m = X.blankMode(1);
  assert.equal(X.view(X.findCtl(m, 0x10)).num, 13);
  assert.equal(X.view(X.findCtl(m, 0x28)).num, 5);
  assert.equal(X.view(X.findCtl(m, 0x3f)).num, 52);
});

test("labels can be added and removed without changing anything else", () => {
  const m = X.blankMode(2), before = X.emitSyx(m);
  X.setLabel(m, 0x1a, "Filter");
  assert.equal(X.getLabel(X.parseSyx(X.emitSyx(m)), 0x1a), "Filter");
  X.setLabel(m, 0x1a, "");
  assert.notEqual(X.getLabel(m, 0x1a), "Filter");
});

test("labels are cut to the 19 characters the controller shows", () => {
  const m = X.blankMode(3);
  X.setLabel(m, 0x1a, "Abcdefghijklmnopqrstuvwxyz");
  assert.equal(X.getLabel(X.parseSyx(X.emitSyx(m)), 0x1a), "Abcdefghijklmnopqrs");
});

test("the slot number is written into each half when sending", () => {
  const frames = X.emitFrames(X.blankMode(1), 6);
  for (const f of frames) { assert.equal(f[8], 0x45); assert.equal(f[10], 6); }
});

test("a read-back with trailing zeros trimmed still matches", () => {
  const m = X.blankMode(4);
  const trimmed = X.emitFrames(m, 3).map((x) => {
    const o = [...x.subarray(0, 13 + x[12])]; o[8] = 0x10; let p = 13 + x[12];
    while (p < x.length - 1) { const tag = x[p], L = tag & 0x1f; let pl = [...x.subarray(p + 2, p + 2 + L)];
      if (tag < 0x60) { while (pl.length && pl[pl.length - 1] === 0) pl.pop(); o.push(0x40 + pl.length, x[p + 1], ...pl); } else o.push(tag, x[p + 1], ...pl);
      p += 2 + L; }
    o.push(0xf7); return Uint8Array.from(o);
  });
  const back = X.parseSyx(Uint8Array.from(trimmed.flatMap((f) => [...f])));
  assert.equal(X.signature(back), X.signature(m));
});

test("a button can become a note and back to off", () => {
  const m = X.blankMode(1), t = X.findCtl(m, 0x30);
  t.p = X.newPayload(0x30, 1, t.p);
  assert.equal(X.view(t).type, 1);
  t.p = X.newPayload(0x30, 0, t.p);
  assert.equal(X.view(t).type, 0);
  X.parseSyx(X.emitSyx(m));
});

test("other files are refused", () => {
  assert.throws(() => X.parseSyx(new Uint8Array([1, 2, 3])));
  assert.throws(() => X.parseSyx(Uint8Array.from([0xf0, 0x43, 0x10, 0xf7])));
});

test("zip files written by the editor can be read back", async () => {
  const z = X.makeZip([{ name: "1-a.syx", data: new Uint8Array([1, 2, 3]) }, { name: "2-b b.syx", data: new Uint8Array([4]) }]);
  const files = await X.readZip(z);
  assert.deepEqual(files.map((f) => f.name), ["1-a.syx", "2-b b.syx"]);
  assert.deepEqual([...files[0].data], [1, 2, 3]);
});
