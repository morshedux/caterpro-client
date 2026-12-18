"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { CalendarDays, MapPin, Phone, Users } from "lucide-react";
import { api } from "@/lib/api";
import { EVENT_TYPES, formatBDT } from "@/lib/utils";

const minDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 2);
  return d.toISOString().slice(0, 10);
};

export default function BookingForm({ pkg, onClose }) {
  const router = useRouter();
  const [f, setF] = useState({
    eventType: "",
    eventDate: "",
    eventTime: "13:00",
    location: "",
    guestCount: pkg.minGuests,
    contactPhone: "",
    specialInstructions: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  // display only: the server recalculates the real amount from the database
  const estimate = useMemo(() => (Number(f.guestCount) || 0) * pkg.pricePerPerson, [f.guestCount, pkg.pricePerPerson]);

  const validate = () => {
    const e = {};
    if (!f.eventType) e.eventType = "Choose the type of event";
    if (!f.eventDate) e.eventDate = "Pick your event date";
    else if (f.eventDate < minDate()) e.eventDate = "Event must be at least 2 days from today";
    if (f.location.trim().length < 5) e.location = "Enter the full venue address";
    const g = Number(f.guestCount);
    if (!Number.isInteger(g) || g < pkg.minGuests) e.guestCount = `Minimum ${pkg.minGuests} guests for this package`;
    else if (g > 5000) e.guestCount = "Maximum 5000 guests";
    else if (g * pkg.pricePerPerson > 999999) e.guestCount = "Total exceeds the 9,99,999 BDT online payment limit";
    if (!/^(\+?88)?01[3-9]\d{8}$/.test(f.contactPhone.trim())) e.contactPhone = "Enter a valid Bangladeshi mobile number";
    setErrors(e);
    return !Object.keys(e).length;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const booking = await api("/bookings", {
        method: "POST",
        auth: true,
        body: { ...f, packageId: pkg._id, guestCount: Number(f.guestCount) },
      });
      toast.success("Booking request sent! The caterer will confirm shortly.");
      router.push(`/dashboard/customer/bookings/${booking._id}`);
    } catch (err) {
      const field = err.message.split(":")[0];
      if (f[field] !== undefined) setErrors((s) => ({ ...s, [field]: err.message.split(":").slice(1).join(":").trim() }));
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const Err = ({ k }) => (errors[k] ? <p className="mt-1 text-xs text-error">{errors[k]}</p> : null);

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Event type *</span>
          <select className={`select w-full ${errors.eventType ? "select-error" : ""}`} value={f.eventType} onChange={set("eventType")}>
            <option value="">Select event type</option>
            {EVENT_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <Err k="eventType" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Number of guests *</span>
          <label className={`input w-full ${errors.guestCount ? "input-error" : ""}`}>
            <Users className="h-4 w-4 opacity-50" />
            <input type="number" min={pkg.minGuests} max={5000} value={f.guestCount} onChange={set("guestCount")} />
          </label>
          <Err k="guestCount" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Event date *</span>
          <label className={`input w-full ${errors.eventDate ? "input-error" : ""}`}>
            <CalendarDays className="h-4 w-4 opacity-50" />
            <input type="date" min={minDate()} value={f.eventDate} onChange={set("eventDate")} />
          </label>
          <Err k="eventDate" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Serving time</span>
          <input type="time" className="input w-full" value={f.eventTime} onChange={set("eventTime")} />
        </label>
      </div>
      <label className="block">
        <span className="mb-1 block text-sm font-medium">Venue address *</span>
        <label className={`input w-full ${errors.location ? "input-error" : ""}`}>
          <MapPin className="h-4 w-4 opacity-50" />
          <input placeholder="e.g. Amari Convention Hall, Gulshan 2, Dhaka" value={f.location} onChange={set("location")} />
        </label>
        <Err k="location" />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-medium">Contact phone *</span>
        <label className={`input w-full ${errors.contactPhone ? "input-error" : ""}`}>
          <Phone className="h-4 w-4 opacity-50" />
          <input placeholder="01XXXXXXXXX" value={f.contactPhone} onChange={set("contactPhone")} />
        </label>
        <Err k="contactPhone" />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-medium">Special instructions</span>
        <textarea
          rows={3}
          className="textarea w-full"
          maxLength={1000}
          placeholder="Dietary needs, allergies, serving style, setup time…"
          value={f.specialInstructions}
          onChange={set("specialInstructions")}
        />
      </label>

      <div className="rounded-box bg-base-200/70 p-4">
        <div className="flex justify-between text-sm text-base-content/70">
          <span>
            {formatBDT(pkg.pricePerPerson)} × {Number(f.guestCount) || 0} guests
          </span>
          <span>{formatBDT(estimate)}</span>
        </div>
        <div className="mt-2 flex items-end justify-between border-t border-base-300 pt-2">
          <span className="font-semibold">Total</span>
          <span className="font-display text-2xl font-semibold text-primary">{formatBDT(estimate)}</span>
        </div>
        <p className="mt-2 text-xs text-base-content/60">No payment now. You pay once, after your event is completed.</p>
      </div>

      <div className="flex gap-2">
        {onClose && (
          <button type="button" className="btn btn-ghost flex-1" onClick={onClose}>
            Cancel
          </button>
        )}
        <button className="btn btn-primary flex-[2]" disabled={loading}>
          {loading && <span className="loading loading-spinner loading-sm" />}
          {loading ? "Sending request…" : "Submit booking request"}
        </button>
      </div>
    </form>
  );
}
