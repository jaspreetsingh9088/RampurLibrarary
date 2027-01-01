/**
 * Server-side data access for the public website.
 *
 * Uses the Firestore *lite* client (REST, no realtime) from server components. The
 * catalogue, categories, events and settings are publicly readable by the security
 * rules, so no secrets are needed. If Firebase isn't configured yet, every function
 * returns empty data so the site still builds and renders.
 */
import { getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  limit as qLimit,
  orderBy,
  query,
  where,
  type DocumentData,
  type Firestore,
  type QueryConstraint,
} from 'firebase/firestore/lite';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://rampur-library-site.vercel.app').replace(/\/$/, '');

export interface Book {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  authors: string[];
  isbn: string;
  publisher: string;
  publishedYear: number | null;
  categories: string[];
  language: string;
  description: string;
  coverUrl: string;
  pages: number | null;
  totalCopies: number;
  availableCopies: number;
  shelfLocation: string;
  ratingAvg: number;
  ratingCount: number;
  featured: boolean;
  updatedAt: string | null;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  bookCount: number;
}

export interface LibraryEvent {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  startAt: string;
  endAt: string | null;
  location: string;
}

export interface Settings {
  name: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  about: string;
  mission: string;
  address: string;
  phone: string;
  email: string;
  openingHours: string;
  statBooks: number;
  statMembers: number;
  statEvents: number;
  statStaff: number;
  facebookUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  whatsappUrl: string;
  mapEmbedQuery: string;
  loanDays: number;
  maxRenewals: number;
  finePerDay: number;
  maxLoansPerMember: number;
  reservationHoldDays: number;
  currency: string;
  androidAppUrl: string;
  iosAppUrl: string;
}

export const DEFAULT_SETTINGS: Settings = {
  name: 'Rampur Kalan Library',
  tagline: 'A Modern Community Library',
  heroTitle: 'Read. Learn. Prepare. Grow.',
  heroSubtitle:
    'A space for reading, learning and growing together. Empowering the youth of Rampur Kalan with knowledge, resources and a better future.',
  about:
    'Rampur Kalan Library is a modern community library built for the students and youth of our village. More than just books, it is a complete learning ecosystem — quiet study spaces, free Wi-Fi, newspapers and magazines, competitive-exam resources, and regular events and workshops.',
  mission:
    'To empower every learner in Rampur Kalan with free access to knowledge, a peaceful place to study, and a supportive community that helps them build a better future.',
  address: 'Rampur Kalan, Uttar Pradesh, India',
  phone: '',
  email: '',
  openingHours: 'Mon–Sat · 9:00 AM – 7:00 PM',
  statBooks: 5000,
  statMembers: 300,
  statEvents: 20,
  statStaff: 6,
  facebookUrl: '',
  instagramUrl: '',
  youtubeUrl: '',
  whatsappUrl: '',
  mapEmbedQuery: '',
  loanDays: 14,
  maxRenewals: 2,
  finePerDay: 5,
  maxLoansPerMember: 3,
  reservationHoldDays: 3,
  currency: '₹',
  androidAppUrl: '',
  iosAppUrl: '',
};

export interface Facility {
  id: string;
  title: string;
  description: string;
  icon: string;
  order: number;
}

export interface MembershipPlan {
  id: string;
  name: string;
  price: number;
  period: string;
  features: string[];
  highlighted: boolean;
  order: number;
}

export interface GalleryImage {
  id: string;
  imageUrl: string;
  caption: string;
  category: string;
  order: number;
}

let db: Firestore | null | undefined;

function firestore(): Firestore | null {
  if (db !== undefined) return db;
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!apiKey || !projectId) {
    db = null;
    return db;
  }
  const app: FirebaseApp = getApps()[0] ?? initializeApp({ apiKey, projectId, authDomain: `${projectId}.firebaseapp.com` });
  db = getFirestore(app);
  return db;
}

export const isConfigured = () => firestore() !== null;

