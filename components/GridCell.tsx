'use client';

import { useState, useEffect, useRef } from 'react';
import { CellState } from '@/lib/storage';

interface GridCellProps {
  cell: CellState;
  row: number;
  col: number;
  startLetter: string;
  endLetter: string;
  focused: boolean;
  onFocus: () => void;
  onChange: (value: string) => void;
  onLock: () => Promise<{ success: boolean; reason?: string } | undefined>;
  validateWord: (word: string) => Promise<{ valid: boolean; reason?: string }>;
}

export function GridCell({
  cell,
  row,
  col,
  startLetter,
  endLetter,
  focused,
  onFocus,
  onChange,
  onLock,
  validateWord,
}: GridCellProps) {
  const [isValidating, setIsValidating] = useState(false);
  const [validationState, setValidationState] = useState<'idle' | 'valid' | 'invalid'>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [showError, setShowError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const validationTimeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (focused && inputRef.current) {
      inputRef.current.focus();
    }
  }, [focused]);

  // Debounced validation while typing
  useEffect(() => {
    if (cell.locked || !cell.word.trim()) {
      setValidationState('idle');
      return;
    }

    // Clear previous timeout
    if (validationTimeoutRef.current) {
      clearTimeout(validationTimeoutRef.current);
    }

    // Set new timeout
    validationTimeoutRef.current = setTimeout(async () => {
      setIsValidating(true);
      const result = await validateWord(cell.word);
      setIsValidating(false);
      setValidationState(result.valid ? 'valid' : 'invalid');
      if (!result.valid) {
        setErrorMessage(result.reason || 'Invalid word');
      }
    }, 150);

    return () => {
      if (validationTimeoutRef.current) {
        clearTimeout(validationTimeoutRef.current);
      }
    };
  }, [cell.word, cell.locked, validateWord]);

  const handleKeyDown = async (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !cell.locked) {
      e.preventDefault();
      const result = await onLock();
      if (result && !result.success) {
        setErrorMessage(result.reason || 'Invalid word');
        setShowError(true);
        setTimeout(() => setShowError(false), 3000);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!cell.locked) {
      onChange(e.target.value);
    }
  };

  const getBorderColor = () => {
    if (cell.locked) return 'border-green-500';
    if (showError) return 'border-red-500';
    if (validationState === 'valid') return 'border-green-300';
    if (validationState === 'invalid') return 'border-yellow-300';
    if (focused) return 'border-blue-500';
    return 'border-gray-300 dark:border-gray-600';
  };

  const getBackgroundColor = () => {
    if (cell.locked) return 'bg-green-50 dark:bg-green-900/20';
    if (focused) return 'bg-blue-50 dark:bg-blue-900/20';
    return 'bg-white dark:bg-gray-800';
  };

  return (
    <div className="relative w-32 h-32 border-l border-gray-300 dark:border-gray-700">
      <input
        ref={inputRef}
        type="text"
        value={cell.word}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onFocus={onFocus}
        disabled={cell.locked}
        className={`w-full h-full px-2 text-center text-lg font-medium outline-none transition-colors ${getBackgroundColor()} ${getBorderColor()} border-2 ${
          cell.locked ? 'cursor-not-allowed' : 'cursor-text'
        }`}
        placeholder={cell.locked ? '' : `${startLetter}...${endLetter}`}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck="false"
      />
      
      {/* Validation indicator */}
      {!cell.locked && cell.word.trim() && (
        <div className="absolute top-1 right-1">
          {isValidating ? (
            <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin" />
          ) : validationState === 'valid' ? (
            <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center text-white text-xs">✓</div>
          ) : validationState === 'invalid' ? (
            <div className="w-4 h-4 bg-yellow-500 rounded-full flex items-center justify-center text-white text-xs">!</div>
          ) : null}
        </div>
      )}

      {/* Lock indicator */}
      {cell.locked && (
        <div className="absolute bottom-1 right-1">
          <div className="w-4 h-4 bg-green-600 rounded-full flex items-center justify-center text-white text-xs">🔒</div>
        </div>
      )}

      {/* Error tooltip */}
      {showError && errorMessage && (
        <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-1 px-3 py-2 bg-red-500 text-white text-xs rounded shadow-lg whitespace-nowrap z-10">
          {errorMessage}
        </div>
      )}
    </div>
  );
}
