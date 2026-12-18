/**
 * Seeds CaterPro with categories, catering partners, packages (with menus),
 * a customer, bookings in every state, payments and reviews.
 *
 *   node --env-file=.env.local scripts/seed.mjs          (adds missing data)
 *   node --env-file=.env.local scripts/seed.mjs --fresh  (wipes app data first; keeps no users)
 */
import crypto from "node:crypto";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient, ObjectId } from "mongodb";

const { MONGODB_URI, DB_NAME = "caterpro", SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD, SEED_DEMO_PASSWORD } = process.env;
if (!MONGODB_URI || !SEED_ADMIN_EMAIL || !SEED_ADMIN_PASSWORD || !SEED_DEMO_PASSWORD) {
  console.error("Set MONGODB_URI, SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD and SEED_DEMO_PASSWORD first.");
  process.exit(1);
}

const client = new MongoClient(MONGODB_URI);
await client.connect();
const db = client.db(DB_NAME);

const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  secret: process.env.BETTER_AUTH_SECRET || "seed-secret-seed-secret-seed-secret",
  database: mongodbAdapter(db, { client }),
  emailAndPassword: { enabled: true, minPasswordLength: 8 },
  user: {
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "customer", input: false },
      status: { type: "string", required: false, defaultValue: "active", input: false },
      phone: { type: "string", required: false, defaultValue: "" },
      address: { type: "string", required: false, defaultValue: "" },
    },
  },
});

const img = (id, w = 900) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;
const I = {
  buffet: img("1555244162-803834f70033"), banquet: img("1511795409834-ef04bbd61622"), weddingTable: img("1519225421980-715cb0215aed"),
  weddingHall: img("1464366400600-7168b8af9bc3"), conference: img("1505373877841-8d25f7d46678"), balloons: img("1530103862676-de8c9debad1d"),
  terrace: img("1559339352-11d035aa65de"), biryani: img("1589302168068-964664d93dc0"), curry: img("1565557623262-b51c2513a641"),
  thali: img("1546833999-b9f581a1996d"), spread: img("1504674900247-0877df9cc836"), dessert: img("1488477181946-6428a0291777"),
  fineDining: img("1414235077428-338989a2e8c0"), polao: img("1631515243349-e0cb75fb8d3a"), salmon: img("1467003909585-2f8a72700288"),
  salad: img("1540189549336-e6e99c3679fe"), saladBowl: img("1512621776951-a57141f2eefd"), steak: img("1529692236671-f1f6cf9683ba"),
  drinks: img("1497534446932-c925b458314e"), mocktail: img("1544145945-f90425340c7e"), icedTea: img("1556679343-c7306c1976bc"),
  burger: img("1571091718767-18b5b1457add"), burgers: img("1550547660-d9450f859349"), caramel: img("1551024506-0bccd828d307"),
  pasta: img("1563379926898-05f4575a45d8"), penne: img("1621996346565-e3dbc646d9a9"), fishCurry: img("1574484284002-952d92456975"),
  curries: img("1585937421612-70a008356fbe"), curry2: img("1596797038530-2c107229654b"), steakFries: img("1600891964092-4316c288032e"),
  samosa: img("1601050690597-df0568f70950"), friedRice: img("1603133872878-684f208fb84b"), chaat: img("1610192244261-3f33de3f55e4"),
  noodles: img("1612929633738-8fe44f7ec841"), poke: img("1623428187969-5da2dcea5ebf"), shake: img("1577805947697-89e18249d767"),
  popsicle: img("1488900128323-21503983a07e"), pancakes: img("1567620905732-2d1ec7ab7445"), bowl: img("1546069901-ba9599a7e63c"),
  pie: img("1505935428862-770b6f24f629"), cooking: img("1528712306091-ed0763094c98"),
};

const fresh = process.argv.includes("--fresh");
if (fresh) {
  for (const c of ["categories", "packages", "bookings", "transactions", "reviews", "wishlist", "notifications", "managerApplications"]) {
    await db.collection(c).deleteMany({});
  }
  console.log("Cleared app collections");
}

async function ensureUser({ name, email, password, role, extra = {} }) {
  let user = await db.collection("user").findOne({ email });
  if (!user) {
    await auth.api.signUpEmail({ body: { name, email, password } });
    user = await db.collection("user").findOne({ email });
  }
  await db.collection("user").updateOne({ _id: user._id }, { $set: { role, status: "active", ...extra } });
  return { ...user, role, ...extra, id: user._id.toString() };
}

