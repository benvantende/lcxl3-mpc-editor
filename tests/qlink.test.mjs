// Run with: node --test tests/
// Tests the global MIDI Learn map (.xmm) -> Q-Links, the project's Q-Links (Screen vs Project mode), "(Submix)"
// labels and the lookup order: project MIDI Learn > .xmm Q-Link > OP-Z map. Made-up data only.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(root, "src", "editor.html"), "utf8");
const core = html.slice(html.indexOf("/*CORE-START*/"), html.indexOf("/*CORE-END*/"));
const X = new Function(core + "; return { parseXmm, chooseXmm, projectTargets, projectQLinks, qlinkText, ccTarget };")();

// A .xmm as the MPC writes it: 121 pairings, unlearned ones with channel -1, the placeholder on target 120.
function xmm(learn = {}) {
  let s = '<?xml version="1.0" encoding="UTF-8"?>\r\n\r\n<MidiLearnMap_ Manufacturer="User">\r\n';
  for (let t = 0; t <= 120; t++) {
    const [type, ch, d1, ctl] = learn[t] || (t === 120 ? [0, 0, 0, 4] : [0, -1, 0, 4]);
    s += `  <pairing>\r\n    <Target_ Target_control="${t}"/>\r\n    <Mapping_ Mapping_type="${type}" Mapping_channel="${ch}" Mapping_data1="${d1}" Mapping_control="${ctl}"\r\n              Mapping_reverse="0"/>\r\n  </pairing>\r\n`;
  }
  return s + "</MidiLearnMap_>\r\n";
}
const qlinks16 = Object.fromEntries([...Array(16)].map((_, i) => [24 + i, [2, 14, 13 + i, 6]]));

test(".xmm: Target_control 24-39 become Q-Link 1-16 on their channel:CC", () => {
  const x = X.parseXmm(xmm(qlinks16));
  assert.equal(x.assigned, 16);
  assert.equal(Object.keys(x.qlinks).length, 16);
  assert.equal(x.qlinks["14:13"], 1);
  assert.equal(x.qlinks["14:20"], 8);
  assert.equal(x.qlinks["14:28"], 16);
});

test(".xmm: unlearned entries (-1) and the 0:0 placeholder on target 120 are ignored", () => {
  const x = X.parseXmm(xmm());
  assert.equal(x.assigned, 0);
  assert.deepEqual(x.qlinks, {});
  assert.equal(X.parseXmm(xmm({ 120: [2, 0, 0, 6] })).assigned, 0);
});

test(".xmm: only CC learns on Q-Link targets become Q-Links; other learns still count as assignments", () => {
  const x = X.parseXmm(xmm({ 24: [1, 14, 60, 6], 25: [2, 14, 14, 6], 5: [2, 1, 30, 6] }));
  assert.equal(x.assigned, 3);
  assert.deepEqual(x.qlinks, { "14:14": 2 });
});

test(".xmm choice: the active mapping if it has assignments, else the most assignments, newest on a tie", () => {
  const empty = { name: "New MIDI Mapping.xmm", lastModified: 9, xmm: X.parseXmm(xmm()) };
  const full = { name: "New MIDI Mapping 7.xmm", lastModified: 5, xmm: X.parseXmm(xmm(qlinks16)) };
  const small = { name: "Small.xmm", lastModified: 8, xmm: X.parseXmm(xmm({ 24: [2, 14, 13, 6] })) };
  assert.equal(X.chooseXmm([empty, small, full], "").name, "New MIDI Mapping 7.xmm");
  assert.equal(X.chooseXmm([empty, small, full], "Small.xmm").name, "Small.xmm");
  assert.equal(X.chooseXmm([empty, small, full], "New MIDI Mapping.xmm").name, "New MIDI Mapping 7.xmm", "an empty active map is passed over");
  const small2 = { ...small, name: "Small 2.xmm", lastModified: 10 };
  assert.equal(X.chooseXmm([small, small2], "").name, "Small 2.xmm");
  assert.equal(X.chooseXmm([empty], ""), null);
});

