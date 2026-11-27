// Client-side filtering for [data-filter] lists: a search box ([data-filter-q]) and toggle buttons
// ([data-filter-set=<attr>][data-value]) narrow [data-card] items; state is mirrored in the query string.
document.querySelectorAll('[data-filter]').forEach((root) => {
  const q = root.querySelector('[data-filter-q]');
  const buttons = [...root.querySelectorAll('[data-filter-set]')];
  const cards = [...root.querySelectorAll('[data-card]')];
  const state = Object.fromEntries(new URLSearchParams(location.search));
  if (q && state.q) q.value = state.q;

  const apply = () => {
    const term = (q?.value || '').trim().toLowerCase();
    const sets = {};
    buttons.forEach((b) => b.getAttribute('aria-pressed') === 'true' && b.dataset.value && (sets[b.dataset.filterSet] = b.dataset.value));
    let shown = 0;
    cards.forEach((c) => {
      const ok = (!term || term.split(/\s+/).every((t) => c.dataset.q.includes(t))) &&
        Object.entries(sets).every(([k, v]) => (c.dataset[k] || '').split(' ').includes(v));
      c.hidden = !ok;
      shown += ok;
    });
    root.querySelectorAll('[data-filter-group]').forEach((g) => (g.hidden = !g.querySelector('[data-card]:not([hidden])')));
    root.querySelectorAll('[data-filter-empty]').forEach((e) => (e.hidden = shown > 0));
    root.querySelectorAll('[data-filter-hide-when-active]').forEach((e) => (e.hidden = !!term || Object.keys(sets).length > 0));
    root.querySelectorAll('[data-filter-count]').forEach((e) => (e.textContent = shown));
    const params = new URLSearchParams({ ...sets, ...(term && { q: term }) });
    history.replaceState(null, '', [...params].length ? `?${params}` : location.pathname);
  };

  const press = (b) => buttons.filter((o) => o.dataset.filterSet === b.dataset.filterSet).forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
  buttons.forEach((b) => {
    if (state[b.dataset.filterSet] === b.dataset.value) press(b);
    b.addEventListener('click', () => { press(b); apply(); });
  });
  q?.addEventListener('input', apply);
  root.querySelector('[data-filter-reset]')?.addEventListener('click', () => {
    if (q) q.value = '';
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(!b.dataset.value)));
    apply();
  });
  apply();
});
document.querySelectorAll('.overflow-x-auto [aria-current="page"]').forEach((a) => a.parentElement.parentElement.parentElement.scrollTo({ left: a.offsetLeft - 16 }));
