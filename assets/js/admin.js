function renderAdminTable(){
  const tbody = document.querySelector('#adminTable tbody');
  const rows = DATA.slice(0, 10).map(t => `
    <tr>
      <td>${t.title}</td><td>${t.type}</td><td>${t.year}</td><td>⭐ ${t.rating}</td>
      <td>${t.services.map(s=>`<span class='badge bg-secondary-subtle text-light me-1'>${s}</span>`).join('')}</td>
      <td class='text-end'>
        <a class='btn btn-outline-secondary btn-sm me-1' href='detail.html?id=${t.id}'><i class='bi bi-eye'></i></a>
        <button class='btn btn-outline-warning btn-sm me-1' onclick='toast("Edit (demo)")'><i class='bi bi-pencil-square'></i></button>
        <button class='btn btn-outline-danger btn-sm' onclick='toast("Deleted (demo)")'><i class='bi bi-trash'></i></button>
      </td>
    </tr>`).join('');
  tbody.innerHTML = rows;
}
document.addEventListener('DOMContentLoaded', renderAdminTable);

// Demo form submit
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('addForm');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    toast('Saved (demo)');
    form.reset();
  });
});

function filterTable(q){
  q = (q||'').toLowerCase();
  document.querySelectorAll('#adminTable tbody tr')
    .forEach(tr => tr.style.display = tr.textContent.toLowerCase().includes(q) ? '' : 'none');
}