function toIso(v: unknown): string | null {
  if (!v) return null;
  if (typeof v === 'object' && v !== null && 'toDate' in v && typeof (v as { toDate: () => Date }).toDate === 'function') {
    return (v as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof v === 'string') return v;
  return null;
}

const str = (v: unknown, d = '') => (typeof v === 'string' ? v : d);
const num = (v: unknown, d = 0) => (typeof v === 'number' ? v : Number(v ?? d) || d);
const arr = (v: unknown) => (Array.isArray(v) ? v.map(String) : []);

function toBook(id: string, d: DocumentData): Book {
  return {
    id,
    slug: str(d.slug) || id,
    title: str(d.title, 'Untitled'),
    subtitle: str(d.subtitle),
    authors: arr(d.authors),
    isbn: str(d.isbn),
    publisher: str(d.publisher),
    publishedYear: d.publishedYear ? num(d.publishedYear) : null,
    categories: arr(d.categories),
    language: str(d.language, 'English'),
    description: str(d.description),
    coverUrl: str(d.coverUrl),
    pages: d.pages ? num(d.pages) : null,
    totalCopies: num(d.totalCopies, 1),
    availableCopies: num(d.availableCopies),
    shelfLocation: str(d.shelfLocation),
    ratingAvg: num(d.ratingAvg),
    ratingCount: num(d.ratingCount),
    featured: d.featured === true,
    updatedAt: toIso(d.updatedAt),
  };
}

async function safe<T>(fallback: T, fn: (db: Firestore) => Promise<T>): Promise<T> {
  const f = firestore();
  if (!f) return fallback;
  try {
    return await fn(f);
  } catch (e) {
    console.error('[data]', e);
    return fallback;
  }
}

async function books(...constraints: QueryConstraint[]): Promise<Book[]> {
  return safe([], async (f) => {
    const snap = await getDocs(query(collection(f, 'books'), ...constraints));
    return snap.docs.map((d) => toBook(d.id, d.data()));
  });
}

export async function getSettings(): Promise<Settings> {
  return safe(DEFAULT_SETTINGS, async (f) => {
    const snap = await getDoc(doc(f, 'settings', 'library'));
    return { ...DEFAULT_SETTINGS, ...(snap.data() as Partial<Settings> | undefined) };
  });
}

// ---------------------------------------------------------------------------
// Built-in sample content — shown when Firestore has no data yet, so the site
// looks complete before the library adds its own catalogue in the admin panel.
// ---------------------------------------------------------------------------

export const SAMPLE_CATEGORIES: Category[] = [
  { id: 'competitive-exams', slug: 'competitive-exams', name: 'Competitive Exams', icon: '🎯', bookCount: 820 },
  { id: 'academics', slug: 'academics', name: 'Academics (School & College)', icon: '🎓', bookCount: 1240 },
  { id: 'general-knowledge', slug: 'general-knowledge', name: 'General Knowledge', icon: '🌍', bookCount: 560 },
  { id: 'literature', slug: 'literature', name: 'Literature & Novels', icon: '📖', bookCount: 980 },
  { id: 'self-development', slug: 'self-development', name: 'Self Development', icon: '🌱', bookCount: 430 },
  { id: 'technology', slug: 'technology', name: 'Technology & Innovation', icon: '💡', bookCount: 370 },
  { id: 'hindi-literature', slug: 'hindi-literature', name: 'Hindi Literature', icon: '🪔', bookCount: 610 },
  { id: 'children', slug: 'children', name: "Children's Books", icon: '🧸', bookCount: 340 },
];

function mkBook(p: Partial<Book> & { title: string; authors: string[]; categories: string[] }): Book {
  const slug = (p.slug ?? p.title).toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/[\s-]+/g, '-');
  return {
    id: slug,
    slug,
    title: p.title,
    subtitle: p.subtitle ?? '',
    authors: p.authors,
    isbn: p.isbn ?? '',
    publisher: p.publisher ?? '',
    publishedYear: p.publishedYear ?? null,
    categories: p.categories,
    language: p.language ?? 'English',
    description: p.description ?? '',
    coverUrl: p.isbn ? `https://covers.openlibrary.org/b/isbn/${p.isbn}-L.jpg` : '',
    pages: p.pages ?? null,
    totalCopies: p.totalCopies ?? 3,
    availableCopies: p.availableCopies ?? 2,
    shelfLocation: p.shelfLocation ?? '',
    ratingAvg: p.ratingAvg ?? 0,
    ratingCount: p.ratingCount ?? 0,
    featured: p.featured ?? false,
    updatedAt: null,
  };
}

