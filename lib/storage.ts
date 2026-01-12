/**
 * LocalStorage utilities for Word Grid
 * Handles game state persistence, streaks, and statistics
 */

export interface CellState {
  word: string;
  locked: boolean;
}

export interface GameState {
  date: string; // YYYY-MM-DD
  cells: CellState[][]; // 3x3 grid
  mistakes: number;
  completed: boolean;
  completedAt?: string; // ISO timestamp
  score?: number;
}

export interface StreakData {
  current: number;
  longest: number;
  lastCompletedDate: string; // YYYY-MM-DD
}

export interface Statistics {
  gamesPlayed: number;
  gamesCompleted: number;
  totalMistakes: number;
  averageScore: number;
  bestScore: number;
}

const STORAGE_KEYS = {
  GAME_STATE: 'wordgrid_game_state',
  STREAK: 'wordgrid_streak',
  STATISTICS: 'wordgrid_statistics',
} as const;

/**
 * Check if localStorage is available
 */
function isLocalStorageAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  
  try {
    const test = '__localStorage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch {
    return false;
  }
}

/**
 * Save game state
 */
export function saveGameState(state: GameState): void {
  if (!isLocalStorageAvailable()) return;
  
  try {
    localStorage.setItem(STORAGE_KEYS.GAME_STATE, JSON.stringify(state));
  } catch (error) {
    console.error('Failed to save game state:', error);
  }
}

/**
 * Load game state
 */
export function loadGameState(): GameState | null {
  if (!isLocalStorageAvailable()) return null;
  
  try {
    const data = localStorage.getItem(STORAGE_KEYS.GAME_STATE);
    if (!data) return null;
    return JSON.parse(data);
  } catch (error) {
    console.error('Failed to load game state:', error);
    return null;
  }
}

/**
 * Clear game state
 */
export function clearGameState(): void {
  if (!isLocalStorageAvailable()) return;
  localStorage.removeItem(STORAGE_KEYS.GAME_STATE);
}

/**
 * Initialize empty game state for a date
 */
export function createEmptyGameState(date: string): GameState {
  return {
    date,
    cells: Array(3).fill(null).map(() => 
      Array(3).fill(null).map(() => ({ word: '', locked: false }))
    ),
    mistakes: 0,
    completed: false,
  };
}

/**
 * Load streak data
 */
export function loadStreak(): StreakData {
  if (!isLocalStorageAvailable()) {
    return { current: 0, longest: 0, lastCompletedDate: '' };
  }
  
  try {
    const data = localStorage.getItem(STORAGE_KEYS.STREAK);
    if (!data) return { current: 0, longest: 0, lastCompletedDate: '' };
    return JSON.parse(data);
  } catch (error) {
    console.error('Failed to load streak:', error);
    return { current: 0, longest: 0, lastCompletedDate: '' };
  }
}

/**
 * Update streak when puzzle is completed
 */
export function updateStreak(completedDate: string): StreakData {
  const streak = loadStreak();
  
  // Check if this is the next day after last completion
  const lastDate = new Date(streak.lastCompletedDate + 'T00:00:00Z');
  const currentDate = new Date(completedDate + 'T00:00:00Z');
  const daysDiff = Math.floor((currentDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
  
  if (daysDiff === 1) {
    // Consecutive day - increment streak
    streak.current += 1;
  } else if (daysDiff === 0) {
    // Same day - don't change streak
    // (shouldn't happen, but handle it)
  } else {
    // Streak broken - reset to 1
    streak.current = 1;
  }
  
  // Update longest streak
  streak.longest = Math.max(streak.longest, streak.current);
  streak.lastCompletedDate = completedDate;
  
  if (isLocalStorageAvailable()) {
    try {
      localStorage.setItem(STORAGE_KEYS.STREAK, JSON.stringify(streak));
    } catch (error) {
      console.error('Failed to save streak:', error);
    }
  }
  
  return streak;
}

/**
 * Load statistics
 */
export function loadStatistics(): Statistics {
  if (!isLocalStorageAvailable()) {
    return {
      gamesPlayed: 0,
      gamesCompleted: 0,
      totalMistakes: 0,
      averageScore: 0,
      bestScore: 0,
    };
  }
  
  try {
    const data = localStorage.getItem(STORAGE_KEYS.STATISTICS);
    if (!data) {
      return {
        gamesPlayed: 0,
        gamesCompleted: 0,
        totalMistakes: 0,
        averageScore: 0,
        bestScore: 0,
      };
    }
    return JSON.parse(data);
  } catch (error) {
    console.error('Failed to load statistics:', error);
    return {
      gamesPlayed: 0,
      gamesCompleted: 0,
      totalMistakes: 0,
      averageScore: 0,
      bestScore: 0,
    };
  }
}

/**
 * Update statistics when game is completed
 */
export function updateStatistics(score: number, mistakes: number): void {
  const stats = loadStatistics();
  
  stats.gamesPlayed += 1;
  stats.gamesCompleted += 1;
  stats.totalMistakes += mistakes;
  
  // Update average score
  const totalScore = stats.averageScore * (stats.gamesCompleted - 1) + score;
  stats.averageScore = totalScore / stats.gamesCompleted;
  
  // Update best score
  stats.bestScore = Math.max(stats.bestScore, score);
  
  if (isLocalStorageAvailable()) {
    try {
      localStorage.setItem(STORAGE_KEYS.STATISTICS, JSON.stringify(stats));
    } catch (error) {
      console.error('Failed to save statistics:', error);
    }
  }
}
