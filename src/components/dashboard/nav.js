import {
  BarChart3, Boxes, CalendarDays, CalendarRange, ChefHat, ClipboardList, CreditCard, Heart, LayoutDashboard, Receipt,
  Search, Store, Tags, UserRound, Users, Wallet,
} from "lucide-react";

export const NAV = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/customer/packages", label: "Explore Packages", icon: Search },
    { href: "/dashboard/customer/bookings", label: "My Bookings", icon: ClipboardList },
    { href: "/dashboard/customer/payments", label: "Payment History", icon: Receipt },
    { href: "/dashboard/customer/wishlist", label: "Wishlist", icon: Heart },
    { href: "/dashboard/customer/profile", label: "Profile", icon: UserRound },
  ],
  manager: [
    { href: "/dashboard/manager", label: "Overview", icon: BarChart3, exact: true },
    { href: "/dashboard/manager/packages", label: "My Packages", icon: Boxes },
    { href: "/dashboard/manager/bookings", label: "Booking Requests", icon: ClipboardList },
    { href: "/dashboard/manager/events", label: "Confirmed Events", icon: ChefHat },
    { href: "/dashboard/manager/calendar", label: "Event Calendar", icon: CalendarDays },
    { href: "/dashboard/manager/payments", label: "Payments & Revenue", icon: Wallet },
    { href: "/dashboard/manager/profile", label: "Business Profile", icon: Store },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: BarChart3, exact: true },
    { href: "/dashboard/admin/managers", label: "Catering Managers", icon: ChefHat },
    { href: "/dashboard/admin/customers", label: "Customers", icon: Users },
    { href: "/dashboard/admin/packages", label: "Packages", icon: Boxes },
    { href: "/dashboard/admin/categories", label: "Categories", icon: Tags },
    { href: "/dashboard/admin/bookings", label: "All Bookings", icon: CalendarRange },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
    { href: "/dashboard/admin/profile", label: "Profile", icon: UserRound },
  ],
};
