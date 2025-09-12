// assets/js/shell.js
document.addEventListener('DOMContentLoaded', () => {
  const nav = document.getElementById('app-navbar');
  const foot = document.getElementById('app-footer');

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
          <form class="d-flex" role="search"
                onsubmit="event.preventDefault(); dispatchEvent(new CustomEvent('nav:search', { detail: document.getElementById('navSearch').value }));">
            <input id="navSearch" class="form-control form-control-sm me-2" type="search" placeholder="Search movies, series…">
            <button class="btn btn-outline-light btn-sm" type="submit">Search</button>
          </form>
        </div>
      </div>
    </nav>`;

  if (foot) foot.innerHTML = `
    <footer class="footer py-4 mt-4">
      <div class="container small text-secondary d-flex flex-column flex-md-row justify-content-between gap-2">
        <div>© 2025 StreamScout – Demo (static). Images: Unsplash.</div>
        <div class="text-md-end">Built with <span class="text-primary">Bootstrap 5</span>.</div>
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
});
