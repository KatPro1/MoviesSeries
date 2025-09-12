// assets/js/home.js
import { watchBtnHTML } from './ui/cards.js';
import { getWatchlist } from './core/state.js';
import { DATA } from './data.js';

function miniCard(t){
  return `
    <div class="mini-card">
      <a href="detail.html?id=${t.id}" class="text-decoration-none text-reset">
        <img src="${t.poster}" alt="${t.title}" loading="lazy">
      </a>
      <div class="d-flex align-items-center justify-content-between">
        <div class="mini-title">${t.title}</div>
        <div class="p-1">${watchBtnHTML(t.id)}</div>
      </div>
    </div>`;
}

function renderPortalCatalog(){
  const el = document.getElementById('portalCatalog');
  if (!el) return;
  const items = [...DATA]
    .sort((a,b)=> (b.year - a.year) || (b.rating - a.rating))
    .slice(0, 12);
  el.innerHTML = items.map(miniCard).join('');
}

function renderPortalWatchlist(){
  const el = document.getElementById('portalWatchlist');
  if (!el) return;
  const wl = getWatchlist();
  const items = DATA.filter(t => wl.has(t.id)).slice(0, 12);
  if (items.length === 0){
    el.innerHTML = `
      <div class="mini-card" style="grid-column:1/-1;text-align:center;padding:1rem;">
        <div class="text-secondary small">No saved titles yet.</div>
        <a class="btn btn-outline-light btn-sm mt-2" href="catalog.html">Browse Catalog</a>
      </div>`;
  } else {
    el.innerHTML = items.map(miniCard).join('');
  }
}

function renderPortalAdmin(){
  const el = document.getElementById('portalAdmin');
  if (!el) return;

  const total  = DATA.length;
  const movies = DATA.filter(t=>t.type==='movie').length;
  const series = DATA.filter(t=>t.type==='series').length;

  const stats = `
    <div class="mini-card" style="grid-column: span 3; display:flex; align-items:center; justify-content:space-around; padding:.75rem;">
      <div class="text-center"><div class="fw-bold">${total}</div><div class="text-secondary small">Total</div></div>
      <div class="text-center"><div class="fw-bold">${movies}</div><div class="text-secondary small">Movies</div></div>
      <div class="text-center"><div class="fw-bold">${series}</div><div class="text-secondary small">Series</div></div>
    </div>`;
  const latest = [...DATA]
    .sort((a,b)=> (b.year - a.year) || (b.id - a.id))
    .slice(0, 6)
    .map(miniCard)
    .join('');

  el.innerHTML = stats + latest;
}

document.addEventListener('DOMContentLoaded', () => {
  renderPortalCatalog();
  renderPortalWatchlist();
  renderPortalAdmin();
});

// keep Watchlist slide fresh
addEventListener('watchlist:changed', renderPortalWatchlist);
