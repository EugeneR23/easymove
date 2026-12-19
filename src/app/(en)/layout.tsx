import RootShell, { BASE_METADATA } from '@/components/layout/RootShell';
import '../globals.css';

export const metadata = BASE_METADATA;

// Rebuilt at most once an hour, so the holiday special leaves the page by itself
// after its booking deadline (pricing.ts HOLIDAY_SPECIAL). No deploy is needed.
export const revalidate = 3600;

export default function EnglishRootLayout({ children }: { children: React.ReactNode }) {
  return <RootShell lang="en">{children}</RootShell>;
}