/* ---------- users ---------- */
const admin = await ensureUser({ name: "Shamim Sarkar", email: SEED_ADMIN_EMAIL, password: SEED_ADMIN_PASSWORD, role: "admin", extra: { phone: "01711000000" } });

const managersSpec = [
  {
    name: "Rahim Uddin", email: "manager1@caterpro.app",
    business: { name: "Dhaka Feast Caterers", description: "Old-Dhaka style kacchi, rezala and borhani specialists serving weddings since 2009. Halal kitchen, uniformed staff and full buffet setup.", phone: "01712345678", address: "Lalbagh, Old Dhaka", image: I.biryani, experience: 15 },
  },
  {
    name: "Tanvir Hasan", email: "manager2@caterpro.app",
    business: { name: "Urban Plate Co.", description: "Modern corporate and continental catering: working lunches, conferences, product launches and boxed meals delivered on time.", phone: "01812345678", address: "Gulshan 1, Dhaka", image: I.fineDining, experience: 8 },
  },
  {
    name: "Karim Chowdhury", email: "manager3@caterpro.app",
    business: { name: "Chattogram Mezban House", description: "Authentic Chattogram mezban beef, kala bhuna and dal for family gatherings, religious events and outdoor feasts.", phone: "01912345678", address: "GEC Circle, Chattogram", image: I.curries, experience: 12 },
  },
];
const managers = [];
for (const m of managersSpec) managers.push(await ensureUser({ ...m, password: SEED_DEMO_PASSWORD, role: "manager", extra: { business: m.business, phone: m.business.phone } }));

const customer = await ensureUser({ name: "Arif Hossain", email: "customer@caterpro.app", password: SEED_DEMO_PASSWORD, role: "customer", extra: { phone: "01700000001", address: "Mirpur 10, Dhaka" } });
const customer2 = await ensureUser({ name: "Nayeem Islam", email: "customer2@caterpro.app", password: SEED_DEMO_PASSWORD, role: "customer", extra: { phone: "01700000002", address: "Dhanmondi, Dhaka" } });

/* ---------- categories ---------- */
const categories = [
  { name: "Wedding Catering", slug: "wedding-catering", description: "Grand buffets and traditional feasts for holud, wedding and reception nights.", image: I.weddingTable, icon: "heart" },
  { name: "Corporate Catering", slug: "corporate-catering", description: "Working lunches, conferences, seminars and office celebrations served on schedule.", image: I.conference, icon: "briefcase" },
  { name: "Birthday Party Catering", slug: "birthday-party-catering", description: "Kid-friendly menus, cakes and party platters for birthdays of every age.", image: I.balloons, icon: "cake" },
  { name: "Outdoor Event Catering", slug: "outdoor-event-catering", description: "BBQs, picnics and open-air events with mobile kitchens and live stations.", image: I.terrace, icon: "tent" },
  { name: "Family Gathering Catering", slug: "family-gathering-catering", description: "Home-style menus for milad, aqiqah, Eid get-togethers and family dinners.", image: I.thali, icon: "users" },
];
for (const [i, c] of categories.entries()) {
  await db.collection("categories").updateOne({ slug: c.slug }, { $setOnInsert: { ...c, createdAt: new Date(Date.now() - (10 - i) * 1000) } }, { upsert: true });
}

/* ---------- packages ---------- */
const m = (name, foodCategory, description, image = "") => ({ _id: new ObjectId().toString(), name, foodCategory, description, image });
const P = (o) => ({ gallery: [], serviceIncludes: [], additionalInfo: "", visibility: "public", featured: false, rating: 0, reviewCount: 0, deleted: false, ...o });

