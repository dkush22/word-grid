/**
 * API route for validating words in the grid
 * POST /api/validate
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { validateWordForCell } from '@/lib/dictionary';

const validateRequestSchema = z.object({
  word: z.string().min(1),
  start: z.string().length(1),
  end: z.string().length(1),
  usedWords: z.array(z.string()).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { word, start, end, usedWords = [] } = validateRequestSchema.parse(body);
    
    const normalizedWord = word.toLowerCase().trim();
    
    // Check if word is already used
    if (usedWords.map(w => w.toLowerCase()).includes(normalizedWord)) {
      return NextResponse.json({
        valid: false,
        reason: 'Word already used in grid',
      });
    }
    
    // Validate word against constraints and dictionary
    const result = validateWordForCell(normalizedWord, start, end);
    
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { valid: false, reason: 'Invalid request format' },
        { status: 400 }
      );
    }
    
    console.error('Validation error:', error);
    return NextResponse.json(
      { valid: false, reason: 'Server error' },
      { status: 500 }
    );
  }
}