export const SAMPLE_BOOKS: Book[] = [
  mkBook({ title: 'Wings of Fire', subtitle: 'An Autobiography', authors: ['A. P. J. Abdul Kalam'], isbn: '9788173711466', publisher: 'Universities Press', publishedYear: 1999, categories: ['self-development', 'general-knowledge'], pages: 196, featured: true, ratingAvg: 4.7, ratingCount: 58, description: "The autobiography of India's 'Missile Man' and former President — from a boy in Rameswaram to the architect of India's space and missile programmes." }),
  mkBook({ title: 'Indian Polity', authors: ['M. Laxmikanth'], isbn: '9789355322510', publisher: 'McGraw Hill', publishedYear: 2023, categories: ['competitive-exams'], pages: 960, featured: true, ratingAvg: 4.8, ratingCount: 41, availableCopies: 4, totalCopies: 5, description: 'The standard reference for UPSC and state civil services on the Indian Constitution and political system.' }),
  mkBook({ title: 'Atomic Habits', subtitle: 'Tiny Changes, Remarkable Results', authors: ['James Clear'], isbn: '9780735211292', publisher: 'Avery', publishedYear: 2018, categories: ['self-development'], pages: 320, featured: true, ratingAvg: 4.9, ratingCount: 73, description: 'A practical framework for building good habits and breaking bad ones, one 1% improvement at a time.' }),
  mkBook({ title: 'A Brief History of Time', authors: ['Stephen Hawking'], isbn: '9780553380163', publisher: 'Bantam', publishedYear: 1988, categories: ['general-knowledge', 'technology'], pages: 212, featured: true, ratingAvg: 4.6, ratingCount: 35, description: 'From the Big Bang to black holes — Hawking explains the universe for everyone.' }),
  mkBook({ title: 'Godaan', authors: ['Munshi Premchand'], isbn: '9788171822028', publisher: 'Rajpal & Sons', publishedYear: 1936, categories: ['hindi-literature', 'literature'], language: 'Hindi', pages: 312, featured: true, ratingAvg: 4.5, ratingCount: 22, description: "Premchand's masterpiece about the farmer Hori and his lifelong wish to own a cow." }),
  mkBook({ title: 'The Discovery of India', authors: ['Jawaharlal Nehru'], isbn: '9780143031031', publisher: 'Penguin', publishedYear: 1946, categories: ['general-knowledge', 'literature'], pages: 656, featured: true, ratingAvg: 4.4, ratingCount: 18, availableCopies: 0, description: "Nehru's sweeping account of Indian history, philosophy and culture." }),
  mkBook({ title: 'Malgudi Days', authors: ['R. K. Narayan'], isbn: '9780143039655', publisher: 'Penguin', publishedYear: 1943, categories: ['literature', 'children'], pages: 256, ratingAvg: 4.6, ratingCount: 29, description: 'Short stories set in the fictional town of Malgudi, full of gentle humour and everyday life.' }),
  mkBook({ title: 'Lucent General Knowledge', authors: ['Dr. Binay Karna'], isbn: '9789388761307', publisher: 'Lucent', publishedYear: 2022, categories: ['competitive-exams', 'general-knowledge'], pages: 840, availableCopies: 5, totalCopies: 6, ratingAvg: 4.3, ratingCount: 31, description: 'A one-stop GK companion for SSC, railways, banking and state-level exams.' }),
  mkBook({ title: 'Rich Dad Poor Dad', authors: ['Robert T. Kiyosaki'], isbn: '9781612680194', publisher: 'Plata', publishedYear: 1997, categories: ['self-development'], pages: 336, ratingAvg: 4.5, ratingCount: 44, description: 'What the rich teach their kids about money — that the poor and middle class do not.' }),
  mkBook({ title: 'Sapiens', subtitle: 'A Brief History of Humankind', authors: ['Yuval Noah Harari'], isbn: '9780099590088', publisher: 'Vintage', publishedYear: 2011, categories: ['general-knowledge', 'technology'], pages: 498, featured: true, ratingAvg: 4.7, ratingCount: 52, description: 'How Homo sapiens came to rule the world, from the cognitive revolution to today.' }),
  mkBook({ title: 'The Alchemist', authors: ['Paulo Coelho'], isbn: '9780061122415', publisher: 'HarperOne', publishedYear: 1988, categories: ['literature', 'self-development'], pages: 197, ratingAvg: 4.6, ratingCount: 61, description: 'A shepherd boy follows his dream from Spain to the Egyptian desert in search of treasure.' }),
  mkBook({ title: 'Gitanjali', subtitle: 'Song Offerings', authors: ['Rabindranath Tagore'], isbn: '9788171676088', publisher: 'Rupa', publishedYear: 1910, categories: ['literature', 'hindi-literature'], pages: 120, availableCopies: 0, ratingAvg: 4.5, ratingCount: 14, description: 'The Nobel Prize-winning collection of devotional poems by Tagore.' }),
  mkBook({ title: 'NCERT Science Class 10', authors: ['NCERT'], isbn: '9788174506504', publisher: 'NCERT', publishedYear: 2023, categories: ['academics'], pages: 310, availableCopies: 6, totalCopies: 8, ratingAvg: 4.4, ratingCount: 26, description: 'The official NCERT science textbook for Class 10 board preparation.' }),
  mkBook({ title: 'Let Us C', authors: ['Yashavant Kanetkar'], isbn: '9789388511278', publisher: 'BPB', publishedYear: 2022, categories: ['technology', 'academics'], pages: 720, ratingAvg: 4.2, ratingCount: 19, description: 'A beginner-friendly classic for learning the C programming language.' }),
  mkBook({ title: 'The Guide', authors: ['R. K. Narayan'], isbn: '9780143039648', publisher: 'Penguin', publishedYear: 1958, categories: ['literature'], pages: 220, ratingAvg: 4.3, ratingCount: 16, description: 'Raju the tourist guide becomes an unlikely holy man in this award-winning novel.' }),
  mkBook({ title: 'Panchatantra', authors: ['Vishnu Sharma'], isbn: '9788184820325', publisher: 'Penguin', publishedYear: 2005, categories: ['children', 'literature'], pages: 400, availableCopies: 4, totalCopies: 5, ratingAvg: 4.7, ratingCount: 33, description: 'Timeless animal fables that teach wisdom and good conduct.' }),
  mkBook({ title: 'Think and Grow Rich', authors: ['Napoleon Hill'], isbn: '9781585424337', publisher: 'Tarcher', publishedYear: 1937, categories: ['self-development'], pages: 320, ratingAvg: 4.4, ratingCount: 28, description: 'The timeless classic on the psychology of success and achievement.' }),
  mkBook({ title: 'Fast Track Objective Arithmetic', authors: ['Rajesh Verma'], isbn: '9789352034574', publisher: 'Arihant', publishedYear: 2022, categories: ['competitive-exams', 'academics'], pages: 840, availableCopies: 5, totalCopies: 6, ratingAvg: 4.3, ratingCount: 24, description: 'Complete quantitative aptitude practice for competitive examinations.' }),
  mkBook({ title: 'Ikigai', subtitle: 'The Japanese Secret to a Long and Happy Life', authors: ['Héctor García', 'Francesc Miralles'], isbn: '9781786330895', publisher: 'Hutchinson', publishedYear: 2016, categories: ['self-development'], pages: 208, featured: true, ratingAvg: 4.5, ratingCount: 39, description: 'Discover your reason for being and bring more joy and purpose to daily life.' }),
];

