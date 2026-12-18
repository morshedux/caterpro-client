# CaterPro – Catering Service Management Platform (Client)

CaterPro connects customers with professional catering businesses. Customers compare fixed-price catering packages with their full menus, request a booking for their event, track preparation live and pay **only after the event is served**. Caterers run their business from a dedicated dashboard, and admins manage the whole platform.

- **Live site:** https://caterpro-client-phi.vercel.app
- **Server repository:** https://github.com/morshedux/caterpro-server

## Key features

**For customers**
- Browse packages with **server-side search, category and price filters, sorting and pagination**
- Package details with the complete categorised menu, caterer profile and reviews
- Booking form with validation (date at least 2 days ahead, minimum guests, BD phone). The total is calculated by the server
- Booking tracker (Requested → Confirmed → Preparation → In Progress → Completed → Paid), cancel while pending, report issues
- **Stripe checkout after completion**, payment history, downloadable **PDF quotation and receipt**, reviews
- Wishlist and live notifications (accepted, rejected, completed, paid)

**For catering managers**
- Analytics overview (revenue chart, status distribution, popular packages, upcoming events)
- Package CRUD with an **in-package menu editor** (add, edit and remove menu items)
- Accept or reject requests, move events through each stage, **event calendar**
- Payments and revenue, and a business profile

**For admins**
- Platform statistics from MongoDB aggregations, with charts
- Authorize managers, approve partner applications, activate or deactivate accounts
- Search customers and change roles, moderate packages (visibility, featured, edit, remove)
- Category CRUD, booking filters (manager, date, payment and booking status), issue and fraud moderation
- All transactions, with refunds

**Platform**
- **BetterAuth** with the MongoDB adapter: email/password and **Google** sign-in, plus a **JWT plugin** whose tokens are sent to the Express API and verified there
- Role-based dashboards plus a Next.js `proxy` guard (refreshing a private route never logs you out)
- **CaterPro Assistant**: an AI chatbot (Gemini) that recommends real packages within your budget
- Unique "Paprika & Saffron" visual identity, Framer Motion animations, fully responsive on mobile, tablet and desktop
- Custom 404, unauthorized and error pages, skeleton loaders, empty states and confirmation dialogs

## Tech stack

Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · DaisyUI 5 · Motion · BetterAuth · MongoDB · Recharts · Stripe · Gemini

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in the values
npm run seed                 # optional demo data (categories, caterers, packages, bookings)
npm run dev                  # http://localhost:3000
```

The Express API ([caterpro-server](https://github.com/morshedux/caterpro-server)) must be running, and `NEXT_PUBLIC_API_URL` must point to it. All keys (`BETTER_AUTH_SECRET`, `MONGODB_URI`, `GOOGLE_CLIENT_*`, etc.) are stored in environment variables and are never committed.

## npm packages used

| Package | Purpose |
| --- | --- |
| next, react, react-dom | Framework and UI |
| better-auth | Authentication (email/password, Google, JWT plugin) |
| mongodb | MongoDB adapter connection for BetterAuth |
| tailwindcss, daisyui | Styling and component primitives |
| motion | Animations (Framer Motion) |
| recharts | Dashboard charts |
| lucide-react | Icons |
| react-hot-toast | Toast notifications |
| jspdf, jspdf-autotable | PDF quotations and receipts |
