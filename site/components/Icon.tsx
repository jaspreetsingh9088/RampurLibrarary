import type { SVGProps } from 'react';

// Small inline icon set (stroke-based, inherits currentColor) for facilities & features.
const paths: Record<string, string> = {
  book: 'M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zM8 3v14',
  wifi: 'M5 12.5a10 10 0 0 1 14 0M8 16a5 5 0 0 1 8 0M12 20h.01',
  chair: 'M6 4v8h12V4M6 12l-1 8M18 12l1 8M5 12h14',
  news: 'M4 5h13v14H6a2 2 0 0 1-2-2zM17 8h3v9a2 2 0 0 1-2 2M8 9h6M8 13h6M8 17h4',
  event: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15h2',
  target: 'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 12m-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0M12 12h.01',
  school: 'M3 9l9-5 9 5-9 5zM7 11v5c0 1 2 2 5 2s5-1 5-2v-5M21 9v5',
  star: 'M12 3l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9L6.3 19.6l1.1-6L3 9.3l6-.8z',
  users: 'M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6M22 19v-1a4 4 0 0 0-3-3.9M16 4.1A3 3 0 0 1 16 10',
  clock: 'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 7v5l3 2',
  leaf: 'M11 20A7 7 0 0 1 4 13c0-6 7-9 15-9 0 8-3 15-9 15zM4 20c2-4 5-7 9-9',
  phone: 'M5 4h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
  mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
  pin: 'M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11zM12 10m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
  search: 'M11 11m-7 0a7 7 0 1 0 14 0a7 7 0 1 0-14 0M21 21l-4.3-4.3',
  check: 'M20 6L9 17l-5-5',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  play: 'M6 4l14 8-14 8z',
  device: 'M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M11 18h2',
  quote: 'M7 7h4v6a4 4 0 0 1-4 4M17 7h-4v6a4 4 0 0 0 4 4',
  sparkle: 'M12 3v6M12 15v6M3 12h6M15 12h6M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3',
};

export function Icon({ name, ...props }: { name: string } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <path d={paths[name] ?? paths.star} />
    </svg>
  );
}
