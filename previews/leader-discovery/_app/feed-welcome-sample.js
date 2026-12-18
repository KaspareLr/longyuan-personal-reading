(() => {
  const reading = {
    spare: {
      type: '短文',
      title: '一段十分钟的空档，为什么很容易被刷掉？',
      excerpt: '坐下歇口气、等水烧开、睡前留一点空白。这些时间很短，屏幕就在手边，而重新决定做什么往往需要多一步。先回想昨天的一次空档，看看你原本想怎样度过它。',
      source: '领读原创示例 · 日常观察',
    },
    finish: {
      type: '方法卡',
      title: '事情做不完，今天怎么收尾？',
      excerpt: '把脑子里还挂着的事写下来，挑出今晚必须处理的一件，为明天的一件写好下一步，其余先放到清单里。收尾是知道从哪里继续。',
      source: '领读原创示例 · 收尾练习',
    },
    choose: {
      type: '随读',
      title: '有了半小时，怎么知道自己真正想做什么？',
      excerpt: '先想想你现在更需要安静、活动一下，还是重新拾起一件喜欢的事。回想最近一次做完后感觉不错的事，从里面挑一个今晚做得了的小版本。',
      source: '领读原创示例 · 自我观察',
    },
    ready: {
      type: '今晚试试',
      title: '给下一段空档提前留个选项',
      excerpt: '睡前把一本正在读的书翻到上次的位置，或者把散步要穿的鞋放到门边。等空档出现时，先做已经准备好的那一件，十分钟后再决定要不要继续。',
      source: '领读原创示例 · 十分钟练习',
    },
    review: {
      type: '今晚试试',
      title: '用一句话记下今晚的感受',
      excerpt: '不必打卡，也不用写满一页。只记一句：刚才做了什么，做完是更松弛、更有精神，还是有点累？明天可以据此决定要不要再给它留一点时间。',
      source: '领读原创示例 · 阅读后的行动',
    },
  };

  const editions = {
    scrolling: {
      title: '把下一段十分钟留给自己',
      cards: [
        ['spare', '你说有空时会顺手开始刷手机。先看看这种切换通常在哪个时刻发生。'],
        ['ready', '给下一次空档准备一个伸手就能开始的选项，临到那一刻更容易做决定。'],
        ['review', '只记一次空档过得怎样，看看替换后的那十分钟值不值得再留。'],
      ],
    },
    unfinished: {
      title: '给忙碌的一天画个句号',
      cards: [
        ['finish', '你还有事挂在心上。先为明天留好下一步，今晚才能安心停下来。'],
        ['choose', '收尾后看你还剩多少精力，再挑一件适合今晚的事。'],
        ['ready', '把刚挑好的那件事提前准备好，下次忙完时就能直接开始。'],
      ],
    },
    uncertain: {
      title: '先弄清自己想怎样过这半小时',
      cards: [
        ['choose', '你已经有了空闲时间。先从此刻的感受出发，找到一个你真的愿意试的选项。'],
        ['review', '刚试完时最容易辨认感受，留一句话给下次做选择的自己。'],
        ['finish', '如果试了一会儿仍想着待办，可以做一次简短收尾，再决定要不要继续。'],
      ],
    },
  };

  window.setupFeedWelcomeSample = function (welcome) {
    const example = welcome.querySelector('#first-edition');
    const buttons = [...example.querySelectorAll('[data-feed-sample]')];
    const edition = example.querySelector('#feed-sample-edition');
    const list = example.querySelector('#feed-sample-cards');
    const title = example.querySelector('#feed-sample-edition-title');
    const status = example.querySelector('#feed-sample-status');

    for (const button of buttons) {
      button.addEventListener('click', () => {
        if (button.getAttribute('aria-pressed') === 'true') return;
        const selection = editions[button.dataset.feedSample];
        for (const choice of buttons) {
          choice.setAttribute('aria-pressed', String(choice === button));
        }
        title.textContent = selection.title;
        list.innerHTML = selection.cards.map(([id, reason]) => {
          const item = reading[id];
          return `<li><article class="feed-sample-card">
            <span class="feed-sample-type">${item.type}</span>
            <h4>${item.title}</h4>
            <p>${item.excerpt}</p>
            <div class="feed-sample-reason"><strong>为什么选它？</strong><p>${reason}</p></div>
            <p class="feed-sample-source">${item.source}</p>
          </article></li>`;
        }).join('');
        edition.hidden = false;
        status.textContent = `已展示「${selection.title}」，共三张卡片。`;

        if (edition.getBoundingClientRect().top > window.innerHeight * .7) {
          edition.scrollIntoView({
            block: 'start',
            behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
          });
        }
      });
    }
  };
})();
