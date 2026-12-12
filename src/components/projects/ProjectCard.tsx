import Link from 'next/link';
import Image from 'next/image';
import { Users, Clock, CalendarDays, ArrowRight, MapPin } from 'lucide-react';
import type { ProjectCardData } from '@/lib/data/projects';

/** Short form of ILLUSTRATION_NOTE for the card; the case page prints it whole. */
const ILLUSTRATION_BADGE = 'Photo from another of our jobs';

/**
 * One completed move as a card. With no photo of the job, the card shows the
 * route instead of borrowing a picture from somewhere else: a photo on a case
 * card says "this is that move", so it has to be. A neutral photo from another
 * job may stand in, and then the card says so on the picture itself.
 */
export default function ProjectCard({ p, priority = false }: { p: ProjectCardData; priority?: boolean }) {
  return (
    <Link
      href={`/moving-projects/${p.slug}`}
      className="group flex flex-col h-full bg-white border border-gray-200 hover:border-gold/60 hover:shadow-luxury transition-all duration-300"
    >
      {p.cover ? (
        <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
          <Image
            src={p.cover.src}
            alt={p.cover.alt}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover group-hover:scale-[1.03] transition-transform duration-500"
          />
        </div>
      ) : p.illustration ? (
        <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
          <Image
            src={p.illustration.src}
            alt={p.illustration.alt}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover group-hover:scale-[1.03] transition-transform duration-500"
          />
          <p className="absolute left-0 bottom-0 bg-charcoal/85 text-white text-xs px-3 py-1.5">
            {ILLUSTRATION_BADGE}
          </p>
        </div>
      ) : (
        <div className="relative bg-charcoal px-6 py-7 overflow-hidden">
          <div className="absolute inset-0 opacity-[0.07] bg-gradient-gold" aria-hidden />
          <p className="relative text-gold text-[10px] font-bold tracking-[0.25em] uppercase mb-4">{p.moveType}</p>
          <div className="relative flex items-center gap-3 text-white">
            <MapPin className="w-4 h-4 text-gold shrink-0" aria-hidden />
            <span className="font-display text-lg font-semibold leading-tight">{p.from}</span>
            <span className="flex-1 h-px bg-gradient-to-r from-gold/70 to-gold/20 min-w-[1.5rem]" aria-hidden />
            <span className="font-display text-lg font-semibold leading-tight text-right">{p.to}</span>
          </div>
        </div>
      )}
      <div className="flex flex-col flex-1 p-5">
        <p className="flex items-center gap-1.5 text-gray-500 text-xs mb-2">
          <CalendarDays className="w-3.5 h-3.5" aria-hidden />
          <time dateTime={p.date}>{p.dateText}</time>
          {p.size && <span className="text-gray-400">· {p.size}</span>}
        </p>
        <h3 className="font-display text-lg font-semibold text-charcoal group-hover:text-gold transition-colors mb-4">
          {p.title}
        </h3>
        <dl className="mt-auto grid grid-cols-3 gap-2 border-t border-gray-100 pt-4 text-center">
          <div>
            <dt className="sr-only">Crew</dt>
            <dd className="flex flex-col items-center gap-1 text-sm text-charcoal">
              <Users className="w-4 h-4 text-gold" aria-hidden />
              {p.crew} movers
            </dd>
          </div>
          <div>
            <dt className="sr-only">Time</dt>
            <dd className="flex flex-col items-center gap-1 text-sm text-charcoal">
              <Clock className="w-4 h-4 text-gold" aria-hidden />
              {p.hoursText}
            </dd>
          </div>
          <div>
            <dt className="sr-only">Total</dt>
            <dd className="flex flex-col items-center gap-1 text-sm font-semibold text-charcoal">
              <ArrowRight className="w-4 h-4 text-gold group-hover:translate-x-0.5 transition-transform" aria-hidden />
              {p.cost ?? 'See the case'}
            </dd>
          </div>
        </dl>
      </div>
    </Link>
  );
}
