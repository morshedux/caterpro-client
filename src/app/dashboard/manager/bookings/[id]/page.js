"use client";
import { use } from "react";
import BookingDetail from "@/components/dashboard/BookingDetail";

export default function BookingPage({ params }) {
  const { id } = use(params);
  return <BookingDetail id={id} role="manager" backHref="/dashboard/manager/bookings" />;
}
