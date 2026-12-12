'use client';
import { useRef, useState } from 'react';
import Image from 'next/image';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import type { ProjectPhoto } from '@/lib/data/projects';
import { trackCase } from '@/lib/caseEvents';

/** The job's photos, with a full-screen view on a native <dialog>. */
export default function ProjectGallery({ photos, slug }: { photos: ProjectPhoto[]; slug: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [i, setI] = useState(0);
  const open = (n: number) => {
    setI(n);
    ref.current?.showModal();
    trackCase('case_study_gallery_open', { slug, photo: String(n + 1) });
  };
  const step = (d: number) => setI((n) => (n + d + photos.length) % photos.length);
  const cur = photos[i];
  const single = photos.length === 1;

  return (
    <>
      <ul className={single ? 'max-w-md' : 'grid grid-cols-2 md:grid-cols-3 gap-3'}>
        {photos.map((ph, n) => (
          <li key={ph.src}>
            <button type="button" onClick={() => open(n)} className={`relative block w-full ${single ? 'aspect-[3/4]' : 'aspect-[4/3]'} overflow-hidden bg-gray-100 group`} aria-label={`Open photo: ${ph.alt}`}>
              <Image
                src={ph.src}
                alt={ph.alt}
                fill
                priority={n < 2}
                sizes={single ? '(min-width: 768px) 448px, 100vw' : '(min-width: 768px) 33vw, 50vw'}
                className="object-cover group-hover:scale-[1.03] transition-transform duration-500"
              />
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={ref}
        className="backdrop:bg-black/90 bg-transparent p-0 max-w-[100vw] max-h-[100vh] w-full h-full"
        onKeyDown={(e) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); }}
        onClick={(e) => { if (e.target === e.currentTarget) ref.current?.close(); }}
      >
        {cur && (
          <figure className="relative w-full h-full flex flex-col items-center justify-center p-4">
            <div className="relative w-full h-[80vh]">
              <Image src={cur.src} alt={cur.alt} fill sizes="100vw" className="object-contain" />
            </div>
            <figcaption className="text-white/80 text-sm mt-3 text-center">{cur.alt}</figcaption>
            <button type="button" onClick={() => ref.current?.close()} className="absolute top-4 right-4 p-3 text-white" aria-label="Close">
              <X className="w-6 h-6" />
            </button>
            {photos.length > 1 && (
              <>
                <button type="button" onClick={() => step(-1)} className="absolute left-2 top-1/2 -translate-y-1/2 p-3 text-white" aria-label="Previous photo">
                  <ChevronLeft className="w-8 h-8" />
                </button>
                <button type="button" onClick={() => step(1)} className="absolute right-2 top-1/2 -translate-y-1/2 p-3 text-white" aria-label="Next photo">
                  <ChevronRight className="w-8 h-8" />
                </button>
              </>
            )}
          </figure>
        )}
      </dialog>
    </>
  );
}
