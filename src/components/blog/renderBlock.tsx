import type { BlogBlock } from '@/lib/data/blog';

/** One body block of a blog post. Shared by /blog/<slug> and /ru/blog/<slug>. */
export function renderBlock(block: BlogBlock, key: number) {
  switch (block.type) {
    case 'p':
      return <p key={key} className="text-gray-700 text-base leading-relaxed mb-5">{block.text}</p>;
    case 'h2':
      return <h2 key={key} className="font-display text-2xl md:text-3xl font-bold text-charcoal mt-12 mb-5">{block.text}</h2>;
    case 'h3':
      return <h3 key={key} className="font-display text-xl font-semibold text-charcoal mt-8 mb-3">{block.text}</h3>;
    case 'ul':
      return (
        <ul key={key} className="list-disc list-outside ml-5 space-y-2 mb-6 text-gray-700 text-base leading-relaxed">
          {block.items.map((item, i) => <li key={i}>{item}</li>)}
        </ul>
      );
    case 'ol':
      return (
        <ol key={key} className="list-decimal list-outside ml-5 space-y-2 mb-6 text-gray-700 text-base leading-relaxed">
          {block.items.map((item, i) => <li key={i}>{item}</li>)}
        </ol>
      );
    case 'callout':
      return (
        <aside key={key} className="my-8 bg-gold/5 border border-gold/30 p-6">
          <p className="text-gold text-xs font-bold tracking-widest uppercase mb-2">{block.title}</p>
          <p className="text-charcoal text-sm leading-relaxed">{block.text}</p>
        </aside>
      );
    case 'quote':
      return (
        <blockquote key={key} className="my-8 border-l-2 border-gold pl-5 italic text-gray-600">
          <p className="text-base leading-relaxed">{block.text}</p>
          {block.cite && <cite className="block mt-2 text-sm not-italic text-gold">— {block.cite}</cite>}
        </blockquote>
      );
  }
}
