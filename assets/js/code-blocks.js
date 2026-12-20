// Language label and copy button on code blocks in docs (#mainArticle) and [data-code-root] pages.
function initCodeBlocks() {
  var L = window.codeLabels || { copy: 'Copy', copied: 'Copied', label: 'Copy code' };
  document.querySelectorAll('#mainArticle pre > code, [data-code-root] pre > code').forEach(function(code) {
    var pre = code.parentElement;
    if (pre.querySelector('.code-header')) return;
    var lang = '';
    code.classList.forEach(function(c) {
      if (c.startsWith('language-')) lang = c.replace('language-', '');
    });
    if (lang === 'html' && code.closest('[class*="=html"]')) return;
    var header = document.createElement('div');
    header.className = 'code-header';
    header.innerHTML = '<span class="code-lang" data-lang="' + (lang || 'text') + '">' + (lang || 'text') + '</span>' +
      '<button type="button" class="code-copy" aria-label="' + L.label + '"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg><span>' + L.copy + '</span></button>';
    header.querySelector('.code-copy').addEventListener('click', function() {
      var btn = this;
      navigator.clipboard.writeText(code.textContent).then(function() {
        btn.classList.add('copied');
        btn.querySelector('span').textContent = L.copied;
        setTimeout(function() {
          btn.classList.remove('copied');
          btn.querySelector('span').textContent = L.copy;
        }, 2000);
      });
    });
    pre.insertBefore(header, code);
  });
}

if (document.querySelector('[data-code-root]')) document.addEventListener('DOMContentLoaded', () => { window.hljs?.highlightAll(); initCodeBlocks(); });
