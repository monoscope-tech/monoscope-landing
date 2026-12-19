document.querySelectorAll('.home [data-copy]').forEach(b => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(b.parentElement.querySelector('code').innerText.trim()); } catch { return; }
  const s = b.querySelector('[role=status]'); b.dataset.done = ''; s.textContent = b.dataset.copied;
  clearTimeout(b.t); b.t = setTimeout(() => { delete b.dataset.done; s.textContent = ''; }, 1500);
}));
