// assets/js/detail.js
import { watchBtnHTML, platformBadge } from './ui/cards.js';
import { normalizeTrailer } from './core/youtube.js';
import { DATA } from './data.js';

const $ = (sel, root=document) => root.querySelector(sel);
function getItemById(id){ return window.DATA.find(x => x.id === Number(id)); }

document.addEventListener('DOMContentLoaded', () => {
  const id = Number(new URLSearchParams(location.search).get('id'));
  const t = getItemById(id);
  const wrap = $('#detail');
  if (!t){ wrap.innerHTML = '<p class="text-secondary">Not found.</p>'; return; }

  wrap.innerHTML = `
    <div class="col-12 col-md-4">
      <img src="${t.poster}" class="poster w-100" alt="${t.title}">
      <div class="mt-3 d-flex flex-wrap gap-1">${t.services.map(platformBadge).join('')}</div>
      ${watchBtnHTML(t.id)}
    </div>
    <div class="col-12 col-md-8">
      <h2 class="h4">${t.title} (${t.year})</h2>
      <div class="small text-secondary mb-2">${t.type==='movie'?'Movie':'Series'} • ${t.duration} • ${t.genre} • ⭐ <span id="avgRating">${Number(t.rating ?? 7).toFixed(1)}</span></div>
      <p>${t.plot}</p>
      <div class="row small g-2">
        <div class="col-12 col-md-6"><strong>Cast:</strong> ${t.cast.join(', ')}</div>
        <div class="col-12 col-md-6"><strong>Director:</strong> ${t.director}</div>
      </div>
      <hr />
      <div class="mb-3">
        <h6 class="mb-2">Ratings</h6>
        <div id="ratingStars" class="d-inline-flex align-items-center gap-1 me-3" aria-label="Rate">
          ${[1,2,3,4,5].map(n=>`<button type="button" class="btn btn-link p-0 star-btn" data-star="${n}" aria-label="${n} star"><i class="bi bi-star fs-4"></i></button>`).join('')}
        </div>
        <span class="small">
          Your rating: <strong><span id="yourRating">–</span></strong>
          <span class="text-secondary"> · Community (demo): </span>
          <strong><span id="communityAvg">${Number(t.rating ?? 7).toFixed(1)}</span></strong>
          <span class="text-secondary">(<span id="communityCount">50</span> votes)</span>
        </span>
      </div>
      <h6 class="mb-2">Trailer</h6>
      <div class="ratio ratio-16x9">
        <iframe id="trailerFrame" src="" title="Trailer" allowfullscreen
                referrerpolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"></iframe>
      </div>
    </div>`;

  // trailer
  const frame = $('#trailerFrame');
  frame.src = normalizeTrailer(t.trailer) || '';

  // recs
  const recs = DATA.filter(x=>x.genre===t.genre && x.id!==t.id).slice(0,8);
  $('#recs').innerHTML = recs.map(r => `
    <div class="col-6 col-md-3">
      <div class="card h-100">
        <a href="detail.html?id=${r.id}" class="text-decoration-none text-reset">
          <img src="${r.poster}" class="card-img-top poster" alt="${r.title}" loading="lazy">
        </a>
        <div class="card-body p-2">
          <div class="small fw-semibold truncate-2">${r.title}</div>
          <div class="text-secondary small">${r.year} • ⭐ ${r.rating}</div>
        </div>
        <div class="card-footer p-2 d-flex justify-content-between">
          <a class="btn btn-outline-secondary btn-sm" href="detail.html?id=${r.id}">View</a>
          ${watchBtnHTML(r.id)}
        </div>
      </div>
    </div>`).join('');

  // rating (local demo)
  const SEED_COUNT = 50;
  const baseAvg = Number(t.rating) || 7;
  const keyUser = `rate_user_${t.id}`;
  const starsWrap = $('#ratingStars');
  const yourEl = $('#yourRating');
  const avgEl  = $('#communityAvg');
  const cntEl  = $('#communityCount');
  const globalAvgEl = $('#avgRating');
  let your = Number(localStorage.getItem(keyUser) || 0);

  function paint(temp=0){
    const val = temp || your;
    starsWrap.querySelectorAll('.star-btn i').forEach((icon, i) => {
      const on = i < val;
      icon.classList.toggle('bi-star-fill', on);
      icon.classList.toggle('bi-star', !on);
    });
    yourEl.textContent = your ? `${your}/5` : '–';
  }
  function avg(){
    const user10 = your ? your*2 : 0;
    const count = SEED_COUNT + (your ? 1 : 0);
    const avg10 = (SEED_COUNT*baseAvg + user10) / (count || 1);
    return { avg10, count };
  }
  function update(){
    const { avg10, count } = avg();
    avgEl.textContent = avg10.toFixed(1);
    cntEl.textContent = String(count);
    globalAvgEl.textContent = avg10.toFixed(1);
  }
  paint(); update();

  starsWrap.addEventListener('click', (e) => {
    const b = e.target.closest('.star-btn'); if (!b) return;
    const v = Number(b.dataset.star); if (!Number.isFinite(v)) return;
    your = v; localStorage.setItem(keyUser, String(your));
    paint(); update();
  });
  starsWrap.addEventListener('mousemove', (e) => {
    const b = e.target.closest('.star-btn'); paint(b ? Number(b.dataset.star) : 0);
  });
  starsWrap.addEventListener('mouseleave', () => paint(0));
});
