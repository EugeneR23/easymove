import Link from 'next/link';
import ProjectCard from './ProjectCard';
import { toCardData, type MovingProject } from '@/lib/data/projects';

/**
 * Completed moves for a city page, a service page or the homepage. Renders
 * nothing when no case matches: an empty "recent moves" block would say the
 * opposite of what it is for.
 */
export default function RecentProjects({
  projects, title, eyebrow = 'Completed moves', limit = 3, className = 'bg-white',
}: { projects: MovingProject[]; title: string; eyebrow?: string; limit?: number; className?: string }) {
  if (projects.length === 0) return null;
  const shown = projects.slice(0, limit);
  return (
    <section className={`section-padding border-t border-gray-100 ${className}`}>
      <div className="container-max">
        <p className="text-charcoal text-xs font-semibold tracking-[0.3em] uppercase mb-3 text-center">{eyebrow}</p>
        <h2 className="font-display text-2xl md:text-3xl font-bold text-charcoal mb-8 text-center">{title}</h2>
        <ul className={`grid gap-6 ${shown.length === 1 ? 'max-w-md mx-auto' : shown.length === 2 ? 'sm:grid-cols-2 max-w-3xl mx-auto' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
          {shown.map((p) => (
            <li key={p.slug}><ProjectCard p={toCardData(p)} /></li>
          ))}
        </ul>
        <p className="text-center mt-8">
          <Link href="/moving-projects" className="text-gold underline underline-offset-4 hover:text-gold-dark text-sm font-semibold">
            All completed moves
          </Link>
        </p>
      </div>
    </section>
  );
}
