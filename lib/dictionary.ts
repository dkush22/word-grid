/**
 * Dictionary loading and preprocessing for the Word Grid game
 * 
 * Loads words_alpha.txt and builds efficient lookup structures:
 * - Set for O(1) word existence checks
 * - Map for O(1) lookup of words by (startLetter, endLetter) constraint
 */

import fs from 'fs';
import path from 'path';

export interface DictionaryData {
  words: Set<string>;
  lookupMap: Map<string, string[]>;
  stats: {
    totalWords: number;
    minLength: number;
    maxLength: number;
  };
}

let cachedDictionary: DictionaryData | null = null;

/**
 * Load and preprocess the dictionary file
 * This runs once at server startup and caches the result
 */
export function loadDictionary(): DictionaryData {
  if (cachedDictionary) {
    return cachedDictionary;
  }

  const dictionaryPath = path.join(process.cwd(), 'data', 'words_alpha.txt');
  const fileContent = fs.readFileSync(dictionaryPath, 'utf-8');
  const allWords = fileContent.split('\n').map(w => w.trim().toLowerCase()).filter(w => w.length > 0);

  // Filter: alphabetic only, minimum length 3
  const validWords = allWords.filter(word => {
    return word.length >= 3 && /^[a-z]+$/.test(word);
  });

  const words = new Set(validWords);
  
  // Build lookup map: "startLetter_endLetter" => list of words
  const lookupMap = new Map<string, string[]>();
  
  for (const word of validWords) {
    const startLetter = word[0];
    const endLetter = word[word.length - 1];
    const key = `${startLetter}_${endLetter}`;
    
    if (!lookupMap.has(key)) {
      lookupMap.set(key, []);
    }
    lookupMap.get(key)!.push(word);
  }

  // Calculate stats
  let minLength = Infinity;
  let maxLength = 0;
  for (const word of validWords) {
    minLength = Math.min(minLength, word.length);
    maxLength = Math.max(maxLength, word.length);
  }

  cachedDictionary = {
    words,
    lookupMap,
    stats: {
      totalWords: validWords.length,
      minLength,
      maxLength,
    },
  };

  console.log(`Dictionary loaded: ${cachedDictionary.stats.totalWords} words`);
  
  return cachedDictionary;
}

/**
 * Get words that match a specific start and end letter constraint
 */
export function getWordsForConstraint(startLetter: string, endLetter: string): string[] {
  const dict = loadDictionary();
  const key = `${startLetter.toLowerCase()}_${endLetter.toLowerCase()}`;
  return dict.lookupMap.get(key) || [];
}

/**
 * Check if a word exists in the dictionary
 */
export function isValidWord(word: string): boolean {
  const dict = loadDictionary();
  return dict.words.has(word.toLowerCase());
}

/**
 * Check if a word matches the constraint and exists in dictionary
 */
export function validateWordForCell(
  word: string,
  startLetter: string,
  endLetter: string
): { valid: boolean; reason?: string } {
  const normalizedWord = word.toLowerCase().trim();
  
  // Check length
  if (normalizedWord.length < 3) {
    return { valid: false, reason: 'Word must be at least 3 letters' };
  }
  
  // Check alphabetic
  if (!/^[a-z]+$/.test(normalizedWord)) {
    return { valid: false, reason: 'Word must contain only letters' };
  }
  
  // Check starts with
  if (normalizedWord[0] !== startLetter.toLowerCase()) {
    return { valid: false, reason: `Word must start with '${startLetter.toUpperCase()}'` };
  }
  
  // Check ends with
  if (normalizedWord[normalizedWord.length - 1] !== endLetter.toLowerCase()) {
    return { valid: false, reason: `Word must end with '${endLetter.toUpperCase()}'` };
  }
  
  // Check exists in dictionary
  if (!isValidWord(normalizedWord)) {
    return { valid: false, reason: 'Word not found in dictionary' };
  }
  
  return { valid: true };
}

/**
 * Get constraint coverage statistics for puzzle generation
 */
export function getConstraintCoverage(): Map<string, number> {
  const dict = loadDictionary();
  const coverage = new Map<string, number>();
  
  for (const [key, words] of dict.lookupMap.entries()) {
    coverage.set(key, words.length);
  }
  
  return coverage;
}
