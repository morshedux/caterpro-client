export const formatBDT = (n = 0) => `৳${Number(n || 0).toLocaleString("en-IN")}`;

export const formatDate = (d, opts = {}) =>
  d
    ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", ...opts })
    : "—";

export const formatDateTime = (d) =>
  d ? new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";

export const timeAgo = (d) => {
  const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return "just now";
  const units = [
    [31536000, "y"],
    [2592000, "mo"],
    [86400, "d"],
    [3600, "h"],
    [60, "m"],
  ];
  for (const [sec, label] of units) if (s >= sec) return `${Math.floor(s / sec)}${label} ago`;
  return "just now";
};

export const cn = (...c) => c.filter(Boolean).join(" ");

export const categoryLabel = (slug = "") =>
  slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

export const STATUS_META = {
  pending: { label: "Pending", cls: "badge-warning" },
  confirmed: { label: "Confirmed", cls: "badge-info" },
  preparation: { label: "Preparation", cls: "badge-accent" },
  in_progress: { label: "In Progress", cls: "badge-secondary" },
  completed: { label: "Completed", cls: "badge-success" },
  rejected: { label: "Rejected", cls: "badge-error" },
  cancelled: { label: "Cancelled", cls: "badge-ghost" },
};

export const PAYMENT_META = {
  unpaid: { label: "Unpaid", cls: "badge-ghost" },
  awaiting: { label: "Awaiting Payment", cls: "badge-warning" },
  pending: { label: "Pending", cls: "badge-warning" },
  paid: { label: "Paid", cls: "badge-success" },
  failed: { label: "Failed", cls: "badge-error" },
  refunded: { label: "Refunded", cls: "badge-info" },
};

/** "Awaiting Payment" is derived: completed booking with an unpaid balance */
export const paymentState = (b) =>
  b.paymentStatus === "unpaid" && b.status === "completed" ? "awaiting" : b.paymentStatus;

export const EVENT_TYPES = ["Wedding", "Corporate", "Birthday", "Outdoor", "Family Gathering", "Religious", "Other"];
export const FOOD_CATEGORIES = ["Appetizer", "Soup", "Salad", "Main Course", "Side Dish", "Dessert", "Beverage"];

export const dashboardHome = (role) =>
  role === "admin" ? "/dashboard/admin" : role === "manager" ? "/dashboard/manager" : "/dashboard/customer";
