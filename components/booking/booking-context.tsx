"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { quoteFor, type Agency } from "@/lib/agencies";
import { getOffer, type Offer } from "@/lib/duffel";

/** Duffel's passenger fields for creating an order. */
export type Passenger = {
  title: "mr" | "ms" | "mrs" | "miss" | "dr";
  given_name: string;
  family_name: string;
  gender: "m" | "f";
  born_on: string;
  email: string;
  phone_number: string;
  passport?: { unique_identifier: string; issuing_country_code: string; expires_on: string };
};

type BookingState = {
  offer: Offer;
  /** Company the traveller picked on the results page, and that company's fare. */
  seller: Agency;
  fare: number;
  passenger: Passenger | null;
  setPassenger: (p: Passenger) => void;
  /** Extra checked bags bought on top of the fare. */
  bags: number;
  setBags: (n: number) => void;
  seat: { designator: string; amount: number } | null;
  setSeat: (seat: BookingState["seat"]) => void;
  extrasTotal: number;
  total: number;
};

const BookingContext = createContext<BookingState | null>(null);

/** Holds the flight booking across the steps (lives in app/booking/layout). */
export function BookingProvider({ children }: { children: ReactNode }) {
  // The results page links here with ?offer=…; later steps keep the stored id.
  const params = useSearchParams();
  const param = params.get("offer");
  const agencyParam = params.get("agency");
  const [stored, setStored] = useState("");
  const offerId = param ?? stored;
  // Later steps drop the query string; keep the company chosen on the results page.
  const [agencyStored, setAgencyStored] = useState("flygo");
  if (agencyParam && agencyParam !== agencyStored) setAgencyStored(agencyParam);
  const agencyId = agencyParam ?? agencyStored;
  const [passenger, setPassenger] = useState<Passenger | null>(null);
  const [bags, setBags] = useState(0);
  const [seat, setSeat] = useState<BookingState["seat"]>(null);

  useEffect(() => {
    if (!param || param === stored) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- a new flight resets the extras
    setStored(param);
    setBags(0);
    setSeat(null);
  }, [param, stored]);

  const value = useMemo<BookingState>(() => {
    const offer = getOffer(offerId);
    const chosen = quoteFor(offer, agencyId);
    const bagPrice = Number(offer.available_services[0]?.total_amount ?? 0);
    const extrasTotal = bags * bagPrice + (seat?.amount ?? 0);
    return {
      offer,
      seller: chosen.agency,
      fare: chosen.amount,
      passenger,
      setPassenger,
      bags,
      setBags,
      seat,
      setSeat,
      extrasTotal,
      total: chosen.amount + extrasTotal,
    };
  }, [offerId, agencyId, passenger, bags, seat]);

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking() {
  const context = useContext(BookingContext);
  if (!context) throw new Error("useBooking must be used inside BookingProvider");
  return context;
}
