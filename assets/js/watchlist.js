// assets/js/watchlist.js
import { card } from './ui/cards.js';
import { getWatchlist } from './core/state.js';
import { DATA } from './data.js';

const $ = (sel, root=document) => root.querySelector(sel);

function render(){
  const grid = $('#watchlistGrid');
  const empty = $('#watchlistEmpty');
  if (!grid || !empty) return;

  const wl = getWatchlist();
  const items = DATA.filter(t => wl.has(t.id));

  grid.innerHTML = items.map(card).join('');
  empty.classList.toggle('d-none', items.length > 0);
}

document.addEventListener('DOMContentLoaded', render);
addEventListener('watchlist:changed', render);
