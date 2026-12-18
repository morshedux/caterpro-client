"use client";
import { use } from "react";
import BookingDetail from "@/components/dashboard/BookingDetail";

export default function CustomerBookingPage({ params }) {
  const { id } = use(params);
  return <BookingDetail id={id} role="customer" backHref="/dashboard/customer/bookings" />;
}
