import type { Metadata } from "next";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Hero } from "@/components/site/hero";
import { OfferCard } from "@/components/site/offers";
import { PAGE } from "@/components/site/container";
import { Rail, RAIL_ITEM } from "@/components/site/rail";
import { SectionHeader } from "@/components/site/section-header";
import { FlightResults } from "@/components/flights/flight-results";
import { searchOffers } from "@/lib/duffel";
import { parseFlightQuery, queryHref } from "@/lib/flight-search";
import { OFFERS_BY_KIND } from "@/lib/offers";

export async function generateMetadata({ searchParams }: PageProps<"/flights">): Promise<Metadata> {
  const search = parseFlightQuery(await searchParams);
  if (!search || !("query" in search)) return {};
  return { title: `${search.query.from.city} to ${search.query.to.city} flights` };
}

/** Choose where you're going; once the URL has a route, the airlines that fly it. */
export default async function FlightsPage({ searchParams }: PageProps<"/flights">) {
  const search = parseFlightQuery(await searchParams);

  if (search && "query" in search) {
    return <FlightResults key={queryHref(search.query)} query={search.query} offers={searchOffers(search.query)} />;
  }

  return (
    <>
      <SiteHeader variant="solid" />
      {search ? (
        <p role="alert" className="mx-3 mb-3 rounded-2xl bg-brand-soft px-4 py-3 text-copy text-ink sm:mx-4">
          {search.problem} Change your search below.
        </p>
      ) : null}
      <Hero variant="flight" />

      <section className={`${PAGE} pt-12 lg:pt-20`}>
        <SectionHeader title="Popular flights" />
        <Rail label="Popular flights" className="mt-5">
          {OFFERS_BY_KIND.flights.map((offer) => (
            <li key={offer.id} className={RAIL_ITEM}>
              <OfferCard offer={offer} />
            </li>
          ))}
        </Rail>
      </section>

      <SiteFooter />
    </>
  );
}
