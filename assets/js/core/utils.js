export const $  = (sel, root=document) => root.querySelector(sel);
export const $$ = (sel, root=document) => [...root.querySelectorAll(sel)];

export function html(strings, ...vals){
  // tiny safe template helper if you want to build chunks
  return strings.reduce((acc, s, i) => acc + s + (vals[i] ?? ''), '');
}
