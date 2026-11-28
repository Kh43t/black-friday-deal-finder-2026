// app.js — wires the finder together for True Low v2.
// State lives in one object; every change re-renders the list from it.
// The detail page is a hash route (#/deal/<id>) so a deal can be linked
// and shared, and filtered views are shareable too (#/?category=…).

import {
  CATEGORIES,
  CHECKED_LABEL,
  DEALS,
  STORES,
  liveCount,
  storeNames,
} from "./catalog.js";
import { catalogueTotals, fmtMoney, pctOff } from "./scoring.js";
import {
  SORT_OPTIONS,
  browseDeals,
  freshState,
  tallyByCategory,
} from "./browse.js";
import { detailHtml, esc, listHtml, lookupDeal } from "./render.js";

const state = freshState();
const $ = (sel) => document.querySelector(sel);

function paintStats() {
  const lows = DEALS.filter((d) => d.verdict === "true-low").length;
  const totals = catalogueTotals(DEALS);
  $("#stat-deals").textContent = String(DEALS.length);
  $("#stat-stores").textContent = String(storeNames().length);
  $("#stat-live").textContent = String(liveCount());
  $("#stat-lows").textContent = String(lows);
  $("#stat-saved").textContent = fmtMoney(totals.saved);
  $("#stat-biggest").textContent = "−" + pctOff(totals.biggest) + "%";
  $("#stat-checked").textContent = "Checked " + CHECKED_LABEL;
  $("#fresh-banner").textContent =
    "✓ Live price checks — " +
    liveCount() +
    " of " +
    DEALS.length +
    " deals confirmed still live on " +
    CHECKED_LABEL +
    ". Best Buy, Kohl's and Macy's sales end tonight.";
}

function paintChips() {
  const tally = tallyByCategory();
  $("#category-chips").innerHTML = CATEGORIES.map((cat) => {
    const n = cat === "All" ? DEALS.length : tally[cat] || 0;
    const on = state.category === cat ? " active" : "";
    return (
      '<button type="button" class="chip' +
      on +
      '" data-category="' +
      esc(cat) +
      '">' +
      esc(cat) +
      ' <span class="n">' +
      n +
      "</span></button>"
    );
  }).join("");
}

function fillSelect(select, options, current, allLabel) {
  select.innerHTML =
    '<option value="All">' +
    esc(allLabel) +
    "</option>" +
    options
      .map(
        (o) =>
          '<option value="' +
          esc(o) +
          '"' +
          (o === current ? " selected" : "") +
          ">" +
          esc(o) +
          "</option>"
      )
      .join("");
}

function paintControls() {
  fillSelect($("#filter-store"), storeNames(), state.store, "All stores");
  const sortSel = $("#filter-sort");
  sortSel.innerHTML = Object.values(SORT_OPTIONS)
    .map(
      (s) =>
        '<option value="' +
        s.key +
        '"' +
        (s.key === state.sort ? " selected" : "") +
        ">" +
        esc(s.label) +
        "</option>"
    )
    .join("");
  const verdictSel = $("#filter-verdict");
  const verdicts = [
    ["all", "Any verdict"],
    ["true-low", "True low only"],
    ["strong", "Strong deal only"],
    ["routine", "Routine sale only"],
    ["inflated", "Inflated list only"],
  ];
  verdictSel.innerHTML = verdicts
    .map(
      ([v, label]) =>
        '<option value="' +
        v +
        '"' +
        (state.verdict === v ? " selected" : "") +
        ">" +
        label +
        "</option>"
    )
    .join("");
  $("#toggle-ending").classList.toggle("on", state.endingToday);
  $("#toggle-under50").classList.toggle("on", state.under50);
}

function paintList() {
  const shown = browseDeals(state, STORES);
  $("#result-count").textContent =
    shown.length +
    (shown.length === 1 ? " deal" : " deals") +
    (shown.length < DEALS.length ? " of " + DEALS.length : "");
  $("#results").innerHTML = listHtml(shown, DEALS);
}

function paintRoute() {
  const hash = location.hash || "#/";
  const hit = hash.match(/^#\/deal\/([\w-]+)$/);
  const listView = $("#list-view");
  const detailView = $("#detail-view");
  if (hit) {
    const deal = lookupDeal(hit[1]);
    if (deal) {
      listView.hidden = true;
      detailView.hidden = false;
      detailView.innerHTML = detailHtml(deal, DEALS);
      window.scrollTo(0, 0);
      return;
    }
  }
  detailView.hidden = true;
  listView.hidden = false;
  paintList();
}

function wireEvents() {
  $("#search").addEventListener("input", (e) => {
    state.query = e.target.value;
    paintList();
  });
  $("#category-chips").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-category]");
    if (!btn) return;
    state.category = btn.dataset.category;
    paintChips();
    paintList();
  });
  $("#filter-store").addEventListener("change", (e) => {
    state.store = e.target.value;
    paintList();
  });
  $("#filter-discount").addEventListener("change", (e) => {
    state.minDiscount = Number(e.target.value);
    paintList();
  });
  $("#filter-verdict").addEventListener("change", (e) => {
    state.verdict = e.target.value;
    paintList();
  });
  $("#filter-sort").addEventListener("change", (e) => {
    state.sort = e.target.value;
    paintList();
  });
  $("#toggle-ending").addEventListener("click", () => {
    state.endingToday = !state.endingToday;
    paintControls();
    paintList();
  });
  $("#toggle-under50").addEventListener("click", () => {
    state.under50 = !state.under50;
    paintControls();
    paintList();
  });
  $("#clear-filters").addEventListener("click", () => {
    Object.assign(state, freshState());
    $("#search").value = "";
    $("#filter-discount").value = "0";
    paintChips();
    paintControls();
    paintList();
  });
  window.addEventListener("hashchange", paintRoute);
}

// A filtered view can be shared as a link: #/?category=Tech&minDiscount=40
// reads the filters back into state when the page opens.
function stateFromUrl() {
  const hash = location.hash || "";
  const qi = hash.indexOf("?");
  if (qi === -1) return;
  const p = new URLSearchParams(hash.slice(qi + 1));
  const cat = p.get("category");
  if (cat && CATEGORIES.includes(cat)) state.category = cat;
  const store = p.get("store");
  if (store && (store === "All" || storeNames().includes(store))) state.store = store;
  const minD = Number(p.get("minDiscount"));
  if (Number.isFinite(minD) && minD >= 0 && minD <= 90) state.minDiscount = minD;
  const ver = p.get("verdict");
  if (ver && ["all", "true-low", "strong", "routine", "inflated"].includes(ver)) {
    state.verdict = ver;
  }
  const sort = p.get("sort");
  if (sort && SORT_OPTIONS[sort]) state.sort = sort;
  if (p.get("endingToday") === "1") state.endingToday = true;
  if (p.get("under50") === "1") state.under50 = true;
  const q = p.get("q");
  if (q) state.query = q;
}

function boot() {
  stateFromUrl();
  paintStats();
  paintChips();
  paintControls();
  $("#search").value = state.query;
  $("#filter-discount").value = String(state.minDiscount);
  wireEvents();
  paintRoute();
}

boot();
