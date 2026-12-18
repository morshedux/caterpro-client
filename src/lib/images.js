// Curated Unsplash photography used across the marketing pages
const u = (id, w = 1200) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

export const IMG = {
  heroBuffet: u("1555244162-803834f70033", 1600),
  banquet: u("1511795409834-ef04bbd61622"),
  weddingTable: u("1519225421980-715cb0215aed"),
  weddingHall: u("1464366400600-7168b8af9bc3"),
  conference: u("1505373877841-8d25f7d46678"),
  balloons: u("1530103862676-de8c9debad1d"),
  terrace: u("1559339352-11d035aa65de"),
  biryani: u("1589302168068-964664d93dc0"),
  curry: u("1565557623262-b51c2513a641"),
  thali: u("1546833999-b9f581a1996d"),
  spread: u("1504674900247-0877df9cc836"),
  dessert: u("1488477181946-6428a0291777"),
  chef: u("1528712306091-ed0763094c98"),
  fineDining: u("1414235077428-338989a2e8c0"),
  polao: u("1631515243349-e0cb75fb8d3a"),
};
