"use client";

import { useEffect, useState } from "react";
import { saveRecent } from "@/lib/recent-searches";
import { useRouter } from "next/navigation";
import { ArrowLeftRight, BedDouble, Building2, ChevronDown, Plane, type LucideProps } from "lucide-react";
import { DateField } from "@/components/ui/calendar";
import { PlaceInput } from "@/components/site/place-input";
import { SearchPass } from "@/components/site/search-pass";
import { TravellersField } from "@/components/site/travellers-field";

/** Business jet in Lucide's line style; Lucide only ships airliners. */
export function PrivateJet({ size = 24, strokeWidth = 1.9, ...props }: LucideProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="1.5 3 21 18"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M2.5 13.2c0-1.3 1.5-2.2 3.6-2.2h10.1l2.9-4h1.6l-1 4.3c1.7.4 1.8 2.6.1 2.9L6.4 15.6c-2.2.3-3.9-.8-3.9-2.4Z" />
      <path d="M9.5 14.6 12.4 19h2.1l-1-4.4" />
      <path d="M14.6 10.8 15.2 8.6h3" />
      <path d="M5.5 12.6h.01M7.8 12.6h.01M10.1 12.6h.01" />
    </svg>
  );
}

const TABS = [
  { label: "Flights", value: "Flight", icon: Plane },
  { label: "Hotels", value: "Hotel", icon: BedDouble },
  { label: "Apartments", value: "Apartment", icon: Building2 },
  { label: "Private jet", value: "Jet", icon: PrivateJet },
] as const;

export type SearchTab = (typeof TABS)[number]["value"];

export const SEARCH_TAB_EVENT = "flygo:search-tab";

const SHORT = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });

const TRIP_KINDS = ["Return", "One-way", "Multi-city"] as const;
/** Charters are quoted point to point, so no multi-city. */
const JET_TRIP_KINDS = ["One-way", "Return"] as const;
/** Phones only offer what the search can do; multi-city has no second leg yet. */
const PASS_TRIP_KINDS = ["Return", "One-way"] as const;
const BAGS = ["0 bags", "1 bag", "2 bags", "3 bags"];

const SEARCH_BUTTON =
  "bg-linear-to-br from-brand to-brand-hover font-semibold text-white active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky focus-visible:ring-offset-2";

/**
 * FLYGO's search: product tiles over a card cut like a boarding pass. Below
 * xl it's <SearchPass>, whose parts open sheets; on desktop the fields sit in
 * one row with the Search button on a perforated stub.
 */
