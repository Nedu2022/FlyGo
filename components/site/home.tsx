import Link from "next/link";
import { PAGE } from "@/components/site/container";
import { ArrowRight } from "lucide-react";
import { RecentSearches } from "@/components/site/recent-searches";
import { AskAiRow } from "@/components/site/ai-assistant";
import { SearchBar } from "@/components/site/search-bar";
import { HostIllustration, ShareIllustration } from "@/components/ui/illustrations";

/** The search card, under the hero; "Start searching" scrolls here. */
export function SearchSection() {
  return (
    <section id="search" className="mx-auto w-full max-w-[1600px] scroll-mt-20 px-3 sm:px-6 lg:px-8">
      <div className="rounded-[28px] bg-shell p-3 pt-4 sm:p-6 lg:p-8">
        <h2 className="mb-5 hidden text-h3 font-semibold tracking-tight text-ink sm:block">Where to next?</h2>
        <SearchBar />
        <RecentSearches />
      </div>
      <AskAiRow />
    </section>
  );
}

const FEATURES = [
  {
    title: "Fly private by the seat",
    body: "Access executive private jet routes at commercial business-class fares.",
    cta: "Explore flights",
    href: "/private-jets#share",
    art: <ShareIllustration className="h-28 w-auto sm:h-36" />,
    tone: "bg-shell",
  },
  {
    title: "Earn from your place",
    body: "List your apartment and get booked by travellers.",
    cta: "List your place",
    href: "/host",
    art: <HostIllustration className="h-28 w-auto sm:h-36" />,
    tone: "bg-sky-soft",
  },
];

/** The two services that aren't a search: jet sharing and hosting. */
export function FeatureBanners() {
  return (
    <section className={`${PAGE} grid gap-3 pt-12 sm:grid-cols-2 sm:gap-4 sm:pt-16 lg:pt-24`}>
      {FEATURES.map((f) => (
        <Link key={f.title} href={f.href} className={`flex items-center gap-4 rounded-[28px] p-5 sm:p-7 ${f.tone}`}>
          <div className="min-w-0 flex-1">
            <h3 className="text-h3 font-semibold tracking-tight text-ink">{f.title}</h3>
            <p className="mt-1.5 text-small text-body">{f.body}</p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-small font-semibold text-ink">
              {f.cta}
              <ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" />
            </span>
          </div>
          <div className="shrink-0">{f.art}</div>
        </Link>
      ))}
    </section>
  );
}
