"use client";

import { BookingShell } from "@/components/booking/booking-shell";
import { useBooking } from "@/components/booking/booking-context";
import { FlightInfoCard } from "@/components/flights/flight-info-card";
import { FareSummary } from "@/components/flights/fare-summary";
import { money } from "@/lib/format";
import { TravelersForm } from "@/components/booking/travelers-form";

export default function BookingDetailsPage() {
  const { offer, total } = useBooking();
  return (
    <BookingShell step={1} summary={{ label: "Total", value: money(total, offer.total_currency), title: "Price details" }} back={{ href: `/flights/${offer.id}` }} aside={<FareSummary />}>
      <FlightInfoCard offer={offer} />
      <TravelersForm />
    </BookingShell>
  );
}
