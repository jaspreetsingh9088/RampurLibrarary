import { Icon } from './Icon';

export function SearchBar({ defaultValue = '', large = false }: { defaultValue?: string; large?: boolean }) {
  return (
    <form action="/books" method="get" role="search" className="flex w-full gap-2">
      <label htmlFor="q" className="sr-only">Search books</label>
      <div className="relative flex-1">
        <Icon name="search" className={`pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 ${large ? 'h-5 w-5' : 'h-4 w-4'}`} />
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={defaultValue}
          placeholder="Search by title, author or ISBN…"
          className={`w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-slate-900 shadow-sm outline-none transition focus:border-brand focus:ring-4 focus:ring-[color:var(--ring)] ${large ? 'py-4 text-lg' : 'py-2.5'}`}
        />
      </div>
      <button type="submit" className={`rounded-xl bg-gold font-bold text-brand-dark shadow-sm transition hover:brightness-95 active:scale-95 ${large ? 'px-7 text-lg' : 'px-5'}`}>
        Search
      </button>
    </form>
  );
}