export function SearchBar({
  defaultTab = "Flight",
  initial,
  fixed = false,
  onSearch,
}: {
  defaultTab?: SearchTab;
  /** The search being edited, on results pages. */
  initial?: { from?: string; to?: string; where?: string };
  /** Hides the product tiles, when editing one kind of search. */
  fixed?: boolean;
  onSearch?: () => void;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<SearchTab>(defaultTab);
  const [kind, setKind] = useState<(typeof TRIP_KINDS)[number]>("Return");
  const [departure, setDeparture] = useState(() => new Date(2026, 11, 15));
  const [returnDate, setReturnDate] = useState(() => new Date(2027, 0, 9));
  const [from, setFrom] = useState(initial?.from ?? "Lagos (LOS)");
  const [to, setTo] = useState(initial?.to ?? "");
  const [where, setWhere] = useState(initial?.where ?? "");
  const [bags, setBags] = useState(BAGS[0]);

  // The home services grid picks a tab by event, then scrolls here.
  useEffect(() => {
    const pick = (event: Event) => setTab((event as CustomEvent<SearchTab>).detail);
    window.addEventListener(SEARCH_TAB_EVENT, pick);
    return () => window.removeEventListener(SEARCH_TAB_EVENT, pick);
  }, []);

  // The page is prerendered with fixed dates; once those pass, start two weeks out.
  useEffect(() => {
    const now = new Date();
    if (departure >= new Date(now.getFullYear(), now.getMonth(), now.getDate())) return;
    const ahead = (days: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- today is only known in the browser
    setDeparture(ahead(14));
    setReturnDate(ahead(21));
  }, [departure]);

  const jet = tab === "Jet";
  /** Flights and jets share the route fields; stays have a destination. */
  const flight = tab === "Flight" || jet;
  const kinds = jet ? JET_TRIP_KINDS : TRIP_KINDS;
  const people = jet ? "jet" : flight ? "flight" : "stay";
  const oneWay = kind !== "Return";
  const swap = () => {
    setFrom(to);
    setTo(from);
  };
  const stayInitial = tab === "Hotel" ? { adults: 2 } : { adults: 4, rooms: 2 };

  const departField = (
    <DateField tone="inline" label={flight ? "Departure" : "Check in"} value={departure} onChange={setDeparture} />
  );
  const returnField = (
    <DateField
      tone="inline"
      label={flight ? "Return" : "Check out"}
      value={returnDate}
      onChange={setReturnDate}
      disabled={flight && oneWay}
      placeholder="One-way"
    />
  );

  return (
    <form
      data-page-search
      onSubmit={(event) => {
        event.preventDefault();
        const href = jet
          ? `/private-jets?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`
          : flight
            ? "/flights"
            : tab === "Apartment"
              ? "/hotels/search?type=apartments"
              : "/hotels/search";
        const dates = `${SHORT.format(departure)}${flight && oneWay ? "" : ` – ${SHORT.format(returnDate)}`}`;
        const place = (value: string) => value.replace(/\s*\(.*\)$/, "") || "Anywhere";
        saveRecent({
          kind: tab,
          label: flight ? `${place(from)} → ${place(to)}` : `${tab === "Apartment" ? "Apartments" : "Hotels"} in ${place(where)}`,
          detail: dates,
          href,
        });
        router.push(href);
        onSearch?.();
      }}
    >
      {/* Product tiles */}
      {fixed ? null : (
      <div role="tablist" aria-label="What are you booking?" className="grid grid-cols-4 gap-1 sm:flex sm:gap-5">
        {TABS.map(({ label, value, icon: Icon }) => {
          const on = tab === value;
          return (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => {
                setTab(value);
                if (value === "Jet" && kind === "Multi-city") setKind("Return");
              }}
              className="flex min-w-0 flex-col items-center gap-1.5 sm:w-[88px]"
            >
              <span
                className={`flex h-12 w-12 items-center justify-center rounded-xl transition-colors duration-200 sm:h-[60px] sm:w-[60px] sm:rounded-2xl ${
                  on
                    ? "bg-ink text-white shadow-[0_8px_18px_-8px_rgba(16,24,40,0.55)]"
                    : "bg-white text-ink shadow-[0_1px_2px_rgba(16,24,40,0.06),0_4px_12px_-6px_rgba(16,24,40,0.2)]"
                }`}
              >
                <Icon size={22} strokeWidth={1.9} aria-hidden="true" />
              </span>
              <span
                className={`whitespace-nowrap text-tiny min-[360px]:text-small sm:text-copy ${on ? "font-semibold text-ink" : "text-body"}`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
      )}

      {/* Desktop: trip type and bags as plain dropdowns above the bar. */}
      {flight ? (
        <div className="mt-7 hidden h-9 items-center gap-6 xl:flex">
          <InlineSelect label="Trip type" value={kind} options={kinds} onChange={(v) => setKind(v as typeof kind)} />
          {!jet ? <InlineSelect label="Bags" value={bags} options={BAGS} onChange={setBags} /> : null}
        </div>
      ) : null}

      <div key={tab} className={`xl:hidden ${fixed ? "" : "animate-fade mt-4 sm:mt-6"}`}>
        <SearchPass
          route={flight ? { from, to, onFrom: setFrom, onTo: setTo, onSwap: swap } : null}
          where={where}
          onWhere={setWhere}
          tripKinds={
            flight
              ? {
                  options: PASS_TRIP_KINDS,
                  value: oneWay ? "One-way" : "Return",
                  onChange: (v) => setKind(v as typeof kind),
                }
              : undefined
          }
          dates={{ start: departure, end: returnDate }}
          onDates={({ start, end }) => {
            setDeparture(start);
            setReturnDate(end < start ? start : end);
          }}
          oneWay={flight && oneWay}
          people={
            <TravellersField
              kind={people}
              initial={flight ? undefined : stayInitial}
              className="h-14 text-copy font-semibold"
            />
          }
          submitLabel={jet ? "Find jets" : flight ? "Search flights" : tab === "Hotel" ? "Search hotels" : "Search apartments"}
        />
      </div>

      <div
        key={`${tab}-bar`}
        className={`animate-fade relative hidden rounded-2xl bg-white shadow-[0_1px_2px_rgba(16,24,40,0.06),0_12px_32px_-18px_rgba(16,24,40,0.3)] xl:block ${
          flight ? "xl:mt-3" : "mt-8"
        }`}
      >
        {/* Desktop: one bar. */}
        <div className="flex items-center gap-2 p-2">
          {flight ? (
            <>
              <div className="flex min-w-0 flex-1 items-center px-2">
                <PlaceInput value={from} onChange={setFrom} label="From" placeholderPrefix="From?" className="h-10 text-copy" />
              </div>
              <button
                type="button"
                aria-label="Swap origin and destination"
                onClick={swap}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink"
              >
                <ArrowLeftRight size={20} strokeWidth={2} aria-hidden="true" />
              </button>
              <div className="flex min-w-0 flex-1 items-center px-2">
                <PlaceInput value={to} onChange={setTo} label="To" placeholderPrefix="To?" className="h-10 text-copy" />
              </div>
            </>
          ) : (
            <div className="flex min-w-0 flex-[2] items-center px-3">
              <PlaceInput
                value={where}
                onChange={setWhere}
                label="Destination"
                kind="stay"
                placeholderPrefix="Where to?"
                className="h-10 text-copy"
              />
            </div>
          )}
          <div className="flex h-12 shrink-0 items-stretch rounded-xl bg-shell">
            <div className="flex items-center px-1 [&_button]:text-copy">
              {departField}
              <span aria-hidden="true" className="text-label">
                –
              </span>
              {returnField}
            </div>
            <span aria-hidden="true" className="my-3 w-px bg-line" />
            <div className="flex w-[170px] items-center px-3">
              <TravellersField
                key={tab}
                kind={people}
                initial={flight ? undefined : stayInitial}
                className="h-10 text-copy"
                compact
              />
            </div>
          </div>
          <div aria-hidden="true" className="relative mx-1 w-px self-stretch">
            <span className="absolute inset-y-1 left-0 border-l-2 border-dashed border-line" />
            <span className="absolute -top-[18px] left-1/2 h-5 w-5 -translate-x-1/2 rounded-full bg-shell" />
            <span className="absolute -bottom-[18px] left-1/2 h-5 w-5 -translate-x-1/2 rounded-full bg-shell" />
          </div>
          <button type="submit" className={`h-12 shrink-0 rounded-xl px-7 text-copy ${SEARCH_BUTTON}`}>
            {jet ? "Find jets" : "Search"}
          </button>
        </div>
      </div>
    </form>
  );
}

/** Plain text dropdown, as in "Return ▾". */
function InlineSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="relative flex items-center text-copy font-medium text-ink">
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="cursor-pointer appearance-none bg-transparent pr-6 outline-none"
      >
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
      <ChevronDown size={18} strokeWidth={2.2} aria-hidden="true" className="pointer-events-none absolute right-0" />
    </label>
  );
}
