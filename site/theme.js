/* Light and dark mode for every page. Loaded in <head>, so the page never flashes in the wrong colours.
   It follows the system until the visitor uses the switch; the choice is kept in this browser. */
(() => {
  const root = document.documentElement, system = matchMedia('(prefers-color-scheme: light)');
  const saved = () => { try { return localStorage.getItem('dex-theme'); } catch { return null; } };
  const set = t => {
    root.dataset.theme = t;
    const bar = document.querySelector('meta[name=theme-color]'); if (bar) bar.content = t === 'dark' ? '#1a1310' : '#f5ebe4';
    document.querySelectorAll('.theme-switch').forEach(b => { b.setAttribute('aria-label', t === 'dark' ? 'Use light mode' : 'Use dark mode'); b.title = b.getAttribute('aria-label'); });
  };
  const pick = () => set(['light', 'dark'].includes(saved()) ? saved() : system.matches ? 'light' : 'dark');
  pick();
  system.addEventListener('change', pick);
  addEventListener('storage', e => { if (e.key === 'dex-theme') pick(); });
  addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.theme-switch').forEach(b => {
      b.innerHTML = '<svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M2 12h2M20 12h2M4.900 19.100l1.400-1.400M17.700 6.300l1.400-1.400"/></svg><svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 13a9 9 0 1 1-10-10 7 7 0 0 0 10 10z"/></svg>';
      b.addEventListener('click', () => { const t = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('dex-theme', t); } catch { /* private window: only for this visit */ } set(t); });
    });
    pick();
  });
})();
