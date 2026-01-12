/**
 * API route for getting today's puzzle
 * GET /api/puzzle
 */

import { NextResponse } from 'next/server';
import { getTodaysPuzzle } from '@/lib/puzzle';

export async function GET() {
  try {
    const puzzle = getTodaysPuzzle();
    return NextResponse.json(puzzle);
  } catch (error) {
    console.error('Error generating puzzle:', error);
    return NextResponse.json(
      { error: 'Failed to generate puzzle' },
      { status: 500 }
    );
  }
}

// Ensure this route doesn't get cached
export const dynamic = 'force-dynamic';
