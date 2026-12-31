"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Sheet } from "@/components/ui/sheet";

const MONTH = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" });
const FULL = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const BRIEF = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" });
const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];
const MONTHS_AHEAD = 13;

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const daysBetween = (a: Date, b: Date) => Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / 86_400_000);

type Range = { start: Date; end: Date };

/**
 * Both trip dates in one pass: tap the first day, tap the last, done. Months
 * run down the sheet, past days are off, and the span between is shaded.
 */
export function DateSheet({
  open,
  onClose,
  title,
  value,
  onChange,
  single = false,
  stay = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  value: Range;
  onChange: (range: Range) => void;
  /** One date only, for one-way trips. */
  single?: boolean;
  /** Counts nights, and needs at least one. */
  stay?: boolean;
}) {
  const [draft, setDraft] = useState<{ start: Date; end: Date | null }>(value);
  // Each opening starts from the trip's current dates.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setDraft(value);
  }

  const ready = single || draft.end !== null;
  const span = draft.end ? daysBetween(draft.start, draft.end) : 0;

  const pick = (date: Date) => {
    const shortest = stay ? 1 : 0;
    if (single || draft.end || daysBetween(draft.start, date) < shortest) setDraft({ start: date, end: null });
    else setDraft({ start: draft.start, end: date });
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={title}
      tall
      bodyClass=""
      footer={
        <div className="flex items-center justify-between gap-4">
          <p className="min-w-0" aria-live="polite">
            <span className="block truncate text-copy font-semibold text-ink">
              {BRIEF.format(draft.start)}
              {single ? "" : ` – ${draft.end ? BRIEF.format(draft.end) : "…"}`}
            </span>
            {single ? null : (
              <span className="block text-small text-body">
                {draft.end
                  ? `${span} ${stay ? "night" : "day"}${span === 1 ? "" : "s"}`
                  : `Now pick your ${stay ? "check-out" : "return"}`}
              </span>
            )}
          </p>
          <button
            type="button"
            disabled={!ready}
            onClick={() => {
              onChange({ start: draft.start, end: draft.end ?? value.end });
              onClose();
            }}
            className="h-12 shrink-0 rounded-xl bg-brand px-7 text-copy font-semibold text-white disabled:opacity-40"
          >
            Done
          </button>
        </div>
      }
    >
      <Months draft={draft} single={single} onPick={pick} />
    </Sheet>
  );
}

function Months({
  draft,
  single,
  onPick,
}: {
  draft: { start: Date; end: Date | null };
  single: boolean;
  onPick: (date: Date) => void;
}) {
  const today = startOfDay(new Date());
  const list = useRef<HTMLDivElement>(null);

  // Open on the month that holds the current start date.
  useLayoutEffect(() => {
    const frame = requestAnimationFrame(() => {
      const month = list.current?.querySelector('[aria-pressed="true"]')?.closest("section");
      month?.scrollIntoView({ block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const start = startOfDay(draft.start).getTime();
  const end = !single && draft.end ? startOfDay(draft.end).getTime() : null;

  return (
    <div ref={list}>
      <div
        aria-hidden="true"
        className="sticky top-0 z-10 grid grid-cols-7 border-b border-line bg-white px-4 py-2 text-center text-tiny font-medium text-label"
      >
        {WEEKDAYS.map((day, i) => (
          <span key={i}>{day}</span>
        ))}
      </div>

      {Array.from({ length: MONTHS_AHEAD }, (_, i) => {
        const first = new Date(today.getFullYear(), today.getMonth() + i, 1);
        const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
        return (
          <section key={i} aria-label={MONTH.format(first)} className="scroll-mt-9 px-4 pb-4 pt-5">
            <h3 className="px-2 pb-2 text-copy font-semibold text-ink">{MONTH.format(first)}</h3>
            <div className="grid grid-cols-7 gap-y-1">
              {Array.from({ length: count }, (_, d) => {
                const date = new Date(first.getFullYear(), first.getMonth(), d + 1);
                const time = date.getTime();
                const isStart = time === start;
                const isEnd = time === end;
                const within = end !== null && time > start && time < end;
                const joined = end !== null && end !== start;
                return (
                  <button
                    key={d}
                    type="button"
                    disabled={date < today}
                    aria-label={FULL.format(date)}
                    aria-pressed={isStart || isEnd}
                    onClick={() => onPick(date)}
                    // Monday-first column for the 1st; the rest flow after it.
                    style={d === 0 ? { gridColumnStart: ((first.getDay() + 6) % 7) + 1 } : undefined}
                    className={`flex h-11 items-center justify-center text-copy disabled:text-muted ${
                      within ? "bg-sky-soft" : ""
                    } ${joined && isStart ? "rounded-l-full bg-sky-soft" : ""} ${
                      joined && isEnd ? "rounded-r-full bg-sky-soft" : ""
                    }`}
                  >
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-full ${
                        isStart || isEnd ? "bg-ink font-semibold text-white" : time === today.getTime() ? "font-semibold text-blue" : ""
                      }`}
                    >
                      {d + 1}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
