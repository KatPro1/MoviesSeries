// Mini card for slide previews
function miniCard(t){
  // uses watchBtnHTML from ui.js so icons are live
  return `
    <div class="mini-card">
      <a href="detail.html?id=${t.id}" class="text-decoration-none text-reset">
        <img src="${t.poster}" alt="${t.title}">
      </a>
      <div class="d-flex align-items-center justify-content-between">
        <div class="mini-title">${t.title}</div>
        <div class="p-1">${watchBtnHTML(t.id)}</div>
      </div>
    </div>`;
}

// Catalog slide: newest+highest rated, 6–12 items depending on screen
function renderPortalCatalog(){
  const target = document.getElementById('portalCatalog');
  if (!target) return;
  const items = [...DATA].sort((a,b)=> (b.year - a.year) || (b.rating - a.rating)).slice(0, 12);
  target.innerHTML = items.map(miniCard).join('');
}

// Watchlist slide: up to 12 saved; empty state if none
function renderPortalWatchlist(){
  const target = document.getElementById('portalWatchlist');
  if (!target) return;
  const saved = DATA.filter(t => WATCHLIST.has(t.id)).slice(0, 12);
  if (saved.length === 0){
    target.innerHTML = `
      <div class="mini-card" style="grid-column: 1 / -1; text-align:center; padding:1rem;">
        <div class="text-secondary small">No saved titles yet.</div>
        <a class="btn btn-outline-light btn-sm mt-2" href="catalog.html">Browse Catalog</a>
      </div>`;
  } else {
    target.innerHTML = saved.map(miniCard).join('');
  }
}

// Admin slide: quick stats + latest 6 items (as mini cards)
function renderPortalAdmin(){
  const target = document.getElementById('portalAdmin');
  if (!target) return;

  const total = DATA.length;
  const movies = DATA.filter(t=>t.type==='movie').length;
  const series = DATA.filter(t=>t.type==='series').length;

  const stats = `
    <div class="mini-card" style="grid-column: span 3; display:flex; align-items:center; justify-content:space-around; padding:.75rem;">
      <div class="text-center"><div class="fw-bold">${total}</div><div class="text-secondary small">Total</div></div>
      <div class="text-center"><div class="fw-bold">${movies}</div><div class="text-secondary small">Movies</div></div>
      <div class="text-center"><div class="fw-bold">${series}</div><div class="text-secondary small">Series</div></div>
    </div>`;

  const latest = [...DATA].sort((a,b)=> (b.year - a.year) || (b.id - a.id)).slice(0, 6).map(miniCard).join('');

  target.innerHTML = stats + latest;
}

// Re-render watchlist slide whenever the set changes
// (toggleWatch in ui.js already calls updateWatchUI(id); we add a hook here)
const _origToggleWatch = window.toggleWatch;
window.toggleWatch = function(id){
  _origToggleWatch(id);
  renderPortalWatchlist(); // keep slide in sync
};

// Init
document.addEventListener('DOMContentLoaded', () => {
  renderPortalCatalog();
  renderPortalWatchlist();
  renderPortalAdmin();
});
