// --- Catalog pagination + filters (clean, single-source) ---------------------

// STATE
const state = { page: 1, perPage: 10, filtered: [] };

// Tiny DOM helpers (no redeclare)
const qs = (sel, root = document) => root.querySelector(sel);
const qsa = (sel, root = document) => [...root.querySelectorAll(sel)];

// UI helpers (single definitions)
function setDdLabel(btnId, base, count) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  btn.textContent = count ? `${base} (${count})` : `${base} (All)`;
}
function getCheckedValues(selector) {
  return qsa(selector)
    .filter((i) => i.checked)
    .map((i) => i.value);
}
function showFilterMsg(show) {
  const box = qs("#filterMsg");
  if (!box) return;
  box.classList.toggle("d-none", !show);
}

// Treat "", "all", "any" as "no value"
function cleanSelectVal(v) {
  if (v == null) return "";
  v = String(v).trim();
  return v === "" || v.toLowerCase() === "all" || v.toLowerCase() === "any"
    ? ""
    : v;
}
// Safe number: returns NaN if empty/invalid (we handle that later)
function toNumberOrNaN(v) {
  const s = cleanSelectVal(v);
  return s === "" ? NaN : Number(s);
}

// DEFAULTS you can tweak
const DEFAULTS = {
  type: "movie", // 'movie' | 'series' | ''
  year: "", // '' for all
  min: 7, // 0..10
  genres: ["Action", "Drama"],
  services: ["Netflix", "Disney+"],
  query: "", // navbar search text
  perPage: 25, // 10 | 25 | 50
};

// Apply defaults into the form before first render
function setChecks(className, values) {
  const set = new Set(values);
  qsa(`.${className}`).forEach((i) => {
    i.checked = set.has(i.value);
  });
}
function applyDefaultFilters() {
  const typeSel = qs("#typeSel");
  const yearSel = qs("#yearSel");
  const ratingSel = qs("#ratingSel");
  const perSel = qs("#perPageSel");
  const navInput = qs("#navSearch");

  if (typeSel) typeSel.value = DEFAULTS.type || "";
  if (yearSel) yearSel.value = DEFAULTS.year || "";
  if (ratingSel) ratingSel.value = String(DEFAULTS.min ?? "") || "";
  if (perSel) perSel.value = String(DEFAULTS.perPage ?? 10);
  if (navInput) navInput.value = DEFAULTS.query || "";

  setChecks("genre-opt", DEFAULTS.genres || []);
  setChecks("svc-opt", DEFAULTS.services || []);

  setDdLabel("genreDd", "Genres", (DEFAULTS.genres || []).length);
  setDdLabel("svcDd", "Services", (DEFAULTS.services || []).length);
}

// Collect + filter
function collectFilters() {
  const qRaw = document.getElementById("navSearch")?.value || "";
  const q = qRaw.trim().toLowerCase();

  const type = cleanSelectVal(document.getElementById("typeSel")?.value);
  const year = cleanSelectVal(document.getElementById("yearSel")?.value);
  const minNum = toNumberOrNaN(document.getElementById("ratingSel")?.value); // NaN => no rating filter
  const genres = getCheckedValues(".genre-opt");
  const services = getCheckedValues(".svc-opt");

  return { q, type, year, min: minNum, genres, services };
}

function filterData() {
  const f = collectFilters();
  return DATA.filter((t) => {
    const matchType = !f.type || t.type === f.type;
    const matchGenres = f.genres.length === 0 || f.genres.includes(t.genre);
    const matchServices =
      f.services.length === 0 || f.services.some((s) => t.services.includes(s));
    const matchYear = !f.year || String(t.year) === f.year;
    const matchRating = Number.isNaN(f.min) ? true : t.rating >= f.min;
    const matchQuery =
      !f.q ||
      t.title.toLowerCase().includes(f.q) ||
      t.genre.toLowerCase().includes(f.q);
    return (
      matchType &&
      matchGenres &&
      matchServices &&
      matchYear &&
      matchRating &&
      matchQuery
    );
  });
}

