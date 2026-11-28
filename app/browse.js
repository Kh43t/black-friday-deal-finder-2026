// browse.js — search, filter and sort for the deal list (True Low v2).
// Pure functions: a state object in, a list out. The render layer
// never filters by hand, and the URL layer never sorts by hand.

import { DEALS } from "./catalog.js";
import { dealScore, pctOff } from "./scoring.js";

export const SORT_OPTIONS = {
  best: { label: "Best deal first", key: "best" },
  discount: { label: "Biggest discount", key: "discount" },
  savings: { label: "Most dollars saved", key: "savings" },
  priceLow: { label: "Lowest price", key: "priceLow" },
  priceHigh: { label: "Highest price", key: "priceHigh" },
  name: { label: "Name A–Z", key: "name" },
};

export function freshState() {
  return {
    query: "",
    category: "All",
    store: "All",
    minDiscount: 0,
    verdict: "all",
    endingToday: false,
    under50: false,
    sort: "best",
  };
}

function textMatches(deal, query) {
  if (!query) return true;
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const hay = (deal.name + " " + deal.category + " " + deal.store + " " + deal.blurb)
    .toLowerCase();
  return q.split(/\s+/).every((word) => hay.includes(word));
}

// A store's sale "ends today" when its announced end date is 28 Nov.
export function storeEndsToday(store, stores) {
  const info = stores[store];
  return !!info && info.ends === "28 Nov";
}

export function filterDeals(deals, state, stores) {
  return deals.filter((deal) => {
    if (!textMatches(deal, state.query)) return false;
    if (state.category !== "All" && deal.category !== state.category) return false;
    if (state.store !== "All" && deal.store !== state.store) return false;
    if (pctOff(deal) < state.minDiscount) return false;
    if (state.verdict !== "all" && deal.verdict !== state.verdict) return false;
    if (state.endingToday && !storeEndsToday(deal.store, stores)) return false;
    if (state.under50 && deal.sale >= 50) return false;
    return true;
  });
}

export function sortDeals(deals, sortKey) {
  const list = [...deals];
  switch (sortKey) {
    case "discount":
      return list.sort((a, b) => pctOff(b) - pctOff(a));
    case "savings":
      return list.sort((a, b) => (b.was - b.sale) - (a.was - a.sale));
    case "priceLow":
      return list.sort((a, b) => a.sale - b.sale);
    case "priceHigh":
      return list.sort((a, b) => b.sale - a.sale);
    case "name":
      return list.sort((a, b) => a.name.localeCompare(b.name));
    case "best":
    default:
      return list.sort((a, b) => dealScore(b) - dealScore(a));
  }
}

export function browseDeals(state, stores) {
  return sortDeals(filterDeals(DEALS, state, stores), state.sort);
}

export function tallyByCategory() {
  const tally = {};
  for (const deal of DEALS) tally[deal.category] = (tally[deal.category] || 0) + 1;
  return tally;
}
