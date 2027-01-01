import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { quotes, type Agency } from "@/lib/agencies";
import type { Offer } from "@/lib/duffel";
import { money } from "@/lib/format";

/** Every price for one airline's flight, cheapest first. Picking one starts the booking. */
export function AgencyQuotes({ offer }: { offer: Offer }) {
  const list = quotes(offer);
  const lowest = list[0].amount;

  return (
    <ul className="space-y-2">
      {list.map((quote, index) => (
        <li key={quote.agency.id}>
          <Link
            href={`/booking/details?offer=${offer.id}&agency=${quote.agency.id}`}
            className={`flex min-h-[68px] min-w-0 items-center gap-3 rounded-2xl bg-white px-4 py-2.5 active:bg-shell ${
              index === 0 ? "ring-2 ring-inset ring-brand" : ""
            }`}
          >
            <span className="min-w-0 flex-1">
              <span className="block text-h3 font-extrabold tabular-nums tracking-tight text-ink">
                {money(quote.amount, offer.total_currency)}
              </span>
              <span className={`block truncate text-small ${index === 0 ? "font-semibold text-ink" : "text-body"}`}>
                {index === 0 ? "Lowest price" : `${money(quote.amount - lowest, offer.total_currency)} more`}, {quote.agency.name}
              </span>
            </span>
            <AgencyMark agency={quote.agency} />
            <ChevronRight size={20} strokeWidth={2.2} aria-hidden="true" className="shrink-0 text-label" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function AgencyMark({ agency }: { agency: Agency }) {
  return (
    <span
      className={`flex h-9 w-[4.75rem] shrink-0 items-center justify-center overflow-hidden rounded-md ${
        agency.plate === "dark" ? "bg-black px-1" : ""
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- local SVG wordmarks */}
      <img src={agency.logo} alt="" className="max-h-8 w-full object-contain" />
    </span>
  );
}
