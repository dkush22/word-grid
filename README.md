# Word Grid - Daily Word Puzzle Game

A daily word puzzle game inspired by Immaculate Grid, where players fill a 3×3 grid with words that satisfy both row and column letter constraints.

## 🎮 Game Concept

- **3×3 Grid**: Nine cells to fill with words
- **Column Constraint**: Each word must START with the letter shown at the top of its column
- **Row Constraint**: Each word must END with the letter shown at the left of its row
- **Daily Puzzle**: A new puzzle every day (UTC timezone), deterministically generated so everyone gets the same puzzle
- **No Duplicates**: Each word can only be used once in the grid
- **Scoring**: Longer words earn more points (1 point per letter)
- **Streaks**: Complete puzzles on consecutive days to build your streak

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Navigate to project directory
cd word-grid

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to play!

### Build for Production

```bash
npm run build
npm start
```

## 📁 Project Structure

```
word-grid/
├── app/
│   ├── api/
│   │   ├── puzzle/route.ts      # GET endpoint for daily puzzle
│   │   └── validate/route.ts    # POST endpoint for word validation
│   ├── how-to/
│   │   └── page.tsx             # How to play instructions
│   ├── layout.tsx               # Root layout
│   ├── page.tsx                 # Main game page
│   └── globals.css              # Global styles
├── components/
│   ├── WordGrid.tsx             # Main game grid component
│   ├── GridCell.tsx             # Individual cell with validation
│   ├── ShareDialog.tsx          # Results sharing modal
│   └── StatsDisplay.tsx         # Statistics modal
├── lib/
│   ├── dictionary.ts            # Dictionary loading & lookup
│   ├── puzzle.ts                # Daily puzzle generation
│   ├── seededRandom.ts          # Deterministic RNG
│   ├── scoring.ts               # Scoring calculations
│   └── storage.ts               # LocalStorage utilities
├── data/
│   └── words_alpha.txt          # English word list (~370k words)
└── package.json
```

## 🎯 How Daily Puzzles Work

### Deterministic Generation

1. **Date-Based Seed**: Each day's puzzle is generated from the UTC date string (YYYY-MM-DD)
2. **Seeded RNG**: Uses mulberry32 algorithm for deterministic pseudo-random numbers
3. **Constraint Validation**: Ensures all 9 grid cells have at least 200 valid word options
4. **Letter Selection**: Excludes problematic letters (Q, X, Z, J) for better playability

### Generation Process

```typescript
// 1. Convert date to seed
const seed = hashString("2026-01-12");

// 2. Create seeded random generator
const random = createSeededRandom(seed);

// 3. Shuffle available letters
const shuffledLetters = shuffleArray(['a','b','c',...], random);

// 4. Select first 6 letters (3 for columns, 3 for rows)
const columnLetters = shuffledLetters.slice(0, 3);
const rowLetters = shuffledLetters.slice(3, 6);

// 5. Validate all intersections have sufficient words
// If valid, return puzzle. Otherwise, try again.
```

## 📖 Dictionary System

### Loading & Preprocessing

The dictionary is loaded and preprocessed at server startup:

1. **Load**: Read `data/words_alpha.txt` (one word per line)
2. **Filter**: Keep only alphabetic words with length ≥ 3
3. **Index**: Build lookup map `"startLetter_endLetter" => word[]`
4. **Cache**: Store in memory for fast access

### Validation Flow

```typescript
// Client types a word
"boat" 

// Client sends to API (debounced 150ms)
POST /api/validate
{
  word: "boat",
  start: "b",
  end: "t",
  usedWords: ["bat", "cat"]
}

// Server validates:
1. Length >= 3 ✓
2. Alphabetic only ✓
3. Starts with 'b' ✓
4. Ends with 't' ✓
5. Exists in dictionary ✓
6. Not in usedWords ✓

// Response
{ valid: true }
```

## 🔧 Swapping Word Lists

To use a different word list:

1. Replace `data/words_alpha.txt` with your file (one word per line)
2. Ensure words are lowercase and alphabetic only
3. Restart the server to reload the dictionary

**Note**: Changing the word list may affect puzzle solvability. The current list is specifically chosen to ensure good coverage across letter pairs.

## 💾 Data Persistence

All data is stored in browser localStorage:

