import { STAYS, STAY_SEARCH, cheapest, total } from "@/lib/liteapi";
import { cheapestQuote } from "@/lib/agencies";
import { findOffer, stops } from "@/lib/duffel";
import { nights } from "@/lib/format";

/**
 * Discounted offers for the home page, one list per service. Flight deals
 * come from the sample Duffel offers, jet deals are sample fares; stay deals
 * come from the LiteAPI sample data with its cheapest rate.
 */
export type OfferKind = "flights" | "hotels" | "apartments" | "jets" | "shared";

export type HomeOffer = {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  /** Small line under the title: dates, airline, aircraft… */
  meta: string;
  price: number;
  was: number;
  unit: string;
  href: string;
  /** Overrides the "-N%" badge, e.g. "Empty leg". */
  tag?: string;
  /** Airline logo for flight deals. */
  logo?: string;
};

const P = (name: string) => `/images/photos/${name}.webp`;

const DEAL_DAY = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/** A flight deal, priced from the offer it opens so the two always agree. */
function flightDeal(id: string, image: string, off: number): HomeOffer {
  const offer = findOffer(id)!;
  const [out, back] = offer.slices;
  const date = (at: string) => DEAL_DAY.format(new Date(`${at.slice(0, 10)}T00:00:00Z`));
  const price = cheapestQuote(offer).amount;
  return {
    id,
    title: `${out.origin.city_name} → ${out.destination.city_name}`,
    subtitle: `${offer.owner.name} · ${stops(out).toLowerCase()}`,
    meta: `${date(out.segments[0].departing_at)} – ${date(back.segments[0].departing_at)} · return`,
    image: P(image),
    price,
    was: Math.round(price / (1 - off)),
    unit: "return",
    href: `/flights/${id}`,
    logo: offer.owner.logo_symbol_url,
  };
}

const FLIGHTS: HomeOffer[] = [
  flightDeal("EK_DXB_LOS_2027-02-09_2027-02-23", "dubai", 0.3),
  flightDeal("VS_LOS_LHR_2027-02-16_2027-03-02", "london", 0.32),
  flightDeal("DL_ACC_JFK_2027-03-03_2027-03-17", "new-york", 0.27),
  flightDeal("AF_ABV_CDG_2027-03-06_2027-03-14", "paris", 0.28),
  flightDeal("BA_LHR_CPT_2027-02-20_2027-03-06", "cape-town", 0.27),
  flightDeal("TP_LOS_LIS_2027-04-02_2027-04-11", "lisbon", 0.21),
];

const NIGHTS = nights(STAY_SEARCH.checkin, STAY_SEARCH.checkout);

/** Stays with a member discount on their cheapest nightly rate. */
function stayOffers(type: "hotel" | "apartment"): HomeOffer[] {
  return STAYS.filter((h) => h.type === type)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 6)
    .map((h, i) => {
      const nightly = Math.round(total(cheapest(h)) / NIGHTS);
      const off = [0.25, 0.2, 0.3, 0.15, 0.22, 0.18][i];
      return {
        id: h.id,
        title: h.name,
        subtitle: h.city,
        meta: `${h.rating.toFixed(1)} · ${h.reviewCount.toLocaleString("en-US")} reviews`,
        image: h.main_photo,
        price: nightly,
        was: Math.round(nightly / (1 - off)),
        unit: "night",
        href: `/hotels/${h.id}`,
      };
    });
}

const JETS: HomeOffer[] = [
  { id: "los-abv", title: "Lagos → Abuja", subtitle: "Light jet · 6 seats", meta: "Fri, Dec 4 · 1h 05m", image: P("jet-hero"), price: 6800, was: 14200, unit: "whole jet", href: "/private-jets?from=LOS&to=ABV", tag: "Empty leg" },
  { id: "dxb-los", title: "Dubai → Lagos", subtitle: "Heavy jet · 14 seats", meta: "Tue, Dec 8 · 7h 10m", image: P("dubai-night"), price: 48500, was: 96000, unit: "whole jet", href: "/private-jets?from=DXB&to=LOS", tag: "Empty leg" },
  { id: "acc-los", title: "Accra → Lagos", subtitle: "Light jet · 6 seats", meta: "Sat, Dec 12 · 1h 10m", image: P("jet-hero"), price: 5900, was: 12800, unit: "whole jet", href: "/private-jets?from=ACC&to=LOS", tag: "Empty leg" },
  { id: "lhr-abv", title: "London → Abuja", subtitle: "Midsize jet · 8 seats", meta: "Mon, Dec 14 · 6h 15m", image: P("london"), price: 39800, was: 71000, unit: "whole jet", href: "/private-jets?from=LHR&to=ABV", tag: "Empty leg" },
];

const SHARED: HomeOffer[] = [
  { id: "s-los-dxb", title: "Lagos → Dubai", subtitle: "Heavy jet · 3 of 14 seats left", meta: "Thu, Dec 17 · 7h 10m", image: P("dubai"), price: 4200, was: 6900, unit: "seat", href: "/private-jets?from=LOS&to=DXB#share" },
  { id: "s-abv-lhr", title: "Abuja → London", subtitle: "Midsize jet · 2 of 8 seats left", meta: "Sat, Dec 19 · 6h 15m", image: P("london"), price: 5600, was: 8900, unit: "seat", href: "/private-jets?from=ABV&to=LHR#share" },
  { id: "s-los-acc", title: "Lagos → Accra", subtitle: "Light jet · 4 of 6 seats left", meta: "Fri, Dec 11 · 1h 10m", image: P("jet-hero"), price: 1150, was: 2100, unit: "seat", href: "/private-jets?from=LOS&to=ACC#share" },
  { id: "s-los-jnb", title: "Lagos → Johannesburg", subtitle: "Heavy jet · 5 of 14 seats left", meta: "Wed, Dec 23 · 5h 55m", image: P("cape-town"), price: 3900, was: 6200, unit: "seat", href: "/private-jets?from=LOS&to=JNB#share" },
];

export const OFFER_TABS: { kind: OfferKind; label: string; note: string; href: string }[] = [
  { kind: "flights", label: "Flights", note: "Fares cut on popular routes", href: "/flights" },
  { kind: "hotels", label: "Hotels", note: "Member prices on top-rated hotels", href: "/hotels/search" },
  { kind: "apartments", label: "Apartments", note: "Whole places, discounted", href: "/hotels/search?type=apartments" },
  { kind: "jets", label: "Private jets", note: "Empty legs at up to 55% off", href: "/private-jets" },
  { kind: "shared", label: "Shared jets", note: "Seats left on upcoming jets", href: "/private-jets#share" },
];

export const OFFERS_BY_KIND: Record<OfferKind, HomeOffer[]> = {
  flights: FLIGHTS,
  hotels: stayOffers("hotel"),
  apartments: stayOffers("apartment"),
  jets: JETS,
  shared: SHARED,
};

export const discount = (o: HomeOffer) => Math.round((1 - o.price / o.was) * 100);