export const DEFAULT_FACILITIES: Facility[] = [
  { id: 'f1', title: 'Wide Book Collection', icon: 'book', order: 0, description: 'Academic, competitive, literature and general knowledge — thousands of titles for every reader.' },
  { id: 'f2', title: 'Free High-Speed Wi-Fi', icon: 'wifi', order: 1, description: 'Research, learn and prepare online with free, reliable internet throughout the library.' },
  { id: 'f3', title: 'Peaceful Study Space', icon: 'chair', order: 2, description: 'Quiet, comfortable seating and dedicated desks made for focused, distraction-free study.' },
  { id: 'f4', title: 'Newspapers & Magazines', icon: 'news', order: 3, description: 'Stay updated daily with a wide range of national and regional newspapers and magazines.' },
  { id: 'f5', title: 'Events & Workshops', icon: 'event', order: 4, description: 'Regular workshops, book clubs and guidance sessions for students and youth.' },
  { id: 'f6', title: 'Competitive Exam Zone', icon: 'target', order: 5, description: 'A dedicated section with the latest material for UPSC, SSC, banking and state exams.' },
];

export const DEFAULT_PLANS: MembershipPlan[] = [
  { id: 'p1', name: 'Student', price: 0, period: 'year', order: 0, highlighted: false, features: ['Free for students of Rampur Kalan', 'Borrow up to 2 books at a time', 'Access to study space & Wi-Fi', 'Reading room & newspapers'] },
  { id: 'p2', name: 'Standard', price: 300, period: 'year', order: 1, highlighted: true, features: ['Borrow up to 3 books at a time', '14-day loan period, 2 renewals', 'Reserve books from the app', 'Access to all events & workshops', 'Study space & free Wi-Fi'] },
  { id: 'p3', name: 'Premium', price: 600, period: 'year', order: 2, highlighted: false, features: ['Borrow up to 5 books at a time', '21-day loan period, 3 renewals', 'Priority reservations', 'Access to e-books & premium resources', 'Invitations to special sessions'] },
];

