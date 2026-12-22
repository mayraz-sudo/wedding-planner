/*
 * Dark mode toggle. Pure display preference — stored in localStorage
 * directly (not through Repository/Adapter), since it's per-browser UI
 * state, not wedding-planning data that needs to sync between devices.
 */
const THEME_STORAGE_KEY = 'wedding-mairaz-theme';

function applyTheme(theme){
  document.documentElement.dataset.theme = theme;
  const btn = document.getElementById('themeToggleBtn');
  if(btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
}

(function initTheme(){
  let saved = null;
  try{ saved = localStorage.getItem(THEME_STORAGE_KEY); }catch(e){}
  applyTheme(saved === 'dark' ? 'dark' : 'light');
})();

document.getElementById('themeToggleBtn').addEventListener('click', ()=>{
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  try{ localStorage.setItem(THEME_STORAGE_KEY, next); }catch(e){}
});
