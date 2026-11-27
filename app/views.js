// views.js — renders the deal list and the deal detail page.
// All markup is built here from the deal data; the HTML shell stays
// empty in index.html so the page is never a static mock-up.

import { CHECKED_DATE, STORES, dealById } from "./deals.js";
import {
  dealScore,
  discountPct,
  isCheapestHere,
  money,
  savings,
  verdictInfo,
} from "./verdict.js";

const CATEGORY_ICONS = {
  Tech: "icons/tech.svg",
  Audio: "icons/audio.svg",
  "TV & Laptops": "icons/tv.svg",
  "Home & Kitchen": "icons/home.svg",
  Gaming: "icons/gaming.svg",
  Toys: "icons/toys.svg",
};

export function iconFor(category) {
  return CATEGORY_ICONS[category] || "icons/tech.svg";
}

export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function storeBadge(store) {
  const info = STORES[store] || { name: store, color: "#888" };
  return (
    '<span class="store-badge" style="--store-color:' +
    info.color +
    '">' +
    escapeHtml(info.name) +
    "</span>"
  );
}

function verdictChip(deal) {
  const info = verdictInfo(deal);
  return (
    '<span class="verdict verdict-' +
    deal.verdict +
    '" title="' +
    escapeHtml(info.blurb) +
    '">' +
    info.label +
    "</span>"
  );
}

function alsoAtLine(deal) {
  if (!deal.alsoAt || deal.alsoAt.length === 0) return "";
  const parts = deal.alsoAt.map((o) => {
    const cheaper = o.price < deal.sale ? ' <em class="cheaper">cheaper</em>' : "";
    return (
      escapeHtml(o.store) +
      " " +
      money(o.price) +
      cheaper
    );
  });
  return (
    '<p class="also-at">Also at: ' + parts.join(" · ") + "</p>"
  );
}

export function dealCard(deal, allDeals) {
  const pct = discountPct(deal);
  const cheapest = isCheapestHere(deal, allDeals);
  return (
    '<article class="deal-card" data-id="' +
    escapeHtml(deal.id) +
    '">' +
    '<a class="deal-top" href="#/deal/' +
    escapeHtml(deal.id) +
    '">' +
    '<span class="deal-icon"><img src="' +
    iconFor(deal.category) +
    '" alt="" width="44" height="44"></span>' +
    '<span class="deal-cat">' +
    escapeHtml(deal.category) +
    "</span>" +
    '<span class="deal-discount">−' +
    pct +
    "%</span>" +
    "</a>" +
    '<h3 class="deal-name"><a href="#/deal/' +
    escapeHtml(deal.id) +
    '">' +
    escapeHtml(deal.name) +
    "</a></h3>" +
    '<p class="deal-blurb">' +
    escapeHtml(deal.blurb) +
    "</p>" +
    '<p class="deal-prices">' +
    '<span class="deal-sale">' +
    money(deal.sale) +
    "</span>" +
    '<span class="deal-was">' +
    money(deal.was) +
    "</span>" +
    '<span class="deal-save">Save ' +
    money(savings(deal)) +
    "</span>" +
    "</p>" +
    '<p class="deal-meta">' +
    storeBadge(deal.store) +
    verdictChip(deal) +
    (cheapest ? '<span class="cheapest">Lowest price found</span>' : "") +
    "</p>" +
    '<p class="deal-evidence">' +
    escapeHtml(deal.evidence) +
    "</p>" +
    alsoAtLine(deal) +
    '<p class="deal-checked">Checked ' +
    CHECKED_DATE +
    " · Source: " +
    escapeHtml(deal.source) +
    "</p>" +
    '<a class="deal-cta" href="' +
    escapeHtml(deal.link) +
    '" target="_blank" rel="noopener">View at ' +
    escapeHtml(deal.store) +
    " ↗</a>" +
    "</article>"
  );
}

export function dealListHtml(deals, allDeals) {
  if (deals.length === 0) {
    return (
      '<div class="empty">' +
      "<h2>No deals match those filters</h2>" +
      "<p>Try a different search, a lower minimum discount, or another store.</p>" +
      "</div>"
    );
  }
  return (
    '<div class="deal-grid">' +
    deals.map((d) => dealCard(d, allDeals)).join("") +
    "</div>"
  );
}

