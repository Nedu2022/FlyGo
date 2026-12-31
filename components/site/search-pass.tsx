"use client";

import { ArrowLeftRight } from "lucide-react";
import { useState, type ReactNode } from "react";
import { DateSheet } from "@/components/ui/date-sheet";
import { PlaceSheet } from "@/components/site/place-sheet";
import { splitPlace } from "@/components/site/place-input";

const BRIEF = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" });

type Dates = { start: Date; end: Date };
type Picker = "from" | "to" | "where" | "dates" | null;

/**
 * The search as a blank boarding pass, below the xl breakpoint: airport codes
 * set large the way a pass prints them, a tear line, then dates and people.
 * Each part opens a sheet, so nothing is typed into the page itself.
 */
export function SearchPass({
  route,
  where,
  onWhere,
  tripKinds,
  dates,
  onDates,
  oneWay,
  people,
  submitLabel,
}: {
  /** Origin and destination, for flights and jets; stays pass `null`. */
  route: {
    from: string;
    to: string;
    onFrom: (value: string) => void;
    onTo: (value: string) => void;
    onSwap: () => void;
  } | null;
  where: string;
  onWhere: (value: string) => void;
  tripKinds?: { options: readonly string[]; value: string; onChange: (value: string) => void };
  dates: Dates;
  onDates: (dates: Dates) => void;
  oneWay: boolean;
  people: ReactNode;
  submitLabel: string;
}) {
  const [picker, setPicker] = useState<Picker>(null);
  const close = () => setPicker(null);
  const missing: Picker = route ? (!route.from ? "from" : !route.to ? "to" : null) : where ? null : "where";

  return (
    <div className="rounded-3xl bg-white shadow-[0_1px_2px_rgba(16,24,40,0.05),0_14px_32px_-20px_rgba(16,24,40,0.35)]">
      <div className="px-4 pt-4 sm:px-6 sm:pt-6">
        {tripKinds ? (
          <div className="-ml-3 mb-2 flex" role="radiogroup" aria-label="Trip type">
            {tripKinds.options.map((item) => {
              const on = tripKinds.value === item;
              return (
                <button
                  key={item}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => tripKinds.onChange(item)}
                  className={`h-11 rounded-full px-3 text-small ${on ? "font-bold text-ink" : "font-medium text-label"}`}
                >
                  <span className={`pb-1 ${on ? "border-b-2 border-brand" : ""}`}>{item}</span>
                </button>
              );
            })}
          </div>
        ) : null}

        {route ? (
          <div className="grid grid-cols-[minmax(0,1fr)_44px_minmax(0,1fr)] items-center">
            <PassPlace label="From" value={route.from} empty="Pick city" onClick={() => setPicker("from")} />
            <button
              type="button"
              aria-label="Swap origin and destination"
              onClick={route.onSwap}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-shell text-ink"
            >
              <ArrowLeftRight size={18} strokeWidth={2} aria-hidden="true" />
            </button>
            <PassPlace label="To" value={route.to} empty="Where to?" onClick={() => setPicker("to")} end />
          </div>
        ) : (
          <button type="button" onClick={() => setPicker("where")} className="block w-full py-1 text-left">
            <span className="block text-small text-label">Destination</span>
            <span className={`block truncate text-[1.75rem] font-extrabold leading-tight tracking-tight ${where ? "text-ink" : "text-blue"}`}>
              {where ? where.split(",")[0] : "Where to?"}
            </span>
            <span className="block truncate text-small text-body">
              {where ? where.split(",").slice(1).join(",").trim() || "City" : "Pick a city"}
            </span>
          </button>
        )}
      </div>

      <TearLine />

      <div className="px-4 pb-4 sm:px-6 sm:pb-6">
        <button
          type="button"
          onClick={() => setPicker("dates")}
          aria-label={`Dates: ${BRIEF.format(dates.start)}${oneWay ? "" : ` to ${BRIEF.format(dates.end)}`}`}
          className="grid w-full grid-cols-2 pb-3 text-left"
        >
          <PassField label={route ? "Depart" : "Check in"}>{BRIEF.format(dates.start)}</PassField>
          <PassField label={route ? "Return" : "Check out"}>
            {oneWay ? <span className="font-medium text-label">One-way</span> : BRIEF.format(dates.end)}
          </PassField>
        </button>

        <div className="border-t border-line">{people}</div>

        <button
          type="submit"
          onClick={(event) => {
            if (!missing) return;
            event.preventDefault();
            setPicker(missing);
          }}
          className="mt-1 h-[52px] w-full rounded-xl bg-brand text-copy font-bold text-white active:translate-y-px"
        >
          {submitLabel}
        </button>
      </div>

      {route ? (
        <>
          <PlaceSheet
            open={picker === "from"}
            onClose={close}
            title="Where from?"
            kind="airport"
            onPick={(value) => {
              route.onFrom(value);
              setPicker(route.to ? null : "to");
            }}
          />
          <PlaceSheet
            open={picker === "to"}
            onClose={close}
            title="Where to?"
            kind="airport"
            onPick={(value) => {
              route.onTo(value);
              close();
            }}
          />
        </>
      ) : (
        <PlaceSheet
          open={picker === "where"}
          onClose={close}
          title="Where to?"
          kind="stay"
          onPick={(value) => {
            onWhere(value);
            close();
          }}
        />
      )}
      <DateSheet
        open={picker === "dates"}
        onClose={close}
        title={route ? "When are you flying?" : "When are you staying?"}
        value={dates}
        onChange={onDates}
        single={oneWay}
        stay={!route}
      />
    </div>
  );
}

function PassPlace({
  label,
  value,
  empty,
  onClick,
  end = false,
}: {
  label: string;
  value: string;
  empty: string;
  onClick: () => void;
  end?: boolean;
}) {
  const { city, code } = splitPlace(value);
  return (
    <button type="button" onClick={onClick} className={`min-w-0 py-1 ${end ? "text-right" : "text-left"}`}>
      <span className="block text-small text-label">{label}</span>
      {/* A city with no code (typed by hand) prints smaller, so it still fits. */}
      <span
        className={`flex h-11 items-center truncate font-extrabold leading-none tracking-tight ${end ? "justify-end" : ""} ${
          code ? "text-[2.5rem] text-ink" : value ? "text-h2 text-ink" : "text-h3 text-blue"
        }`}
      >
        {code ?? (city || empty)}
      </span>
      <span className="block truncate text-small text-body">{code ? city : value ? "City" : "City or airport"}</span>
    </button>
  );
}

function PassField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span className="min-w-0">
      <span className="block text-small text-label">{label}</span>
      <span className="mt-0.5 block truncate text-copy font-semibold text-ink">{children}</span>
    </span>
  );
}

/** Dashes between two notches cut to the grey panel behind the pass. */
export function TearLine() {
  return (
    <div aria-hidden="true" className="relative my-2 h-5">
      <span className="absolute inset-x-5 top-1/2 border-t-2 border-dashed border-line" />
      <span className="absolute -left-2.5 top-0 h-5 w-5 rounded-full bg-shell" />
      <span className="absolute -right-2.5 top-0 h-5 w-5 rounded-full bg-shell" />
    </div>
  );
}
