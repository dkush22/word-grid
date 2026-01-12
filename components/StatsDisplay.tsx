'use client';

import { loadStreak, loadStatistics } from '@/lib/storage';

interface StatsDisplayProps {
  onClose: () => void;
}

export function StatsDisplay({ onClose }: StatsDisplayProps) {
  const streak = loadStreak();
  const stats = loadStatistics();

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full">
        <h2 className="text-2xl font-bold mb-6 text-center">Statistics</h2>
        
        <div className="space-y-6">
          {/* Streaks */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Streaks 🔥</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
                <div className="text-3xl font-bold">{streak.current}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Current</div>
              </div>
              <div className="text-center p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
                <div className="text-3xl font-bold">{streak.longest}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Longest</div>
              </div>
            </div>
          </div>

          {/* Game Stats */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Performance 📊</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-gray-100 dark:bg-gray-700 rounded-lg">
                <span className="text-gray-600 dark:text-gray-400">Games Played</span>
                <span className="font-bold">{stats.gamesPlayed}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-100 dark:bg-gray-700 rounded-lg">
                <span className="text-gray-600 dark:text-gray-400">Games Completed</span>
                <span className="font-bold">{stats.gamesCompleted}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-100 dark:bg-gray-700 rounded-lg">
                <span className="text-gray-600 dark:text-gray-400">Best Score</span>
                <span className="font-bold text-green-600 dark:text-green-400">{stats.bestScore.toFixed(0)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-100 dark:bg-gray-700 rounded-lg">
                <span className="text-gray-600 dark:text-gray-400">Average Score</span>
                <span className="font-bold">{stats.averageScore.toFixed(0)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-100 dark:bg-gray-700 rounded-lg">
                <span className="text-gray-600 dark:text-gray-400">Total Mistakes</span>
                <span className="font-bold">{stats.totalMistakes}</span>
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full mt-6 px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  );
}
