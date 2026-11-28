// render.js — builds every bit of deal markup for True Low v2.
// The HTML shell in index.html stays empty: the list and the detail
// page are rendered here from the catalogue, so the page is never a
// static mock-up. All user-visible numbers come from scoring.js.

import { CHECKED_SHORT, STORES, dealById } from "./catalog.js";
import {
  cheapestListing,
  dealScore,
  dollarsOff,
  fmtMoney,
  isLowestHere,
  pctOff,
  verdictOf,
} from "./scoring.js";

const ICONS = {
  Tech: "icons/tech.svg",
  Audio: "icons/audio.svg",
  "TV & Laptops": "icons/tv.svg",
  "Home & Kitchen": "icons/home.svg",
  Gaming: "icons/gaming.svg",
  Toys: "icons/toys.svg",
  Beauty: "icons/beauty.svg",
  Fashion: "icons/fashion.svg",
  "Home & Decor": "icons/decor.svg",
  "Tools & Auto": "icons/tools.svg",
  "Fitness & Outdoor": "icons/fitness.svg",
};

export function iconPath(category) {
  return ICONS[category] || "icons/tech.svg";
}

export function esc(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function storeTag(store) {
  const info = STORES[store] || { name: store, color: "#888" };
  const ends = info.ends ? " · ends " + info.ends : "";
  const today = info.ends === "28 Nov" ? ' <span class="ends-today">ENDS TODAY</span>' : "";
  return (
    '<span class="store-tag" style="--store:' +
    info.color +
    '" title="Sale ends ' +
    (info.ends || "while stocks last") +
    '">' +
    esc(info.name) +
    "</span>" +
    today +
    '<span class="store-ends">' +
    esc(ends) +
    "</span>"
  );
}

function verdictTag(deal) {
  const info = verdictOf(deal);
  return (
    '<span class="tag tag-' +
    deal.verdict +
    '" title="' +
    esc(info.note) +
    '">' +
    info.label +
    "</span>"
  );
}

function liveTag(deal) {
  if (!deal.live) return "";
  return '<span class="live-dot" title="Price confirmed live on 28 Nov 2026">● LIVE 28 NOV</span>';
}

function alsoAtText(deal) {
  if (!deal.alsoAt || deal.alsoAt.length === 0) return "";
  const bits = deal.alsoAt.map((o) => {
    const mark = o.price < deal.sale ? ' <em class="cheaper">cheaper</em>' : "";
    return esc(o.store) + " " + fmtMoney(o.price) + mark;
  });
  return '<p class="also">Also at: ' + bits.join(" · ") + "</p>";
}

export function cardHtml(deal, all) {
  const pct = pctOff(deal);
  const lowest = isLowestHere(deal, all);
  return (
    '<article class="card" data-id="' +
    esc(deal.id) +
    '">' +
    '<a class="card-head" href="#/deal/' +
    esc(deal.id) +
    '">' +
    '<span class="thumb"><img src="' +
    iconPath(deal.category) +
    '" alt="" width="44" height="44"></span>' +
    '<span class="cat">' +
    esc(deal.category) +
    "</span>" +
    '<span class="off">−' +
    pct +
    "%</span>" +
    "</a>" +
    '<h3 class="name"><a href="#/deal/' +
    esc(deal.id) +
    '">' +
    esc(deal.name) +
    "</a></h3>" +
    '<p class="blurb">' +
    esc(deal.blurb) +
    "</p>" +
    '<p class="prices">' +
    '<span class="now">' +
    fmtMoney(deal.sale) +
    "</span>" +
    '<span class="was">' +
    fmtMoney(deal.was) +
    "</span>" +
    '<span class="save">Save ' +
    fmtMoney(dollarsOff(deal)) +
    "</span>" +
    "</p>" +
    '<p class="meta">' +
    storeTag(deal.store) +
    verdictTag(deal) +
    (lowest ? '<span class="lowest">Lowest price found</span>' : "") +
    "</p>" +
    '<p class="proof">' +
    esc(deal.evidence) +
    "</p>" +
    alsoAtText(deal) +
    '<p class="checked">' +
    liveTag(deal) +
    " Checked " +
    CHECKED_SHORT +
    " · Source: " +
    esc(deal.source) +
    "</p>" +
    '<a class="cta" href="' +
    esc(deal.link) +
    '" target="_blank" rel="noopener">View at ' +
    esc(deal.store) +
    " ↗</a>" +
    "</article>"
  );
}

export function listHtml(deals, all) {
  if (deals.length === 0) {
    return (
      '<div class="empty">' +
      "<h2>No deals match those filters</h2>" +
      "<p>Try a different search, a lower minimum discount, or another store.</p>" +
      "</div>"
    );
  }
  return '<div class="grid">' + deals.map((d) => cardHtml(d, all)).join("") + "</div>";
}

function compareTable(deal, all) {
  const rows = [{ store: deal.store, price: deal.sale, here: true }];
  for (const other of deal.alsoAt || []) {
    rows.push({ store: other.store, price: other.price, here: false });
  }
  for (const other of all) {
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
        "<tr><td>" +
        esc(r.store) +
        (r.store === best.store ? ' <span class="lowest">best</span>' : "") +
        "</td><td>" +
        fmtMoney(r.price) +
        "</td><td>" +
        (r.here ? "This listing" : "Same product") +
        "</td></tr>"
    )
    .join("");
}

export function detailHtml(deal, all) {
  const pct = pctOff(deal);
  const info = verdictOf(deal);
  const score = dealScore(deal);
  const rows = compareTable(deal, all);
  const hasCompare = rows.split("<tr>").length - 1 > 1;
  const store = STORES[deal.store] || {};
  const endsLine = store.ends
    ? "Sale ends " + store.ends + "."
    : "No end date announced — while stocks last.";
  return (
    '<div class="detail">' +
    '<p class="back"><a href="#/">← All deals</a></p>' +
    '<div class="detail-top">' +
    '<span class="thumb big"><img src="' +
    iconPath(deal.category) +
    '" alt="" width="64" height="64"></span>' +
    "<div>" +
    '<p class="detail-cat">' +
    esc(deal.category) +
    " · " +
    storeTag(deal.store) +
    "</p>" +
    '<h2 class="detail-name">' +
    esc(deal.name) +
    "</h2>" +
    '<p class="detail-blurb">' +
    esc(deal.blurb) +
    "</p>" +
    "</div>" +
    "</div>" +
    '<div class="detail-cols">' +
    '<section class="panel">' +
    "<h3>Price</h3>" +
    '<p class="big-price">' +
    fmtMoney(deal.sale) +
    ' <span class="big-was">' +
    fmtMoney(deal.was) +
    "</span></p>" +
    '<p class="big-save">You save ' +
    fmtMoney(dollarsOff(deal)) +
    " (" +
    pct +
    "% off)</p>" +
    '<p class="score">Deal score <strong>' +
    score +
    " / 99</strong> · " +
    liveTag(deal) +
    "</p>" +
    '<a class="cta big" href="' +
    esc(deal.link) +
    '" target="_blank" rel="noopener">View at ' +
    esc(deal.store) +
    " ↗</a>" +
    '<p class="note">Link opens the store’s search for this exact product. ' +
    esc(endsLine) +
    "</p>" +
    "</section>" +
    '<section class="panel">' +
    "<h3>Is it really a deal?</h3>" +
    '<p class="verdict-big tag-' +
    deal.verdict +
    '">' +
    info.label +
    "</p>" +
    '<p class="proof-big">' +
    esc(deal.evidence) +
    "</p>" +
    '<p class="proof-sub">' +
    esc(info.note) +
    "</p>" +
    "</section>" +
    "</div>" +
    (hasCompare
      ? '<section class="panel compare">' +
        "<h3>Same product, other stores</h3>" +
        "<table><thead><tr><th>Store</th><th>Price</th><th>Note</th></tr></thead><tbody>" +
        rows +
        "</tbody></table>" +
        "</section>"
      : "") +
    '<section class="panel">' +
    "<h3>How this deal was checked</h3>" +
    "<p>Price read from <strong>" +
    esc(deal.source) +
    "</strong> and verified by this finder on <strong>" +
    CHECKED_SHORT +
    "</strong>. The sale price, usual price and discount above come from that source — nothing here is made up, and the verdict says plainly when a 'was' price looks padded.</p>" +
    "</section>" +
    "</div>"
  );
}

export function lookupDeal(id) {
  return dealById(id);
}