// Pagination + render
function paginate(arr, page, per) {
  const total = arr.length;
  const pages = Math.max(1, Math.ceil(total / per));
  const clamped = Math.min(Math.max(1, page), pages);
  const start = (clamped - 1) * per;
  const slice = arr.slice(start, start + per);
  return { slice, page: clamped, pages, total };
}
function renderGrid(items) {
  qs("#grid").innerHTML = items.map(card).join("");
}
function renderEmpty(show) {
  qs("#emptyState").classList.toggle("d-none", !show);
}
function renderCount(total) {
  qs("#resultCount").textContent = total;
}
function renderPager(pages, page) {
  const pager = qs("#pager");
  if (!pager) return;
  if (pages <= 1) {
    pager.innerHTML = "";
    return;
  }

  const btn = (label, target, disabled = false, active = false, aria = "") => `
    <li class="page-item ${disabled ? "disabled" : ""} ${
    active ? "active" : ""
  }">
      <button type="button" class="page-link" data-page="${target}" ${aria} ${
    disabled ? "disabled" : ""
  }>${label}</button>
    </li>`;

  let html = "";
  html += btn("Previous", page - 1, page === 1, false, 'aria-label="Previous"');

  const windowSize = 5;
  const start = Math.max(1, page - Math.floor(windowSize / 2));
  const end = Math.min(pages, start + windowSize - 1);
  const realStart = Math.max(1, Math.min(start, pages - windowSize + 1));

  if (realStart > 1) {
    html += btn(
      "1",
      1,
      false,
      page === 1,
      page === 1 ? 'aria-current="page"' : ""
    );
    html += `<li class="page-item disabled"><span class="page-link">…</span></li>`;
  }
  for (let p = realStart; p <= end; p++) {
    html += btn(
      String(p),
      p,
      false,
      p === page,
      p === page ? 'aria-current="page"' : ""
    );
  }
  if (end < pages) {
    html += `<li class="page-item disabled"><span class="page-link">…</span></li>`;
    html += btn(
      String(pages),
      pages,
      false,
      page === pages,
      page === pages ? 'aria-current="page"' : ""
    );
  }
  html += btn("Next", page + 1, page === pages, false, 'aria-label="Next"');

  pager.innerHTML = html;
}
function goTo(targetPage) {
  const { slice, page, pages, total } = paginate(
    state.filtered,
    targetPage,
    state.perPage
  );
  state.page = page;
  renderGrid(slice);
  renderPager(pages, page);
  renderEmpty(total === 0);
  renderCount(total);
}

// Public API for other scripts (watchlist toggle etc.)
function applyFilters() {
  state.filtered = filterData();
  goTo(1);
}
function rerenderCatalog() {
  goTo(state.page);
}
window.rerenderCatalog = rerenderCatalog; // expose if others need it

// EVENTS (single set, no duplicates)
document.addEventListener("DOMContentLoaded", () => {
  // Toggle filter panel
  const btn = qs("#toggleFilters");
  const box = qs("#filterBox");
  if (btn && box) {
    // initial label based on visibility
    btn.textContent = box.classList.contains("d-none")
      ? "Filter einblenden"
      : "Filter ausblenden";
    btn.addEventListener("click", () => {
      const hidden = box.classList.toggle("d-none");
      btn.textContent = hidden ? "Filter einblenden" : "Filter ausblenden";
    });
  }

  // Apply defaults BEFORE first render
  applyDefaultFilters();

  // Per-page initial
  const sel = qs("#perPageSel");
  if (sel) sel.value = String(DEFAULTS.perPage ?? state.perPage);
  state.perPage = Number(sel?.value || state.perPage);

  // First render
  applyFilters();
});

// Pager clicks
document.addEventListener("click", (e) => {
  const b = e.target.closest("#pager button.page-link");
  if (!b) return;
  const li = b.closest(".page-item");
  if (li?.classList.contains("active") || li?.classList.contains("disabled"))
    return;
  const target = Number(b.dataset.page);
  if (!Number.isFinite(target)) return;
  e.preventDefault();
  goTo(target);
});

