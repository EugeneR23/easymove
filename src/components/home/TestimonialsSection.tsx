import AnimateIn from '@/components/ui/AnimateIn';
import { Star, ExternalLink, MessageCircle } from 'lucide-react';
import { whatsappUrl } from '@/lib/data/contact';

import { GOOGLE_BUSINESS, THUMBTACK } from '@/lib/data/credentials';

const THUMBTACK_URL = THUMBTACK.url;
const REVIEW_COUNT = THUMBTACK.reviewCount;
const RATING = Number(THUMBTACK.rating);

export default function TestimonialsSection() {
  return (
    <section className="section-padding bg-navy">
      <div className="container-max max-w-3xl mx-auto text-center">
        <AnimateIn>
          <div className="w-8 h-px bg-gold mx-auto mb-6" />
          <p className="text-gold text-xs font-semibold tracking-[0.3em] uppercase mb-3">Reviews</p>

          {/* Big rating block */}
          <div className="flex items-center justify-center gap-2 mb-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star key={i} size={22} className="fill-gold text-gold" />
            ))}
          </div>
          <div className="grid grid-cols-2 gap-4 max-w-md mx-auto mb-6">
            {[
              { rating: GOOGLE_BUSINESS.rating, label: `${GOOGLE_BUSINESS.reviewCount} reviews on Google` },
              { rating: RATING.toFixed(1), label: `${REVIEW_COUNT} verified reviews on Thumbtack` },
            ].map((r) => (
              <div key={r.label}>
                <p className="font-display text-4xl md:text-5xl font-bold text-white leading-none mb-1">{r.rating}</p>
                <p className="text-white/85 text-sm font-semibold">{r.label}</p>
              </div>
            ))}
          </div>

          <h2 className="font-display text-2xl md:text-3xl font-bold text-white leading-tight mb-4">
            Owner-led. Building-fluent. Honest.
          </h2>
          <p className="text-white/75 leading-relaxed mb-8 max-w-xl mx-auto">
            Easy Move Florida is owner-operated by Evgenii Romanov out of Hollywood, FL. Every review is real and written by the customer. You can read all of the Thumbtack ones at the source.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href={THUMBTACK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-sun text-navy font-bold px-6 py-3 hover:bg-sun-dark transition-colors"
            >
              Read all {REVIEW_COUNT} on Thumbtack <ExternalLink size={14} />
            </a>
            <a
              href={whatsappUrl('Hi Evgenii — I want to ask a few questions before booking.')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-white/40 text-white font-semibold px-6 py-3 hover:border-gold hover:text-gold transition-colors"
            >
              <MessageCircle size={15} /> WhatsApp Evgenii
            </a>
          </div>
        </AnimateIn>
      </div>
    </section>
  );
}
