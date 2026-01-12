/**
 * Seeded random number generator using mulberry32 algorithm
 * Provides deterministic pseudo-random numbers for daily puzzle generation
 */

/**
 * Simple hash function to convert string to seed number
 */
export function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash);
}

/**
 * Mulberry32 PRNG - simple, fast, and good quality
 * Returns a function that generates random numbers [0, 1)
 */
export function createSeededRandom(seed: number): () => number {
  let state = seed;
  
  return function() {
    state |= 0;
    state = state + 0x6D2B79F5 | 0;
    let t = Math.imul(state ^ state >>> 15, 1 | state);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/**
 * Create a seeded random generator from a date string (YYYY-MM-DD)
 */
export function createDateSeededRandom(dateString: string): () => number {
  const seed = hashString(dateString);
  return createSeededRandom(seed);
}

/**
 * Shuffle array using Fisher-Yates algorithm with seeded random
 */
export function shuffleArray<T>(array: T[], random: () => number): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Select random element from array using seeded random
 */
export function randomElement<T>(array: T[], random: () => number): T {
  return array[Math.floor(random() * array.length)];
}
