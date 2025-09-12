// assets/js/ui/cards.js
import { isSaved, toggleSave } from '../core/state.js';

export function platformBadge(name){
  const map = { 'Netflix':'danger','Prime Video':'primary','Disney+':'info','Apple TV+':'dark','Paramount+':'secondary','WOW':'warning','Joyn':'success' };
  const theme = map[name] || 'secondary';
  const contrast = theme==='dark' ? 'text-light' : '';
  return `<span class="badge bg-${theme} ${contrast} badge-platform">${name}</span>`;
}

export function watchBtnHTML(id){
  const saved = isSaved(id);
  return `
    <button class="btn ${saved?'btn-success':'btn-outline-light'} btn-sm watch-btn"
            type="button" data-watch="${id}" aria-pressed="${saved}">
      <i class="bi ${saved?'bi-bookmark-check-fill':'bi-bookmark'}"></i>
    </button>`;
}

export function card(t){
  return `
    <div class="col-6 col-md-4 col-lg-3">
      <div class="card h-100">
        <a href="detail.html?id=${t.id}" class="text-decoration-none text-reset">
          <img src="${t.poster}" alt="${t.title} poster" class="card-img-top poster" loading="lazy">
        </a>
        <div class="card-body">
          <h6 class="card-title mb-1">${t.title}</h6>
          <div class="text-secondary small mb-2">${t.type==='movie'?'Movie':'Series'} • ${t.year} • ${t.duration} • ⭐ ${t.rating}</div>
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

// Delegate clicks once for all pages
document.addEventListener('click', (e) => {
  const btn = e.target.closest('.watch-btn[data-watch]');
  if (!btn) return;
  const id = Number(btn.dataset.watch);
  const saved = toggleSave(id);
  btn.classList.toggle('btn-success', saved);
  btn.classList.toggle('btn-outline-light', !saved);
  const icon = btn.querySelector('i');
  icon.classList.toggle('bi-bookmark-check-fill', saved);
  icon.classList.toggle('bi-bookmark', !saved);
});