const GALLERY_TINTS = ['1b5e20', '2e7d32', '388e3c', '43a047', '1b5e20', '2e7d32', '388e3c', '43a047'];
export const DEFAULT_GALLERY: GalleryImage[] = [
  'Reading Hall', 'Competitive Exam Section', "Children's Corner", 'Story Time Workshop', 'Quiet Study Desks', 'Community Book Club', 'Newspaper Lounge', 'Annual Book Fair',
].map((caption, i) => ({ id: `g${i}`, imageUrl: '', caption, category: ['Study', 'Books', 'Kids', 'Events'][i % 4], order: i }));

const withFallback = <T,>(rows: T[], fallback: T[]) => (rows.length ? rows : fallback);

export async function getNewArrivals(n = 12): Promise<Book[]> {
  return withFallback(await books(orderBy('createdAt', 'desc'), qLimit(n)), SAMPLE_BOOKS.slice(0, n));
}
export async function getFeatured(n = 8): Promise<Book[]> {
  const live = await books(where('featured', '==', true), orderBy('createdAt', 'desc'), qLimit(n));
  return withFallback(live, SAMPLE_BOOKS.filter((b) => b.featured).slice(0, n));
}
export async function getPopular(n = 8): Promise<Book[]> {
  const live = await books(orderBy('ratingCount', 'desc'), qLimit(n));
  return withFallback(live, [...SAMPLE_BOOKS].sort((a, b) => b.ratingCount - a.ratingCount).slice(0, n));
}
export async function getCatalogue(n = 60): Promise<Book[]> {
  return withFallback(await books(orderBy('title'), qLimit(n)), [...SAMPLE_BOOKS].sort((a, b) => a.title.localeCompare(b.title)));
}
export async function getCategoryBooks(slug: string, n = 60): Promise<Book[]> {
  const live = await books(where('categories', 'array-contains', slug), orderBy('createdAt', 'desc'), qLimit(n));
  return withFallback(live, SAMPLE_BOOKS.filter((b) => b.categories.includes(slug)));
}

export async function getBookBySlug(slug: string): Promise<Book | null> {
  const bySlug = await books(where('slug', '==', slug), qLimit(1));
  if (bySlug.length) return bySlug[0];
  const direct = await safe<Book | null>(null, async (f) => {
    const snap = await getDoc(doc(f, 'books', slug));
    return snap.exists() ? toBook(snap.id, snap.data()) : null;
  });
  return direct ?? SAMPLE_BOOKS.find((b) => b.slug === slug) ?? null;
}

/** Same prefix-keyword search the apps use (see library_core/utils.dart). */
export async function searchBooks(q: string, n = 40): Promise<Book[]> {
  const words = q.toLowerCase().split(/[^a-z0-9ऀ-ॿ]+/).filter(Boolean);
  if (!words.length) return [];
  const digits = q.replace(/[^0-9xX]/g, '');
  const token = digits.length >= 10 ? digits.toLowerCase() : [...words].sort((a, b) => b.length - a.length)[0].slice(0, 15);
  const found = await books(where('searchKeywords', 'array-contains', token), qLimit(n * 2));
  const matchSample = (b: Book) => {
    const hay = `${b.title} ${b.subtitle} ${b.authors.join(' ')} ${b.isbn}`.toLowerCase();
    return words.every((w) => hay.includes(w)) || (digits.length >= 10 && b.isbn.replace(/[^0-9xX]/g, '') === digits);
  };
  if (!found.length) return SAMPLE_BOOKS.filter(matchSample).slice(0, n);
  if (digits.length >= 10) return found.slice(0, n);
  return found.filter((b) => words.every((w) => `${b.title} ${b.subtitle} ${b.authors.join(' ')}`.toLowerCase().includes(w))).slice(0, n);
}

