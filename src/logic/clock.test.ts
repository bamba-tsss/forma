import { test } from 'node:test';
import assert from 'node:assert/strict';
import { announceMark, elapsedShare, mmss, secondsLeft, spokenDuration } from './clock.ts';

test('secondsLeft rounds up and never goes below zero', () => {
  assert.equal(secondsLeft(10_000, 0), 10);
  assert.equal(secondsLeft(10_000, 200), 10);
  assert.equal(secondsLeft(10_000, 9_001), 1);
  assert.equal(secondsLeft(10_000, 10_000), 0);
  assert.equal(secondsLeft(10_000, 20_000), 0);
});

test('mmss', () => {
  assert.equal(mmss(90), '1:30');
  assert.equal(mmss(5), '0:05');
  assert.equal(mmss(0), '0:00');
  assert.equal(mmss(-3), '0:00');
  assert.equal(mmss(600), '10:00');
});

test('spokenDuration in Portuguese', () => {
  assert.equal(spokenDuration(84), '1 minuto e 24 segundos');
  assert.equal(spokenDuration(60), '1 minuto');
  assert.equal(spokenDuration(120), '2 minutos');
  assert.equal(spokenDuration(1), '1 segundo');
  assert.equal(spokenDuration(0), '0 segundos');
  assert.equal(spokenDuration(61), '1 minuto e 1 segundo');
});

test('announceMark only changes at 30 s, 10 s and the end', () => {
  assert.equal(announceMark(90), null);
  assert.equal(announceMark(31), null);
  assert.equal(announceMark(30), 30);
  assert.equal(announceMark(11), 30);
  assert.equal(announceMark(10), 10);
  assert.equal(announceMark(1), 10);
  assert.equal(announceMark(0), 0);
});

test('elapsedShare', () => {
  assert.equal(elapsedShare(90, 90), 0);
  assert.equal(elapsedShare(45, 90), 0.5);
  assert.equal(elapsedShare(0, 90), 1);
  assert.equal(elapsedShare(120, 90), 0);
  assert.equal(elapsedShare(5, 0), 1);
});
