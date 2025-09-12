// --- Catalog pagination + filters (multi-select genres/services) -------------

const state = { page: 1, perPage: 10, filtered: [] };
const $ = (id) => document.getElementById(id);

function getMultiValues(selectEl){
  if (!selectEl) return [];
  return Array.from(selectEl.selectedOptions || []).map(o => o.value);
}

// Helpers to read checked values and update button labels
function getCheckedValues(selector){
  return Array.from(document.querySelectorAll(selector))
    .filter(i => i.checked)
    .map(i => i.value);
}
function setDdLabel(btnId, base, count){
  const btn = document.getElementById(btnId);
  if (!btn) return;
  btn.textContent = count ? `${base} (${count})` : `${base} (All)`;
}

function collectFilters(){
  const q = (document.getElementById('navSearch')?.value || '').trim().toLowerCase();
  return {
    q,
    type: document.getElementById('typeSel')?.value || '',
    // multiple:
    genres: getCheckedValues('.genre-opt'),
    services: getCheckedValues('.svc-opt'),
    year: document.getElementById('yearSel')?.value || '',
    min: Number(document.getElementById('ratingSel')?.value || 0),
  };
}

function filterData(){
  const f = collectFilters();
  return DATA.filter(t => {
    const matchType = !f.type || t.type === f.type;
    const matchGenres = (f.genres.length === 0) || f.genres.includes(t.genre);
    // if later you store multiple genres per title: use
    // const matchGenres = (f.genres.length===0) || f.genres.some(g => (t.genres || [t.genre]).includes(g));

    const matchServices = (f.services.length === 0) ||
                          f.services.some(svc => t.services.includes(svc));
    // if you want “must include ALL selected services”, switch to:
    // const matchServices = (f.services.length === 0) || f.services.every(svc => t.services.includes(svc));

    const matchYear = !f.year || String(t.year) === f.year;
    const matchRating = t.rating >= f.min;
    const matchQuery = !f.q ||
      t.title.toLowerCase().includes(f.q) ||
      t.genre.toLowerCase().includes(f.q);

    return matchType && matchGenres && matchServices && matchYear && matchRating && matchQuery;
  });
}


function paginate(arr, page, per){
  const total = arr.length;
  const pages = Math.max(1, Math.ceil(total / per));
  const clamped = Math.min(Math.max(1, page), pages);
  const start = (clamped - 1) * per;
  const slice = arr.slice(start, start + per);
  return { slice, page: clamped, pages, total };
}

function renderGrid(items){ $('grid').innerHTML = items.map(card).join(''); }
function renderEmpty(show){ $('emptyState').classList.toggle('d-none', !show); }
function renderCount(total){ $('resultCount').textContent = total; }

function renderPager(pages, page){
  const pager = $('pager');
  if (!pager) return;
  if (pages <= 1){ pager.innerHTML = ''; return; }

  const btn = (label, target, disabled=false, active=false, aria='') => `
    <li class="page-item ${disabled ? 'disabled' : ''} ${active ? 'active' : ''}">
      <button type="button" class="page-link" data-page="${target}" ${aria} ${disabled ? 'disabled' : ''}>${label}</button>
    </li>`;

  let html = '';
  html += btn('Previous', page - 1, page === 1, false, 'aria-label="Previous"');

  const windowSize = 5;
  const start = Math.max(1, page - Math.floor(windowSize/2));
  const end = Math.min(pages, start + windowSize - 1);
  const realStart = Math.max(1, Math.min(start, pages - windowSize + 1));

  if (realStart > 1){
    html += btn('1', 1, false, page===1, page===1 ? 'aria-current="page"' : '');
    html += `<li class="page-item disabled"><span class="page-link">…</span></li>`;
  }
  for (let p = realStart; p <= end; p++){
    html += btn(String(p), p, false, p===page, p===page ? 'aria-current="page"' : '');
  }
  if (end < pages){
    html += `<li class="page-item disabled"><span class="page-link">…</span></li>`;
    html += btn(String(pages), pages, false, page===pages, page===pages ? 'aria-current="page"' : '');
  }
  html += btn('Next', page + 1, page === pages, false, 'aria-label="Next"');

  pager.innerHTML = html;
}

