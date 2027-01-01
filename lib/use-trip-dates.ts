"use client";

import { useEffect, useState } from "react";
import { fromIsoDay } from "@/lib/flight-search";

/**
 * Departure and return for a search form. Pages are prerendered, so "today" is
 * only known in the browser: dates that have passed move to two weeks out.
 */
export function useTripDates(initial?: { depart?: string; return?: string }) {
  const [departure, setDeparture] = useState(() => (initial?.depart ? fromIsoDay(initial.depart) : new Date(2026, 11, 15)));
  const [returnDate, setReturnDate] = useState(() => {
    if (initial?.return) return fromIsoDay(initial.return);
    // One-way: a sensible return, ready if they switch.
    if (initial?.depart) return new Date(departure.getFullYear(), departure.getMonth(), departure.getDate() + 7);
    return new Date(2027, 0, 9);
  });

  useEffect(() => {
    const now = new Date();
    if (departure >= new Date(now.getFullYear(), now.getMonth(), now.getDate())) return;
    const ahead = (days: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- today is only known in the browser
    setDeparture(ahead(14));
    setReturnDate(ahead(21));
  }, [departure]);

  return { departure, setDeparture, returnDate, setReturnDate };
}
