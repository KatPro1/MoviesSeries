// assets/js/catalog.js
import { card } from './ui/cards.js';
import { SERVICES, GENRES } from './core/constants.js'; // optional if you want to generate options
import { DATA } from './data.js';
// state
const state = { page: 1, perPage: 10, filtered: [], q: '' };

const $  = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => [...root.querySelectorAll(sel)];

// helpers
function getCheckedValues(selector){
  return $$(selector).filter(i => i.checked).map(i => i.value);
}
function setDdLabel(btnId, base, count){
  const btn = document.getElementById(btnId);
  if (btn) btn.textContent = count ? `${base} (${count})` : `${base} (All)`;
}

// collect filters
function collect(){
  const q = ($('#navSearch')?.value || '').trim().toLowerCase();
  return {
    q,
    type: $('#typeSel')?.value || '',
    year: $('#yearSel')?.value || '',
    min: Number($('#ratingSel')?.value || 0),
    genres: getCheckedValues('.genre-opt'),
    services: getCheckedValues('.svc-opt'),
  };
}

function filterData(){
  const f = collect();
  state.q = f.q;
  return DATA.filter(t => {
    const matchType = !f.type || t.type === f.type;
    const matchYear = !f.year || String(t.year) === f.year;
    const matchRating = t.rating >= f.min;
    const matchGenres = (f.genres.length===0) || f.genres.includes(t.genre);
    const matchServices = (f.services.length===0) || f.services.some(s => t.services.includes(s));
    const qHit = !f.q || t.title.toLowerCase().includes(f.q) || t.genre.toLowerCase().includes(f.q);
    return matchType && matchYear && matchRating && matchGenres && matchServices && qHit;
  });
}

function paginate(arr, page, per){
  const total = arr.length;
  const pages = Math.max(1, Math.ceil(total/per));
  const p = Math.min(Math.max(1, page), pages);
  const slice = arr.slice((p-1)*per, (p-1)*per + per);
  return { slice, page: p, pages, total };
}

function renderGrid(items){ $('#grid').innerHTML = items.map(card).join(''); }
function renderEmpty(show){ $('#emptyState').classList.toggle('d-none', !show); }
function renderCount(n){ $('#resultCount').textContent = n; }

function renderPager(pages, page){
  const pager = $('#pager');
  if (pages <= 1){ pager.innerHTML = ''; return; }
  const btn = (label, target, disabled=false, active=false, aria='') => `
    <li class="page-item ${disabled?'disabled':''} ${active?'active':''}">
      <button type="button" class="page-link" data-page="${target}" ${aria} ${disabled?'disabled':''}>
        ${label}
      </button>
    </li>`;
  let html = '';
  html += btn('Previous', page-1, page===1, false, 'aria-label="Previous"');
  const windowSize = 5;
  const start = Math.max(1, page - Math.floor(windowSize/2));
  const end = Math.min(pages, start + windowSize - 1);
  const realStart = Math.max(1, Math.min(start, pages - windowSize + 1));
  if (realStart > 1){
    html += btn('1', 1, false, page===1, page===1?'aria-current="page"':'');
    html += `<li class="page-item disabled"><span class="page-link">…</span></li>`;
  }
  for (let p = realStart; p <= end; p++){
    html += btn(String(p), p, false, p===page, p===page?'aria-current="page"':'');
  }
  if (end < pages){
    html += `<li class="page-item disabled"><span class="page-link">…</span></li>`;
    html += btn(String(pages), pages, false, p===pages, p===pages?'aria-current="page"':'');
  }
  html += btn('Next', page+1, page===pages, false, 'aria-label="Next"');
  pager.innerHTML = html;
}

function goTo(targetPage){
  const { slice, page, pages, total } = paginate(state.filtered, targetPage, state.perPage);
  state.page = page;
  renderGrid(slice);
  renderPager(pages, page);
  renderEmpty(total === 0);
  renderCount(total);
}

function applyFilters(){ state.filtered = filterData(); goTo(1); }
export function rerenderCatalog(){ goTo(state.page); } // if other modules need it

// events
document.addEventListener('click', (e) => {
  const b = e.target.closest('#pager button.page-link');
  if (b){
    const li = b.closest('.page-item');
    if (li?.classList.contains('active') || li?.classList.contains('disabled')) return;
    const target = Number(b.dataset.page);
    if (Number.isFinite(target)) goTo(target);
  }

  if (e.target?.id === 'genreClear'){ e.preventDefault(); document.querySelectorAll('.genre-opt').forEach(i=>i.checked=false); setDdLabel('genreDd','Genres',0); }
  if (e.target?.id === 'genreApply'){ e.preventDefault(); const c = getCheckedValues('.genre-opt').length; setDdLabel('genreDd','Genres',c); applyFilters(); bootstrap.Dropdown.getOrCreateInstance(document.getElementById('genreDd')).hide(); }
  if (e.target?.id === 'svcClear'){ e.preventDefault(); document.querySelectorAll('.svc-opt').forEach(i=>i.checked=false); setDdLabel('svcDd','Services',0); }
  if (e.target?.id === 'svcApply'){ e.preventDefault(); const c = getCheckedValues('.svc-opt').length; setDdLabel('svcDd','Services',c); applyFilters(); bootstrap.Dropdown.getOrCreateInstance(document.getElementById('svcDd')).hide(); }
});

document.addEventListener('change', (e) => {
  if (e.target?.id === 'perPageSel'){
    const val = Number(e.target.value);
    state.perPage = [10,25,50].includes(val) ? val : 10;
    goTo(1);
  }
  if (e.target?.classList.contains('genre-opt')){
    setDdLabel('genreDd','Genres', getCheckedValues('.genre-opt').length);
  }
  if (e.target?.classList.contains('svc-opt')){
    setDdLabel('svcDd','Services', getCheckedValues('.svc-opt').length);
  }
});

// nav search from shell
window.addEventListener('nav:search', (e) => {
  const value = (e.detail || '').toLowerCase();
  const input = document.getElementById('navSearch');
  if (input) input.value = value;
  applyFilters();
});

// init
document.addEventListener('DOMContentLoaded', () => {
  const sel = document.getElementById('perPageSel');
  if (sel) sel.value = String(state.perPage);
  applyFilters();
});
