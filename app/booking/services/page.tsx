"use client";

import { BookingShell } from "@/components/booking/booking-shell";
import { useBooking } from "@/components/booking/booking-context";
import { FareSummary } from "@/components/flights/fare-summary";
import { ServicePanels } from "@/components/booking/service-panels";
import { money } from "@/lib/format";

export default function BookingServicesPage() {
  const { offer, total } = useBooking();
  return (
    <BookingShell
      step={2}
      summary={{ label: "Total", value: money(total, offer.total_currency), title: "Price details" }}
      back={{ href: "/booking/details" }}
      aside={<FareSummary />}
    >
      <ServicePanels />
    </BookingShell>
  );
}
