"use client";

import { SlidersHorizontal } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { Sheet } from "@/components/ui/sheet";

/**
 * Desktop: a column beside the results. Phones: a sticky row with the two
 * filters people reach for first, and a sheet holding all of them.
 */
export type StopsFilter = "any" | "direct" | "one";

type FiltersProps = {
  stops: StopsFilter;
  onStopsChange: (value: StopsFilter) => void;
  /** Cheapest fare under each stops option, shown beside it. */
  stopPrices: Record<StopsFilter, string | null>;
  resultCount: number;
  /** Every airline in the results, for the airline filter. */
  airlines: string[];
  hiddenAirlines: string[];
  onToggleAirline: (airline: string) => void;
  bagsOnly: boolean;
  onBagsOnly: () => void;
  onClear: () => void;
};

export function FiltersSidebar(props: FiltersProps) {
  const [open, setOpen] = useState(false);
  const { stops, onStopsChange, stopPrices, hiddenAirlines, bagsOnly, onBagsOnly, resultCount, onClear } = props;
  const active = (stops === "any" ? 0 : 1) + (bagsOnly ? 1 : 0) + (hiddenAirlines.length ? 1 : 0);

  return (
    <>
      {/* Sticks under the header, so refining never means scrolling back up. */}
      <div className="no-scrollbar sticky top-[56px] z-30 -mx-3 flex gap-2 overflow-x-auto bg-shell px-3 py-2 sm:top-[76px] sm:-mx-8 sm:px-8 lg:hidden">
        <FilterChip on={active > 0} onClick={() => setOpen(true)} expands>
          <SlidersHorizontal size={16} strokeWidth={2.2} aria-hidden="true" />
          {active ? `Filters (${active})` : "Filters"}
        </FilterChip>
        <FilterChip on={stops === "direct"} disabled={!stopPrices.direct} onClick={() => onStopsChange(stops === "direct" ? "any" : "direct")}>
          Direct only
        </FilterChip>
        <FilterChip on={bagsOnly} onClick={onBagsOnly}>
          Checked bag
        </FilterChip>
      </div>

      <aside className="hidden lg:block lg:w-[260px] lg:shrink-0">
        <h2 className="text-h4 font-semibold text-ink">Filters</h2>
        <FilterGroups {...props} />
      </aside>

      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title="Filters"
        bodyClass="px-5"
        footer={
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClear}
              disabled={!active}
              className="h-12 rounded-xl px-4 text-copy font-semibold text-ink disabled:opacity-40"
            >
              Clear all
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="h-12 flex-1 rounded-xl bg-brand text-copy font-semibold text-white"
            >
              Show {resultCount} {resultCount === 1 ? "flight" : "flights"}
            </button>
          </div>
        }
      >
        <FilterGroups {...props} />
      </Sheet>
    </>
  );
}

/** A quick filter; dark while it's on. */
export function FilterChip({
  on,
  onClick,
  disabled,
  expands = false,
  children,
}: {
  on: boolean;
  onClick: () => void;
  disabled?: boolean;
  /** Opens a sheet instead of toggling. */
  expands?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={expands ? undefined : on}
      aria-haspopup={expands ? "dialog" : undefined}
      className={`flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-small font-semibold transition-colors duration-200 disabled:opacity-40 ${
        on ? "bg-ink text-white" : "bg-white text-ink"
      }`}
    >
      {children}
    </button>
  );
}

const STOP_OPTIONS: { value: StopsFilter; label: string }[] = [
  { value: "any", label: "Any" },
  { value: "direct", label: "Direct" },
  { value: "one", label: "1 stop" },
];

function FilterGroups({ stops, onStopsChange, stopPrices, airlines, hiddenAirlines, onToggleAirline, bagsOnly, onBagsOnly }: FiltersProps) {
  return (
    <>
      <FilterGroup heading="Stops">
        <div className="space-y-1" role="radiogroup" aria-label="Stops">
          {STOP_OPTIONS.map((option) => {
            const on = stops === option.value;
            const price = stopPrices[option.value];
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={on}
                disabled={!price}
                onClick={() => onStopsChange(option.value)}
                className="flex w-full items-center gap-3 min-h-11 rounded-lg py-2 text-left text-copy text-ink disabled:opacity-40"
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-200 ${
                    on ? "border-brand" : "border-muted"
                  }`}
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full bg-brand transition-transform duration-200 ${on ? "scale-100" : "scale-0"}`}
                  />
                </span>
                <span className="flex-1">{option.label}</span>
                <span className="text-small text-label">{price ?? "—"}</span>
              </button>
            );
          })}
        </div>
      </FilterGroup>

      <FilterGroup heading="Bags">
        <CheckboxRow label="Checked bag included" checked={bagsOnly} onChange={onBagsOnly} />
      </FilterGroup>

      <FilterGroup heading="Airlines" last>
        <ul className="lg:space-y-4">
          {airlines.map((airline) => (
            <li key={airline}>
              <CheckboxRow
                label={airline}
                checked={!hiddenAirlines.includes(airline)}
                onChange={() => onToggleAirline(airline)}
              />
            </li>
          ))}
        </ul>
      </FilterGroup>
    </>
  );
}

function FilterGroup({ heading, children, last = false }: { heading: string; children: ReactNode; last?: boolean }) {
  return (
    <section className={`py-5 lg:py-6 ${last ? "" : "border-b border-line"}`}>
      <h3 className="text-lead font-medium text-ink">{heading}</h3>
      <div className="pt-2 lg:pt-4">{children}</div>
    </section>
  );
}

function CheckboxRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  const id = useId();
  return (
    <label htmlFor={id} className="flex min-h-11 cursor-pointer items-center gap-4 text-copy text-body lg:min-h-0">
      <span className="relative inline-flex h-[22px] w-[22px] shrink-0 items-center justify-center">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="peer h-[22px] w-[22px] cursor-pointer appearance-none rounded-[4px] border-2 border-ink transition-colors duration-200 checked:border-sky checked:bg-sky"
        />
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="pointer-events-none absolute h-3.5 w-3.5 scale-50 opacity-0 transition-all duration-200 peer-checked:scale-100 peer-checked:opacity-100"
        >
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </span>
      {label}
    </label>
  );
}
