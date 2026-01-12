/**
 * Tests for seeded random number generator
 * Run with: node --test
 */

import { test } from 'node:test';
import assert from 'node:assert';
import { hashString, createSeededRandom, createDateSeededRandom } from '../seededRandom';

test('hashString produces consistent hashes', () => {
  const hash1 = hashString('2026-01-12');
  const hash2 = hashString('2026-01-12');
  assert.strictEqual(hash1, hash2, 'Same string should produce same hash');
});

test('hashString produces different hashes for different strings', () => {
  const hash1 = hashString('2026-01-12');
  const hash2 = hashString('2026-01-13');
  assert.notStrictEqual(hash1, hash2, 'Different strings should produce different hashes');
});

test('seeded random produces deterministic sequence', () => {
  const seed = 12345;
  const rng1 = createSeededRandom(seed);
  const rng2 = createSeededRandom(seed);
  
  const sequence1 = Array.from({ length: 10 }, () => rng1());
  const sequence2 = Array.from({ length: 10 }, () => rng2());
  
  assert.deepStrictEqual(sequence1, sequence2, 'Same seed should produce same sequence');
});

test('seeded random produces numbers between 0 and 1', () => {
  const rng = createSeededRandom(12345);
  
  for (let i = 0; i < 100; i++) {
    const num = rng();
    assert.ok(num >= 0 && num < 1, `Random number ${num} should be in [0, 1)`);
  }
});

test('date seeded random is consistent for same date', () => {
  const date = '2026-01-12';
  const rng1 = createDateSeededRandom(date);
  const rng2 = createDateSeededRandom(date);
  
  assert.strictEqual(rng1(), rng2(), 'Same date should produce same first random number');
});
