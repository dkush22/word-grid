/**
 * Scoring system for Word Grid
 * 
 * MVP: Uses word length as a proxy for rarity (longer = rarer = higher score)
 * Future: Can be replaced with frequency-based or usage-based scoring
 */

/**
 * Calculate rarity score for a word based on length
 * Longer words are considered rarer and score higher
 * 
 * Formula: 1 / log2(length + 1)
 * This creates a diminishing returns curve where very long words don't dominate
 * 
 * Examples:
 * - 3 letters: 0.5
 * - 5 letters: ~0.39
 * - 7 letters: 0.33
 * - 10 letters: ~0.29
 */
export function calculateRarityScore(word: string): number {
  const length = word.length;
  // Use length directly as a simple score (higher is better)
  // Scale: 3-letter word = 3 points, 10-letter word = 10 points
  return length;
}

/**
 * Calculate total score for all words in the grid
 */
export function calculateTotalScore(words: string[]): number {
  return words.reduce((sum, word) => sum + calculateRarityScore(word), 0);
}

/**
 * Calculate average word length (useful stat for sharing)
 */
export function calculateAverageLength(words: string[]): number {
  if (words.length === 0) return 0;
  const totalLength = words.reduce((sum, word) => sum + word.length, 0);
  return Math.round((totalLength / words.length) * 10) / 10; // Round to 1 decimal
}

/**
 * Get a performance rating based on score
 */
export function getPerformanceRating(score: number): string {
  if (score >= 80) return 'Legendary';
  if (score >= 70) return 'Excellent';
  if (score >= 60) return 'Great';
  if (score >= 50) return 'Good';
  if (score >= 40) return 'Decent';
  return 'Complete';
}

/**
 * Format score for display
 */
export function formatScore(score: number): string {
  return score.toFixed(0);
}
