import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { quotes, type Agency } from "@/lib/agencies";
import type { Offer } from "@/lib/duffel";
import { money } from "@/lib/format";

/** Companies selling one itinerary, each with its own price. */
export function AgencyQuotes({ offer }: { offer: Offer }) {
  const list = quotes(offer);

  return (
    <section className="border-t border-dashed border-line" aria-label="Companies selling this flight">
      <div className="flex items-baseline justify-between gap-3 px-4 pb-1 pt-3 sm:px-6">
        <h3 className="text-tiny font-semibold uppercase tracking-[0.14em] text-label">Companies</h3>
        <p className="text-tiny text-body">{list.length} prices</p>
      </div>
      <ul className="px-2 pb-2 sm:px-3">
        {list.map((quote, index) => (
          <li key={quote.agency.id}>
            <Link
              href={`/booking/details?offer=${offer.id}&agency=${quote.agency.id}`}
              className="flex min-w-0 items-center gap-3 rounded-2xl px-2 py-2 hover:bg-shell sm:px-3"
            >
              <AgencyMark agency={quote.agency} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-small font-semibold text-ink">{quote.agency.name}</span>
                <span className={`text-tiny ${index === 0 ? "font-medium text-blue" : "text-label"}`}>
                  {index === 0 ? "Lowest price" : "Taxes included"}
                </span>
              </span>
              <span className="shrink-0 whitespace-nowrap text-copy font-bold tabular-nums text-ink">
                {money(quote.amount, offer.total_currency)}
              </span>
              <span
                className={`hidden h-10 shrink-0 items-center rounded-xl px-3.5 text-small font-semibold sm:flex ${
                  index === 0 ? "bg-brand text-white" : "bg-shell text-ink"
                }`}
              >
                Select
              </span>
              <ChevronRight size={18} strokeWidth={2.2} aria-hidden="true" className="shrink-0 text-muted sm:hidden" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function AgencyMark({ agency }: { agency: Agency }) {
  return (
    <span
      className={`flex h-9 w-[4.75rem] shrink-0 items-center overflow-hidden rounded-md ${
        agency.plate === "dark" ? "bg-black px-1" : ""
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- local SVG wordmarks */}
      <img src={agency.logo} alt="" className="max-h-8 w-full object-contain object-left" />
    </span>
  );
}
