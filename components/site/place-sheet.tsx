"use client";

import { BedDouble, PencilLine, Plane, Search, X } from "lucide-react";
import { useState } from "react";
import { Sheet } from "@/components/ui/sheet";
import { placeLabel, searchPlaces, type PlaceKind } from "@/components/site/place-input";

/**
 * Full-height place search for phones: the field sits at the top, so the
 * keyboard never covers the results the way it does an inline dropdown.
 */
export function PlaceSheet({
  open,
  onClose,
  title,
  kind,
  onPick,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  kind: PlaceKind;
  onPick: (label: string) => void;
}) {
  return (
    <Sheet open={open} onClose={onClose} title={title} tall bodyClass="">
      <PlaceSearch kind={kind} title={title} onPick={onPick} />
    </Sheet>
  );
}

function PlaceSearch({ kind, title, onPick }: { kind: PlaceKind; title: string; onPick: (label: string) => void }) {
  const [query, setQuery] = useState("");
  const typed = query.trim();
  const matches = searchPlaces(kind, query);
  const Icon = kind === "airport" ? Plane : BedDouble;

  return (
    <>
      <div className="sticky top-0 z-10 bg-white px-5 pb-3 pt-1">
        <div className="flex h-12 items-center gap-3 rounded-xl bg-shell pl-4 pr-1 focus-within:ring-2 focus-within:ring-ink">
          <Search size={18} strokeWidth={2.2} aria-hidden="true" className="shrink-0 text-ink" />
          <input
            data-autofocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || !typed) return;
              event.preventDefault();
              onPick(matches[0] ? placeLabel(matches[0]) : typed);
            }}
            aria-label={title}
            placeholder={kind === "airport" ? "City or airport" : "City"}
            autoComplete="off"
            autoCorrect="off"
            enterKeyHint="done"
            className="h-full min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-label"
          />
          {query ? (
            <button
              type="button"
              aria-label="Clear"
              onClick={() => setQuery("")}
              className="flex h-10 w-10 shrink-0 items-center justify-center text-label"
            >
              <X size={18} strokeWidth={2.2} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      {/* The bottom padding lets the last rows scroll clear of the keyboard. */}
      <ul aria-label="Suggestions" className="px-2 pb-[45dvh]">
        {matches.map((place) => (
          <li key={`${place.city}-${place.code ?? place.country}`}>
            <button
              type="button"
              onClick={() => onPick(placeLabel(place))}
              className="flex min-h-[60px] w-full items-center gap-4 rounded-xl px-3 py-2 text-left active:bg-shell"
            >
              <Icon size={20} strokeWidth={1.8} aria-hidden="true" className="shrink-0 text-label" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-copy font-semibold text-ink">{place.city}</span>
                <span className="block truncate text-small text-body">
                  {place.airport ? `${place.airport}, ${place.country}` : place.country}
                </span>
              </span>
              {place.code ? <span className="shrink-0 text-copy font-bold tracking-wide text-ink">{place.code}</span> : null}
            </button>
          </li>
        ))}
        {typed && !matches.length ? (
          <li>
            <p className="px-3 pb-2 pt-1 text-small text-body">No match in our list. Check the spelling, or search it anyway.</p>
            <button
              type="button"
              onClick={() => onPick(typed)}
              className="flex min-h-[60px] w-full items-center gap-4 rounded-xl px-3 py-2 text-left active:bg-shell"
            >
              <PencilLine size={20} strokeWidth={1.8} aria-hidden="true" className="shrink-0 text-label" />
              <span className="text-copy font-semibold text-ink">Use “{typed}”</span>
            </button>
          </li>
        ) : null}
      </ul>
    </>
  );
}
