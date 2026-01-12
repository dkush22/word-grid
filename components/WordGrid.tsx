'use client';

import { useState, useEffect, useRef } from 'react';
import { DailyPuzzle } from '@/lib/puzzle';
import { CellState, GameState, saveGameState, loadGameState, createEmptyGameState, updateStreak, updateStatistics, loadStreak } from '@/lib/storage';
import { calculateTotalScore, getPerformanceRating } from '@/lib/scoring';
import { GridCell } from './GridCell';
import { ShareDialog } from './ShareDialog';
import { StatsDisplay } from './StatsDisplay';

interface WordGridProps {
  puzzle: DailyPuzzle;
}

export function WordGrid({ puzzle }: WordGridProps) {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [focusedCell, setFocusedCell] = useState<{ row: number; col: number } | null>(null);
  const [showShare, setShowShare] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [validationCache, setValidationCache] = useState<Map<string, { valid: boolean; reason?: string }>>(new Map());
  const gridRef = useRef<HTMLDivElement>(null);

  // Initialize or load game state
  useEffect(() => {
    const saved = loadGameState();
    
    if (saved && saved.date === puzzle.date) {
      // Continue existing game
      setGameState(saved);
      if (saved.completed) {
        setShowShare(true);
      }
    } else {
      // Start new game
      const newState = createEmptyGameState(puzzle.date);
      setGameState(newState);
      saveGameState(newState);
    }
  }, [puzzle.date]);

  // Save game state whenever it changes
  useEffect(() => {
    if (gameState) {
      saveGameState(gameState);
    }
  }, [gameState]);

  const validateWord = async (word: string, row: number, col: number): Promise<{ valid: boolean; reason?: string }> => {
    const cacheKey = `${word}_${row}_${col}`;
    
    // Check cache first
    if (validationCache.has(cacheKey)) {
      return validationCache.get(cacheKey)!;
    }

    // Get all used words except the current cell
    const usedWords: string[] = [];
    gameState?.cells.forEach((cellRow, r) => {
      cellRow.forEach((cell, c) => {
        if (cell.locked && (r !== row || c !== col)) {
          usedWords.push(cell.word);
        }
      });
    });

    const response = await fetch('/api/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        word,
        start: puzzle.columnLetters[col],
        end: puzzle.rowLetters[row],
        usedWords,
      }),
    });

    const result = await response.json();
    
    // Cache the result
    setValidationCache(prev => new Map(prev).set(cacheKey, result));
    
    return result;
  };

  const handleCellChange = (row: number, col: number, value: string) => {
    if (!gameState) return;

    const newState = { ...gameState };
    newState.cells[row][col].word = value;
    setGameState(newState);
  };

  const handleLockCell = async (row: number, col: number) => {
    if (!gameState) return;

    const cell = gameState.cells[row][col];
    if (cell.locked) return;

    const word = cell.word.trim().toLowerCase();
    if (!word) return;

    // Validate the word
    const validation = await validateWord(word, row, col);

    if (!validation.valid) {
      // Increment mistakes
      const newState = { ...gameState };
      newState.mistakes += 1;
      setGameState(newState);
      
      // Show error (toast will be handled by GridCell)
      return { success: false, reason: validation.reason };
    }

    // Lock the cell
    const newState = { ...gameState };
    newState.cells[row][col] = { word, locked: true };

    // Check if puzzle is complete
    const allLocked = newState.cells.every(cellRow => 
      cellRow.every(c => c.locked)
    );

    if (allLocked) {
      // Calculate score
      const allWords = newState.cells.flat().map(c => c.word);
      const score = calculateTotalScore(allWords);
      
      newState.completed = true;
      newState.completedAt = new Date().toISOString();
      newState.score = score;

      // Update streak and statistics
      updateStreak(puzzle.date);
      updateStatistics(score, newState.mistakes);

      setShowShare(true);
    }

    setGameState(newState);

    // Move focus to next cell
    if (!allLocked) {
      moveToNextCell(row, col);
    }

    return { success: true };
  };

  const moveToNextCell = (row: number, col: number) => {
    let nextRow = row;
    let nextCol = col + 1;

    if (nextCol >= 3) {
      nextCol = 0;
      nextRow += 1;
    }

    if (nextRow < 3) {
      setFocusedCell({ row: nextRow, col: nextCol });
    }
  };

  const moveFocus = (direction: 'up' | 'down' | 'left' | 'right') => {
    if (!focusedCell) return;

    let { row, col } = focusedCell;

    switch (direction) {
      case 'up':
        row = Math.max(0, row - 1);
        break;
      case 'down':
        row = Math.min(2, row + 1);
        break;
      case 'left':
        col = Math.max(0, col - 1);
        break;
      case 'right':
        col = Math.min(2, col + 1);
        break;
    }

    setFocusedCell({ row, col });
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!focusedCell) return;

      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault();
          moveFocus('up');
          break;
        case 'ArrowDown':
          e.preventDefault();
          moveFocus('down');
          break;
        case 'ArrowLeft':
          e.preventDefault();
          moveFocus('left');
          break;
        case 'ArrowRight':
          e.preventDefault();
          moveFocus('right');
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [focusedCell]);

  if (!gameState) {
    return <div className="text-center py-8">Loading...</div>;
  }

  const streak = loadStreak();

  return (
    <div className="w-full max-w-2xl mx-auto px-4">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold mb-2">Word Grid</h1>
        <p className="text-gray-600 dark:text-gray-400">
          {new Date(puzzle.date + 'T00:00:00Z').toLocaleDateString('en-US', { 
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            timeZone: 'UTC'
          })}
        </p>
        <div className="flex justify-center gap-4 mt-2">
          <div className="text-sm">
            <span className="font-semibold">Streak:</span> {streak.current} 🔥
          </div>
          <div className="text-sm">
            <span className="font-semibold">Mistakes:</span> {gameState.mistakes}
          </div>
        </div>
      </div>

      {/* Grid */}
      <div ref={gridRef} className="mb-6">
        <div className="inline-block border-2 border-gray-300 dark:border-gray-700 rounded-lg overflow-hidden">
          {/* Column headers */}
          <div className="grid grid-cols-4 bg-gray-100 dark:bg-gray-800">
            <div className="w-12 h-12" />
            {puzzle.columnLetters.map((letter, i) => (
              <div key={i} className="w-32 h-12 flex items-center justify-center font-bold text-lg border-l border-gray-300 dark:border-gray-700">
                {letter.toUpperCase()}↓
              </div>
            ))}
          </div>

          {/* Rows */}
          {gameState.cells.map((row, rowIndex) => (
            <div key={rowIndex} className="grid grid-cols-4 border-t border-gray-300 dark:border-gray-700">
              {/* Row header */}
              <div className="w-12 h-32 flex items-center justify-center font-bold text-lg bg-gray-100 dark:bg-gray-800">
                →{puzzle.rowLetters[rowIndex].toUpperCase()}
              </div>

              {/* Cells */}
              {row.map((cell, colIndex) => (
                <GridCell
                  key={`${rowIndex}-${colIndex}`}
                  cell={cell}
                  row={rowIndex}
                  col={colIndex}
                  startLetter={puzzle.columnLetters[colIndex]}
                  endLetter={puzzle.rowLetters[rowIndex]}
                  focused={focusedCell?.row === rowIndex && focusedCell?.col === colIndex}
                  onFocus={() => setFocusedCell({ row: rowIndex, col: colIndex })}
                  onChange={(value) => handleCellChange(rowIndex, colIndex, value)}
                  onLock={() => handleLockCell(rowIndex, colIndex)}
                  validateWord={(word) => validateWord(word, rowIndex, colIndex)}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Instructions */}
      <div className="text-sm text-gray-600 dark:text-gray-400 text-center mb-4">
        <p>Fill each cell with a word that starts with the column letter and ends with the row letter.</p>
        <p className="mt-1">Press <kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded">Enter</kbd> to lock a word.</p>
      </div>

      {/* Buttons */}
      <div className="flex justify-center gap-4">
        <button
          onClick={() => setShowStats(true)}
          className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
        >
          Statistics
        </button>
        {gameState.completed && (
          <button
            onClick={() => setShowShare(true)}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            Share Results
          </button>
        )}
      </div>

      {/* Dialogs */}
      {showShare && gameState.completed && (
        <ShareDialog
          puzzle={puzzle}
          gameState={gameState}
          onClose={() => setShowShare(false)}
        />
      )}

      {showStats && (
        <StatsDisplay
          onClose={() => setShowStats(false)}
        />
      )}
    </div>
  );
}
