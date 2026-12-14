// Tests for xl3mode without a controller: the mode codec (CORE), and the MIDI layer (MIDI) over the shared
// midi-core built into the page, against a virtual controller (createMockTransport). Run with: node --test tests/
// The code is read straight out of src/editor.html: <script id="midi-core">, /*CORE-START*/…/*CORE-END*/
// and /*MIDI-START*/…/*MIDI-END*/. Those parts don't touch the page, so they run in Node as they are.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../src/editor.html', import.meta.url), 'utf8');
const part = (re, what) => { const m = html.match(re); if (!m) throw new Error(`${what} not found in xl3mode.html`); return m[1]; };
const midiCore = part(/<script id="midi-core">\n([\s\S]*?)\n<\/script>/, '<script id="midi-core">');
const core = part(/\/\*CORE-START\*\/([\s\S]*?)\/\*CORE-END\*\//, 'CORE');
const midiPart = part(/\/\*MIDI-START\*\/([\s\S]*?)\/\*MIDI-END\*\//, 'MIDI');
const blank = html.slice(html.indexOf('function blankPayload'), html.indexOf('async function swapSet'));
const X = new Function(`${midiCore}\n${core}\n${blank}\n${midiPart}\nreturn { blankMode, setLabel, MidiCore, createMockTransport, PRE, parseSyx, emitSyx,
  emitFrames, signature, view, kind, isMain, isDaw, dawInput, modeVal, slotOf, readMode, writeFrames, ccMessages, sendPaced };`)();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// a sample mode: the empty mode 5 with a few labels
const sample = X.blankMode(5); sample.name = 'Test mode';
for (const [id, t] of [[0x10, 'Reverb'], [0x28, 'Drums'], [0x30, 'Mute 1']]) X.setLabel(sample, id, t);

/* ---- codec ---- */

test('codec: a mode survives emit → parse unchanged', () => {
  const again = X.parseSyx(X.emitSyx(sample));
  assert.equal(again.name, sample.name);
  assert.equal(X.signature(again), X.signature(sample));
  assert.deepEqual(X.emitSyx(again), X.emitSyx(sample));
});

test('codec: frames carry the slot, and broken files are refused', () => {
  const [a, b] = X.emitFrames(sample, 4);
  assert.deepEqual([a[9], a[10], b[9], b[10]], [0, 4, 3, 4]);
  assert.throws(() => X.parseSyx(a), /both of its halves/);
  assert.throws(() => X.parseSyx(Uint8Array.from([0xf0, 1, 2, 3])), /not terminated/);
});

test('codec: slot ↔ mode value for the DAW port', () => {
  for (let s = 1; s <= 16; s++) assert.equal(X.slotOf(X.modeVal(s)), s);
  assert.equal(X.slotOf(0), 0);
});

/* ---- port selection ---- */

const LINUX = [ // ALSA names, as on Linux and the Chromebook
  { id: 'i1', name: 'LCXL3 1 MIDI', type: 'input' }, { id: 'i2', name: 'LCXL3 1 DAW', type: 'input' },
  { id: 'i3', name: 'LCXL3 1 DIN', type: 'input' }, { id: 'i4', name: 'Midi Through Port-0', type: 'input' },
  { id: 'o1', name: 'LCXL3 1 MIDI', type: 'output' }, { id: 'o2', name: 'LCXL3 1 DAW', type: 'output' },
  { id: 'o3', name: 'LCXL3 1 DIN', type: 'output' }, { id: 'o4', name: 'Midi Through Port-0', type: 'output' },
];
const WINDOWS = [
  { id: 'i0', name: 'Other Synth', type: 'input' },
  { id: 'i1', name: 'LCXL3 1 MIDI In', type: 'input' }, { id: 'i2', name: 'MIDIIN2 (LCXL3 1 MIDI In)', type: 'input' },
  { id: 'o1', name: 'LCXL3 1 MIDI Out', type: 'output' }, { id: 'o2', name: 'MIDIOUT2 (LCXL3 1 MIDI Out)', type: 'output' },
];

async function connected(ports, onSend) {
  const mock = X.createMockTransport({ ports, onSend });
  const midi = new X.MidiCore({ transport: mock });
  await midi.connect();
  return { mock, midi };
}
function pick(midi) {
  const main = midi.findPorts({ include: X.isMain }), daw = midi.findPorts({ include: X.isDaw }).outputs[0];
  return { inp: main.inputs[0], out: main.outputs[0], daw, dawIn: X.dawInput(midi.inputs, daw, main.inputs[0]) };
}

test('ports (Linux names): MIDI port for modes, DAW port for switching, DIN and others left alone', async () => {
  const p = pick((await connected(LINUX)).midi);
  assert.deepEqual([p.inp.id, p.out.id, p.daw.id, p.dawIn.id], ['i1', 'o1', 'o2', 'i2']);
});

test('ports (Windows names): MIDIIN2/MIDIOUT2 are the DAW port', async () => {
  const p = pick((await connected(WINDOWS)).midi);
  assert.deepEqual([p.inp.id, p.out.id, p.daw.id, p.dawIn.id], ['i1', 'o1', 'o2', 'i2']);
});

test('ports: no LCXL3 connected → nothing picked', async () => {
  const p = pick((await connected(LINUX.filter((x) => !x.name.startsWith('LCXL3')))).midi);
  assert.deepEqual([p.inp, p.out, p.daw, p.dawIn], [undefined, undefined, undefined, null]);
});

/* ---- slots over ask() ---- */

// A virtual LCXL3 on the MIDI port: 15 slots, answers reads (0x40 → 0x10) and writes (0x45 → 0x15 ack).
function fakeController({ silent = false } = {}) {
  const slots = new Map([[3, X.emitFrames(sample, 2)]]);
  const head = [0xf0, ...X.PRE];
  const onSend = (port, d, mock) => {
    if (port !== 'o1' || silent || d[0] !== 0xf0 || !head.every((x, i) => d[i] === x)) return;
    const cmd = d[8], page = d[9], slot = d[10] + 1;
    setTimeout(() => {
      if (cmd === 0x40) {
        const fr = (slots.get(slot) || X.emitFrames({ name: '', frames: [{ page: 0, toks: [] }, { page: 3, toks: [] }] }, slot - 1))[page ? 1 : 0];
        const reply = Uint8Array.from(fr); reply[8] = 0x10; mock.inject('i1', reply);
      } else if (cmd === 0x45) {
        const cur = slots.get(slot) || [];
        cur[page ? 1 : 0] = d; slots.set(slot, cur);
        mock.inject('i1', [...head, 0x15, page, 0xf7]);
      }
    }, 2);
  };
  return { slots, onSend };
}

test('readMode: both halves of a slot are asked for in turn and parsed', async () => {
  const ctl = fakeController();
  const { mock, midi } = await connected(LINUX, ctl.onSend);
  const { inp, out } = pick(midi); midi.listen(inp);
  const got = await X.readMode(midi, inp, out, 3);
  assert.equal(X.signature(got), X.signature(sample));
  assert.equal(got.src, 'slot 3');
  const reqs = mock.sent.filter((s) => s.port === 'o1').map((s) => [s.data[8], s.data[9], s.data[10]]);
  assert.deepEqual(reqs, [[0x40, 0, 2], [0x40, 3, 2]]);
  assert.match(midi.traceText(), /→ +12 bytes/);
});

test('writeFrames + readMode: a mode written to a slot reads back the same', async () => {
  const ctl = fakeController();
  const { mock, midi } = await connected(LINUX, ctl.onSend);
  const { inp, out } = pick(midi); midi.listen(inp);
  await X.writeFrames(midi, inp, out, 7, sample);
  const back = await X.readMode(midi, inp, out, 7);
  assert.equal(X.signature(back), X.signature(sample));
  assert.equal(mock.sent.filter((s) => s.data[8] === 0x45).length, 2);
});

test('ask: a reply on the DAW port does not count, the read times out with a clear message', async () => {
  const { mock, midi } = await connected(LINUX, (port, d) => {
    if (port === 'o1' && d[8] === 0x40) { const r = Uint8Array.from(X.emitFrames(sample, 0)[0]); r[8] = 0x10; setTimeout(() => mock.inject('i2', r), 1); }
  });
  const { inp, out, dawIn } = pick(midi); midi.listen(inp); midi.listen(dawIn);
  const t0 = Date.now();
  await assert.rejects(X.readMode(midi, inp, out, 1), /No reply from the controller \(timeout\)/);
  assert.ok(Date.now() - t0 >= 1400, 'waited for the 1.5 s timeout');
});

/* ---- paced CC push ---- */

test('ccMessages: one message per channel:CC, faders left out', () => {
  const pages = [sample, sample];
  const { msgs, onFad } = X.ccMessages(pages, (v) => (v.type === 2 ? 64 : null));
  assert.ok(msgs.length > 0);
  assert.equal(new Set(msgs.map((m) => m.key)).size, msgs.length);
  for (const m of msgs) {
    assert.equal(m.bytes.length, 3); assert.equal(m.bytes[0] & 0xf0, 0xb0); assert.equal(m.bytes[2], 64);
    assert.equal(m.key, `${(m.bytes[0] & 15) + 1}:${m.bytes[1]}`);
  }
  assert.ok(Number.isInteger(onFad));
  assert.deepEqual(X.ccMessages(pages, () => null), { msgs: [], onFad: 0 });
});

test('sendPaced: at most 4 messages per 10 ms, all sent before it resolves', async () => {
  const { mock, midi } = await connected(LINUX);
  const { out } = pick(midi);
  const msgs = Array.from({ length: 20 }, (_, i) => ({ bytes: [0xb0, i, 100], key: `1:${i}` }));
  const t0 = Date.now();
  await X.sendPaced(out, msgs);
  const sent = mock.sent.filter((s) => s.port === 'o1');
  assert.equal(sent.length, 20);
  assert.deepEqual(sent.map((s) => s.data[1]), msgs.map((m) => m.bytes[1]));
  for (let i = 4; i < sent.length; i++) assert.ok(sent[i].t - sent[i - 4].t >= 9, `message ${i} came too soon`);
  assert.ok(Date.now() - t0 >= 4 * 9, 'five ticks take about 40 ms');
});

test('sendPaced: a newer value for the same channel:CC replaces the waiting one', async () => {
  const { mock, midi } = await connected(LINUX);
  const { out } = pick(midi);
  await X.sendPaced(out, [{ bytes: [0xb0, 1, 10], key: '1:1' }, { bytes: [0xb0, 2, 20], key: '1:2' }, { bytes: [0xb0, 1, 99], key: '1:1' }]);
  assert.deepEqual(mock.sent.map((s) => [...s.data]), [[0xb0, 1, 99], [0xb0, 2, 20]]);
});

test('sendPaced: an unplugged port ends with an error instead of hanging', async () => {
  const { mock, midi } = await connected(LINUX);
  const { out } = pick(midi);
  const msgs = Array.from({ length: 12 }, (_, i) => ({ bytes: [0xb0, i, 1], key: `1:${i}` }));
  setTimeout(() => mock.unplug('o1'), 5);
  await assert.rejects(Promise.race([X.sendPaced(out, msgs), sleep(1000).then(() => { throw new Error('hung'); })]), /not connected/);
  assert.ok(mock.sent.length < 12);
});
