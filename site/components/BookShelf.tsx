import Link from 'next/link';
import type { Category } from '@/lib/data';

const COLORS = [
  ['#1b3a5f', '#12263f'],
  ['#7c2d12', '#5a1f0c'],
  ['#14532d', '#0c3a1e'],
  ['#4c1d95', '#34136b'],
  ['#b45309', '#8a3f06'],
  ['#0f5f5c', '#083f3d'],
  ['#9f1239', '#730c2a'],
  ['#3f3f46', '#27272a'],
];

/** Wooden shelf of standing, 3D book spines — one per category (matches the hero mockup). */
export function BookShelf({ categories }: { categories: Category[] }) {
  const books = categories.slice(0, 8);
  return (
    <div className="shelf select-none">
      <div className="shelf-books flex-wrap justify-center sm:flex-nowrap sm:justify-center">
        {books.map((c, i) => {
          const [a, b] = COLORS[i % COLORS.length];
          const width = 52 + ((i * 7) % 16);
          const height = 188 + ((i * 13) % 52);
          return (
            <Link
              key={c.id}
              href={`/categories/${c.slug}`}
              className="spine group"
              style={{ width, height, background: `linear-gradient(90deg, ${b}, ${a} 55%, ${b})` }}
              title={`${c.name} · ${c.bookCount} books`}
            >
              <span className="absolute left-0 right-0 top-2 mx-auto h-[3px] w-[70%] rounded bg-[color:var(--color-gold)] opacity-70" />
              <span className="absolute bottom-2 left-0 right-0 mx-auto h-[3px] w-[70%] rounded bg-[color:var(--color-gold)] opacity-70" />
              <span className="spine-label">{c.name.replace(/\s*\(.*\)/, '')}</span>
            </Link>
          );
        })}
      </div>
      <div className="shelf-plank mt-[-2px]" />
      <div className="shelf-plank-edge mx-3" />
    </div>
  );
}
