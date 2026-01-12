'use client';

import { DailyPuzzle } from '@/lib/puzzle';
import { GameState } from '@/lib/storage';
import { getPerformanceRating, calculateAverageLength } from '@/lib/scoring';
import { useState } from 'react';

interface ShareDialogProps {
  puzzle: DailyPuzzle;
  gameState: GameState;
  onClose: () => void;
}

export function ShareDialog({ puzzle, gameState, onClose }: ShareDialogProps) {
  const [copied, setCopied] = useState(false);

  const generateShareText = () => {
    const allWords = gameState.cells.flat().map(c => c.word);
    const score = gameState.score || 0;
    const rating = getPerformanceRating(score);
    const avgLength = calculateAverageLength(allWords);

    // Create emoji grid based on word lengths
    const grid = gameState.cells.map(row => 
      row.map(cell => {
        const len = cell.word.length;
        if (len <= 4) return '🟦';
        if (len <= 6) return '🟨';
        if (len <= 8) return '🟧';
        return '🟥';
      }).join('')
    ).join('\n');

    return `Word Grid ${puzzle.date}
${rating} - Score: ${score}
Mistakes: ${gameState.mistakes}
Avg Length: ${avgLength}

${grid}

Play at: ${typeof window !== 'undefined' ? window.location.origin : ''}`;
  };

  const handleShare = async () => {
    const shareText = generateShareText();

    if (navigator.share) {
      try {
        await navigator.share({ text: shareText });
      } catch (err) {
        // User cancelled or error occurred
        copyToClipboard(shareText);
      }
    } else {
      copyToClipboard(shareText);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const allWords = gameState.cells.flat().map(c => c.word);
  const score = gameState.score || 0;
  const rating = getPerformanceRating(score);
  const avgLength = calculateAverageLength(allWords);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full">
        <h2 className="text-2xl font-bold mb-4 text-center">Puzzle Complete! 🎉</h2>
        
        <div className="space-y-4 mb-6">
          <div className="text-center">
            <div className="text-4xl font-bold text-green-600 dark:text-green-400">{score}</div>
            <div className="text-gray-600 dark:text-gray-400">{rating}</div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold">{gameState.mistakes}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Mistakes</div>
            </div>
            <div>
              <div className="text-2xl font-bold">{avgLength}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Avg Length</div>
            </div>
          </div>

          {/* Word grid visualization */}
          <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
            <div className="text-xs text-gray-600 dark:text-gray-400 mb-2 text-center">
              Your Words
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              {allWords.map((word, i) => (
                <div key={i} className="text-center font-mono bg-white dark:bg-gray-800 py-1 px-2 rounded">
                  {word}
                </div>
              ))}
            </div>
          </div>

          {/* Emoji preview */}
          <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg text-center">
            <div className="text-2xl leading-relaxed whitespace-pre">
              {gameState.cells.map(row => 
                row.map(cell => {
                  const len = cell.word.length;
                  if (len <= 4) return '🟦';
                  if (len <= 6) return '🟨';
                  if (len <= 8) return '🟧';
                  return '🟥';
                }).join('')
              ).join('\n')}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400 mt-2">
              🟦 ≤4  🟨 5-6  🟧 7-8  🟥 9+
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleShare}
            className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            {copied ? 'Copied! ✓' : 'Share Results'}
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
