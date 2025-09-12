const WL_KEY = 'streamscout_watchlist';
let watch = new Set(JSON.parse(localStorage.getItem(WL_KEY) || '[]'));

export function isSaved(id){ return watch.has(id); }
export function toggleSave(id){
  watch.has(id) ? watch.delete(id) : watch.add(id);
  localStorage.setItem(WL_KEY, JSON.stringify([...watch]));
  dispatchEvent(new CustomEvent('watchlist:changed', { detail:{ id }}));
  return isSaved(id);
}
export function getWatchlist(){ return new Set(watch); }
