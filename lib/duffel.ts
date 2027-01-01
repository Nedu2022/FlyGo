/**
 * Flight offers shaped like Duffel's Offer object (fields we show, same names),
 * so `searchOffers` can be swapped for POST /air/offer_requests without
 * touching the screens. Times are local to each airport, as Duffel sends them.
 */

import { airportByCode, distance, type Airport } from "@/lib/airports";
import { parseFlightQuery, type FlightQuery } from "@/lib/flight-search";

export type Place = { iata_code: string; city_name: string; name: string };
export type Carrier = { name: string; iata_code: string; logo_symbol_url: string };

export type Baggage = { type: "carry_on" | "checked"; quantity: number };

export type Segment = {
  id: string;
  origin: Place;
  destination: Place;
  departing_at: string;
  arriving_at: string;
  duration: string;
  marketing_carrier: Carrier;
  marketing_carrier_flight_number: string;
  aircraft: { name: string };
  passengers: { cabin_class_marketing_name: string; baggages: Baggage[] }[];
};

export type Slice = {
  id: string;
  origin: Place;
  destination: Place;
  duration: string;
  fare_brand_name: string;
  segments: Segment[];
};

type Condition = { allowed: boolean; penalty_amount: string | null; penalty_currency: string | null } | null;

/** Paid extras from `available_services` (bags; seats come from seat maps). */
export type Service = {
  id: string;
  type: "baggage";
  total_amount: string;
  total_currency: string;
  maximum_quantity: number;
  metadata: { type: "checked"; maximum_weight_kg: number };
};

export type Offer = {
  id: string;
  owner: Carrier;
  slices: Slice[];
  base_amount: string;
  tax_amount: string;
  total_amount: string;
  total_currency: string;
  expires_at: string;
  total_emissions_kg: string;
  passenger_identity_documents_required: boolean;
  conditions: { refund_before_departure: Condition; change_before_departure: Condition };
  available_services: Service[];
};

/* --------------------------------------------------------------------------
   Sample data

   Until the Duffel API is connected, offers are worked out from real
   distances and each airline's hub: times, prices and seats are made up, but
   the airlines and connections make sense for the route. The same search
   always gives the same offers, and an offer's id holds everything needed to
   rebuild it, so links and refreshes keep working.
   -------------------------------------------------------------------------- */

type Airline = {
  code: string;
  name: string;
  /** Flies nonstop from here, and connects everyone else through it. */
  hubs: string[];
  /** Nonstop routes only, for airlines we don't sell connections on. */
  only?: string[];
  aircraft: [long: string, short: string];
  brand: string;
  /** Fare level against the route's average. */
  level: number;
  checked: number;
  refund: number | null;
  change: number | null;
};

