// ============================================================================
// "Clean Tabs" navigation: builds a top bar (department tabs + a row of page
// tabs) from the app's existing menu, so access rules that hide menu items
// also hide the matching tabs. The old sidebar stays in the page, hidden, as
// the single source of truth for what each person can open.
// ============================================================================
(function () {
  'use strict';

  // Top-level tabs, in order. A group is a sidebar section; single views stand alone.
  const TOP = [
    { id: 'home', label: 'Home', views: ['home'] },
    { id: 'sales', label: 'Sales', sec: 'sales' },
    { id: 'operations', label: 'Operations', sec: 'operations' },
    { id: 'qa', label: 'Quality', sec: 'qa' },
    { id: 'estimates', label: 'Estimates', sec: 'estimates' },
    { id: 'todos', label: 'Action Plans', views: ['todos'] },
    { id: 'reports', label: 'Reports', views: ['reports'] },
    { id: 'admin', label: 'Admin', views: ['admin'] },
  ];
  // Clearer, consistent page names, in the same order in every department
  const RENAME = { 'Rep Detail': 'People', 'Employee Detail': 'People', 'Data Entry': 'Enter data', 'Setup Templates': 'Setup', 'Branch Scorecard': 'Scorecard', 'Estimate Data': 'Data & KPIs' };
  const ORDER = ['Overview', 'Scorecard', 'People', 'Comparison', 'Enter data', 'Data & KPIs', 'Setup'];

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const visible = el => el && el.style.display !== 'none';

  // Read the sidebar: section → [{view, label}] (only items this person may open)
  function readMenu() {
    const groups = {}; let sec = '_top';
    document.querySelectorAll('#sidebar nav > *').forEach(el => {
      if (el.classList.contains('nav-section')) { sec = el.dataset.sec || sec; return; }
      if (!el.classList.contains('nav-item') || !visible(el)) return;
      const label = (el.textContent || '').trim();
      (groups[sec] = groups[sec] || []).push({ view: el.dataset.view, label: RENAME[label] || label });
    });
    Object.values(groups).forEach(list => list.sort((a, b) => (ORDER.indexOf(a.label) + 99) % 99 - (ORDER.indexOf(b.label) + 99) % 99));
    return groups;
  }
  function tabsFor(groups) {
    const allViews = new Set(Object.values(groups).flat().map(x => x.view));
    return TOP.map(t => ({ ...t, pages: t.sec ? (groups[t.sec] || []) : t.views.filter(v => allViews.has(v)).map(v => ({ view: v, label: t.label })) }))
      .filter(t => t.pages.length);
  }

  function render() {
    const bar = document.getElementById('topbar'); if (!bar) return;
    const tabs = tabsFor(readMenu());
    const cur = (typeof currentView === 'string' && currentView) || 'home';
    const active = tabs.find(t => t.pages.some(p => p.view === cur)) || tabs[0];
    bar.querySelector('.tb-main').innerHTML = tabs.map(t =>
      `<button type="button" class="tb-tab${t === active ? ' on' : ''}" ${t === active ? 'aria-current="page"' : ''} data-go="${esc(t.pages[0].view)}">${esc(t.label)}</button>`).join('');
    const pages = active && active.sec && active.pages.length > 1 ? active.pages : [];
    bar.querySelector('.tb-pages').innerHTML = pages.length
      ? `<span class="tb-dept">${esc(active.label)}</span>` + pages.map(p => `<button type="button" class="tb-page${p.view === cur ? ' on' : ''}" data-go="${esc(p.view)}">${esc(p.label)}</button>`).join('')
      : '';
    const nm = document.getElementById('user-name'), rl = document.getElementById('user-role');
    bar.querySelector('.tb-who').innerHTML = `Built by <b>Darlyn Guzman Layna</b><br>Viewing as ${esc(nm ? nm.textContent : '')} · ${esc(rl ? rl.textContent : '')}`;
  }

  function build() {
    if (document.getElementById('topbar')) return;
    const bar = document.createElement('header');
    bar.id = 'topbar';
    bar.innerHTML = `<div class="tb-row">
        <div class="tb-brand"><img src="profile.png" alt="Darlyn Guzman Layna" title="Built by Darlyn Guzman Layna">
          <div><div class="tb-name">Team Performance</div><div class="tb-sub">SCORECARD</div></div></div>
        <nav class="tb-main" aria-label="Departments"></nav>
        <div class="tb-user"><div class="tb-who" style="text-align:right;line-height:1.35"></div><span class="tb-demo">DEMO</span></div>
      </div>
      <nav class="tb-pages" aria-label="Pages"></nav>`;
    bar.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) showView(b.dataset.go); });
    const main = document.getElementById('main');
    main.parentNode.insertBefore(bar, main);
    render();
  }

  // Keep the tabs in step with page changes and access changes
  const wrap = name => { const f = window[name]; if (typeof f !== 'function' || f._tabs) return; const w = function () { const r = f.apply(this, arguments); try { render(); } catch (_) {} return r; }; w._tabs = true; window[name] = w; };
  function start() { build(); wrap('showView'); wrap('applyAccessRestrictions'); new MutationObserver(render).observe(document.getElementById('user-role'), { childList: true, characterData: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
