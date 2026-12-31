"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { BedDouble, CircleUserRound, House, Plane, Search } from "lucide-react";
import { PrivateJet, SearchBar, type SearchTab } from "@/components/site/search-bar";
import { Sheet } from "@/components/ui/sheet";
import { useAuth } from "@/components/auth/auth-context";

const ICON = { size: 25, strokeWidth: 1.9, "aria-hidden": true } as const;

type Tab = { href: string; label: string; icon: ReactNode; filled: ReactNode; also?: string };

const TABS: Tab[] = [
  { href: "/", label: "Home", icon: <House {...ICON} />, filled: <HouseFilled /> },
  { href: "/flights", label: "Flights", icon: <Plane {...ICON} />, filled: <Plane {...ICON} fill="currentColor" />, also: "/booking" },
  { href: "/hotels", label: "Stays", icon: <BedDouble {...ICON} />, filled: <BedFilled /> },
  { href: "/private-jets", label: "Private jets", icon: <PrivateJet {...ICON} />, filled: <PrivateJet {...ICON} fill="currentColor" /> },
];

/** Stays, checkout and listing have their own action bar; two bars would stack. */
const HAS_ACTION_BAR = /^\/(booking\/(?!confirmed)|host\/new|hotels\/(?!search$)[^/]+)/;

/**
 * Floating glass tab bar, after X and Instagram: icons only, filled when
 * active. Scrolling down folds it to the current tab and the search button so
 * the page has the screen; scrolling up, or reaching the top, unfolds it.
 */
export function BottomNav() {
  const pathname = usePathname();
  return HAS_ACTION_BAR.test(pathname) ? null : <TabBar key={pathname} pathname={pathname} />;
}

const GLIDE = "duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]";

function TabBar({ pathname }: { pathname: string }) {
  const { user, isAuthenticated } = useAuth();
  const [searching, setSearching] = useState(false);
  const [folded, setFolded] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      // Clamped, so iOS rubber-banding at either end doesn't read as a direction.
      const end = document.documentElement.scrollHeight - window.innerHeight;
      const y = Math.min(Math.max(window.scrollY, 0), end);
      if (y < 80) setFolded(false);
      else if (Math.abs(y - last) < 8) return;
      else setFolded(y > last);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const initial = (user?.fullName || user?.email || "U")[0].toUpperCase();
  const tabs: Tab[] = [
    ...TABS,
    isAuthenticated
      ? { href: "/account", label: "Account", icon: <Avatar initial={initial} />, filled: <Avatar initial={initial} ring /> }
      : { href: "/signin", label: "Sign in", icon: <CircleUserRound {...ICON} />, filled: <CircleUserRound {...ICON} /> },
  ];
  const isActive = (tab: Tab) =>
    tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href) || (tab.also ? pathname.startsWith(tab.also) : false);
  /** The tab that stays when folded; pages outside the tabs keep Home. */
  const kept = tabs.find(isActive) ?? tabs[0];
  const searchTab: SearchTab = pathname.startsWith("/hotels") ? "Hotel" : pathname.startsWith("/private-jets") ? "Jet" : "Flight";

  return (
    <>
      <div className="pointer-events-none fixed inset-x-4 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-[440px] justify-between gap-2 lg:hidden">
        <nav
          aria-label="Quick navigation"
          className={`pointer-events-auto h-14 min-w-0 basis-14 overflow-hidden rounded-full bg-white/80 shadow-[0_0_0_1px_rgba(16,24,40,0.06),0_12px_32px_-10px_rgba(16,24,40,0.35)] backdrop-blur-xl backdrop-saturate-150 transition-[flex-grow] ${GLIDE} ${
            folded ? "grow-0" : "grow"
          }`}
        >
          <ul className="flex h-full">
            {tabs.map((tab) => {
              const active = isActive(tab);
              const away = folded && tab !== kept;
              return (
                <li
                  key={tab.href}
                  inert={away}
                  className={`min-w-0 basis-0 transition-[flex-grow,opacity] ${GLIDE} ${away ? "grow-0 opacity-0" : "grow"}`}
                >
                  <Link
                    href={tab.href}
                    aria-label={tab.label}
                    aria-current={active ? "page" : undefined}
                    onClick={(event) => {
                      // Tapping the tab you're on goes back to the top.
                      if (pathname !== tab.href) return;
                      event.preventDefault();
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="flex h-full items-center justify-center text-ink outline-none transition-transform duration-150 active:scale-90 [&>span]:focus-visible:ring-2 [&>span]:focus-visible:ring-blue"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
                      {active ? tab.filled : tab.icon}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <button
          type="button"
          aria-label="Search"
          aria-haspopup="dialog"
          onClick={() => setSearching(true)}
          className="pointer-events-auto flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-ink text-white shadow-[0_12px_32px_-10px_rgba(16,24,40,0.6)] transition-transform duration-150 active:scale-90"
        >
          <Search size={23} strokeWidth={2.3} aria-hidden="true" />
        </button>
      </div>

      <Sheet open={searching} onClose={() => setSearching(false)} title="Where to next?" bodyClass="bg-shell p-3 pt-4">
        <SearchBar defaultTab={searchTab} onSearch={() => setSearching(false)} />
      </Sheet>
    </>
  );
}

function Avatar({ initial, ring = false }: { initial: string; ring?: boolean }) {
  return (
    <span
      className={`flex h-7 w-7 items-center justify-center rounded-full bg-brand text-small font-bold text-ink ${
        ring ? "ring-2 ring-ink ring-offset-2" : ""
      }`}
    >
      {initial}
    </span>
  );
}

/* Lucide only ships outlines; these are its House and BedDouble, filled. */
function HouseFilled() {
  return (
    <svg width="25" height="25" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <path d="M12 15v3.5" stroke="#fff" strokeWidth="2.2" />
    </svg>
  );
}

function BedFilled() {
  return (
    <svg width="25" height="25" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3Z" />
      <path d="M2 18v-4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4Z" />
      <path d="M2 18v2M22 18v2" />
      <path d="M12 5v4.5M4 10.5h16" stroke="#fff" strokeWidth="1.5" strokeLinecap="butt" />
    </svg>
  );
}
