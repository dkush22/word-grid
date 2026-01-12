# Quick Start Guide - Word Grid

## 🚀 Run the Game (3 Steps)

```bash
# 1. Navigate to the project
cd word-grid

# 2. Install dependencies (first time only)
npm install

# 3. Start the development server
npm run dev
```

**Open [http://localhost:3000](http://localhost:3000) in your browser!**

## 🎮 How to Play

1. **Click a cell** to start typing
2. **Type a word** that:
   - Starts with the column letter (shown at top)
   - Ends with the row letter (shown at left)
   - Is at least 3 letters long
3. **Press Enter** to lock the word
4. **Fill all 9 cells** to complete the puzzle!

### Example
If a cell is in column **B↓** and row **→T**, you could type:
- `bat` ✅
- `boat` ✅
- `breakfast` ✅

## 📊 Scoring Tips

- Longer words = more points (1 point per letter)
- Find the longest word for each cell
- Avoid mistakes (they're tracked but don't affect score)

## 🔥 Build Your Streak

Complete puzzles on consecutive days to increase your streak!

## 🎯 Share Your Results

After completing a puzzle:
1. Click **"Share Results"**
2. Copy the emoji grid and score
3. Share with friends!

Example share:
```
Word Grid 2026-01-12
Great - Score: 54
Mistakes: 2
Avg Length: 6.0

🟦🟨🟧
🟨🟨🟥
🟦🟧🟨
```

## 🛠️ Other Commands

```bash
# Run tests
npm test

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

## 📖 More Information

- **Full Rules**: Visit [http://localhost:3000/how-to](http://localhost:3000/how-to)
- **Technical Docs**: See [README.md](./README.md)
- **Features**: See [FEATURES.md](./FEATURES.md)

## 🐛 Troubleshooting

**Server won't start?**
- Make sure Node.js 18+ is installed: `node --version`
- Delete `node_modules` and run `npm install` again

**Puzzle won't load?**
- Check that `data/words_alpha.txt` exists
- Check browser console for errors (F12)

**Lost your progress?**
- Game data is stored in browser localStorage
- Clearing browser data will reset your progress

## 🎉 Have Fun!

New puzzle every day at midnight UTC! 🌍
