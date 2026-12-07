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
    if (reducedMotion.matches) return;

    const updates = [];
    for (const { batch, rows, edge, top, extent, ending, native } of stacks) {
      const bounds = batch.getBoundingClientRect();
      if (bounds.top >= innerHeight || bounds.bottom <= 0) continue;

      // The card positions come from normal layout, before stacking transforms.
      const boundary = ending ? ending.getBoundingClientRect().top - 16 : bounds.bottom;
      const anchor = Math.min(top, boundary - extent);
      const positions = rows.map((row, index) => {
        if (native) return { top: row.cards[0].node.getBoundingClientRect().top };
        const naturalTop = bounds.top + row.top;
        const shift = Math.max(0, anchor + index * edge - naturalTop);
        return { top: naturalTop + shift, shift };
      });

      let coverBottom = Infinity;
      for (let index = rows.length - 1; index >= 0; index--) {
        const row = rows[index];
        const position = positions[index];
        const next = positions[index + 1];
        const distance = next ? next.top - position.top : Infinity;
        const progress = Math.max(0, Math.min(1, (row.height - distance) / Math.max(1, row.height - edge)));
        const eased = progress * progress * (3 - 2 * progress);
        const scale = 1 - 0.12 * eased;
        const overlap = progress > 0;
        let shortestBottom = Infinity;

        for (const { node, height } of row.cards) {
          const bottom = position.top + height * scale;
          // A shorter covering card also masks the lower edge of earlier cards.
          const visibleBottom = overlap ? Math.min(bottom, coverBottom) : bottom;
          const crop = (bottom - visibleBottom) / scale;
          updates.push({ node, shift: position.shift, scale, crop });
          shortestBottom = Math.min(shortestBottom, visibleBottom);
        }
        coverBottom = shortestBottom;
      }
    }
    for (const { node, shift, scale, crop } of updates) {
      if (shift !== undefined) node.style.setProperty('--feed-stack-shift', `${shift}px`);
      node.style.setProperty('--feed-stack-scale', scale);
      node.style.setProperty('--feed-stack-clip', crop > 0 ? `inset(-32px -32px ${crop}px)` : 'none');
    }
  }

  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(updateStack);
  }

  function rebuild() {
    const batches = [...viewport.children].filter(batch => batch.matches('.daily-batch'));
    const layouts = batches.map(batch => {
      let deck = batch.querySelector(':scope > .feed-stack-deck');
      if (mobile.matches && !deck) {
        const cards = [...batch.children].filter(card => card.matches(cardSelector));
        if (cards.length) {
          deck = document.createElement('div');
          deck.className = 'feed-stack-deck';
          cards[0].before(deck);
          deck.append(...cards);
        }
      }
      if (!mobile.matches && deck) {
        deck.replaceWith(...deck.children);
        deck = null;
      }
      const cards = [...(deck || batch).children].filter(card => card.matches(cardSelector));
      batch.classList.remove('feed-stack-ready');
      cards.forEach(card => {
        card.classList.remove('feed-stack-card');
        card.style.removeProperty('--feed-stack-scale');
        card.style.removeProperty('--feed-stack-shift');
        card.style.removeProperty('--feed-stack-clip');
      });
      return { batch, cards, native: Boolean(deck) };
    });

    stacks = layouts.map(({ batch, cards, native }) => {
      // Desktop cards sharing a grid row stay aligned as the next row passes over them.
      const byTop = new Map();
      const batchTop = batch.getBoundingClientRect().top;
      for (const card of cards) {
        if (!card.getClientRects().length) continue;
        const top = card.getBoundingClientRect().top - batchTop;
        if (!byTop.has(top)) byTop.set(top, []);
        byTop.get(top).push(card);
      }

      const rows = [...byTop].map(([top, nodes]) => {
        const cards = nodes.map(node => ({ node, height: node.getBoundingClientRect().height }));
        return { top, cards, height: Math.max(...cards.map(card => card.height)) };
      });
      const style = getComputedStyle(batch);
      const edge = parseFloat(style.getPropertyValue('--feed-stack-edge'));
      const top = parseFloat(style.scrollMarginTop);
      const extents = rows.map((row, index) => row.height + index * edge);
      const ending = batch.querySelector(':scope > .feed-editorial-ending');
      const lastExtent = extents.at(-1) ?? 0;
      const extent = ending ? lastExtent : Math.max(0, ...extents);
      const tail = extent - lastExtent;
      return { batch, rows, tail, edge, top, extent, ending, native };
    });

    for (const { batch, rows, tail } of stacks) {
      rows.forEach((row, index) => row.cards.forEach(({ node: card }) => {
        card.style.setProperty('--feed-stack-row', index);
        card.classList.add('feed-stack-card');
      }));
      batch.style.setProperty('--feed-stack-tail', `${tail}px`);
      batch.classList.add('feed-stack-ready');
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
