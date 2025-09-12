import './shell.js';            
import './ui/toast.js';
import './ui/cards.js';

const page = document.body.dataset.page;
const routes = {
  home: () => import('./home.js'),
  catalog: () => import('./catalog.js'),
  watchlist: () => import('./watchlist.js'),
  admin: () => import('./admin.js'),
  detail: () => import('./detail.js'),
};
if (routes[page]) routes[page]();
