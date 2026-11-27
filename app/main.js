// main.js — wires the finder together: filters, sorting, routing.
// The list re-renders from state on every change; the detail page is a
// hash route (#/deal/<id>) so a deal can be linked and shared.

import { CATEGORIES, CHECKED_DATE, DEALS, allStores } from "./deals.js";
import { discountPct, savings } from "./verdict.js";
import {
  SORTS,
  applyFilters,
  applySort,
  countsByCategory,
  defaultState,
} from "./filters.js";
import { dealDetailHtml, dealListHtml, escapeHtml, findDeal } from "./views.js";

const state = defaultState();
const $ = (sel) => document.querySelector(sel);

function money(n) {
  return "$" + n.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

function renderStats() {
  const trueLows = DEALS.filter((d) => d.verdict === "true-low").length;
  const totalSaved = DEALS.reduce((sum, d) => sum + savings(d), 0);
  const biggest = DEALS.reduce((best, d) =>
    discountPct(d) > discountPct(best) ? d : best, DEALS[0]);
  $("#stat-deals").textContent = String(DEALS.length);
  $("#stat-lows").textContent = String(trueLows);
  $("#stat-saved").textContent = money(Math.round(totalSaved));
  $("#stat-biggest").textContent = "−" + discountPct(biggest) + "%";
  $("#stat-checked").textContent = "Checked " + CHECKED_DATE;
}

function renderCategoryChips() {
  const counts = countsByCategory();
  $("#category-chips").innerHTML = CATEGORIES.map((cat) => {
    const count = cat === "All" ? DEALS.length : counts[cat] || 0;
    const active = state.category === cat ? " active" : "";
    return (
      '<button type="button" class="chip' +
      active +
      '" data-category="' +
      escapeHtml(cat) +
      '">' +
      escapeHtml(cat) +
      ' <span class="chip-count">' +
      count +
      "</span></button>"
    );
  }).join("");
}

function renderStoreOptions() {
  const select = $("#filter-store");
  const current = state.store;
  select.innerHTML =
    '<option value="All">All stores</option>' +
    allStores()
      .map(
        (s) =>
          '<option value="' +
          escapeHtml(s) +
          '"' +
          (s === current ? " selected" : "") +
          ">" +
          escapeHtml(s) +
          "</option>"
      )
      .join("");
}

function renderSortOptions() {
  const select = $("#filter-sort");
  select.innerHTML = Object.values(SORTS)
    .map(
      (s) =>
        '<option value="' +
        s.key +
        '"' +
        (s.key === state.sort ? " selected" : "") +
        ">" +
        escapeHtml(s.label) +
        "</option>"
    )
    .join("");
}

function renderVerdictOptions() {
  const select = $("#filter-verdict");
  const options = [
    ["all", "Any verdict"],
    ["true-low", "True low only"],
    ["strong", "Strong deal only"],
    ["routine", "Routine sale only"],
    ["inflated", "Inflated list only"],
  ];
  select.innerHTML = options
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
}

function renderList() {
  const filtered = applyFilters(DEALS, state);
  const sorted = applySort(filtered, state.sort);
  $("#result-count").textContent =
    sorted.length +
    (sorted.length === 1 ? " deal" : " deals") +
    (sorted.length < DEALS.length ? " of " + DEALS.length : "");
  $("#results").innerHTML = dealListHtml(sorted, DEALS);
}

function renderRoute() {
  const hash = location.hash || "#/";
  const match = hash.match(/^#\/deal\/([\w-]+)$/);
  const listView = $("#list-view");
  const detailView = $("#detail-view");
  if (match) {
    const deal = findDeal(match[1]);
    if (deal) {
      listView.hidden = true;
      detailView.hidden = false;
      detailView.innerHTML = dealDetailHtml(deal, DEALS);
      window.scrollTo(0, 0);
      return;
    }
  }
  detailView.hidden = true;
  listView.hidden = false;
  renderList();
}

function bindEvents() {
  $("#search").addEventListener("input", (e) => {
    state.query = e.target.value;
    renderList();
  });
  $("#category-chips").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-category]");
    if (!btn) return;
    state.category = btn.dataset.category;
    renderCategoryChips();
    renderList();
  });
  $("#filter-store").addEventListener("change", (e) => {
    state.store = e.target.value;
    renderList();
  });
  $("#filter-discount").addEventListener("change", (e) => {
    state.minDiscount = Number(e.target.value);
    renderList();
  });
  $("#filter-verdict").addEventListener("change", (e) => {
    state.verdict = e.target.value;
    renderList();
  });
  $("#filter-sort").addEventListener("change", (e) => {
    state.sort = e.target.value;
    renderList();
  });
  $("#clear-filters").addEventListener("click", () => {
    Object.assign(state, defaultState());
    $("#search").value = "";
    $("#filter-discount").value = "0";
    renderCategoryChips();
    renderStoreOptions();
    renderVerdictOptions();
    renderSortOptions();
    renderList();
  });
  window.addEventListener("hashchange", renderRoute);
}

function init() {
  readStateFromUrl();
  renderStats();
  renderCategoryChips();
  renderStoreOptions();
  renderVerdictOptions();
  renderSortOptions();
  $("#search").value = state.query;
  $("#filter-discount").value = String(state.minDiscount);
  bindEvents();
  renderRoute();
}

// A filtered view can be shared as a link: #/?category=Tech&minDiscount=40
// reads the filters back into state when the page opens.
function readStateFromUrl() {
  const hash = location.hash || "";
  const queryIndex = hash.indexOf("?");
  if (queryIndex === -1) return;
  const params = new URLSearchParams(hash.slice(queryIndex + 1));
  const category = params.get("category");
  if (category && CATEGORIES.includes(category)) state.category = category;
  const store = params.get("store");
  if (store && (store === "All" || allStores().includes(store))) state.store = store;
  const minDiscount = Number(params.get("minDiscount"));
  if (Number.isFinite(minDiscount) && minDiscount >= 0 && minDiscount <= 90) {
    state.minDiscount = minDiscount;
  }
  const verdict = params.get("verdict");
  if (verdict && ["all", "true-low", "strong", "routine", "inflated"].includes(verdict)) {
    state.verdict = verdict;
  }
  const sort = params.get("sort");
  if (sort && SORTS[sort]) state.sort = sort;
  const query = params.get("q");
  if (query) state.query = query;
}

init();
