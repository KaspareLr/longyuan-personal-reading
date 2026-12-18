(() => {
  const url = new URL('https://kasparelr.github.io/longyuan-reading-club-demo/home-v3/index.html', location.href);
  const content = document.querySelector('main');
  if (!content) return;

  function updateLinks() {
    content.querySelectorAll('a[href]').forEach(link => {
      if (link.href !== url.href) link.href = url.href;
    });
  }

  new MutationObserver(updateLinks).observe(content, { childList: true, subtree: true });
  updateLinks();

  window.addEventListener('click', event => {
    if (!content.contains(event.target) || event.target.closest('form,input,select,textarea')) return;
    if (event.target.closest('a[href]') && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) return;
    if (!event.target.closest('a,button,article,[role="button"]')) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    location.assign(url);
  }, true);
})();
