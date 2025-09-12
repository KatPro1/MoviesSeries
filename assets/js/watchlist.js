function renderWatchlist(){
  const items = DATA.filter(t => WATCHLIST.has(t.id));
  const grid = document.getElementById('watchlistGrid');
  const empty = document.getElementById('watchlistEmpty');
  grid.innerHTML = items.map(card).join('');
  empty.classList.toggle('d-none', items.length>0);
}
document.addEventListener('DOMContentLoaded', renderWatchlist);
