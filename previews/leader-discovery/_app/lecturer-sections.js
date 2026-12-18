(() => {
  const root = new URL('.', document.currentScript.src);
  const clubHome = new URL('https://kasparelr.github.io/longyuan-reading-club-demo/home-v3/index.html', root);
  const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);

  function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  }

  const dateLabel = new Intl.DateTimeFormat('zh-CN', {year:'numeric', month:'long', day:'numeric', timeZone:'Asia/Shanghai'});
  const arrow = '<i class="iconfont font_family icon-Arrow_Forward-2 lecturer-row-arrow" aria-hidden="true"></i>';
  const sampleClubs = [
    {name:'一期杂志共读', role:'领读示例', description:'选读一期杂志，带着一个问题记录观点和疑问。'},
    {name:'周末阅读小组', role:'领读示例', description:'每周挑一篇文章或一段播客，周末一起聊聊。'},
    {name:'日常观察读书会', role:'领读示例', description:'从一本书出发，交流各自在日常里留意到的细节。'},
  ];

  function clubCard({name, role, description}) {
    return `<li><a class="lecturer-club-card" href="${escape(clubHome.href)}"><div><span>${escape(role)}</span><h3>${escape(name)}</h3><p>${escape(description)}</p></div>${arrow}</a></li>`;
  }

  function sharedCard(item) {
    const href = new URL(item.href || 'feed.html', root);
    if (!['http:', 'https:'].includes(href.protocol)) return '';
    const cover = item.cover ? new URL(item.cover, root) : null;
    const image = cover && ['http:', 'https:'].includes(cover.protocol)
      ? `<img src="${escape(cover.href)}" alt="" loading="lazy">` : '';
    const date = new Date(item.sharedAt || NaN);
    const time = Number.isFinite(date.getTime())
      ? `<time datetime="${date.toISOString()}">${dateLabel.format(date)}</time>` : '<span>日期未记录</span>';
    const destination = item.clubName ? '分享至 ' + item.clubName : '分享目标未记录';
    return `<li><a class="lecturer-shared-card" href="${escape(href.href)}">${image}<div><div class="lecturer-share-meta"><span>${escape(item.format)}</span>${time}</div><h3>${escape(item.title)}</h3><p>${escape(item.summary)}</p><p class="lecturer-share-destination">${escape(destination)}</p></div>${arrow}</a></li>`;
  }

  function sampleActivities() {
    const issue = window.readingIssue;
    if (!issue) return '';
    const formats = {article:'文章', book:'图书', magazine:'期刊', podcast:'播客'};
    const destinations = ['南风窗读书会', '周末阅读小组', '日常观察读书会'];
    const dates = [18, 16, 16, 14, 12, 10];
    return issue.items.map((item,index) => sharedCard({
      format: '分享示例 · ' + formats[item.type],
      title: item.title,
      summary: item.intro,
      cover: item.cover,
      sharedAt: `2026-11-${dates[index] ?? 10}T12:00:00+08:00`,
      clubName: destinations[index % destinations.length],
      href: item.type === 'podcast' ? 'issue-podcast.html?from=feed' :
        'issue-detail.html?from=feed#/' + (item.type === 'book' ? 'book' : 'article') + '/issue-' + item.id,
    })).join('');
  }

  window.renderLecturerSections = function (id, { leadsClub = false, clubExample, ledClubs } = {}) {
    const configuration = read('club-demo:club-configuration', {});
    const ownsClub = configuration.ownerId === id;
    const shares = read('longyuan-home-pushed', []);
    const activities = (Array.isArray(shares) ? shares : [])
      .filter(item => item && item.sharedBy === id)
      .sort((a,b) => (Date.parse(b.sharedAt) || 0) - (Date.parse(a.sharedAt) || 0))
      .map(sharedCard).join('');
    const owned = ownsClub
      ? {name:configuration.title || '龙源读书会', role:'创建者', description:'查看每期共读、精选书刊和读书活动。'}
      : {name:clubExample || '一起读一本书', role:'共读示例', description:'从选书开始，按阅读进度安排讨论，记录书里的发现。'};
    const led = ledClubs || (leadsClub ? [
      {name:'南风窗读书会', role:'领读人', description:'围绕杂志选题一起阅读，从文章提出的问题出发交流。'},
      ...sampleClubs.slice(1),
    ] : sampleClubs);
    const section = (name, content, extraClass = '') =>
      `<section class="lecturer-section ${extraClass}"><h2>${name}</h2><ul class="lecturer-list">${content}</ul></section>`;
    return `<div class="lecturer-sections">${section('我的读书会', clubCard(owned))}${section('我领读的读书会', led.map(clubCard).join(''))}${section('动态', activities || sampleActivities(), 'lecturer-activity')}</div>`;
  };
})();
