import { test } from 'node:test';
import assert from 'node:assert/strict';
import { firstActive, groupCount, groups, nextActive, orderOf, upNext, type SeqBlock, type SetRef } from './sequence.ts';

const blk = (sets: number, warm = 0, superset: number | null = null, rest_s = 90): SeqBlock => ({
  superset, rest_s,
  warm: Array.from({ length: warm }, () => ({ done: false })),
  sets: Array.from({ length: sets }, () => ({ done: false })),
});
const tick = (blocks: SeqBlock[], r: SetRef) => { (r.warm ? blocks[r.b].warm : blocks[r.b].sets)[r.i].done = true; };
const key = (r: SetRef | null) => (r ? `${r.b}${r.warm ? 'W' : 'S'}${r.i + 1}` : 'end');

// bike (1 timed set) · RDL (1 warm-up, 3 sets) · Leg Curl + Hip Thrust superset (Hip Thrust 1 warm-up) · Calf
const workout = () => [blk(1, 0, null, 30), blk(3, 1, null, 90), blk(3, 0, 0, 90), blk(3, 1, 0, 90), blk(4)];

test('consecutive blocks with the same superset form one group', () => {
  assert.deepEqual(groups(workout()), [[0], [1], [2, 3], [4]]);
  assert.deepEqual(groups([blk(1, 0, 0), blk(1, 0, 1), blk(1, 0, 1)]), [[0], [1, 2]]);
});

test('a superset starts on its first exercise; each warm-up comes right before its own first set', () => {
  const w = workout();
  assert.deepEqual(orderOf(w, [2, 3]).map(key), ['2S1', '3W1', '3S1', '2S2', '3S2', '2S3', '3S3']);
  assert.deepEqual(orderOf(w, [1]).map(key), ['1W1', '1S1', '1S2', '1S3']);
});

test('no rest inside a round, the round rest after its last exercise', () => {
  const w = workout();
  for (const r of orderOf(w, [0, ]).concat(orderOf(w, [1]))) tick(w, r);
  let r: SetRef = { b: 2, i: 0, warm: false };
  tick(w, r);
  let n = nextActive(w, r);
  assert.equal(key(n.next), '3W1');
  assert.equal(n.hop, true);
  assert.equal(n.rest_s, 0);
  r = n.next!; tick(w, r); n = nextActive(w, r);
  assert.equal(key(n.next), '3S1');
  assert.equal(n.rest_s, 60, 'a warm-up gets the short warm-up rest');
  r = n.next!; tick(w, r); n = nextActive(w, r);
  assert.equal(key(n.next), '2S2');
  assert.equal(n.hop, false);
  assert.equal(n.rest_s, 90);
  r = n.next!; tick(w, r); n = nextActive(w, r);
  assert.equal(key(n.next), '3S2');
  assert.equal(n.hop, true);
});

test('leaving a group moves to the next group with a pending set, and wraps around', () => {
  const w = workout();
  tick(w, { b: 0, i: 0, warm: false });
  const n = nextActive(w, { b: 0, i: 0, warm: false });
  assert.equal(n.left, true);
  assert.equal(key(n.next), '1W1');
  assert.equal(n.rest_s, 30);
  // Skip ahead: everything after RDL done, RDL pending → from Calf it wraps back to RDL.
  for (const g of [[2, 3], [4]]) for (const r of orderOf(w, g)) tick(w, r);
  assert.equal(key(nextActive(w, { b: 4, i: 3, warm: false }).next), '1W1');
  assert.equal(upNext(w, 3), 1);
});

test('the end of the workout', () => {
  const w = [blk(1)];
  tick(w, { b: 0, i: 0, warm: false });
  const n = nextActive(w, { b: 0, i: 0, warm: false });
  assert.equal(n.next, null);
  assert.equal(firstActive(w), null);
  assert.equal(upNext(w, 0), null);
});

test('counts and first active set', () => {
  const w = workout();
  assert.equal(key(firstActive(w)), '0S1');
  tick(w, { b: 2, i: 0, warm: false });
  assert.deepEqual(groupCount(w, [2, 3]), [1, 6]);
});