const pkgSpecs = [
  P({ mi: 0, name: "Royal Kacchi Wedding Feast", category: "wedding-catering", pricePerPerson: 950, minGuests: 150, featured: true, image: I.biryani,
    gallery: [I.weddingTable, I.buffet, I.dessert],
    description: "Our signature Old-Dhaka wedding menu built around slow-cooked mutton kacchi biryani with aromatic basmati, served buffet-style with uniformed waiters and full table setup.",
    serviceIncludes: ["Uniformed waiters (1 per 25 guests)", "Chafing dishes, crockery & cutlery", "Buffet table decoration", "Borhani & mineral water"],
    additionalInfo: "Service radius: Dhaka city. Setup starts 3 hours before serving time. Transport and gas included.",
    menuItems: [
      m("Mutton Kacchi Biryani", "Main Course", "Dum-cooked basmati and tender mutton with saffron, potatoes and ghee.", I.biryani),
      m("Chicken Roast", "Main Course", "Wedding-style roast in rich onion and yogurt gravy.", I.curry),
      m("Beef Rezala", "Main Course", "Creamy white gravy with poppy seeds and cashew.", I.curry2),
      m("Shami Kabab", "Appetizer", "Pan-fried minced beef and lentil patties.", I.samosa),
      m("Jali Kabab", "Appetizer", "Egg-coated spiced minced meat kabab."),
      m("Green Salad", "Salad", "Cucumber, tomato, onion and lemon.", I.salad),
      m("Firni", "Dessert", "Chilled rice pudding with cardamom and pistachio, served in clay bowls.", I.dessert),
      m("Borhani", "Beverage", "Spiced yogurt drink with mint and black salt.", I.drinks),
    ] }),
  P({ mi: 0, name: "Grand Reception Buffet", category: "wedding-catering", pricePerPerson: 1450, minGuests: 200, featured: true, image: I.buffet,
    gallery: [I.weddingHall, I.fineDining],
    description: "A premium reception buffet mixing Bengali classics with live stations: polao, roast, fish, kababs, a dessert corner and welcome mocktails for a memorable night.",
    serviceIncludes: ["Live kabab station", "Welcome mocktail counter", "Dessert corner", "Head waiter & floor supervisor"],
    menuItems: [
      m("Chicken Polao", "Main Course", "Fragrant kalijira rice cooked with chicken stock and whole spices.", I.polao),
      m("Mutton Rezala", "Main Course", "Slow-cooked mutton in silky white gravy.", I.curry2),
      m("Rui Fish Kalia", "Main Course", "River rohu in a festive onion-tomato gravy.", I.fishCurry),
      m("Chicken Tikka", "Appetizer", "Charcoal-grilled boneless chicken from the live station.", I.steak),
      m("Vegetable Pakora", "Appetizer", "Crispy seasonal vegetable fritters."),
      m("Russian Salad", "Salad", "Creamy potato, carrot and chicken salad.", I.saladBowl),
      m("Rasmalai", "Dessert", "Soft cheese dumplings in saffron milk.", I.caramel),
      m("Mango Mocktail", "Beverage", "Fresh mango, mint and lime.", I.mocktail),
      m("Soft Drinks", "Beverage", "Chilled assorted soft drinks."),
    ] }),
  P({ mi: 0, name: "Gaye Holud Mehendi Platter", category: "wedding-catering", pricePerPerson: 650, minGuests: 100, image: I.thali,
    description: "Colourful, light and festive: a holud night menu with tehari, snacks, pitha and sweet treats that keeps the dance floor energised.",
    menuItems: [
      m("Beef Tehari", "Main Course", "Mustard-oil tehari with tender beef and green chillies.", I.friedRice),
      m("Chicken Fry", "Appetizer", "Crispy fried chicken drumsticks."),
      m("Fuchka Station", "Appetizer", "Crisp shells with spiced tamarind water.", I.chaat),
      m("Shemai", "Dessert", "Vermicelli cooked in milk with nuts.", I.dessert),
      m("Lassi", "Beverage", "Sweet chilled yogurt drink.", I.shake),
    ] }),
  P({ mi: 1, name: "Executive Working Lunch", category: "corporate-catering", pricePerPerson: 480, minGuests: 30, featured: true, image: I.fineDining,
    description: "Neat, quick and satisfying corporate lunch served on time for board meetings, trainings and workshops, with disposable or ceramic setup on request.",
    serviceIncludes: ["On-time delivery guarantee", "Serving staff for 2 hours", "Eco-friendly packaging option"],
    additionalInfo: "Available Sunday–Thursday. Order cut-off: 48 hours before the event.",
    menuItems: [
      m("Grilled Chicken with Herb Rice", "Main Course", "Lemon-herb chicken breast over buttered rice.", I.poke),
      m("Penne Arrabbiata", "Main Course", "Penne in spicy tomato and garlic sauce.", I.penne),
      m("Caesar Salad", "Salad", "Romaine, croutons, parmesan and house dressing.", I.saladBowl),
      m("Cream of Mushroom Soup", "Soup", "Velvety mushroom soup with garlic bread."),
      m("Chocolate Brownie", "Dessert", "Fudgy brownie square.", I.caramel),
      m("Iced Lemon Tea", "Beverage", "Freshly brewed tea with lemon.", I.icedTea),
    ] }),
  P({ mi: 1, name: "Conference Day Package", category: "corporate-catering", pricePerPerson: 850, minGuests: 80, image: I.conference,
    description: "Full-day conference catering with morning tea, buffet lunch and afternoon snacks, designed to keep attendees fresh from keynote to closing.",
    serviceIncludes: ["Morning & afternoon tea breaks", "Buffet lunch", "Coffee station all day"],
    menuItems: [
      m("Chicken Sandwich & Pastry", "Appetizer", "Morning tea break platter."),
      m("Thai Fried Rice", "Main Course", "Wok-tossed rice with vegetables and egg.", I.friedRice),
      m("Chicken Chili Onion", "Main Course", "Indo-Chinese stir fry.", I.noodles),
      m("Mixed Vegetables", "Side Dish", "Seasonal stir-fried vegetables."),
      m("Thai Soup", "Soup", "Hot and sour clear soup."),
      m("Fruit Custard", "Dessert", "Vanilla custard with fresh fruits.", I.dessert),
      m("Coffee & Tea Station", "Beverage", "Brewed coffee, tea and cookies all day."),
    ] }),
  P({ mi: 1, name: "Product Launch Canapés", category: "corporate-catering", pricePerPerson: 1200, minGuests: 50, image: I.salmon,
    description: "Elegant passed canapés and a mocktail bar for launches, cocktail evenings and networking receptions.",
    menuItems: [
      m("Smoked Salmon Bites", "Appetizer", "Salmon on crisp crostini with dill cream.", I.salmon),
      m("Mini Beef Sliders", "Appetizer", "Bite-size burgers with cheddar.", I.burgers),
      m("Chicken Satay", "Appetizer", "Skewers with peanut sauce."),
      m("Caprese Skewers", "Salad", "Tomato, mozzarella and basil.", I.salad),
      m("Mini Cheesecake", "Dessert", "Baked cheesecake cups.", I.pie),
      m("Signature Mocktails", "Beverage", "Three seasonal mocktails.", I.drinks),
    ] }),
  P({ mi: 0, name: "Kids Birthday Fiesta", category: "birthday-party-catering", pricePerPerson: 520, minGuests: 40, featured: true, image: I.balloons,
    description: "A colourful kid-approved menu with burgers, pasta and plenty of sweets, plus a candy table that makes birthdays unforgettable.",
    serviceIncludes: ["Candy table setup", "Kid-safe serving ware", "Party host helper"],
    menuItems: [
      m("Mini Chicken Burgers", "Main Course", "Soft buns with crispy chicken.", I.burger),
      m("Creamy Pasta", "Main Course", "White sauce pasta with chicken.", I.pasta),
      m("French Fries", "Side Dish", "Golden fries with ketchup.", I.steakFries),
      m("Chicken Nuggets", "Appetizer", "Crispy bite-sized nuggets."),
      m("Ice-cream Popsicles", "Dessert", "Fruit and cream popsicles.", I.popsicle),
      m("Chocolate Milkshake", "Beverage", "Thick chocolate shake.", I.shake),
    ] }),
  P({ mi: 2, name: "Milestone Birthday Dinner", category: "birthday-party-catering", pricePerPerson: 890, minGuests: 50, image: I.spread,
    description: "A sit-down style dinner for 30th, 50th or 60th birthdays, featuring polao, roast, mezban beef and a celebration dessert table.",
    menuItems: [
      m("Plain Polao", "Main Course", "Aromatic kalijira polao.", I.polao),
      m("Chicken Roast", "Main Course", "Classic festive roast.", I.curry),
      m("Mezban Beef", "Main Course", "Chattogram-style spicy beef curry.", I.curries),
      m("Egg Korma", "Side Dish", "Boiled eggs in mild korma gravy."),
      m("Salad Platter", "Salad", "Fresh garden salad.", I.salad),
      m("Doi & Mishti", "Dessert", "Bogura doi with assorted sweets.", I.dessert),
      m("Soft Drinks", "Beverage", "Chilled soft drinks."),
    ] }),
  P({ mi: 2, name: "Riverside BBQ Night", category: "outdoor-event-catering", pricePerPerson: 1100, minGuests: 60, featured: true, image: I.steak,
    description: "Open-air BBQ with a live grill, naan from the tandoor and cooling drinks, perfect for resort retreats, rooftop parties and picnics.",
    serviceIncludes: ["Live BBQ grill & chef", "Mobile tandoor", "Outdoor buffet tents & lighting"],
    additionalInfo: "Requires open space of at least 400 sq ft for the grill area. Generator support available on request.",
    menuItems: [
      m("BBQ Chicken", "Main Course", "Charcoal-grilled whole leg pieces.", I.steak),
      m("Beef Boti Kabab", "Main Course", "Marinated beef cubes on skewers.", I.steakFries),
      m("Butter Naan", "Side Dish", "Fresh tandoor naan with butter.", I.curry),
      m("Grilled Vegetables", "Side Dish", "Smoky seasonal vegetables."),
      m("Mint Raita", "Salad", "Yogurt with mint and cucumber."),
      m("Fruit Platter", "Dessert", "Seasonal cut fruits."),
      m("Lemon Mint Cooler", "Beverage", "Fresh lime and mint.", I.mocktail),
    ] }),
  P({ mi: 2, name: "Mezban Family Feast", category: "family-gathering-catering", pricePerPerson: 580, minGuests: 100, image: I.curries,
    description: "The legendary Chattogram mezban: spicy beef, kala bhuna, nalla dal and white rice, cooked in giant degs by our mezbani bawarchis.",
    serviceIncludes: ["Traditional deg cooking", "Serving staff", "Disposable plates or banana leaf option"],
    menuItems: [
      m("Mezbani Beef", "Main Course", "Fiery beef curry slow cooked in mustard oil.", I.curries),
      m("Kala Bhuna", "Main Course", "Dark, dry-roasted beef.", I.curry2),
      m("Nalla Dal", "Side Dish", "Lentils cooked with beef bones."),
      m("Plain White Rice", "Side Dish", "Steamed rice."),
      m("Shemai", "Dessert", "Sweet vermicelli.", I.dessert),
    ] }),
  P({ mi: 0, name: "Eid & Aqiqah Home Package", category: "family-gathering-catering", pricePerPerson: 720, minGuests: 50, image: I.polao,
    description: "Home-style festive menu for Eid reunions, aqiqah and milad: polao, roast, rezala and dessert, delivered and served at your home.",
    menuItems: [
      m("Chicken Polao", "Main Course", "Kalijira rice with chicken.", I.polao),
      m("Beef Rezala", "Main Course", "Mild creamy rezala.", I.curry2),
      m("Chicken Roast", "Main Course", "Festive roast.", I.curry),
      m("Shami Kabab", "Appetizer", "Beef and lentil kabab.", I.samosa),
      m("Zarda", "Dessert", "Sweet saffron rice with nuts.", I.dessert),
      m("Borhani", "Beverage", "Spiced yogurt drink.", I.drinks),
    ] }),
  P({ mi: 1, name: "Garden Party Grazing Table", category: "outdoor-event-catering", pricePerPerson: 990, minGuests: 40, image: I.spread,
    description: "A styled grazing table with salads, cold cuts, dips and desserts for garden parties, engagement brunches and outdoor showers.",
    menuItems: [
      m("Mediterranean Bowl", "Salad", "Chickpeas, greens, feta and olives.", I.bowl),
      m("Poke Bowl Station", "Main Course", "Build-your-own rice bowls.", I.poke),
      m("Assorted Sandwiches", "Appetizer", "Chicken, tuna and veggie fingers."),
      m("Pancake Stack Bar", "Dessert", "Mini pancakes with toppings.", I.pancakes),
      m("Berry Panna Cotta", "Dessert", "Vanilla cream with berries.", I.dessert),
      m("Fresh Juices", "Beverage", "Orange, watermelon and lemonade.", I.drinks),
    ] }),
];

