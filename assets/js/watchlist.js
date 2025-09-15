// assets/js/watchlist.js

(function(){
  // query from navbar (when present on watchlist page)
  let WL_QUERY = '';

  // Let the navbar form trigger filtering on this page
  window.onNavSearch = function(){
    WL_QUERY = (document.getElementById('navSearch')?.value || '').trim().toLowerCase();
    renderWatchlist();
  };

  // Expose exactly this name — ui.js.toggleWatch() calls it if it exists
  window.renderWatchlist = function(){
    const grid  = document.getElementById('watchlistGrid');
    const empty = document.getElementById('watchlistEmpty');
    if (!grid || !empty) return;

    const items = (window.DATA || [])
      .filter(t => window.WATCHLIST?.has(t.id)) // <-- use the global Set from ui.js
      .filter(t => {
        if (!WL_QUERY) return true;
        const q = WL_QUERY;
        return t.title.toLowerCase().includes(q) || (t.genre || '').toLowerCase().includes(q);
      });

    grid.innerHTML = items.map(card).join('');  // `card()` is defined in ui.js
    empty.classList.toggle('d-none', items.length > 0);
  };

  document.addEventListener('DOMContentLoaded', window.renderWatchlist);
})();
