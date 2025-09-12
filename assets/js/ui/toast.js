// assets/js/ui/toast.js
export function toast(msg){
  const el = document.getElementById('liveToast');
  if(!el){ alert(msg); return; }
  el.querySelector('.toast-body').textContent = msg;
  bootstrap.Toast.getOrCreateInstance(el, { delay:1500 }).show();
}
