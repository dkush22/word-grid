/**
 * Daily puzzle generation for Word Grid
 * 
 * Generates deterministic daily puzzles based on UTC date
 * Ensures all grid cells have sufficient valid word options
 */

import { getConstraintCoverage } from './dictionary';
import { createDateSeededRandom, shuffleArray } from './seededRandom';

export interface DailyPuzzle {
  date: string; // YYYY-MM-DD in UTC
  columnLetters: [string, string, string]; // starts with
  rowLetters: [string, string, string]; // ends with
  minWordsPerCell: number;
}

// Letters to avoid for MVP (harder to work with)
const EXCLUDED_LETTERS = ['q', 'x', 'z', 'j'];

// Minimum number of candidate words per cell intersection
const MIN_WORDS_PER_CELL = 200;

/**
 * Get today's date in YYYY-MM-DD format (UTC)
 */
export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const day = String(now.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Get all available letters (excluding problematic ones)
 */
function getAvailableLetters(): string[] {
  const allLetters = 'abcdefghijklmnopqrstuvwxyz'.split('');
  return allLetters.filter(letter => !EXCLUDED_LETTERS.includes(letter));
}

/**
 * Check if a combination of start and end letters produces a valid puzzle
 * (all 9 cells have at least MIN_WORDS_PER_CELL options)
 */
function isValidPuzzleCombination(
  startLetters: string[],
  endLetters: string[],
  coverage: Map<string, number>
): boolean {
  for (const start of startLetters) {
    for (const end of endLetters) {
      const key = `${start}_${end}`;
      const count = coverage.get(key) || 0;
      if (count < MIN_WORDS_PER_CELL) {
        return false;
      }
    }
  }
  return true;
}

/**
 * Generate a daily puzzle for a given date
 * Uses seeded random to ensure deterministic generation
 */
export function generateDailyPuzzle(dateString: string): DailyPuzzle {
  const random = createDateSeededRandom(dateString);
  const availableLetters = getAvailableLetters();
  const coverage = getConstraintCoverage();
  
  // Try to find a valid combination
  // Strategy: shuffle letters and try combinations until we find one that works
  let attempts = 0;
  const maxAttempts = 1000;
  
  while (attempts < maxAttempts) {
    const shuffledLetters = shuffleArray(availableLetters, random);
    
    // Take first 6 letters: 3 for columns, 3 for rows
    const columnLetters = shuffledLetters.slice(0, 3) as [string, string, string];
    const rowLetters = shuffledLetters.slice(3, 6) as [string, string, string];
    
    // Check if this combination is valid
    if (isValidPuzzleCombination(columnLetters, rowLetters, coverage)) {
      // Calculate minimum words across all cells
      let minWords = Infinity;
      for (const start of columnLetters) {
        for (const end of rowLetters) {
          const key = `${start}_${end}`;
          const count = coverage.get(key) || 0;
          minWords = Math.min(minWords, count);
        }
      }
      
      return {
        date: dateString,
        columnLetters,
        rowLetters,
        minWordsPerCell: minWords,
      };
    }
    
    attempts++;
  }
  
  // Fallback: use a known good combination (should rarely happen)
  console.warn(`Could not generate puzzle for ${dateString}, using fallback`);
  return {
    date: dateString,
    columnLetters: ['b', 'c', 'd'],
    rowLetters: ['e', 't', 's'],
    minWordsPerCell: MIN_WORDS_PER_CELL,
  };
}

/**
 * Get today's puzzle
 */
export function getTodaysPuzzle(): DailyPuzzle {
  const dateString = getTodayDateString();
  return generateDailyPuzzle(dateString);
}

/**
 * Get puzzle for a specific date (useful for testing)
 */
export function getPuzzleForDate(year: number, month: number, day: number): DailyPuzzle {
  const dateString = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  return generateDailyPuzzle(dateString);
}