const AIRLINES: Airline[] = [
  { code: "EK", name: "Emirates", hubs: ["DXB"], aircraft: ["Boeing 777-300ER", "Boeing 777-300ER"], brand: "Economy Flex", level: 1.12, checked: 1, refund: 150, change: 0 },
  { code: "ET", name: "Ethiopian Airlines", hubs: ["ADD"], aircraft: ["Airbus A350-900", "Boeing 737 MAX 8"], brand: "Economy Saver", level: 0.9, checked: 2, refund: null, change: 120 },
  { code: "P4", name: "Air Peace", hubs: ["LOS", "ABV"], only: ["LOS-ABV", "LOS-ACC", "LOS-DXB", "LOS-LHR", "LOS-LGW", "LOS-JNB", "ABV-LHR"], aircraft: ["Boeing 777-300", "Embraer 195-E2"], brand: "Economy", level: 0.96, checked: 2, refund: null, change: 100 },
  { code: "QR", name: "Qatar Airways", hubs: ["DOH"], aircraft: ["Airbus A350-900", "Airbus A320"], brand: "Economy Classic", level: 1.08, checked: 1, refund: 175, change: 75 },
  { code: "TK", name: "Turkish Airlines", hubs: ["IST"], aircraft: ["Airbus A330-300", "Airbus A321neo"], brand: "EcoFly", level: 0.94, checked: 1, refund: null, change: null },
  { code: "MS", name: "EgyptAir", hubs: ["CAI"], aircraft: ["Boeing 787-9", "Airbus A321neo"], brand: "Economy Light", level: 0.86, checked: 1, refund: null, change: 90 },
  { code: "RW", name: "RwandAir", hubs: ["KGL"], aircraft: ["Airbus A330-300", "Boeing 737-800"], brand: "Economy Classic", level: 0.88, checked: 2, refund: null, change: 80 },
  { code: "KQ", name: "Kenya Airways", hubs: ["NBO"], aircraft: ["Boeing 787-8", "Boeing 737-800"], brand: "Economy Semi Flex", level: 0.92, checked: 2, refund: 160, change: 80 },
  { code: "BA", name: "British Airways", hubs: ["LHR"], aircraft: ["Boeing 787-9", "Airbus A320neo"], brand: "Economy Standard", level: 1.24, checked: 1, refund: null, change: 150 },
  { code: "VS", name: "Virgin Atlantic", hubs: ["LHR"], only: ["LHR-LOS", "LHR-ACC", "LHR-JFK", "LHR-ATL", "LHR-JNB", "LHR-CPT", "LHR-DEL"], aircraft: ["Airbus A330-900", "Airbus A330-900"], brand: "Economy Classic", level: 1.17, checked: 1, refund: 250, change: 0 },
  { code: "KL", name: "KLM", hubs: ["AMS"], aircraft: ["Airbus A330-300", "Embraer 190"], brand: "Economy Standard", level: 1.1, checked: 1, refund: 200, change: 75 },
  { code: "AF", name: "Air France", hubs: ["CDG"], aircraft: ["Airbus A350-900", "Airbus A220-300"], brand: "Economy Standard", level: 1.12, checked: 1, refund: 200, change: 75 },
  { code: "LH", name: "Lufthansa", hubs: ["FRA"], aircraft: ["Airbus A350-900", "Airbus A320neo"], brand: "Economy Classic", level: 1.15, checked: 1, refund: null, change: 90 },
  { code: "AT", name: "Royal Air Maroc", hubs: ["CMN"], aircraft: ["Boeing 787-8", "Boeing 737-800"], brand: "Economy Saver", level: 0.85, checked: 0, refund: null, change: null },
  { code: "TP", name: "TAP Air Portugal", hubs: ["LIS"], aircraft: ["Airbus A330-900", "Airbus A320neo"], brand: "Economy Basic", level: 0.97, checked: 0, refund: null, change: 110 },
  { code: "SA", name: "South African Airways", hubs: ["JNB"], aircraft: ["Airbus A330-300", "Airbus A320"], brand: "Economy Lite", level: 0.95, checked: 1, refund: null, change: 95 },
  { code: "DL", name: "Delta", hubs: ["JFK", "ATL"], only: ["JFK-LOS", "JFK-ACC", "JFK-LHR", "JFK-CDG", "JFK-ATH", "JFK-LIS", "JFK-ATL", "ATL-LOS", "ATL-LHR", "ATL-CDG", "ATL-JNB", "ATL-CPT"], aircraft: ["Airbus A330-900", "Airbus A321neo"], brand: "Main Cabin", level: 1.18, checked: 1, refund: null, change: 0 },
  { code: "AC", name: "Air Canada", hubs: ["YYZ"], only: ["YYZ-LHR", "YYZ-CDG", "YYZ-LIS", "YYZ-ATH", "YYZ-DXB", "YYZ-DEL", "YYZ-FRA", "YYZ-AMS", "YYZ-JFK", "YYZ-ATL"], aircraft: ["Boeing 787-9", "Airbus A220-300"], brand: "Economy Standard", level: 1.14, checked: 1, refund: null, change: 100 },
];

