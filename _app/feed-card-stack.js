window.setupFeedCardStack = function (host) {
  const viewport = host.querySelector('.feed-day-viewport');
  if (!viewport) return;

  const mobile = matchMedia('(max-width:760px)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const cardSelector = '.v3-recommendation, .personal-podcast-entry';
  let stacks = [];
  let frame = 0;

  function updateStack() {
    frame = 0;
    if (!mobile.matches || reducedMotion.matches) return;

    const updates = [];
    for (const { batch, rows, edge } of stacks) {
      const bounds = batch.getBoundingClientRect();
      if (bounds.top >= innerHeight || bounds.bottom <= 0) continue;

      const tops = rows.map(({ node }) => node.getBoundingClientRect().top);

      let coverBottom = Infinity;
      for (let index = rows.length - 1; index >= 0; index--) {
        const { node, height } = rows[index];
        const distance = (tops[index + 1] ?? Infinity) - tops[index];
        const progress = Math.max(0, Math.min(1, (height - distance) / Math.max(1, height - edge)));
        const eased = progress * progress * (3 - 2 * progress);
        const scale = 1 - 0.12 * eased;
        const bottom = tops[index] + height * scale;
        // Mask the lower edge when a shorter card covers this one.
        const visibleBottom = progress > 0 ? Math.min(bottom, coverBottom) : bottom;
        updates.push({ node, scale, crop: (bottom - visibleBottom) / scale });
        coverBottom = visibleBottom;
      }
    }
    for (const { node, scale, crop } of updates) {
      node.style.setProperty('--feed-stack-scale', scale);
      node.style.setProperty('--feed-stack-clip', crop > 0 ? `inset(-32px -32px ${crop}px)` : 'none');
    }
  }

  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(updateStack);
  }

  function rebuild() {
    const batches = [...viewport.children].filter(batch => batch.matches('.daily-batch'));
    stacks = [];
    for (const batch of batches) {
      let deck = batch.querySelector(':scope > .feed-stack-deck');
      if (!mobile.matches) {
        if (deck) deck.replaceWith(...deck.children);
        continue;
      }
      if (!deck) {
        const cards = [...batch.children].filter(card => card.matches(cardSelector));
        if (!cards.length) continue;
        deck = document.createElement('div');
        deck.className = 'feed-stack-deck';
        cards[0].before(deck);
        deck.append(...cards);
      }

      const rows = [...deck.children].filter(node => node.getClientRects().length).map((node, index) => {
        const height = node.getBoundingClientRect().height / (parseFloat(getComputedStyle(node).scale) || 1);
        node.style.setProperty('--feed-stack-row', index);
        node.classList.add('feed-stack-card');
        return { node, height };
      });
      const edge = parseFloat(getComputedStyle(batch).getPropertyValue('--feed-stack-edge'));
      stacks.push({ batch, rows, edge });
    }
    cancelAnimationFrame(frame);
    updateStack();
  }

  new ResizeObserver(rebuild).observe(viewport);
  new MutationObserver(rebuild).observe(viewport, { childList: true });
  addEventListener('scroll', scheduleUpdate, { passive: true });
  addEventListener('resize', scheduleUpdate);
  mobile.addEventListener('change', rebuild);
  addEventListener('pageshow', scheduleUpdate);
  reducedMotion.addEventListener('change', rebuild);
  document.fonts.ready.then(rebuild);
  rebuild();
};
