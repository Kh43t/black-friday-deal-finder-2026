// scoring.js — the honest "is it really a deal?" signal for True Low v2.
// Every number on the site is derived from the deal's sale and usual
// price, so the discount a shopper sees always matches the two prices.
// The verdict table also feeds the 0–99 deal score used by the
// "Best deal first" sort: discount first, then verdict, then dollars.

export const VERDICT_TABLE = {
  "true-low": {
    label: "TRUE LOW",
    short: "True low",
    note: "Lowest price seen — a genuine bargain.",
    weight: 4,
    lift: 12,
  },
  strong: {
    label: "STRONG DEAL",
    short: "Strong deal",
    note: "A big, real cut on a good product.",
    weight: 3,
    lift: 6,
  },
  routine: {
    label: "ROUTINE SALE",
    short: "Routine sale",
    note: "A real discount, but nothing special — seen before.",
    weight: 2,
    lift: 0,
  },
  inflated: {
    label: "INFLATED LIST",
    short: "Inflated list",
    note: "The 'was' price is padded — the saving is smaller than claimed.",
    weight: 1,
    lift: -8,
  },
};

export function verdictOf(deal) {
  return VERDICT_TABLE[deal.verdict] || VERDICT_TABLE.routine;
}

export function pctOff(deal) {
  if (!deal.was || deal.was <= 0) return 0;
  return Math.round(((deal.was - deal.sale) / deal.was) * 100);
}

export function dollarsOff(deal) {
  return Math.max(0, Math.round((deal.was - deal.sale) * 100) / 100);
}

export function fmtMoney(n) {
  return "$" + n.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

// Deal score 0–99, built only from numbers the shopper can see on the
// card: the discount, the verdict and the dollars saved.
export function dealScore(deal) {
  const pct = pctOff(deal);
  const info = verdictOf(deal);
  const saveLift = Math.min(dollarsOff(deal) / 50, 8);
  const raw = pct * 0.7 + info.lift + saveLift;
  return Math.max(1, Math.min(99, Math.round(raw)));
}

// Cheapest price found for this product across the stores we track,
// including the "also at" listings on the deal itself.
export function cheapestListing(deal, all) {
  let best = { store: deal.store, price: deal.sale };
  for (const other of deal.alsoAt || []) {
    if (other.price < best.price) best = { store: other.store, price: other.price };
  }
  for (const other of all) {
    if (other.id !== deal.id && other.name === deal.name && other.sale < best.price) {
      best = { store: other.store, price: other.sale };
    }
  }
  return best;
}

export function isLowestHere(deal, all) {
  const best = cheapestListing(deal, all);
  return best.store === deal.store && best.price === deal.sale;
}

// How much the whole catalogue saves, and the single biggest cut.
export function catalogueTotals(all) {
  let saved = 0;
  let biggest = all[0];
  for (const deal of all) {
    saved += dollarsOff(deal);
    if (pctOff(deal) > pctOff(biggest)) biggest = deal;
  }
  return { saved: Math.round(saved), biggest };
}