// Per-page selector
document.addEventListener("change", (e) => {
  if (e.target && e.target.id === "perPageSel") {
    const val = Number(e.target.value);
    state.perPage = [10, 25, 50].includes(val) ? val : 10;
    goTo(1);
  }
});

// Genres: clear/apply + live count
document.addEventListener("click", (e) => {
  if (e.target?.id === "genreClear") {
    e.preventDefault();
    qsa(".genre-opt").forEach((i) => (i.checked = false));
    setDdLabel("genreDd", "Genres", 0);
  }
  if (e.target?.id === "genreApply") {
    e.preventDefault();
    const count = getCheckedValues(".genre-opt").length;
    setDdLabel("genreDd", "Genres", count);
    applyFilters();
    bootstrap.Dropdown.getOrCreateInstance(
      document.getElementById("genreDd")
    ).hide();
  }
});
document.addEventListener("change", (e) => {
  if (e.target?.classList.contains("genre-opt")) {
    setDdLabel("genreDd", "Genres", getCheckedValues(".genre-opt").length);
  }
});

// Services: clear/apply + live count
document.addEventListener("click", (e) => {
  if (e.target?.id === "svcClear") {
    e.preventDefault();
    qsa(".svc-opt").forEach((i) => (i.checked = false));
    setDdLabel("svcDd", "Services", 0);
  }
  if (e.target?.id === "svcApply") {
    e.preventDefault();
    const count = getCheckedValues(".svc-opt").length;
    setDdLabel("svcDd", "Services", count);
    applyFilters();
    bootstrap.Dropdown.getOrCreateInstance(
      document.getElementById("svcDd")
    ).hide();
  }
});
document.addEventListener("change", (e) => {
  if (e.target?.classList.contains("svc-opt")) {
    setDdLabel("svcDd", "Services", getCheckedValues(".svc-opt").length);
  }
});

// Validation for "Apply" + navbar search
function hasAnyFilterSelected() {
  const q = (document.getElementById("navSearch")?.value || "").trim();
  const type = cleanSelectVal(document.getElementById("typeSel")?.value);
  const year = cleanSelectVal(document.getElementById("yearSel")?.value);
  const minRaw = cleanSelectVal(document.getElementById("ratingSel")?.value);
  const genres = getCheckedValues(".genre-opt");
  const services = getCheckedValues(".svc-opt");

  // At least one real filter?
  return Boolean(
    q ||
      type ||
      year ||
      minRaw !== "" || // only counts if not "Any"/empty
      genres.length > 0 ||
      services.length > 0
  );
}

document.addEventListener("click", (e) => {
  if (e.target?.id === "filterApply") {
    e.preventDefault();
    if (!hasAnyFilterSelected()) {
      showFilterMsg(true);
      return;
    }
    showFilterMsg(false);
    applyFilters();
  }
});

// Navbar search on catalog page
window.onNavSearch = function () {
  if (!hasAnyFilterSelected()) {
    // Optional: automatically open filter panel to show the message
    // qs('#filterBox')?.classList.remove('d-none');
    showFilterMsg(true);
    return;
  }
  showFilterMsg(false);
  applyFilters();
};

// Required: onload alert (exercise)
window.onload = function () {
  alert("Reminder: bereits gewählte Suchfilter über Session setzen");
};

// Hide message when user changes any real filter
document.addEventListener('change', (e) => {
  const t = e.target;
  if (!t) return;
  if (
    t.id === 'typeSel' ||
    t.id === 'yearSel' ||
    t.id === 'ratingSel' ||
    t.classList?.contains('genre-opt') ||
    t.classList?.contains('svc-opt')
  ){
    if (hasAnyFilterSelected()) showFilterMsg(false);
  }
});

// Hide message while typing in navbar search
document.addEventListener('input', (e) => {
  if (e.target?.id === 'navSearch'){
    if (hasAnyFilterSelected()) showFilterMsg(false);
  }
});

