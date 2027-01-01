import type { Metadata } from 'next';
import { Reveal } from '@/components/Reveal';
import { galleryTint, getGallery } from '@/lib/data';

export const revalidate = 300;
export const metadata: Metadata = {
  title: 'Gallery',
  description: 'A glimpse of life at the library — reading halls, study spaces, the children’s corner, events and workshops.',
  alternates: { canonical: '/gallery' },
};

export default async function GalleryPage() {
  const images = await getGallery();
  return (
    <>
      <section className="bg-gradient-to-br from-brand-dark to-brand py-16 text-white">
        <div className="container-x">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold">A glimpse inside</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold sm:text-5xl">Gallery</h1>
          <p className="mt-3 max-w-2xl text-lg text-slate-100/90">Moments from our reading halls, study spaces, children&apos;s corner and community events.</p>
        </div>
      </section>
      <section className="container-x py-16">
        <div className="columns-2 gap-4 sm:columns-3 lg:columns-4 [&>*]:mb-4">
          {images.map((g, i) => (
            <Reveal key={g.id} delay={(i % 4) * 60} variant="scale" className="break-inside-avoid">
              <figure className="group relative overflow-hidden rounded-2xl shadow-sm" style={{ aspectRatio: i % 3 === 0 ? '3/4' : '4/3' }}>
                {g.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={g.imageUrl} alt={g.caption} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center" style={{ background: `linear-gradient(145deg, #${galleryTint(i)}, #${galleryTint(i + 2)})` }}>
                    <span className="font-display text-lg font-bold text-white/90">{g.caption}</span>
                  </div>
                )}
                <figcaption className="absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-black/70 to-transparent p-4 text-sm font-semibold text-white opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">
                  {g.caption}
                  {g.category && <span className="ml-2 rounded-full bg-gold/90 px-2 py-0.5 text-[11px] text-brand-dark">{g.category}</span>}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
