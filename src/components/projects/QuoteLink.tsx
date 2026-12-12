'use client';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { trackCase } from '@/lib/caseEvents';

/** A link to /quote from a case page, counted as case_study_quote_click. */
export default function QuoteLink({ href, slug, className, children }: { href: string; slug: string; className?: string; children: ReactNode }) {
  return (
    <Link href={href} className={className} onClick={() => trackCase('case_study_quote_click', { slug })}>
      {children}
    </Link>
  );
}
