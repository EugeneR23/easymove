'use client';
import { track } from '@vercel/analytics';

/**
 * Events of the /moving-projects section, sent the way ContactClickTracker sends
 * its own: a Vercel Analytics event (visible without GTM) and a dataLayer push
 * (for GTM once it loads). Properties are the case's slug, cities and type,
 * never anything about a visitor.
 *
 * The slug of the last case viewed is kept for the visit (sessionStorage), so a
 * lead sent later from /quote or a contact form carries it: lib/attribution.ts
 * reads it and the owner's alert prints it.
 */
export type CaseEvent =
  | 'case_study_view'
  | 'case_study_gallery_open'
  | 'case_study_quote_click'
  | 'case_study_phone_click'
  | 'case_study_form_submit';

export const CASE_KEY = 'emfCaseStudy';

export function trackCase(event: CaseEvent, props: Record<string, string>): void {
  try {
    const w = window as unknown as { dataLayer?: unknown[] };
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ event, ...props });
    track(event, props);
  } catch { /* analytics must never break the page */ }
}

export function rememberCase(slug: string): void {
  try { sessionStorage.setItem(CASE_KEY, slug); } catch { /* storage blocked */ }
}

export function lastCase(): string {
  try { return sessionStorage.getItem(CASE_KEY) ?? ''; } catch { return ''; }
}
