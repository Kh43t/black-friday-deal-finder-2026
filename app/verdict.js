// verdict.js — the honest "is it really a deal?" signal.
// Every number on the site is computed from the deal's sale and usual
// price, so the discount a shopper sees always matches the two prices.

export const VERDICTS = {
  "true-low": {
    label: "TRUE LOW",
    short: "True low",
    blurb: "Lowest price seen — a genuine bargain.",
    rank: 4,
    bonus: 12,
  },
  strong: {
    label: "STRONG DEAL",
    short: "Strong deal",
    blurb: "A big, real cut on a good product.",
    rank: 3,
    bonus: 6,
  },
  routine: {
    label: "ROUTINE SALE",
    short: "Routine sale",
    blurb: "A real discount, but nothing special — seen before.",
    rank: 2,
    bonus: 0,
  },
  inflated: {
    label: "INFLATED LIST",
    short: "Inflated list",
    blurb: "The 'was' price is padded — the saving is smaller than claimed.",
    rank: 1,
    bonus: -8,
  },
};

export function verdictInfo(deal) {
  return VERDICTS[deal.verdict] || VERDICTS.routine;
}

export function discountPct(deal) {
  if (!deal.was || deal.was <= 0) return 0;
  return Math.round(((deal.was - deal.sale) / deal.was) * 100);
}

export function savings(deal) {
  return Math.max(0, round2(deal.was - deal.sale));
}

export function round2(n) {
  return Math.round(n * 100) / 100;
}

export function money(n) {
  return "$" + n.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

// Deal score 0-99: how good the deal is, for "Best deal first" sorting.
// Built from the discount, the verdict, and the dollars saved — never
// from anything the shopper cannot see on the card.
export function dealScore(deal) {
  const pct = discountPct(deal);
  const info = verdictInfo(deal);
  const saveBonus = Math.min(savings(deal) / 50, 8);
  const raw = pct * 0.7 + info.bonus + saveBonus;
  return Math.max(1, Math.min(99, Math.round(raw)));
}

// The cheapest price found for this product across the stores we track,
// including the "also at" listings on the deal itself.
export function bestPriceFor(deal, allDeals) {
  let best = { store: deal.store, price: deal.sale };
  for (const other of deal.alsoAt || []) {
    if (other.price < best.price) best = { store: other.store, price: other.price };
  }
  for (const other of allDeals) {
    if (other.id !== deal.id && other.name === deal.name && other.sale < best.price) {
      best = { store: other.store, price: other.sale };
    }
  }
  return best;
}

export function isCheapestHere(deal, allDeals) {
  const best = bestPriceFor(deal, allDeals);
  return best.store === deal.store && best.price === deal.sale;
}
