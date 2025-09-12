// ---- Detail page logic with local star ratings ----
document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(location.search);
  const id = Number(params.get("id"));
  const t = getItemById(id);
  if (!t) {
    document.getElementById("detail").innerHTML =
      '<p class="text-secondary">Not found.</p>';
    return;
  }

  const el = document.getElementById("detail");
  el.innerHTML = `
      <div class="col-12 col-md-4">
        <img src="${t.poster}" class="poster w-100" alt="${t.title}">
        <div class="mt-3 d-flex flex-wrap gap-1">${t.services
          .map(platformBadge)
          .join("")}</div>
        ${watchBtnHTML(t.id)}
      </div>

      <div class="col-12 col-md-8">
        <h2 class="h4">${t.title} (${t.year})</h2>
        <div class="small text-secondary mb-2">
          ${t.type === "movie" ? "Movie" : "Series"} • ${t.duration} • ${
    t.genre
  } • ⭐
          <span id="avgRating">${Number(t.rating ?? 7).toFixed(1)}</span>
        </div>

        <p>${t.plot}</p>
        <div class="row small g-2">
          <div class="col-12 col-md-6"><strong>Cast:</strong> ${t.cast.join(
            ", "
          )}</div>
          <div class="col-12 col-md-6"><strong>Director:</strong> ${
            t.director
          }</div>
        </div>

        <hr />

        <!-- Ratings block -->
        <div class="mb-3">
          <h6 class="mb-2">Ratings</h6>

          <div id="ratingStars" class="d-inline-flex align-items-center gap-1 me-3" aria-label="Rate">
            ${[1, 2, 3, 4, 5]
              .map(
                (n) => `
              <button type="button" class="btn btn-link p-0 star-btn" data-star="${n}" aria-label="${n} star">
                <i class="bi bi-star fs-4"></i>
              </button>
            `
              )
              .join("")}
          </div>

          <span class="small">
            Your rating: <strong><span id="yourRating">–</span></strong>
            <span class="text-secondary"> · Community (demo): </span>
            <strong><span id="communityAvg">${Number(t.rating ?? 7).toFixed(
              1
            )}</span></strong>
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

      const frame = document.getElementById('trailerFrame');
const embed = normalizeTrailer(t.trailer);
frame.src = embed || '';


  // Recommendations (same-genre, up to 8)
  const recs = DATA.filter((x) => x.genre === t.genre && x.id !== t.id).slice(
    0,
    8
  );
  document.getElementById("recs").innerHTML = recs
    .map(
      (r) => `
      <div class="col-6 col-md-3">
        <div class="card h-100">
          <a href="detail.html?id=${
            r.id
          }" class="text-decoration-none text-reset">
            <img src="${r.poster}" class="card-img-top poster" alt="${r.title}">
          </a>
          <div class="card-body p-2">
            <div class="small fw-semibold truncate-2">${r.title}</div>
            <div class="text-secondary small">${r.year} • ⭐ ${r.rating}</div>
          </div>
          <div class="card-footer p-2 d-flex justify-content-between">
            <a class="btn btn-outline-secondary btn-sm" href="detail.html?id=${
              r.id
            }">View</a>
            ${watchBtnHTML(r.id)}
          </div>
        </div>
      </div>`
    )
    .join("");

  // ------- Star rating (localStorage demo) -------
  const SEED_COUNT = 50; // pretend there are 50 community votes
  const baseAvg = Number(t.rating) || 7; // seed from DATA.rating
  const keyUser = `rate_user_${t.id}`; // store user's 1..5
  const $ = (id) => document.getElementById(id);

  const starsWrap = $("ratingStars");
  const yourEl = $("yourRating");
  const avgEl = $("communityAvg");
  const cntEl = $("communityCount");
  const globalAvgEl = $("avgRating");

  let your = Number(localStorage.getItem(keyUser) || 0);

  function paintStars(temp = 0) {
    const val = temp || your;
    starsWrap.querySelectorAll(".star-btn i").forEach((icon, idx) => {
      const on = idx < val;
      icon.classList.toggle("bi-star-fill", on);
      icon.classList.toggle("bi-star", !on);
    });
    yourEl.textContent = your ? `${your}/5` : "–";
  }

  function computeDemoAverage() {
    const user10 = your ? your * 2 : 0; // convert 5-star scale to 10
    const count = SEED_COUNT + (your ? 1 : 0);
    const avg10 = (SEED_COUNT * baseAvg + user10) / (count || 1);
    return { avg10, count };
  }

  function updateAverages() {
    const { avg10, count } = computeDemoAverage();
    avgEl.textContent = avg10.toFixed(1);
    cntEl.textContent = String(count);
    globalAvgEl.textContent = avg10.toFixed(1);
  }

  // Initial paint
  paintStars();
  updateAverages();

  // Interactions
  starsWrap.addEventListener("click", (e) => {
    const btn = e.target.closest(".star-btn");
    if (!btn) return;
    const val = Number(btn.getAttribute("data-star"));
    if (!Number.isFinite(val)) return;
    your = val;
    localStorage.setItem(keyUser, String(your));
    paintStars();
    updateAverages();
    toast("Thanks for rating!");
  });
  starsWrap.addEventListener("mousemove", (e) => {
    const btn = e.target.closest(".star-btn");
    paintStars(btn ? Number(btn.getAttribute("data-star")) : 0);
  });
  starsWrap.addEventListener("mouseleave", () => paintStars(0));
});