- **Game State**: Current puzzle progress (cells, locks, mistakes)
- **Streaks**: Current streak, longest streak, last completed date
- **Statistics**: Games played, completed, average score, best score

### Storage Keys

- `wordgrid_game_state`: Active game state
- `wordgrid_streak`: Streak data
- `wordgrid_statistics`: Aggregate statistics

### Clearing Data

Open browser console and run:

```javascript
localStorage.removeItem('wordgrid_game_state');
localStorage.removeItem('wordgrid_streak');
localStorage.removeItem('wordgrid_statistics');
```

## 🎨 Styling & UI

- **Framework**: Tailwind CSS v4
- **Font**: Geist (sans) and Geist Mono
- **Design**: Minimalist, NYT-inspired aesthetic
- **Dark Mode**: Automatic based on system preference
- **Mobile**: Fully responsive design

## 🧪 Testing Considerations

### Unit Test Ideas

```typescript
// seededRandom.ts
test('same seed produces same sequence', () => {
  const rng1 = createSeededRandom(12345);
  const rng2 = createSeededRandom(12345);
  expect(rng1()).toBe(rng2());
});

// dictionary.ts
test('validates word constraints correctly', () => {
  const result = validateWordForCell('boat', 'b', 't');
  expect(result.valid).toBe(true);
});

// puzzle.ts
test('same date produces same puzzle', () => {
  const p1 = generateDailyPuzzle('2026-01-12');
  const p2 = generateDailyPuzzle('2026-01-12');
  expect(p1).toEqual(p2);
});
```

### Manual Testing

1. Complete a puzzle and verify score calculation
2. Complete puzzle two days in a row to verify streak
3. Try to use duplicate words (should be rejected)
4. Test share functionality
5. Test on mobile devices

## 🚢 Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Other Platforms

The app is a standard Next.js application and can be deployed to:
- Netlify
- AWS Amplify
- Google Cloud Run
- Any platform supporting Node.js

**Important**: Ensure the `data/words_alpha.txt` file is included in the deployment.

## ⚙️ Configuration

### Puzzle Difficulty

Adjust in `lib/puzzle.ts`:

```typescript
// Minimum valid words per cell (default: 200)
const MIN_WORDS_PER_CELL = 200;

// Excluded letters (default: ['q', 'x', 'z', 'j'])
const EXCLUDED_LETTERS = ['q', 'x', 'z', 'j'];
```

### Scoring Algorithm

Modify in `lib/scoring.ts`:

```typescript
export function calculateRarityScore(word: string): number {
  // Current: 1 point per letter
  return word.length;
  
  // Alternative: Logarithmic scaling
  // return Math.log2(word.length + 1);
}
```

### Validation Debounce

Adjust in `components/GridCell.tsx`:

```typescript
// Default: 150ms
validationTimeoutRef.current = setTimeout(async () => {
  // ... validation logic
}, 150);
```

## 🐛 Known Limitations

1. **No Backend**: All data is client-side (localStorage). Clearing browser data loses progress.
2. **No Leaderboards**: Would require a backend database.
3. **Simple Scoring**: Uses word length as proxy for rarity. Could be improved with frequency data.
4. **No Undo**: Once a word is locked, it cannot be changed.
5. **Dictionary Coverage**: Some valid English words may be missing from `words_alpha.txt`.

## 🔮 Future Enhancements

- [ ] Add hint system (show one valid word for a cell)
- [ ] Implement proper word frequency scoring
- [ ] Add difficulty levels (easy/medium/hard)
- [ ] Create archive to play past puzzles
- [ ] Add animations and sound effects
- [ ] Implement backend for leaderboards
- [ ] Add tutorial/onboarding flow
- [ ] Support multiple languages

## 📝 Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS v4
- **Validation**: Zod
- **State**: React hooks + localStorage
- **Dictionary**: words_alpha.txt (~370k words)

## 📄 License

This is an educational project. The word list (`words_alpha.txt`) is from [dwyl/english-words](https://github.com/dwyl/english-words) (Unlicense).

## 🙏 Acknowledgments

- Inspired by Immaculate Grid and Wordle
- Word list from dwyl/english-words repository
- Built with Next.js and Tailwind CSS

---

**Enjoy the game!** 🎯✨

For questions or issues, please open a GitHub issue.
