'use client';
import { useEffect } from 'react';
import { trackCase, rememberCase } from '@/lib/caseEvents';

/** Counts a view of a case page and remembers the case for the rest of the visit. */
export default function CaseTracker({ slug, from, to, type }: { slug: string; from: string; to: string; type: string }) {
  useEffect(() => {
    rememberCase(slug);
    trackCase('case_study_view', { slug, from, to, type });
  }, [slug, from, to, type]);
  return null;
}
