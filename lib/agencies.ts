import type { Offer } from "@/lib/duffel";

/**
 * Sellers of the same itinerary. FLYGO is the fare on the offer; the others
 * are sample spreads until a live metasearch feed exists. Logos live in
 * public/images/providers, except FLYGO's own mark.
 */
export type Agency = {
  id: string;
  name: string;
  logo: string;
  /** The artwork sits on a black plate (Wego). */
  plate?: "dark";
};

export const AGENCIES: Agency[] = [
  { id: "flygo", name: "FLYGO", logo: "/images/logo.svg" },
  { id: "wego", name: "Wego", logo: "/images/providers/wego.svg", plate: "dark" },
  { id: "mytrip", name: "mytrip", logo: "/images/providers/mytrip.svg" },
  { id: "city-travel", name: "City.Travel", logo: "/images/providers/city-travel.svg" },
  { id: "lucky2go", name: "Lucky2go", logo: "/images/providers/lucky2go.svg" },
];

export type Quote = { agency: Agency; amount: number };

/** How far each partner sits from the fare, rotated per flight so the cheapest seller changes. */
const PARTNER_OFFSETS = [-0.08, -0.03, 0.05, 0.11];

function shift(id: string) {
  return [...id].reduce((sum, char) => sum + char.charCodeAt(0), 0) % PARTNER_OFFSETS.length;
}

/** Every company selling this flight, cheapest first. */
export function quotes(offer: Offer): Quote[] {
  const fare = Number(offer.total_amount);
  const turn = shift(offer.id);
  let partner = 0;
  const list = AGENCIES.map((agency) => {
    if (agency.id === "flygo") return { agency, amount: fare };
    const amount = Math.round(fare * (1 + PARTNER_OFFSETS[(partner + turn) % PARTNER_OFFSETS.length]));
    partner += 1;
    return { agency, amount };
  });
  return list.sort((a, b) => a.amount - b.amount);
}

export function cheapestQuote(offer: Offer) {
  return quotes(offer)[0];
}

/** The company the traveller picked. Unknown ids fall back to FLYGO's fare. */
export function quoteFor(offer: Offer, agencyId: string | null | undefined) {
  return quotes(offer).find((quote) => quote.agency.id === agencyId) ?? quotes(offer).find((quote) => quote.agency.id === "flygo")!;
}
