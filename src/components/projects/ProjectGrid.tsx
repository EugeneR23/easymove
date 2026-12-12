'use client';
import { useMemo, useState } from 'react';
import ProjectCard from './ProjectCard';
import type { ProjectCardData } from '@/lib/data/projects';

const PAGE = 12;

/**
 * The index grid with its filters. Every card is in the server HTML; filtering
 * and "show more" only hide and reveal them, so a crawler reads every case and
 * no filter combination ever becomes a URL of its own.
 */
export default function ProjectGrid({ items }: { items: ProjectCardData[] }) {
  const [city, setCity] = useState('');
  const [type, setType] = useState('');
  const [size, setSize] = useState('');
  const [order, setOrder] = useState<'new' | 'old'>('new');
  const [shown, setShown] = useState(PAGE);

  const cities = useMemo(() => Array.from(new Set(items.flatMap((p) => [p.from, p.to]))).sort(), [items]);
  const types = useMemo(() => Array.from(new Set(items.map((p) => p.moveType))).sort(), [items]);
  const sizes = useMemo(() => Array.from(new Set(items.filter((p) => p.sizeKey).map((p) => `${p.sizeKey}|${p.size}`))).sort(), [items]);

  const visible = useMemo(() => {
    const list = items.filter((p) =>
      (!city || p.from === city || p.to === city) && (!type || p.moveType === type) && (!size || p.sizeKey === size));
    return list.sort((a, b) => (order === 'new' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)));
  }, [items, city, type, size, order]);
  const visibleSet = new Set(visible.slice(0, shown).map((p) => p.slug));
  const ordered = [...visible, ...items.filter((p) => !visible.includes(p))];

  const select = 'w-full bg-white border border-gray-300 px-3 py-2.5 text-charcoal focus:border-gold focus:outline-none';
  const filtered = !!(city || type || size);

  return (
    <div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8" role="group" aria-label="Filter completed moves">
        <label className="text-xs text-gray-500">
          City
          <select className={select} value={city} onChange={(e) => { setCity(e.target.value); setShown(PAGE); }}>
            <option value="">All cities</option>
            {cities.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label className="text-xs text-gray-500">
          Type of move
          <select className={select} value={type} onChange={(e) => { setType(e.target.value); setShown(PAGE); }}>
            <option value="">All types</option>
            {types.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>
        <label className="text-xs text-gray-500">
          Home size
          <select className={select} value={size} onChange={(e) => { setSize(e.target.value); setShown(PAGE); }}>
            <option value="">All sizes</option>
            {sizes.map((s) => { const [k, label] = s.split('|'); return <option key={k} value={k}>{label}</option>; })}
          </select>
        </label>
        <label className="text-xs text-gray-500">
          Sort
          <select className={select} value={order} onChange={(e) => setOrder(e.target.value as 'new' | 'old')}>
            <option value="new">Newest first</option>
            <option value="old">Oldest first</option>
          </select>
        </label>
      </div>

      <p className="text-sm text-gray-500 mb-4" aria-live="polite">
        {visible.length} {visible.length === 1 ? 'move' : 'moves'}{filtered ? ' match' : ''}
        {filtered && (
          <button type="button" className="ml-3 text-gold underline" onClick={() => { setCity(''); setType(''); setSize(''); }}>
            Clear filters
          </button>
        )}
      </p>

      <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {ordered.map((p, i) => (
          <li key={p.slug} className={visibleSet.has(p.slug) ? '' : 'hidden'}>
            <ProjectCard p={p} priority={i < 3} />
          </li>
        ))}
      </ul>

      {visible.length === 0 && (
        <p className="text-gray-600 text-center py-10">No completed move matches these filters yet.</p>
      )}
      {visible.length > shown && (
        <div className="text-center mt-10">
          <button
            type="button"
            onClick={() => setShown((n) => n + PAGE)}
            className="px-8 py-3 min-h-[44px] border border-gold text-gold uppercase text-xs font-semibold tracking-wide hover:bg-gold hover:text-white transition-colors"
          >
            Show more moves
          </button>
        </div>
      )}
    </div>
  );
}
