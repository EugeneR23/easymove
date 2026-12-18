'use client';
import { track } from '@vercel/analytics';
import { readAttribution } from '@/lib/attribution';

/**
 * The one place a submitted lead is reported to analytics.
 *
 * Until 2026-12-18 the forms pushed `lead_submitted` (contact, quick and
 * callback forms) and `quote_submitted` (the wizard) to the dataLayer, the exit
 * popup pushed nothing, and the published GTM container had no GA4 tag at all.
 * The GA4 property received no events of any kind, and the weekly report,
 * which counts `generate_lead`, showed no rows.
 *
 * Rules, each one a line of reportLead():
 * - only after the server accepted the lead: the caller passes the id from a
 *   2xx answer, and no id means no event;
 * - never for a filled honeypot: the server answers a bot like a success, so
 *   the id alone cannot tell;
 * - once per lead id, even if a component calls this twice or the success
 *   screen re-renders;
 * - nothing about the visitor: no name, phone, email, address or message. The
 *   id is random (lib/utils generateId) and is the Ref ID of the Airtable row,
 *   which is how a GA4 event is joined to the CRM. The landing page is a path
 *   without its query string, the same value the CRM note prints.
 */
export type LeadForm = 'contact' | 'full' | 'callback' | 'popup' | 'quote';

export interface LeadReport {
  /** The id the server returned for the new lead or quote. */
  leadId: unknown;
  form: LeadForm;
  locale: string;
  /** Value of the form's honeypot field, '' for a person. */
  honeypot?: string;
  /** Vercel Analytics event name, kept as it was so its history continues. */
  vercelEvent: 'lead_submitted' | 'quote_submitted';
  /** Extra Vercel properties (move type and home size on a quote). */
  vercelProps?: Record<string, string>;
}

export const LEAD_EVENT = 'generate_lead';
const SENT_KEY = 'emfLeadsReported';

function alreadySent(id: string): boolean {
  try {
    const sent: string[] = JSON.parse(sessionStorage.getItem(SENT_KEY) ?? '[]');
    if (sent.includes(id)) return true;
    sessionStorage.setItem(SENT_KEY, JSON.stringify([...sent, id].slice(-20)));
  } catch { /* storage blocked: the in-memory set below still holds */ }
  if (sentThisPage.has(id)) return true;
  sentThisPage.add(id);
  return false;
}
const sentThisPage = new Set<string>();

/** Returns true when an event went out, false when a rule stopped it. */
export function reportLead(r: LeadReport): boolean {
  try {
    if (typeof r.leadId !== 'string' || !r.leadId.trim()) return false;
    if (r.honeypot && r.honeypot.trim()) return false;
    const leadId = r.leadId.trim().slice(0, 64);
    if (alreadySent(leadId)) return false;

    const landing = readAttribution().landingPage;
    const w = window as unknown as { dataLayer?: unknown[] };
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({
      event: LEAD_EVENT,
      lead_id: leadId,
      lead_form: r.form,
      lead_locale: r.locale,
      lead_landing_page: landing,
    });
    track(r.vercelEvent, { form: r.form, locale: r.locale, ...(r.vercelProps ?? {}) });
    return true;
  } catch {
    return false; // analytics never blocks a lead
  }
}
