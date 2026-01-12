import { getTodaysPuzzle } from '@/lib/puzzle';
import { WordGrid } from '@/components/WordGrid';
import Link from 'next/link';

export default function Home() {
  const puzzle = getTodaysPuzzle();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="container mx-auto">
        <div className="flex justify-center mb-4">
          <Link 
            href="/how-to" 
            className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
          >
            How to Play
          </Link>
        </div>
        <WordGrid puzzle={puzzle} />
      </div>
    </div>
  );
}