// Central render (no scroll jump)
function goTo(targetPage){
  const { slice, page, pages, total } = paginate(state.filtered, targetPage, state.perPage);
  state.page = page;
  renderGrid(slice);
  renderPager(pages, page);
  renderEmpty(total === 0);
  renderCount(total);
}

function applyFilters(){ state.filtered = filterData(); goTo(1); }
function rerenderCatalog(){ goTo(state.page); }
window.onNavSearch = applyFilters;

// Pager clicks
document.addEventListener('click', (e) => {
  const b = e.target.closest('#pager button.page-link');
  if (!b) return;
  const li = b.closest('.page-item');
  if (li?.classList.contains('active') || li?.classList.contains('disabled')) return;
  const target = Number(b.dataset.page);
  if (!Number.isFinite(target)) return;
  e.preventDefault();
  goTo(target);
});

// Per-page selector unchanged (if you already added it)
document.addEventListener('change', (e) => {
  if (e.target && e.target.id === 'perPageSel') {
    const val = Number(e.target.value);
    state.perPage = [10,25,50].includes(val) ? val : 10;
    goTo(1);
  }
});

// Multi-select helpers (Clear / All)
document.addEventListener('click', (e) => {
  if (e.target?.id === 'genreClear'){ e.preventDefault(); [...$('genreSel').options].forEach(o=>o.selected=false); applyFilters(); }
  if (e.target?.id === 'genreAll'){ e.preventDefault(); [...$('genreSel').options].forEach(o=>o.selected=true); applyFilters(); }
  if (e.target?.id === 'svcClear'){ e.preventDefault();   [...$('svcSel').options].forEach(o=>o.selected=false); applyFilters(); }
  if (e.target?.id === 'svcAll'){ e.preventDefault();     [...$('svcSel').options].forEach(o=>o.selected=true); applyFilters(); }
});

// Init
document.addEventListener('DOMContentLoaded', () => {
  const sel = $('perPageSel'); if (sel) sel.value = String(state.perPage);
  applyFilters();
});

// Genres: clear/apply
document.addEventListener('click', (e) => {
  if (e.target?.id === 'genreClear') {
    e.preventDefault();
    document.querySelectorAll('.genre-opt').forEach(i => i.checked = false);
    setDdLabel('genreDd', 'Genres', 0);
  }
  if (e.target?.id === 'genreApply') {
    e.preventDefault();
    const count = getCheckedValues('.genre-opt').length;
    setDdLabel('genreDd', 'Genres', count);
    applyFilters();
    // close dropdown
    bootstrap.Dropdown.getOrCreateInstance(document.getElementById('genreDd')).hide();
  }
});

// Services: clear/apply
document.addEventListener('click', (e) => {
  if (e.target?.id === 'svcClear') {
    e.preventDefault();
    document.querySelectorAll('.svc-opt').forEach(i => i.checked = false);
    setDdLabel('svcDd', 'Services', 0);
  }
  if (e.target?.id === 'svcApply') {
    e.preventDefault();
    const count = getCheckedValues('.svc-opt').length;
    setDdLabel('svcDd', 'Services', count);
    applyFilters();
    bootstrap.Dropdown.getOrCreateInstance(document.getElementById('svcDd')).hide();
  }
});

document.addEventListener('change', (e) => {
  if (e.target?.classList.contains('genre-opt')) {
    setDdLabel('genreDd', 'Genres', getCheckedValues('.genre-opt').length);
  }
  if (e.target?.classList.contains('svc-opt')) {
    setDdLabel('svcDd', 'Services', getCheckedValues('.svc-opt').length);
  }
});

