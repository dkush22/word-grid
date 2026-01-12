import Link from 'next/link';

export default function HowToPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="container mx-auto max-w-3xl px-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-8 shadow-lg">
          <h1 className="text-4xl font-bold mb-6">How to Play Word Grid</h1>
          
          <div className="space-y-6 text-gray-700 dark:text-gray-300">
            <section>
              <h2 className="text-2xl font-semibold mb-3">Objective</h2>
              <p>
                Fill a 3×3 grid with valid English words. Each word must satisfy both a 
                <strong> "starts with"</strong> constraint (column) and an 
                <strong> "ends with"</strong> constraint (row).
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">Rules</h2>
              <ul className="list-disc list-inside space-y-2">
                <li><strong>Column headers</strong> show which letter each word must START with</li>
                <li><strong>Row headers</strong> show which letter each word must END with</li>
                <li>Words must be at least <strong>3 letters long</strong></li>
                <li>Words must be <strong>alphabetic only</strong> (no numbers or symbols)</li>
                <li>Each word can only be used <strong>once</strong> in the grid</li>
                <li>All words must exist in the dictionary</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">Example</h2>
              <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
                <p className="mb-2">If a cell is in:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Column with header <strong>B↓</strong> (starts with B)</li>
                  <li>Row with header <strong>→T</strong> (ends with T)</li>
                </ul>
                <p className="mt-3">
                  Valid words: <code className="bg-white dark:bg-gray-800 px-2 py-1 rounded">bat</code>, 
                  <code className="bg-white dark:bg-gray-800 px-2 py-1 rounded ml-2">boat</code>, 
                  <code className="bg-white dark:bg-gray-800 px-2 py-1 rounded ml-2">breakfast</code>
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">How to Play</h2>
              <ol className="list-decimal list-inside space-y-2">
                <li>Click on a cell to start typing</li>
                <li>Type your word (feedback will show if it's valid)</li>
                <li>Press <kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-600 rounded text-sm">Enter</kbd> to lock the word</li>
                <li>Use arrow keys to navigate between cells</li>
                <li>Complete all 9 cells to finish the puzzle</li>
              </ol>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">Validation Indicators</h2>
              <ul className="list-none space-y-2">
                <li>🟢 <strong>Green checkmark</strong> - Word is valid and can be locked</li>
                <li>🟡 <strong>Yellow exclamation</strong> - Word is invalid (wrong letters, not in dictionary, or already used)</li>
                <li>🔒 <strong>Lock icon</strong> - Word is locked (cannot be changed)</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">Scoring</h2>
              <p>
                Your score is based on the total length of all words. Longer words earn more points!
              </p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>Each letter contributes 1 point to your total score</li>
                <li>Try to find the longest valid words for each cell</li>
                <li>Mistakes (failed lock attempts) are tracked but don't affect your score</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">Streaks</h2>
              <p>
                Complete puzzles on consecutive days to build your streak! Your streak 
                increments when you complete today's puzzle. Miss a day, and it resets to 1.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">Daily Puzzle</h2>
              <p>
                A new puzzle is generated each day (UTC timezone). Everyone gets the same 
                puzzle for a given date, so you can compare results with friends!
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">Tips for Success</h2>
              <ul className="list-disc list-inside space-y-1">
                <li>Start with cells that have challenging letter combinations</li>
                <li>Think of longer words for better scores</li>
                <li>Remember that each word can only be used once</li>
                <li>Use the validation feedback before locking to avoid mistakes</li>
              </ul>
            </section>
          </div>

          <div className="mt-8 flex justify-center">
            <Link
              href="/"
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Play Today's Puzzle
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