const pkgIds = [];
for (const [i, { mi, ...p }] of pkgSpecs.entries()) {
  const mgr = managers[mi];
  const existing = await db.collection("packages").findOne({ name: p.name });
  if (existing) {
    pkgIds.push({ ...existing });
    continue;
  }
  const doc = { ...p, managerId: mgr.id, managerName: mgr.business.name, createdAt: new Date(Date.now() - (pkgSpecs.length - i) * 864e5), updatedAt: new Date() };
  const { insertedId } = await db.collection("packages").insertOne(doc);
  pkgIds.push({ ...doc, _id: insertedId });
}
console.log(`Packages: ${pkgIds.length}`);

/* ---------- bookings, payments, reviews (only on a fresh/empty DB) ---------- */
if ((await db.collection("bookings").countDocuments()) === 0) {
  const day = 864e5;
  const now = Date.now();
  const specs = [
    { p: 0, c: customer, status: "completed", paid: true, guests: 220, type: "Wedding", offset: -95, review: [5, "The kacchi was the talk of the wedding. Service was punctual and the staff were very polite."] },
    { p: 3, c: customer2, status: "completed", paid: true, guests: 60, type: "Corporate", offset: -70, review: [5, "Lunch arrived 20 minutes early and everything was hot. Perfect for our quarterly meeting."] },
    { p: 6, c: customer, status: "completed", paid: true, guests: 55, type: "Birthday", offset: -45, review: [4, "Kids loved the burgers and popsicles. Candy table looked great in photos!"] },
    { p: 8, c: customer2, status: "completed", paid: true, guests: 90, type: "Outdoor", offset: -25, review: [5, "Live BBQ by the river was amazing. Their team handled everything from tents to lights."] },
    { p: 9, c: customer, status: "completed", paid: true, guests: 150, type: "Family Gathering", offset: -12, review: [5, "Authentic mezban taste, just like back home in Chattogram. Highly recommended."] },
    { p: 1, c: customer2, status: "completed", paid: false, guests: 250, type: "Wedding", offset: -4 },
    { p: 4, c: customer, status: "in_progress", guests: 100, type: "Corporate", offset: 0.2 },
    { p: 7, c: customer2, status: "preparation", guests: 70, type: "Birthday", offset: 3 },
    { p: 10, c: customer, status: "confirmed", guests: 80, type: "Family Gathering", offset: 12 },
    { p: 0, c: customer2, status: "confirmed", guests: 300, type: "Wedding", offset: 21 },
    { p: 2, c: customer, status: "pending", guests: 120, type: "Wedding", offset: 30 },
    { p: 5, c: customer2, status: "pending", guests: 60, type: "Corporate", offset: 16 },
    { p: 8, c: customer, status: "pending", guests: 75, type: "Outdoor", offset: 40 },
    { p: 11, c: customer2, status: "rejected", guests: 45, type: "Outdoor", offset: 9, note: "Fully booked on this date, sorry!" },
    { p: 3, c: customer, status: "cancelled", guests: 40, type: "Corporate", offset: 7, note: "Meeting moved online" },
  ];
  const flow = ["pending", "confirmed", "preparation", "in_progress", "completed"];
  for (const s of specs) {
    const pkg = pkgIds[s.p];
    const mgr = managers.find((x) => x.id === pkg.managerId);
    const eventDate = new Date(now + s.offset * day);
    eventDate.setHours(12, 0, 0, 0);
    const createdAt = new Date(eventDate.getTime() - 20 * day);
    const total = pkg.pricePerPerson * s.guests;
    const reached = flow.indexOf(s.status);
    const timeline = [{ status: "pending", note: "Booking request submitted", by: "customer", at: createdAt }];
    if (s.status === "rejected") timeline.push({ status: "rejected", note: s.note, by: "manager", at: new Date(createdAt.getTime() + day) });
    if (s.status === "cancelled") timeline.push({ status: "cancelled", note: s.note, by: "customer", at: new Date(createdAt.getTime() + day) });
    for (let k = 1; k <= reached; k++) timeline.push({ status: flow[k], note: k === 1 ? "Booking accepted" : "", by: "manager", at: new Date(Math.min(now, createdAt.getTime() + k * 4 * day)) });

    const booking = {
      packageId: pkg._id.toString(),
      packageSnapshot: { name: pkg.name, image: pkg.image, category: pkg.category, pricePerPerson: pkg.pricePerPerson, minGuests: pkg.minGuests, menuItems: pkg.menuItems, description: pkg.description },
      eventType: s.type, eventDate, eventTime: "13:00",
      location: ["Senakunja, Dhaka Cantonment", "BCFCC, Agargaon, Dhaka", "Radisson Blu, Chattogram", "Purbachal River Resort", "Uttara Sector 7 Community Hall"][s.p % 5],
      guestCount: s.guests, contactPhone: s.c.phone, specialInstructions: s.p % 2 ? "Please keep a few low-spice portions for elderly guests." : "",
      customerId: s.c.id, customerName: s.c.name, customerEmail: s.c.email, customerImage: "",
      managerId: mgr.id, managerName: mgr.business.name, pricePerPerson: pkg.pricePerPerson, totalAmount: total,
      status: s.status, paymentStatus: s.paid ? "paid" : "unpaid", managerNote: s.status === "rejected" ? s.note : "", cancelReason: s.status === "cancelled" ? s.note : "",
      timeline, createdAt, updatedAt: new Date(),
      ...(reached >= 1 && { confirmedAt: new Date(createdAt.getTime() + 4 * day) }),
      ...(s.status === "completed" && { completedAt: new Date(eventDate.getTime() + 0.3 * day) }),
    };
    const { insertedId } = await db.collection("bookings").insertOne(booking);

    if (s.paid) {
      const paidAt = new Date(eventDate.getTime() + 1 * day);
      const transactionId = `CP-${paidAt.getTime().toString(36).toUpperCase()}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
      await db.collection("transactions").insertOne({
        transactionId, sessionId: `cs_seed_${crypto.randomBytes(8).toString("hex")}`, bookingId: insertedId.toString(), packageName: pkg.name,
        customerId: s.c.id, customerName: s.c.name, customerEmail: s.c.email, managerId: mgr.id, managerName: mgr.business.name,
        amount: total, currency: "BDT", method: "Card (Stripe)", status: "paid", paymentIntent: "pi_seed", createdAt: paidAt, paidAt, updatedAt: paidAt,
      });
      await db.collection("bookings").updateOne({ _id: insertedId }, { $set: { paidAt, transactionId }, $push: { timeline: { status: "paid", note: `Payment received (${transactionId})`, by: "system", at: paidAt } } });
    }
    if (s.review) {
      await db.collection("reviews").insertOne({
        bookingId: insertedId.toString(), packageId: pkg._id.toString(), packageName: pkg.name, managerId: mgr.id, customerId: s.c.id,
        name: s.c.name, image: "", eventType: s.type, rating: s.review[0], comment: s.review[1], createdAt: new Date(eventDate.getTime() + 2 * day),
      });
    }
  }
  // one failed attempt for realism
  const awaiting = await db.collection("bookings").findOne({ status: "completed", paymentStatus: "unpaid" });
  await db.collection("transactions").insertOne({
    transactionId: `CP-${Date.now().toString(36).toUpperCase()}-FAILED01`, sessionId: `cs_seed_${crypto.randomBytes(8).toString("hex")}`,
    bookingId: awaiting._id.toString(), packageName: awaiting.packageSnapshot.name, customerId: awaiting.customerId, customerName: awaiting.customerName,
    customerEmail: awaiting.customerEmail, managerId: awaiting.managerId, managerName: awaiting.managerName, amount: awaiting.totalAmount, currency: "BDT",
    method: "Stripe Checkout", status: "failed", note: "Checkout cancelled by customer", createdAt: new Date(now - 2 * day), updatedAt: new Date(now - 2 * day),
  });

  // recompute ratings
  const agg = await db.collection("reviews").aggregate([{ $group: { _id: "$packageId", avg: { $avg: "$rating" }, n: { $sum: 1 } } }]).toArray();
  for (const r of agg) await db.collection("packages").updateOne({ _id: new ObjectId(r._id) }, { $set: { rating: Math.round(r.avg * 10) / 10, reviewCount: r.n } });
  console.log(`Bookings: ${specs.length}`);
}

console.log("\nSeed complete.");
console.log(`Admin:    ${SEED_ADMIN_EMAIL}`);
console.log("Managers: manager1@caterpro.app, manager2@caterpro.app, manager3@caterpro.app");
console.log("Customer: customer@caterpro.app, customer2@caterpro.app");
console.log("(passwords come from SEED_ADMIN_PASSWORD / SEED_DEMO_PASSWORD)");
await client.close();
