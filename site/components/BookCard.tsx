import Link from 'next/link';
import { bookUrl, type Book } from '@/lib/data';

const SPINES = ['#1b5e20', '#14532d', '#3f6212', '#7c2d12', '#9a3412', '#1e3a5f', '#4c1d95', '#b45309'];

/** A 3D-rendered book cover (image when available, otherwise a typeset spine+cover). */
export function Book3D({
  book,
  w = 150,
  className = '',
  index = 0,
}: {
  book: Pick<Book, 'title' | 'authors' | 'coverUrl'>;
  w?: number;
  className?: string;
  index?: number;
}) {
  const h = Math.round(w * 1.48);
  const spine = SPINES[index % SPINES.length];
  return (
    <div className={`book3d ${className}`} style={{ width: w, height: h }}>
      <div className="book3d-inner" style={{ width: w, height: h }}>
        <div className="book3d-spine" style={{ height: h }} />
        <div
          className="book3d-pages"
          style={{ ['--bw' as string]: `${w}px`, height: h * 0.96 }}
        />
        <div
          className="book3d-cover"
          style={{
            width: w,
            height: h,
            backgroundImage: book.coverUrl ? `url(${book.coverUrl})` : undefined,
            background: book.coverUrl ? undefined : `linear-gradient(150deg, ${spine}, ${spine}cc)`,
          }}
        >
          {!book.coverUrl && (
            <div className="flex h-full flex-col justify-between p-3 text-white">
              <span className="text-[11px] uppercase tracking-widest opacity-70">Rampur Kalan</span>
              <span className="font-display text-base font-bold leading-tight line-clamp-5">{book.title}</span>
              <span className="text-[11px] opacity-80 line-clamp-1">{book.authors?.[0] ?? ''}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function BookCard({ book, index = 0 }: { book: Book; index?: number }) {
  return (
    <Link href={bookUrl(book)} className="group block" title={book.title}>
      <div className="flex justify-center py-2">
        <Book3D book={book} w={128} index={index} />
      </div>
      <h3 className="mt-2 line-clamp-2 text-sm font-semibold text-[#14321a] group-hover:text-brand">{book.title}</h3>
      <p className="line-clamp-1 text-xs text-slate-500">{book.authors.join(', ') || 'Unknown author'}</p>
      <div className="mt-1 flex items-center gap-2">
        <span className={`text-xs font-semibold ${book.availableCopies > 0 ? 'text-brand-light' : 'text-orange-600'}`}>
          {book.availableCopies > 0 ? `${book.availableCopies} available` : 'On loan'}
        </span>
        {book.ratingCount > 0 && <span className="text-xs text-amber-600">★ {book.ratingAvg.toFixed(1)}</span>}
      </div>
    </Link>
  );
}

export function BookGrid({ books, empty = 'No books yet.' }: { books: Book[]; empty?: string }) {
  if (!books.length)
    return <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-500">{empty}</p>;
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {books.map((b, i) => (
        <BookCard key={b.id} book={b} index={i} />
      ))}
    </div>
  );
}
