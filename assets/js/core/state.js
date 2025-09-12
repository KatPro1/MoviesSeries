// assets/js/core/state.js
const WL_KEY = 'streamscout_watchlist';
let wl = new Set(JSON.parse(localStorage.getItem(WL_KEY) || '[]'));

export const isSaved = (id) => wl.has(id);
export function toggleSave(id){
  wl.has(id) ? wl.delete(id) : wl.add(id);
  localStorage.setItem(WL_KEY, JSON.stringify([...wl]));
  dispatchEvent(new CustomEvent('watchlist:changed', { detail:{ id }}));
  return wl.has(id);
}
export const getWatchlist = () => new Set(wl);