// A made-up project: a Drums submix (also listed as a track, as the MPC does), Q-Links in Project mode banks 1 and 2.
const td = (track, parameter, extra = {}) => ({ version: 2, parameter, track, instrumentIndex: 257, paramType: 0, ...extra });
const group = (targets, controlValue = 0) => ({ name: "", controlType: 0, targetData: targets, momentary: 0, controlValue });
function project(mode, bank2 = []) {
  const bank1 = [group([td("Master Out", 7)], 78 / 127), group([td("Outputs 3/4", 10)], 0.5), group([td("Drums", 2147483647)])];
  while (bank1.length < 16) bank1.push(group([]));
  const b2 = bank2.slice(); while (b2.length < 16) b2.push(group([]));
  return {
    qlinkMode: mode,
    qlinkProjectModeAssignments: { version: 1, controlGroupData: bank1 },
    qlinkProjectModeAssignments2: { version: 1, controlGroupData: b2 },
    tracks: [{ name: "Drums" }, { name: "Bass" }, { name: "Kick", program: {} }],
    mixer: { submixes: [{ name: "Drums" }, { name: "Bass" }], sends: [] },
    midiLearnSettings: { controls: [
      { control: { name: "Drums (Send 1)", targetData: [td("Drums", 91)], controlValue: 7 / 127 }, mapping: { channel: 1, data1: 13 } },
      { control: { name: "Kick (Volume)", targetData: [td("Kick", 7)], controlValue: 0.5 }, mapping: { channel: 1, data1: 5 } },
    ] },
  };
}

test("submixes are marked (Submix), ordinary tracks are not", () => {
  const t = X.projectTargets(project("Screen"));
  assert.equal(t["1:13"][0].s, "Drums (Submix) · Send 1");
  assert.equal(t["1:5"][0].s, "Kick · Volume");
});

test("Q-Links in Screen mode: the number, the mode and Project bank 1 (bank 2 only when it has targets)", () => {
  const q = X.projectQLinks(project("Screen"));
  assert.equal(q.mode, "Screen");
  assert.equal(X.qlinkText(1, q), "Q-Link 1 · Screen mode (Project bank 1: Master Out · Volume — 78)");
  assert.equal(X.qlinkText(2, q), "Q-Link 2 · Screen mode (Project bank 1: Outputs 3/4 · Pan — 64)");
  assert.equal(X.qlinkText(3, q), "Q-Link 3 · Screen mode (Project bank 1: not assigned)", "a target without a parameter is not assigned");
  const q2 = X.projectQLinks(project("Screen", [group([td("Bass", 92)], 0.25)]));
  assert.equal(X.qlinkText(1, q2), "Q-Link 1 · Screen mode (Project bank 1: Master Out · Volume — 78; Project bank 2: Bass (Submix) · Send 2 — 32)");
});

test("Q-Links in Project mode show that bank's target; other modes show the mode with bank 1", () => {
  const b2 = [group([td("Bass", 92)], 0.25)];
  assert.equal(X.qlinkText(1, X.projectQLinks(project("Project 1", b2))), "Q-Link 1 · Project bank 1: Master Out · Volume — 78");
  assert.equal(X.qlinkText(1, X.projectQLinks(project("Project 2", b2))), "Q-Link 1 · Project bank 2: Bass (Submix) · Send 2 — 32");
  assert.equal(X.qlinkText(1, X.projectQLinks(project("Project", b2))), "Q-Link 1 · Project bank 1: Master Out · Volume — 78");
  assert.equal(X.qlinkText(1, X.projectQLinks(project("StepSequencer"))), "Q-Link 1 · StepSequencer mode (Project bank 1: Master Out · Volume — 78)");
  assert.equal(X.qlinkText(5, null), "Q-Link 5", "without a project: only the number");
});

test("lookup order: project MIDI Learn, then the .xmm Q-Link, then the OP-Z map", () => {
  const data = project("Screen"), targets = X.projectTargets(data), qinfo = X.projectQLinks(data);
  const map = { "1:13": 4, "14:13": 1, "5:3": 9 };
  assert.equal(X.ccTarget(targets, 1, 13, map, qinfo).from, "mpc", "project MIDI Learn wins over a Q-Link");
  assert.deepEqual(X.ccTarget(targets, 14, 13, map, qinfo), { from: "qlink", n: 1, s: "Q-Link 1 · Screen mode (Project bank 1: Master Out · Volume — 78)" });
  assert.deepEqual(X.ccTarget({}, 14, 13, map, null), { from: "qlink", n: 1, s: "Q-Link 1" }, "no project: still the Q-Link number");
  assert.equal(X.ccTarget({}, 5, 3, map, null).from, "qlink", "a Q-Link wins over the OP-Z map");
  assert.equal(X.ccTarget({}, 5, 4, map, null).from, "opz");
  assert.equal(X.ccTarget({}, 1, 102, map, null), null);
  assert.equal(X.ccTarget({}, 5, 3).from, "opz", "the old three-argument call still works");
});
