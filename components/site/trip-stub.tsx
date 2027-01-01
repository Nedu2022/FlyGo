"use client";

import { Pencil, Plane } from "lucide-react";
import { useState } from "react";
import { SearchBar, type SearchTab } from "@/components/site/search-bar";
import { Sheet } from "@/components/ui/sheet";

/**
 * The search pass torn down to its stub: what was searched, at the top of the
 * phone results, one tap from being edited. Wider screens use the page hero.
 */
export function TripStub({
  title,
  codes,
  detail,
  tab,
  initial,
}: {
  /** The page heading, read out in full. */
  title: string;
  /** Airport codes to print in place of the title. */
  codes?: [string, string];
  detail: string;
  tab: SearchTab;
  initial: { from?: string; to?: string; where?: string; depart?: string; return?: string };
}) {
  const [editing, setEditing] = useState(false);

  return (
    <div className="sm:hidden">
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="flex w-full items-center gap-4 rounded-2xl bg-white px-4 py-3 text-left"
      >
        <span className="min-w-0 flex-1">
          <h1 className="truncate text-h2 font-extrabold tracking-tight text-ink">
            {codes ? (
              <>
                <span className="sr-only">{title}</span>
                <span aria-hidden="true" className="flex items-center gap-2">
                  {codes[0]}
                  <Plane size={18} strokeWidth={2} className="rotate-45 text-brand" />
                  {codes[1]}
                </span>
              </>
            ) : (
              title
            )}
          </h1>
          <span className="block truncate text-small text-body">{detail}</span>
        </span>
        <span className="flex shrink-0 items-center gap-1.5 text-small font-semibold text-ink">
          <Pencil size={15} strokeWidth={2.2} aria-hidden="true" />
          Edit
        </span>
      </button>

      <Sheet open={editing} onClose={() => setEditing(false)} title="Edit search" bodyClass="bg-shell p-3">
        <SearchBar defaultTab={tab} initial={initial} fixed onSearch={() => setEditing(false)} />
      </Sheet>
    </div>
  );
}
