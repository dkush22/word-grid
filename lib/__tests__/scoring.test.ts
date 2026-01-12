/**
 * Tests for scoring system
 * Run with: node --test
 */

import { test } from 'node:test';
import assert from 'node:assert';
import { calculateRarityScore, calculateTotalScore, calculateAverageLength, getPerformanceRating } from '../scoring';

test('rarity score increases with word length', () => {
  const score3 = calculateRarityScore('cat');
  const score5 = calculateRarityScore('world');
  const score10 = calculateRarityScore('wonderful!');
  
  assert.ok(score5 > score3, 'Longer word should have higher score');
  assert.ok(score10 > score5, 'Longer word should have higher score');
});

test('total score sums individual scores', () => {
  const words = ['cat', 'dog', 'bird'];
  const total = calculateTotalScore(words);
  const expected = words.reduce((sum, w) => sum + calculateRarityScore(w), 0);
  
  assert.strictEqual(total, expected, 'Total should equal sum of individual scores');
});

test('average length calculates correctly', () => {
  const words = ['cat', 'dog', 'bird', 'fish'];
  const avg = calculateAverageLength(words);
  const expected = (3 + 3 + 4 + 4) / 4; // 3.5
  
  assert.strictEqual(avg, expected, 'Should calculate correct average');
});

test('average length handles empty array', () => {
  const avg = calculateAverageLength([]);
  assert.strictEqual(avg, 0, 'Empty array should return 0');
});

test('performance rating returns correct tier', () => {
  assert.strictEqual(getPerformanceRating(85), 'Legendary');
  assert.strictEqual(getPerformanceRating(75), 'Excellent');
  assert.strictEqual(getPerformanceRating(65), 'Great');
  assert.strictEqual(getPerformanceRating(55), 'Good');
  assert.strictEqual(getPerformanceRating(45), 'Decent');
  assert.strictEqual(getPerformanceRating(35), 'Complete');
});
