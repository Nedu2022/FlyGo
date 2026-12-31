"use client";

import { ChevronLeft, ChevronUp } from "lucide-react";
import Link from "next/link";
import { createContext, useContext, useState, type ReactNode } from "react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { BookingStepper, STEPS } from "@/components/booking/stepper";
import { Sheet } from "@/components/ui/sheet";

type Back = { href: string } | { onClick: () => void };

const SummaryContext = createContext<{ label: string; value: string; title: string; aside: ReactNode } | null>(null);

/**
 * Header, stepper and the two-column body every booking step shares. Below lg
 * the site chrome gives way to a back button and progress, and the price moves
 * into the action bar (see StepActions).
 */
export function BookingShell({
  step,
  steps = STEPS,
  summary,
  back,
  children,
  aside,
}: {
  step: number;
  steps?: readonly string[];
  /** Kept in view beside the main button on phones; opens `aside` in a sheet. */
  summary: { label: string; value: string; title: string };
  back: Back;
  children: ReactNode;
  aside: ReactNode;
}) {
  return (
    <SummaryContext.Provider value={{ ...summary, aside }}>
      <div className="hidden lg:contents">
        <SiteHeader variant="solid" />
      </div>
      <StepHeader step={step} steps={steps} back={back} />

      <div className="flex-1 bg-canvas">
        <h1 className="sr-only">
          Booking: step {step} of {steps.length}, {steps[step - 1]}
        </h1>
        <div className="hidden lg:block">
          {steps.length > 1 ? <BookingStepper current={step} steps={steps} /> : <div className="h-6" />}
        </div>

        <main className="mx-auto grid w-full max-w-[1440px] gap-8 px-4 pb-32 pt-4 sm:px-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:pb-20 lg:pt-0">
          <div className="flex min-w-0 flex-col gap-4 lg:gap-6">{children}</div>
          <div className="hidden lg:sticky lg:top-24 lg:block lg:self-start">{aside}</div>
        </main>
      </div>

      <div className="hidden lg:block">
        <SiteFooter flush />
      </div>
    </SummaryContext.Provider>
  );
}

/** Checkout header on phones: one way back, where you are, how far is left. */
function StepHeader({ step, steps, back }: { step: number; steps: readonly string[]; back: Back }) {
  const backClass = "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink";
  const icon = <ChevronLeft size={24} strokeWidth={2.2} aria-hidden="true" />;
  return (
    <header className="sticky top-0 z-40 bg-white lg:hidden">
      <div className="flex h-14 items-center gap-1 px-1.5 pr-5">
        {"href" in back ? (
          <Link href={back.href} aria-label="Back" className={backClass}>
            {icon}
          </Link>
        ) : (
          <button type="button" onClick={back.onClick} aria-label="Back" className={backClass}>
            {icon}
          </button>
        )}
        <p className="flex-1 truncate text-h4 font-bold text-ink">{steps[step - 1]}</p>
        <p className="text-small text-body">
          Step {step} of {steps.length}
        </p>
      </div>
      <div aria-hidden="true" className="h-[3px] bg-line">
        <div
          className="h-full origin-left bg-brand transition-transform duration-500"
          style={{ transform: `scaleX(${step / steps.length})` }}
        />
      </div>
    </header>
  );
}

/**
 * A step's buttons. On phones they sit in a bar at the bottom with the running
 * total, which opens the full breakdown; on desktop they stay in the page.
 */
export function StepActions({ children }: { children: ReactNode }) {
  const summary = useContext(SummaryContext);
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-5 bg-white px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-1px_0_var(--color-line)] lg:static lg:bg-transparent lg:p-0 lg:shadow-none">
      {summary ? (
        <>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={`${summary.label} ${summary.value}. Open ${summary.title.toLowerCase()}`}
            className="shrink-0 text-left lg:hidden"
          >
            <span className="flex items-center gap-1 text-small text-body">
              {summary.label}
              <ChevronUp size={14} strokeWidth={2.4} aria-hidden="true" />
            </span>
            <span className="block text-h3 font-extrabold leading-tight tracking-tight text-ink">{summary.value}</span>
          </button>
          <Sheet open={open} onClose={() => setOpen(false)} title={summary.title} bodyClass="pb-3 [&_h2]:hidden">
            {summary.aside}
          </Sheet>
        </>
      ) : null}
      <div className="flex min-w-0 flex-1 gap-3">{children}</div>
    </div>
  );
}

/** White panel that holds each block of a step. */
export function Panel({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-4 sm:p-6">
      {title ? <h2 className="mb-4 text-h4 font-semibold text-ink sm:mb-5">{title}</h2> : null}
      {children}
    </section>
  );
}
