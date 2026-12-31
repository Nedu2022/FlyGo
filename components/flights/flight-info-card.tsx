"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { AirlineMark } from "@/components/flights/flight-result-card";
import type { Offer, Slice } from "@/lib/duffel";
import { clock, day, duration } from "@/lib/format";

/**
 * The chosen flight, segment by segment, with layovers between. Phones start
 * with the route and dates, so the form is the first thing to do.
 */
export function FlightInfoCard({ offer }: { offer: Offer }) {
  const [open, setOpen] = useState(false);
  const dates = offer.slices.map((s) => day(s.segments[0].departing_at)).join(" – ");
  return (
    <section className="rounded-2xl bg-white p-4 sm:p-6">
      <div className="flex items-center gap-3">
        <AirlineMark carrier={offer.owner} size={40} />
        <div className="min-w-0 flex-1">
          <p className="text-copy font-semibold text-ink">
            {offer.slices[0].origin.city_name} – {offer.slices[0].destination.city_name}
          </p>
          <p className="truncate text-small text-body lg:hidden">{dates}</p>
          <p className="hidden text-tiny text-label lg:block">
            {offer.owner.name} · {offer.slices[0].fare_brand_name}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="flight-details"
          className="-mr-2 flex h-11 shrink-0 items-center gap-1 px-2 text-small font-semibold text-ink lg:hidden"
        >
          {open ? "Hide" : "Details"}
          <ChevronDown size={16} strokeWidth={2.2} aria-hidden="true" className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
        </button>
      </div>

      <div id="flight-details" className={`mt-5 space-y-6 ${open ? "" : "hidden lg:block"}`}>
        <p className="text-small text-body lg:hidden">
          {offer.owner.name}, {offer.slices[0].fare_brand_name}
        </p>
        {offer.slices.map((slice, i) => (
          <SliceDetail key={slice.id} slice={slice} label={i === 0 ? "Depart" : "Return"} />
        ))}
      </div>
    </section>
  );
}

function SliceDetail({ slice, label }: { slice: Slice; label: string }) {
  return (
    <div>
      <p className="text-small font-semibold text-ink">
        {label} · {day(slice.segments[0].departing_at)}
        <span className="font-normal text-label"> · {duration(slice.duration)}</span>
      </p>

      <ol className="mt-3 space-y-3 border-l-2 border-line pl-4">
        {slice.segments.map((segment, i) => {
          const next = slice.segments[i + 1];
          const wait = next
            ? Math.round((Date.parse(next.departing_at) - Date.parse(segment.arriving_at)) / 60_000)
            : 0;
          return (
            <li key={segment.id}>
              <p className="text-small text-ink">
                <span className="font-semibold">{clock(segment.departing_at)}</span> {segment.origin.iata_code}
                <span className="text-label"> → </span>
                <span className="font-semibold">{clock(segment.arriving_at)}</span> {segment.destination.iata_code}
              </p>
              <p className="text-tiny text-label">
                {segment.marketing_carrier.iata_code}
                {segment.marketing_carrier_flight_number} · {segment.aircraft.name} · {duration(segment.duration)}
              </p>
              {next ? (
                <p className="mt-2 inline-block rounded-full bg-brand-soft px-2.5 py-0.5 text-tiny font-medium text-brand-hover">
                  {Math.floor(wait / 60)}h {String(wait % 60).padStart(2, "0")}m layover in {segment.destination.city_name}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
