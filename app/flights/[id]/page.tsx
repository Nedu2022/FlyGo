import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { TearLine } from "@/components/site/search-pass";
import { AgencyQuotes } from "@/components/flights/agency-quotes";
import { AirlineMark, Leg, LegLine } from "@/components/flights/flight-result-card";
import { findOffer, includedBags, offerQuery, rules } from "@/lib/duffel";
import { queryFields, queryHref } from "@/lib/flight-search";
import { day } from "@/lib/format";
import { NO_INDEX } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/flights/[id]">): Promise<Metadata> {
  const { id } = await params;
  const offer = findOffer(id);
  const query = offerQuery(id);
  if (!offer || !query) return { title: "Flight not found" };
  return { title: `${offer.owner.name}, ${query.from.city} to ${query.to.city}`, ...NO_INDEX };
}

/** Step three: one airline's flight, and every price it's sold at. */
export default async function FlightPricesPage({ params }: PageProps<"/flights/[id]">) {
  const { id } = await params;
  const offer = findOffer(id);
  const query = offerQuery(id);
  if (!offer || !query) notFound();

  const bags = includedBags(offer);
  const { refundable, changeable, freeChange } = rules(offer);

  return (
    <>
      <SiteHeader variant="solid" trip={queryFields(query)} />
      <main className="flex-1 bg-shell">
        <div className="mx-auto w-full max-w-[1120px] px-3 pb-8 sm:px-8 sm:pb-16 sm:pt-6">
          <Link href={queryHref(query)} className="inline-flex h-12 items-center gap-0.5 pr-4 text-small font-semibold text-ink">
            <ChevronLeft size={20} strokeWidth={2.2} aria-hidden="true" />
            All airlines, {query.from.city} to {query.to.city}
          </Link>

          <div className="grid items-start gap-6 lg:grid-cols-2 lg:gap-10">
            <section className="rounded-3xl bg-white py-4 sm:py-6">
              <div className="flex items-center gap-3 px-4 sm:px-6">
                <AirlineMark carrier={offer.owner} size={48} />
                <div className="min-w-0">
                  <h1 className="truncate text-h2 font-extrabold tracking-tight text-ink">{offer.owner.name}</h1>
                  <p className="truncate text-small text-body">{offer.slices[0].fare_brand_name}</p>
                </div>
              </div>

              {/* Phones: one line a flight, so the prices are on the first screen. */}
              <div className="mt-3 space-y-1.5 px-4 sm:hidden">
                {offer.slices.map((slice) => (
                  <LegLine key={slice.id} slice={slice} date={day(slice.segments[0].departing_at)} />
                ))}
                <p className="pt-1 text-small text-body">
                  {bags.checked ? `${bags.checked} checked bag${bags.checked === 1 ? "" : "s"}` : "Cabin bag only"},{" "}
                  {refundable ? "refund with a fee" : "no refund"}, {freeChange ? "free changes" : changeable ? "changes with a fee" : "no changes"}
                </p>
              </div>

              <div className="mt-5 hidden space-y-5 px-6 sm:block">
                {offer.slices.map((slice, i) => (
                  <div key={slice.id}>
                    <p className="mb-2 text-small font-semibold text-ink">
                      {i === 0 ? "Depart" : "Return"} {day(slice.segments[0].departing_at)}
                    </p>
                    <Leg slice={slice} />
                  </div>
                ))}
              </div>

              <div className="hidden sm:block">
              <TearLine />
              <dl className="grid grid-cols-3 gap-3 px-6 text-small">
                <Term label="Bags">{bags.checked ? `${bags.checked} checked` : "Cabin only"}</Term>
                <Term label="Refund">{refundable ? "With a fee" : "No"}</Term>
                <Term label="Changes">{freeChange ? "Free" : changeable ? "With a fee" : "No"}</Term>
              </dl>
              </div>
            </section>

            <section aria-labelledby="prices">
              <h2 id="prices" className="px-1 text-h3 font-bold tracking-tight text-ink">
                Choose your price
              </h2>
              <p className="mb-3 mt-0.5 px-1 text-small text-body">Same flight from different companies, tax included.</p>
              <AgencyQuotes offer={offer} />
            </section>
          </div>
        </div>
      </main>
      <SiteFooter flush />
    </>
  );
}

function Term({ label, children }: { label: string; children: string }) {
  return (
    <div>
      <dt className="text-label">{label}</dt>
      <dd className="mt-0.5 font-semibold text-ink">{children}</dd>
    </div>
  );
}
