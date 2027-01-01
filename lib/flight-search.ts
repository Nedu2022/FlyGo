import { airportLabel, findAirport, type Airport } from "@/lib/airports";

/** One flight search, as the results URL carries it. Dates are "2027-01-14". */
export type FlightQuery = { from: Airport; to: Airport; depart: string; return?: string };

const pad = (n: number) => String(n).padStart(2, "0");

/** A calendar day in local time, so time zones never move it. */
export const isoDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromIsoDay = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};

const isDay = (value: string | undefined): value is string =>
  !!value && /^\d{4}-\d{2}-\d{2}$/.test(value) && isoDay(fromIsoDay(value)) === value;

/** Results URL for what's in the search form; places may be labels, codes or plain text. */
export function flightsHref(search: { from: string; to: string; depart?: string; return?: string }) {
  const params = new URLSearchParams({
    from: findAirport(search.from)?.code ?? search.from,
    to: findAirport(search.to)?.code ?? search.to,
  });
  if (search.depart) params.set("depart", search.depart);
  if (search.return) params.set("return", search.return);
  return `/flights?${params}`;
}

export const queryHref = (q: FlightQuery) => flightsHref({ from: q.from.code, to: q.to.code, depart: q.depart, return: q.return });

/** What a search form needs to start from a query. */
export const queryFields = (q: FlightQuery) => ({
  from: airportLabel(q.from),
  to: airportLabel(q.to),
  depart: q.depart,
  return: q.return,
});

type Params = Record<string, string | string[] | undefined>;
const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)?.trim() || undefined;

/**
 * Reads the results URL. `null` means no search yet; `problem` names what we
 * can't search. With no dates, the trip starts in two weeks and lasts one.
 */
export function parseFlightQuery(params: Params): { query: FlightQuery } | { problem: string } | null {
  const fromText = one(params.from);
  const toText = one(params.to);
  if (!fromText && !toText) return null;
  const from = findAirport(fromText);
  const to = findAirport(toText);
  if (!from) return { problem: fromText ? `We don't have flights from ${fromText} yet.` : "Choose where you're flying from." };
  if (!to) return { problem: toText ? `We don't have flights to ${toText} yet.` : "Choose where you're flying to." };
  if (from.code === to.code) return { problem: "Choose two different cities." };

  const ahead = (days: number) => {
    const now = new Date();
    return isoDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() + days));
  };
  const departText = one(params.depart);
  const returnText = one(params.return);
  if (!isDay(departText)) return { query: { from, to, depart: ahead(14), return: ahead(21) } };
  return { query: { from, to, depart: departText, return: isDay(returnText) && returnText >= departText ? returnText : undefined } };
}
