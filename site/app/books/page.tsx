import type { Metadata } from 'next';
import Link from 'next/link';
import { BookGrid } from '@/components/BookCard';
import { Reveal } from '@/components/Reveal';
import { SearchBar } from '@/components/SearchBar';
import { getCatalogue, getCategories, searchBooks } from '@/lib/data';

export const revalidate = 300;

type Props = { searchParams: Promise<{ q?: string; cat?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q } = await searchParams;
  return q
    ? { title: `Search: ${q}`, robots: { index: false, follow: true } }
    : { title: 'Book Catalogue', description: 'Browse every book in the library, check availability and reserve online.', alternates: { canonical: '/books' } };
}

export default async function BooksPage({ searchParams }: Props) {
  const { q = '', cat = '' } = await searchParams;
  const [all, categories] = await Promise.all([q ? searchBooks(q, 60) : getCatalogue(120), getCategories()]);
  const books = cat ? all.filter((b) => b.categories.includes(cat)) : all;

  return (
    <>
      <section className="bg-gradient-to-br from-brand-dark to-brand py-14 text-white">
        <div className="container-x">
          <nav className="text-sm text-slate-200/80" aria-label="Breadcrumb"><Link href="/" className="hover:text-white">Home</Link> › Catalogue</nav>
          <h1 className="mt-2 font-display text-4xl font-extrabold">{q ? `Results for “${q}”` : 'Book Catalogue'}</h1>
          <p className="mt-2 text-slate-100/90">Thousands of titles across every subject — find your next read.</p>
          <div className="mt-6 max-w-2xl"><SearchBar defaultValue={q} large /></div>
        </div>
      </section>

      <section className="container-x py-10">
        {!q && categories.length > 0 && (
          <div className="mb-8 flex flex-wrap gap-2">
            <Link href="/books" className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${!cat ? 'border-brand bg-brand text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-brand hover:text-brand'}`}>All</Link>
            {categories.map((c) => (
              <Link key={c.id} href={`/books?cat=${c.slug}`} className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${cat === c.slug ? 'border-brand bg-brand text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-brand hover:text-brand'}`}>
                {c.icon} {c.name.replace(/\s*\(.*\)/, '')}
              </Link>
            ))}
          </div>
        )}
        <p className="mb-6 text-sm text-slate-500">{books.length} book{books.length === 1 ? '' : 's'}{q ? ' found' : ''}</p>
        <Reveal>
          <BookGrid books={books} empty={q ? 'No books matched. Try another word, or suggest the book from the app.' : 'The catalogue is being set up.'} />
        </Reveal>
      </section>
    </>
  );
}
