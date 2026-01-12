/**
 * Tests for puzzle generation
 * Run with: node --test
 */

import { test } from 'node:test';
import assert from 'node:assert';
import { generateDailyPuzzle, getTodayDateString } from '../puzzle';

test('same date produces same puzzle', () => {
  const date = '2026-01-12';
  const puzzle1 = generateDailyPuzzle(date);
  const puzzle2 = generateDailyPuzzle(date);
  
  assert.deepStrictEqual(puzzle1, puzzle2, 'Same date should produce identical puzzle');
});

test('different dates produce different puzzles', () => {
  const puzzle1 = generateDailyPuzzle('2026-01-12');
  const puzzle2 = generateDailyPuzzle('2026-01-13');
  
  const same = 
    puzzle1.columnLetters.every((l, i) => l === puzzle2.columnLetters[i]) &&
    puzzle1.rowLetters.every((l, i) => l === puzzle2.rowLetters[i]);
  
  assert.ok(!same, 'Different dates should likely produce different puzzles');
});

test('puzzle has correct structure', () => {
  const puzzle = generateDailyPuzzle('2026-01-12');
  
  assert.strictEqual(puzzle.columnLetters.length, 3, 'Should have 3 column letters');
  assert.strictEqual(puzzle.rowLetters.length, 3, 'Should have 3 row letters');
  assert.ok(puzzle.minWordsPerCell > 0, 'Should have minimum words per cell');
  assert.strictEqual(puzzle.date, '2026-01-12', 'Should have correct date');
});

test('puzzle letters are unique within columns', () => {
  const puzzle = generateDailyPuzzle('2026-01-12');
  
  const uniqueColumns = new Set(puzzle.columnLetters);
  assert.strictEqual(uniqueColumns.size, 3, 'Column letters should be unique');
});

test('puzzle letters are unique within rows', () => {
  const puzzle = generateDailyPuzzle('2026-01-12');
  
  const uniqueRows = new Set(puzzle.rowLetters);
  assert.strictEqual(uniqueRows.size, 3, 'Row letters should be unique');
});

test('getTodayDateString returns UTC date in correct format', () => {
  const dateString = getTodayDateString();
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  
  assert.ok(regex.test(dateString), 'Date should be in YYYY-MM-DD format');
});
