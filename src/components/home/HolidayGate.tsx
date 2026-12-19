'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { holidayActive } from '@/lib/pricing';

/**
 * Whether the holiday special is still on, for everything the visitor sees.
 *
 * Pages are cached HTML rebuilt at most once an hour, so the first visitor
 * after the booking deadline can be handed a copy made before it. The server
 * passes what it rendered with (`renderedOn`), so hydration always matches, and
 * the browser's own clock then takes the offer down. It never puts it back up.
 */
const HolidayContext = createContext(false);

export function HolidayProvider({ renderedOn, children }: { renderedOn: boolean; children: React.ReactNode }) {
  const [on, setOn] = useState(renderedOn);
  useEffect(() => {
    const check = () => { if (!holidayActive()) setOn(false); };
    check();
    // A tab left open over the deadline is checked when the visitor returns.
    document.addEventListener('visibilitychange', check);
    return () => document.removeEventListener('visibilitychange', check);
  }, []);
  return <HolidayContext.Provider value={on}>{children}</HolidayContext.Provider>;
}

export const useHoliday = (): boolean => useContext(HolidayContext);

/** Renders its children only while the offer can still be booked. */
export function WhileHoliday({ children }: { children: React.ReactNode }) {
  return useHoliday() ? <>{children}</> : null;
}
