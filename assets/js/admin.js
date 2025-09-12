// assets/js/admin.js
import { platformBadge } from './ui/cards.js';
import { toast } from './ui/toast.js';
import { DATA } from './data.js';

const $  = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => [...root.querySelectorAll(sel)];

function renderAdminTable(){
  const tbody = $('#adminTable tbody');
  if (!tbody) return;
  const items = [...DATA].sort((a,b)=> (b.year - a.year) || (b.id - a.id)).slice(0, 50);
  tbody.innerHTML = items.map(t => `
    <tr>
      <td>${t.title}</td>
      <td>${t.type}</td>
      <td>${t.year}</td>
      <td>⭐ ${Number(t.rating ?? 0).toFixed(1)}</td>
      <td>${(t.services || []).map(s => `<span class="badge bg-secondary-subtle text-light me-1">${s}</span>`).join('')}</td>
      <td class="text-end">
        <a class="btn btn-outline-secondary btn-sm me-1" href="detail.html?id=${t.id}" title="View"><i class="bi bi-eye"></i></a>
        <button class="btn btn-outline-warning btn-sm me-1" type="button" title="Edit (demo)" onclick="void 0;">${/* demo only */''}<i class="bi bi-pencil-square"></i></button>
        <button class="btn btn-outline-danger btn-sm" type="button" title="Delete (demo)" onclick="void 0;"><i class="bi bi-trash"></i></button>
      </td>
    </tr>`).join('');
}

function filterTable(q){
  const needle = (q||'').toLowerCase();
  $$('#adminTable tbody tr').forEach(tr => {
    tr.style.display = tr.textContent.toLowerCase().includes(needle) ? '' : 'none';
  });
}

// expose filterTable for the input’s oninput (or wire below)
window.filterTable = filterTable;

function handleSubmit(e){
  e.preventDefault();
  const form = e.currentTarget;
  const fd = new FormData(form);

  const title = fd.get('title')?.toString().trim();
  if (!title) { toast('Title is required'); return; }

  const original = fd.get('original')?.toString().trim() || title;
  const type = (fd.get('type') || 'Movie').toString().toLowerCase(); // movie | series
  const year = Number(fd.get('year') || new Date().getFullYear());
  const duration = fd.get('duration')?.toString().trim() || (type==='movie' ? '1h 40m' : 'S1');
  const rating = Math.max(0, Math.min(10, Number(fd.get('rating') || 7.5)));

  // genre: multiple select, keep first as primary; also store full array for later
  const genreSel = form.querySelector('select[name="genre"]');
  const genres = Array.from(genreSel?.selectedOptions || []).map(o => o.value);
  const genre  = genres[0] || 'Drama';

  const plot = fd.get('plot')?.toString().trim() || 'No plot (demo).';
  const cast = (fd.get('cast')?.toString() || '').split(',').map(s=>s.trim()).filter(Boolean);
  const director = fd.get('director')?.toString().trim() || 'Unknown';
  const poster = fd.get('poster')?.toString().trim() || 'https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?q=80&w=800&auto=format&fit=crop';
  const trailer = fd.get('trailer')?.toString().trim() || 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';

  const services = Array.from(form.querySelectorAll('input[name="svc"]:checked')).map(i => i.value);

  const maxId = DATA.reduce((m,t)=>Math.max(m,t.id), 0);
  const item = { id: maxId+1, type, title, original, year, duration, rating, genre, genres, plot, cast, director, services, poster, trailer };

  DATA.unshift(item);
  toast('Saved (demo)');
  form.reset();
  renderAdminTable();
}

document.addEventListener('DOMContentLoaded', () => {
  renderAdminTable();
  const form = document.getElementById('addForm');
  if (form) form.addEventListener('submit', handleSubmit);
});