/** Connections longer than this many times the nonstop distance aren't worth showing. */
const MAX_DETOUR = 1.7;
/** Nobody sells a flight between two airports in the same city. */
const MIN_LEG_KM = 300;
/** Minutes past midnight that departures cluster around. */
const WAVES = [80, 455, 560, 870, 1005, 1290, 1365];

/** A steady number for a piece of text, so sample values never change between renders. */
function seed(text: string) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

const place = (a: Airport): Place => ({ iata_code: a.code, city_name: a.city, name: a.name });

function carrier({ code, name }: Airline): Carrier {
  return {
    name,
    iata_code: code,
    logo_symbol_url: `https://assets.duffel.com/img/airlines/for-light-background/full-color-logo/${code}.svg`,
  };
}

const iso = (total: number) => `PT${Math.floor(total / 60)}H${total % 60}M`;
const flightMinutes = (km: number) => Math.round((km / 840) * 12 + 7) * 5;
/** Minutes since the epoch, UTC → that airport's clock, "2027-01-14T09:30:00". */
const local = (utcMinutes: number, a: Airport) => new Date((utcMinutes + a.utc * 60) * 60_000).toISOString().slice(0, 19);

/** The airports an airline would take you through, or null if it doesn't fly the route. */
function path(airline: Airline, from: Airport, to: Airport): Airport[] | null {
  const direct = distance(from, to);
  if (direct < MIN_LEG_KM) return null;
  if (airline.only) {
    return airline.only.includes(`${from.code}-${to.code}`) || airline.only.includes(`${to.code}-${from.code}`) ? [from, to] : null;
  }
  if (airline.hubs.includes(from.code) || airline.hubs.includes(to.code)) return [from, to];
  const hub = airportByCode(airline.hubs[0])!;
  const first = distance(from, hub);
  const second = distance(hub, to);
  if (Math.min(first, second) < MIN_LEG_KM || first + second > direct * MAX_DETOUR) return null;
  return [from, hub, to];
}

function buildSlice(airline: Airline, route: Airport[], date: string): Slice {
  const key = seed(`${airline.code}${route.map((a) => a.code).join("")}${date}`);
  const start = Date.parse(`${date}T00:00:00Z`) / 60_000 - route[0].utc * 60 + WAVES[key % WAVES.length] + (key % 10) * 5;
  let clock = start;
  const segments = route.slice(1).map((to, i): Segment => {
    const from = route[i];
    const km = distance(from, to);
    if (i) clock += 75 + ((key >>> 5) % 24) * 5;
    const leaves = clock;
    clock += flightMinutes(km);
    const number = String(100 + (seed(`${airline.code}${from.code}${to.code}`) % 880));
    return {
      id: `seg_${airline.code}${number}_${date}`,
      origin: place(from),
      destination: place(to),
      departing_at: local(leaves, from),
      arriving_at: local(clock, to),
      duration: iso(flightMinutes(km)),
      marketing_carrier: carrier(airline),
      marketing_carrier_flight_number: number,
      aircraft: { name: airline.aircraft[km > 3500 ? 0 : 1] },
      passengers: [
        {
          cabin_class_marketing_name: "Economy",
          baggages: [
            { type: "carry_on", quantity: 1 },
            { type: "checked", quantity: airline.checked },
          ],
        },
      ],
    };
  });
  return {
    id: `sli_${segments[0].id}`,
    origin: place(route[0]),
    destination: place(route[route.length - 1]),
    duration: iso(clock - start),
    fare_brand_name: airline.brand,
    segments,
  };
}

const allowed = (penalty: number | null): Condition =>
  penalty === null ? { allowed: false, penalty_amount: null, penalty_currency: null } : { allowed: true, penalty_amount: String(penalty), penalty_currency: "USD" };