export async function getCategories(): Promise<Category[]> {
  const live = await safe<Category[]>([], async (f) => {
    const snap = await getDocs(query(collection(f, 'categories'), orderBy('order')));
    return snap.docs.map((d) => {
      const x = d.data();
      return { id: d.id, name: str(x.name), slug: str(x.slug, d.id), icon: str(x.icon), bookCount: num(x.bookCount) };
    });
  });
  return withFallback(live, SAMPLE_CATEGORIES);
}

export async function getFacilities(): Promise<Facility[]> {
  const live = await safe<Facility[]>([], async (f) => {
    const snap = await getDocs(query(collection(f, 'facilities'), orderBy('order')));
    return snap.docs.map((d) => {
      const x = d.data();
      return { id: d.id, title: str(x.title), description: str(x.description), icon: str(x.icon, 'star'), order: num(x.order) };
    });
  });
  return withFallback(live, DEFAULT_FACILITIES);
}

export async function getPlans(): Promise<MembershipPlan[]> {
  const live = await safe<MembershipPlan[]>([], async (f) => {
    const snap = await getDocs(query(collection(f, 'membershipPlans'), orderBy('order')));
    return snap.docs.map((d) => {
      const x = d.data();
      return { id: d.id, name: str(x.name), price: num(x.price), period: str(x.period, 'year'), features: arr(x.features), highlighted: x.highlighted === true, order: num(x.order) };
    });
  });
  return withFallback(live, DEFAULT_PLANS);
}

export async function getGallery(): Promise<GalleryImage[]> {
  const live = await safe<GalleryImage[]>([], async (f) => {
    const snap = await getDocs(query(collection(f, 'gallery'), orderBy('order')));
    return snap.docs.map((d) => {
      const x = d.data();
      return { id: d.id, imageUrl: str(x.imageUrl), caption: str(x.caption), category: str(x.category), order: num(x.order) };
    });
  });
  return withFallback(live, DEFAULT_GALLERY);
}

export const galleryTint = (i: number) => GALLERY_TINTS[i % GALLERY_TINTS.length];

export async function getEvents(n = 20): Promise<LibraryEvent[]> {
  const live = await safe<LibraryEvent[]>([], async (f) => {
    const snap = await getDocs(query(collection(f, 'events'), where('published', '==', true), orderBy('startAt', 'desc'), qLimit(n)));
    return snap.docs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        title: str(x.title),
        description: str(x.description),
        imageUrl: str(x.imageUrl),
        startAt: toIso(x.startAt) ?? new Date().toISOString(),
        endAt: toIso(x.endAt),
        location: str(x.location),
      };
    });
  });
  return withFallback(live, SAMPLE_EVENTS);
}

const soon = (days: number, h = 11) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(h, 0, 0, 0);
  return d.toISOString();
};
export const SAMPLE_EVENTS: LibraryEvent[] = [
  { id: 'e1', title: "Children's Story Hour", description: 'Stories, puppets and drawing for kids aged 5–10. Free for all.', imageUrl: '', startAt: soon(4), endAt: soon(4, 12), location: 'Kids Corner' },
  { id: 'e2', title: 'UPSC Preparation Workshop', description: 'Tips from successful candidates on reading Polity and current affairs.', imageUrl: '', startAt: soon(9, 17), endAt: null, location: 'Reading Room' },
  { id: 'e3', title: 'Urdu Poetry Evening', description: 'An evening of ghazals and recitations. All are welcome.', imageUrl: '', startAt: soon(16, 18), endAt: null, location: 'Main Hall' },
];

export async function getSitemapBooks(): Promise<Pick<Book, 'slug' | 'updatedAt'>[]> {
  return (await books(orderBy('title'), qLimit(5000))).map((b) => ({ slug: b.slug, updatedAt: b.updatedAt }));
}

export const bookUrl = (b: Pick<Book, 'slug'>) => `/books/${encodeURIComponent(b.slug)}`;

export function formatDate(iso: string | null, withTime = false): string {
  if (!iso) return '';
  return new Date(iso).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: 'numeric', minute: '2-digit' } : {}),
    timeZone: 'Asia/Kolkata',
  });
}
