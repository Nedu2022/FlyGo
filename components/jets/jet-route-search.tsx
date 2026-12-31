"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeftRight, PlaneLanding, PlaneTakeoff, Search } from "lucide-react";
import { JET_CITIES } from "@/lib/jet-data";

/** From / To pickers for the private jet results, kept in the URL. */
export function JetRouteSearch({ from, to }: { from: string; to: string }) {
  const router = useRouter();
  const [origin, setOrigin] = useState(from);
  const [dest, setDest] = useState(to);

  return (
    <form
      data-page-search
      onSubmit={(event) => {
        event.preventDefault();
        router.push(`/private-jets?from=${origin}&to=${dest}`);
      }}
      className="grid grid-cols-[minmax(0,1fr)_44px_minmax(0,1fr)] items-center gap-y-3 rounded-2xl bg-white p-4 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)] sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto] sm:gap-2 sm:p-2"
    >
      <CitySelect
        label="From"
        icon={<PlaneTakeoff size={20} strokeWidth={1.8} aria-hidden="true" />}
        value={origin}
        onChange={setOrigin}
      />
      <button
        type="button"
        aria-label="Swap"
        onClick={() => {
          setOrigin(dest);
          setDest(origin);
        }}
        className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-shell text-ink"
      >
        <ArrowLeftRight size={18} strokeWidth={2} aria-hidden="true" />
      </button>
      <CitySelect
        label="To"
        icon={<PlaneLanding size={20} strokeWidth={1.8} aria-hidden="true" />}
        value={dest}
        onChange={setDest}
        end
      />
      <button
        type="submit"
        className="col-span-3 flex h-[52px] items-center justify-center gap-2 rounded-xl bg-brand px-7 sm:col-span-1 sm:h-14 sm:bg-linear-to-br sm:from-brand sm:to-brand-hover text-copy font-semibold text-white"
      >
        <Search size={20} strokeWidth={2.4} aria-hidden="true" />
        Find jets
      </button>
    </form>
  );
}

function CitySelect({
  label,
  icon,
  value,
  onChange,
  end = false,
}: {
  label: string;
  icon: React.ReactNode;
  value: string;
  onChange: (value: string) => void;
  /** Right-aligned on phones, as the destination prints on a boarding pass. */
  end?: boolean;
}) {
  const city = JET_CITIES.find((c) => c.code === value)?.city;
  return (
    <label className="relative flex min-w-0 items-center gap-3 sm:h-14 sm:rounded-xl sm:bg-shell sm:px-4">
      {/* Phones: the pass's large code over the city, with the native picker laid invisibly on top. */}
      <span aria-hidden="true" className={`min-w-0 flex-1 sm:hidden ${end ? "text-right" : ""}`}>
        <span className="block text-small text-label">{label}</span>
        <span className="block text-[2.5rem] font-extrabold leading-[1.1] tracking-tight text-ink">{value}</span>
        <span className="block truncate text-small text-body">{city}</span>
      </span>
      <span className="hidden shrink-0 text-label sm:block">{icon}</span>
      <span className="absolute inset-0 opacity-0 sm:static sm:min-w-0 sm:flex-1 sm:opacity-100">
        <span className="hidden text-tiny font-medium text-label sm:block">{label}</span>
        <select
          aria-label={label}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-full w-full cursor-pointer appearance-none sm:h-auto bg-transparent text-copy font-medium text-ink outline-none"
        >
          {JET_CITIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.city} ({c.code})
            </option>
          ))}
        </select>
      </span>
    </label>
  );
}
