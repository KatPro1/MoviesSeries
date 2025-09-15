// LocalStorage-backed watchlist
const WL_KEY = 'streamscout_watchlist';
function getWatchlist(){ try { return new Set(JSON.parse(localStorage.getItem(WL_KEY) || '[]')); } catch { return new Set(); } }
function saveWatchlist(set){ localStorage.setItem(WL_KEY, JSON.stringify(Array.from(set))); }
window.WATCHLIST = getWatchlist();

// Toast helper
function toast(msg){
  const el = document.getElementById('liveToast');
  if(!el){ alert(msg); return; }
  el.querySelector('.toast-body').textContent = msg;
  bootstrap.Toast.getOrCreateInstance(el, { delay:1500 }).show();
}

// Platform badge
function platformBadge(name){
  const map = { 'Netflix':'danger', 'Prime Video':'primary', 'Disney+':'info', 'Apple TV+':'dark', 'Paramount+':'secondary', 'WOW':'warning', 'Joyn':'success' };
  const theme = map[name] || 'secondary';
  const contrast = (theme==='dark')? 'text-light' : '';
  return `<span class="badge bg-${theme} ${contrast} badge-platform">${name}</span>`;
}

// Card HTML
function card(t){
  const saved = isSaved(t.id);
  return `
    <div class="col-6 col-md-4 col-lg-3">
      <div class="card h-100">
        <img src="${t.poster}" alt="${t.title} poster" class="card-img-top poster">
        <div class="card-body">
          <h6 class="card-title mb-1">${t.title}</h6>
          <div class="text-secondary small mb-2">${t.type === 'movie' ? 'Movie' : 'Series'} • ${t.year} • ${t.duration} • ⭐ ${t.rating}</div>
          <p class="card-text small truncate-2">${t.plot}</p>
          <div class="d-flex flex-wrap gap-1">${t.services.map(platformBadge).join('')}</div>
        </div>
        <div class="card-footer d-flex justify-content-between">
          <a class="btn btn-outline-secondary btn-sm" href="detail.html?id=${t.id}">Details</a>
          ${watchBtnHTML(t.id)}
        </div>
      </div>
    </div>`;
}


function toggleWatch(id){
  if (WATCHLIST.has(id)) WATCHLIST.delete(id); else WATCHLIST.add(id);
  saveWatchlist(WATCHLIST);
  updateWatchUI(id);               // <-- live update the buttons/icons

  // Re-render pages that depend on the set’s contents
  if (typeof renderWatchlist === 'function') renderWatchlist();
  if (typeof rerenderCatalog === 'function') {
    // No need to re-render whole catalog just for the icon,
    // but if your catalog depends on saved state elsewhere,
    // you can call rerenderCatalog() here. Otherwise skip.
    // rerenderCatalog();
  }

  toast(WATCHLIST.has(id) ? 'Saved to Watchlist' : 'Removed from Watchlist');
}

// Inject Navbar/Footer (keeps pages DRY)
function injectShell(){
  const nav = document.getElementById('app-navbar');
  const foot = document.getElementById('app-footer');

  // figure out the current file (works locally and on GitHub Pages)
  const path = location.pathname.toLowerCase();
  const file = path.split('/').pop() || 'index.html';
  const showSearch = (file === 'catalog.html' || file === 'watchlist.html');

  if (nav) nav.innerHTML = `
    <nav class="navbar navbar-expand-lg navbar-dark sticky-top" style="background:#0b0d12">
      <div class="container">
        <a class="navbar-brand fw-bold" href="index.html">
          <i class="bi bi-play-btn-fill me-1 text-primary"></i>
          <span class="brand-gradient">StreamScout</span>
        </a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#nav">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div id="nav" class="collapse navbar-collapse">
          <ul class="navbar-nav me-auto">
            <li class="nav-item"><a class="nav-link" href="catalog.html">Catalog</a></li>
            <li class="nav-item"><a class="nav-link" href="watchlist.html">Watchlist</a></li>
            <li class="nav-item"><a class="nav-link" href="admin.html">Admin</a></li>
          </ul>
          ${showSearch ? `
            <form class="d-flex" role="search"
                  onsubmit="event.preventDefault(); if (window.onNavSearch) onNavSearch();">
              <input id="navSearch" class="form-control form-control-sm me-2"
                     type="search" placeholder="Search movies, series…" aria-label="Search">
              <button class="btn btn-outline-light btn-sm" type="submit">Search</button>
            </form>` : ``}
        </div>
      </div>
    </nav>`;

  if (foot) foot.innerHTML = `
    <footer class="footer py-4 mt-4">
      <div class="container small text-secondary d-flex flex-column flex-md-row justify-content-between gap-2">
        <div>© 2025 StreamScout – Demo (static). Images: Unsplash.</div>
        <div class="text-md-end">Built by <span class="text-primary">KatPro</span>.</div>
      </div>
    </footer>
    <div class="position-fixed bottom-0 end-0 p-3" style="z-index:1080">
      <div id="liveToast" class="toast align-items-center text-bg-dark border-0">
        <div class="d-flex">
          <div class="toast-body">Done</div>
          <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
      </div>
    </div>`;
}
document.addEventListener('DOMContentLoaded', injectShell);


// Detail page helper
function getItemById(id){ return window.DATA.find(x => x.id === Number(id)); }

function isSaved(id){ return WATCHLIST.has(id); }

function watchBtnHTML(id){
  const saved = isSaved(id);
  return `
    <button class="btn ${saved ? 'btn-success' : 'btn-outline-light'} btn-sm watch-btn"
            type="button" data-watch="${id}" aria-pressed="${saved}">
      <i class="bi ${saved ? 'bi-bookmark-check-fill' : 'bi-bookmark'}"></i>
    </button>`;
}

function updateWatchUI(id){
  const saved = isSaved(id);
  document.querySelectorAll(`.watch-btn[data-watch="${id}"]`).forEach(btn => {
    btn.setAttribute('aria-pressed', saved);
    btn.classList.toggle('btn-success', saved);
    btn.classList.toggle('btn-outline-light', !saved);
    const icon = btn.querySelector('i');
    if (icon){
      icon.classList.toggle('bi-bookmark-check-fill', saved);
      icon.classList.toggle('bi-bookmark', !saved);
    }
  });
}

document.addEventListener('click', (e) => {
  const btn = e.target.closest('.watch-btn[data-watch]');
  if (!btn) return;
  const id = Number(btn.getAttribute('data-watch'));
  if (!Number.isFinite(id)) return;
  e.preventDefault();
  toggleWatch(id);
});

// Turn any YouTube link (watch/share/embed) into a cookie-less embed URL
function normalizeTrailer(url){
  try{
    const u = new URL(url);
    let id = '';
    if (u.hostname.includes('youtu.be')) id = u.pathname.slice(1);
    else if (u.hostname.includes('youtube.com') && u.searchParams.get('v')) id = u.searchParams.get('v');
    else if (u.pathname.startsWith('/embed/')) id = u.pathname.split('/').pop();
    if(!id) return null;
    // Privacy-enhanced mode + nice defaults
    return `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`;
  }catch{ return null; }
}