function buildOffer(airline: Airline, { from, to, depart, return: back }: FlightQuery): Offer | null {
  const route = path(airline, from, to);
  if (!route) return null;
  const id = [airline.code, from.code, to.code, depart, back].filter(Boolean).join("_");
  const km = distance(from, to);
  const swing = 0.94 + (seed(id) % 13) / 100;
  const total = Math.round((120 + km * 0.11) * airline.level * swing * (back ? 1 : 0.55) * (route.length > 2 ? 0.95 : 1));
  const tax = Math.round(total * 0.38);
  return {
    id,
    owner: carrier(airline),
    slices: [buildSlice(airline, route, depart), ...(back ? [buildSlice(airline, [...route].reverse(), back)] : [])],
    base_amount: String(total - tax),
    tax_amount: String(tax),
    total_amount: String(total),
    total_currency: "USD",
    expires_at: `${depart}T12:30:00Z`,
    total_emissions_kg: String(Math.round(km * 0.12 * route.length * (back ? 1 : 0.5))),
    passenger_identity_documents_required: from.country !== to.country,
    conditions: { refund_before_departure: allowed(airline.refund), change_before_departure: allowed(airline.change) },
    available_services: [
      {
        id: `ase_${id}_bag`,
        type: "baggage",
        total_amount: airline.checked ? "75" : "60",
        total_currency: "USD",
        maximum_quantity: 2,
        metadata: { type: "checked", maximum_weight_kg: 23 },
      },
    ],
  };
}

/** Every airline flying the route on those dates, one offer each. */
export function searchOffers(query: FlightQuery): Offer[] {
  return AIRLINES.map((airline) => buildOffer(airline, query)).filter((offer) => offer !== null);
}

const ID = /^([A-Z0-9]{2})_([A-Z]{3})_([A-Z]{3})_(\d{4}-\d{2}-\d{2})(?:_(\d{4}-\d{2}-\d{2}))?$/;

/** The search an offer came from, read back from its id. */
export function offerQuery(id: string | null | undefined): FlightQuery | null {
  const match = ID.exec(id ?? "");
  const parsed = match && parseFlightQuery({ from: match[2], to: match[3], depart: match[4], return: match[5] });
  if (!match || !parsed || !("query" in parsed)) return null;
  // A malformed date would have been swapped for a default; that isn't this offer.
  return parsed.query.depart === match[4] && parsed.query.return === match[5] ? parsed.query : null;
}

export function findOffer(id: string | null | undefined): Offer | null {
  const query = offerQuery(id);
  const airline = AIRLINES.find((a) => a.code === id?.slice(0, 2));
  return query && airline ? buildOffer(airline, query) : null;
}

/** For checkout, which always needs a flight: an unknown id gets a sample one. */
export function getOffer(id: string | null | undefined): Offer {
  return findOffer(id) ?? findOffer("P4_LOS_LHR_2027-03-12_2027-03-26")!;
}

/* --------------------------------------------------------------------------
   Helpers the screens share
   -------------------------------------------------------------------------- */

export function stops(slice: Slice) {
  const n = slice.segments.length - 1;
  return n === 0 ? "Direct" : `${n} stop${n > 1 ? "s" : ""}`;
}

export function layovers(slice: Slice) {
  return slice.segments.slice(0, -1).map((s) => s.destination.iata_code);
}

/** Bags included per passenger, read from the first segment. */
export function includedBags(offer: Offer) {
  const bags = offer.slices[0].segments[0].passengers[0].baggages;
  return {
    carryOn: bags.find((b) => b.type === "carry_on")?.quantity ?? 0,
    checked: bags.find((b) => b.type === "checked")?.quantity ?? 0,
  };
}

/** Short refund / change summary from the offer's conditions. */
export function rules(offer: Offer) {
  const { refund_before_departure: refund, change_before_departure: change } = offer.conditions;
  return {
    refundable: Boolean(refund?.allowed),
    changeable: Boolean(change?.allowed),
    freeChange: change?.allowed && Number(change.penalty_amount) === 0,
  };
}
