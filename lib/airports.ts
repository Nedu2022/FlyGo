/** Airports FLYGO searches, shared by the place pickers and the flight data. */
export type Airport = {
  code: string;
  city: string;
  country: string;
  name: string;
  lat: number;
  lon: number;
  /** Standard-time offset from UTC, in hours. */
  utc: number;
};

const A = (code: string, city: string, country: string, name: string, lat: number, lon: number, utc: number): Airport => ({
  code, city, country, name, lat, lon, utc,
});

/** In the order the picker suggests them. */
export const AIRPORTS: Airport[] = [
  A("LOS", "Lagos", "Nigeria", "Murtala Muhammed", 6.58, 3.32, 1),
  A("ABV", "Abuja", "Nigeria", "Nnamdi Azikiwe", 9.01, 7.26, 1),
  A("LHR", "London", "United Kingdom", "Heathrow", 51.47, -0.45, 0),
  A("LGW", "London", "United Kingdom", "Gatwick", 51.15, -0.18, 0),
  A("DXB", "Dubai", "United Arab Emirates", "Dubai International", 25.25, 55.36, 4),
  A("ACC", "Accra", "Ghana", "Kotoka", 5.61, -0.17, 0),
  A("JFK", "New York", "United States", "John F. Kennedy", 40.64, -73.78, -5),
  A("CDG", "Paris", "France", "Charles de Gaulle", 49.01, 2.55, 1),
  A("JNB", "Johannesburg", "South Africa", "O. R. Tambo", -26.14, 28.24, 2),
  A("CPT", "Cape Town", "South Africa", "Cape Town International", -33.97, 18.6, 2),
  A("NBO", "Nairobi", "Kenya", "Jomo Kenyatta", -1.32, 36.93, 3),
  A("ADD", "Addis Ababa", "Ethiopia", "Bole International", 8.98, 38.8, 3),
  A("CAI", "Cairo", "Egypt", "Cairo International", 30.12, 31.41, 2),
  A("KGL", "Kigali", "Rwanda", "Kigali International", -1.97, 30.14, 2),
  A("YYZ", "Toronto", "Canada", "Pearson", 43.68, -79.63, -5),
  A("IST", "Istanbul", "Türkiye", "Istanbul Airport", 41.28, 28.75, 3),
  A("DOH", "Doha", "Qatar", "Hamad", 25.27, 51.61, 3),
  A("LIS", "Lisbon", "Portugal", "Humberto Delgado", 38.77, -9.13, 0),
  A("ATH", "Athens", "Greece", "Eleftherios Venizelos", 37.94, 23.94, 2),
  A("DEL", "New Delhi", "India", "Indira Gandhi", 28.56, 77.1, 5.5),
  A("ATL", "Atlanta", "United States", "Hartsfield–Jackson", 33.64, -84.43, -5),
  A("AMS", "Amsterdam", "Netherlands", "Schiphol", 52.31, 4.76, 1),
  A("FRA", "Frankfurt", "Germany", "Frankfurt Airport", 50.03, 8.57, 1),
  A("CMN", "Casablanca", "Morocco", "Mohammed V", 33.37, -7.59, 1),
];

const BY_CODE = new Map(AIRPORTS.map((a) => [a.code, a]));

export const airportByCode = (code: string | null | undefined) => BY_CODE.get((code ?? "").toUpperCase());

/** "Dubai (DXB)", "dxb" or "Dubai" → the airport; undefined when we don't know it. */
export function findAirport(text: string | null | undefined): Airport | undefined {
  const value = (text ?? "").trim();
  if (!value) return undefined;
  return (
    airportByCode(/\(([A-Za-z]{3})\)\s*$/.exec(value)?.[1]) ??
    airportByCode(value) ??
    AIRPORTS.find((a) => a.city.toLowerCase() === value.toLowerCase())
  );
}

/** How a chosen airport reads in a field: "Dubai (DXB)". */
export const airportLabel = (a: Airport) => `${a.city} (${a.code})`;

/** Great-circle distance in km. */
export function distance(a: Airport, b: Airport) {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lon - a.lon) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