function compareRows(deal, allDeals) {
  const rows = [
    { store: deal.store, price: deal.sale, here: true },
  ];
  for (const other of deal.alsoAt || []) {
    rows.push({ store: other.store, price: other.price, here: false });
  }
  for (const other of allDeals) {
    if (
      other.id !== deal.id &&
      other.name === deal.name &&
      !rows.some((r) => r.store === other.store)
    ) {
      rows.push({ store: other.store, price: other.sale, here: false });
    }
  }
  rows.sort((a, b) => a.price - b.price);
  const best = rows[0];
  return rows
    .map(
      (r) =>
        "<tr>" +
        "<td>" +
        escapeHtml(r.store) +
        (r.store === best.store ? ' <span class="cheapest">best</span>' : "") +
        "</td>" +
        "<td>" +
        money(r.price) +
        "</td>" +
        "<td>" +
        (r.here ? "This listing" : "Same product") +
        "</td>" +
        "</tr>"
    )
    .join("");
}

export function dealDetailHtml(deal, allDeals) {
  const pct = discountPct(deal);
  const info = verdictInfo(deal);
  const score = dealScore(deal);
  const rows = compareRows(deal, allDeals);
  const hasCompare = rows.split("<tr>").length - 1 > 1;
  return (
    '<div class="detail">' +
    '<p class="detail-back"><a href="#/">← All deals</a></p>' +
    '<div class="detail-head">' +
    '<span class="deal-icon big"><img src="' +
    iconFor(deal.category) +
    '" alt="" width="64" height="64"></span>' +
    '<div>' +
    '<p class="detail-cat">' +
    escapeHtml(deal.category) +
    " · " +
    storeBadge(deal.store) +
    "</p>" +
    '<h2 class="detail-name">' +
    escapeHtml(deal.name) +
    "</h2>" +
    '<p class="detail-blurb">' +
    escapeHtml(deal.blurb) +
    "</p>" +
    "</div>" +
    "</div>" +
    '<div class="detail-grid">' +
    '<section class="detail-price box">' +
    "<h3>Price</h3>" +
    '<p class="detail-sale">' +
    money(deal.sale) +
    ' <span class="detail-was">' +
    money(deal.was) +
    "</span></p>" +
    '<p class="detail-save">You save ' +
    money(savings(deal)) +
    " (" +
    pct +
    "% off)" +
    "</p>" +
    '<p class="detail-score">Deal score <strong>' +
    score +
    " / 99</strong></p>" +
    '<a class="deal-cta big" href="' +
    escapeHtml(deal.link) +
    '" target="_blank" rel="noopener">View at ' +
    escapeHtml(deal.store) +
    " ↗</a>" +
    '<p class="detail-note">Link opens the store’s search for this exact product.</p>' +
    "</section>" +
    '<section class="detail-verdict box">' +
    "<h3>Is it really a deal?</h3>" +
    '<p class="verdict-big verdict-' +
    deal.verdict +
    '">' +
    info.label +
    "</p>" +
    '<p class="detail-evidence">' +
    escapeHtml(deal.evidence) +
    "</p>" +
    '<p class="detail-evidence-sub">' +
    escapeHtml(info.blurb) +
    "</p>" +
    "</section>" +
    "</div>" +
    (hasCompare
      ? '<section class="detail-compare box">' +
        "<h3>Same product, other stores</h3>" +
        "<table><thead><tr><th>Store</th><th>Price</th><th>Note</th></tr></thead><tbody>" +
        rows +
        "</tbody></table>" +
        "</section>"
      : "") +
    '<section class="detail-source box">' +
    "<h3>How this deal was checked</h3>" +
    '<p>Price read from <strong>' +
    escapeHtml(deal.source) +
    "</strong> and verified by this finder on <strong>" +
    CHECKED_DATE +
    "</strong>. The sale price, usual price and discount above come from that source — nothing here is made up, and the verdict says plainly when a 'was' price looks padded.</p>" +
    "</section>" +
    "</div>"
  );
}

export function findDeal(id) {
  return dealById(id);
}
