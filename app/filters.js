// filters.js — search, filter and sort for the deal list.
// One pure function in, one list out: the views never filter by hand.

import { DEALS } from "./deals.js";
import { dealScore, discountPct } from "./verdict.js";

export const SORTS = {
  best: { label: "Best deal first", key: "best" },
  discount: { label: "Biggest discount", key: "discount" },
  savings: { label: "Most dollars saved", key: "savings" },
  priceLow: { label: "Lowest price", key: "priceLow" },
  priceHigh: { label: "Highest price", key: "priceHigh" },
  name: { label: "Name A–Z", key: "name" },
};

export function defaultState() {
  return {
    query: "",
    category: "All",
    store: "All",
    minDiscount: 0,
    verdict: "all",
    sort: "best",
  };
}

function matchesQuery(deal, query) {
  if (!query) return true;
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const hay = (deal.name + " " + deal.category + " " + deal.store + " " + deal.blurb)
    .toLowerCase();
  return q.split(/\s+/).every((word) => hay.includes(word));
}

export function applyFilters(deals, state) {
  return deals.filter((deal) => {
    if (!matchesQuery(deal, state.query)) return false;
    if (state.category !== "All" && deal.category !== state.category) return false;
    if (state.store !== "All" && deal.store !== state.store) return false;
    if (discountPct(deal) < state.minDiscount) return false;
    if (state.verdict !== "all" && deal.verdict !== state.verdict) return false;
    return true;
  });
}

export function applySort(deals, sortKey) {
  const list = [...deals];
  switch (sortKey) {
    case "discount":
      return list.sort((a, b) => discountPct(b) - discountPct(a));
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

export function visibleDeals(state) {
  return applySort(applyFilters(DEALS, state), state.sort);
}

export function countsByCategory() {
  const counts = {};
  for (const deal of DEALS) counts[deal.category] = (counts[deal.category] || 0) + 1;
  return counts;
}
