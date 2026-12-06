import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const sequence = JSON.parse(readFileSync(new URL('../lab/character-beauty/hatch-sequence.json', import.meta.url), 'utf8'));
const { cues, fragments, masterDurationMs, comparisonDurationsMs, effectProfiles, effectCues } = sequence;

// Freeze the visual authoring contract; these assertions do not certify a rendered pose.
function validate(candidate) {
  const { cues, fragments, masterDurationMs } = candidate;
  assert.equal(cues[0].atMs, 0);
  assert.equal(cues.at(-1).atMs, masterDurationMs);
  assert.ok(cues.every((cue, i) => Number.isInteger(cue.atMs) && (i === 0 || cue.atMs > cues[i - 1].atMs)));
  assert.deepEqual(fragments, ['front', 'right', 'left']);
  assert.deepEqual(cues.filter(cue => !cue.fragment).map(cue => cue.name), [
    'egg-rest', 'egg-crack', 'egg-opening', 'shell-only', 'body-emerges',
    'eye-buds', 'eyes-readable', 'look-around', 'notice-food', 'satisfied', 'complete',
  ]);
  const events = cues.filter(cue => cue.fragment);
  assert.deepEqual(events.map(({ name, fragment }) => [name, fragment]), fragments.flatMap(fragment =>
    ['turn-to-food', 'bite-contact', 'chew', 'swallow'].map(name => [name, fragment])));
  const time = name => cues.find(cue => cue.name === name).atMs;
  assert.ok(events[0].atMs > time('notice-food'));
  assert.ok(events.at(-1).atMs < time('satisfied'));
  assert.equal(time('egg-opening'), 2500);
  assert.equal(time('look-around'), 5000);
  assert.equal(events[0].atMs, 6500);
  assert.equal(time('satisfied'), 12500);
}

// Derive the review state only from the authored cues; never mutate gameplay or inventory.
function reviewAt(duration, elapsed) {
  const progress = Math.max(0, Math.min(masterDurationMs, elapsed / duration * masterDurationMs));
  const swallowed = cues.filter(cue => cue.name === 'swallow' && cue.atMs <= progress);
  let gain = 0;
  for (const cue of swallowed) {
    const next = cues[cues.indexOf(cue) + 1];
    gain += Math.min(1, (progress - cue.atMs) / (next.atMs - cue.atMs));
  }
  return {
    remaining: fragments.filter(fragment => !swallowed.some(cue => cue.fragment === fragment)),
    visualGain: gain / fragments.length,
    smile: progress >= cues.find(cue => cue.name === 'satisfied').atMs,
    complete: progress === masterDurationMs,
  };
}

test('one ordered master sequence keeps emergence, pause, three meals and satisfaction', () => {
  assert.equal(masterDurationMs, 14000);
  assert.deepEqual(comparisonDurationsMs, [8000, 12000, 16000]);
  validate(sequence);
});

test('all duration candidates preserve fragments until the corresponding swallow and gain after it', () => {
  for (const duration of [...comparisonDurationsMs, masterDurationMs]) {
    const at = master => reviewAt(duration, master / masterDurationMs * duration);
    let previousGain = 0;
    for (let t = 0; t <= masterDurationMs; t += 10) {
      const state = at(t);
      assert.ok(state.visualGain >= previousGain - 1e-10);
      previousGain = state.visualGain;
      if (t < 12500) assert.equal(state.smile, false);
    }
    for (const [index, fragment] of fragments.entries()) {
      const swallow = cues.find(cue => cue.fragment === fragment && cue.name === 'swallow');
      const next = cues[cues.indexOf(swallow) + 1];
      assert.ok(at(swallow.atMs - 1).remaining.includes(fragment));
      assert.ok(Math.abs(at(swallow.atMs - 1).visualGain - index / fragments.length) < 1e-9);
      assert.ok(!at(swallow.atMs + 1).remaining.includes(fragment));
      assert.ok(at(swallow.atMs + 1).visualGain > index / fragments.length);
      assert.ok(Math.abs(at(next.atMs).visualGain - (index + 1) / fragments.length) < 1e-9);
    }
    assert.deepEqual(reviewAt(duration, duration), { remaining: [], visualGain: 1, smile: true, complete: true });
  }
});

test('effect profiles are separate from the shared event sequence', () => {
  assert.deepEqual(effectProfiles, { ordinary: 'subtle', firstHatch: 'celebratory-subtle' });
  assert.deepEqual(effectCues, ['egg-crack', 'satisfied']);
  assert.ok(effectCues.every(name => cues.some(cue => cue.name === name && !cue.fragment)));
});

test('negative controls reject missing food, early satisfaction, and eyes before body', () => {
  const missing = structuredClone(sequence);
  missing.cues = missing.cues.filter(cue => !(cue.name === 'chew' && cue.fragment === 'right'));
  assert.throws(() => validate(missing), assert.AssertionError);
  const early = structuredClone(sequence);
  early.cues.find(cue => cue.name === 'satisfied').atMs = 11750;
  early.cues.sort((a, b) => a.atMs - b.atMs);
  assert.throws(() => validate(early), assert.AssertionError);
  const eyes = structuredClone(sequence);
  const bodyCue = eyes.cues.find(cue => cue.name === 'body-emerges');
  const eyeCue = eyes.cues.find(cue => cue.name === 'eye-buds');
  [bodyCue.name, eyeCue.name] = [eyeCue.name, bodyCue.name];
  assert.throws(() => validate(eyes), assert.AssertionError);
});
