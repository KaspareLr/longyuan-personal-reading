(async()=>{
 'use strict';
 await clubSession.ready;
 let state;
 try { state=JSON.parse(localStorage.getItem('longyuan-personal-initialize-v1'))?.state; } catch {}
 if(!clubSession.profile || !state || !localStorage.getItem('longyuan-personal-ready')){
  const welcome=document.querySelector('#feed-welcome');
  document.body.classList.add('feed-welcome-mode');
  document.querySelector('.intro').hidden=true;
  document.title='开始使用领读 · 信息流';
  welcome.hidden=false;
  window.setupFeedWelcomeSample(welcome);
  const tour=welcome.querySelector('.feed-tour-switch');
  const tourTabs=[...tour.querySelectorAll('[role="tab"]')];
  function selectTour(tab){
   for(const button of tourTabs){
    const selected=button===tab;
    button.setAttribute('aria-selected',String(selected));
    button.tabIndex=selected?0:-1;
    document.getElementById(button.getAttribute('aria-controls')).hidden=!selected;
   }
  }
  tour.addEventListener('click',event=>{
   const tab=event.target.closest('[role="tab"]');
   if(tab)selectTour(tab);
  });
  tour.addEventListener('keydown',event=>{
   const index=tourTabs.indexOf(event.target);
   if(index<0||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
   event.preventDefault();
   const next=event.key==='Home'?0:event.key==='End'?tourTabs.length-1:1-index;
   selectTour(tourTabs[next]);
   tourTabs[next].focus();
  });
  const tabs=document.querySelector('.discovery-tabs');
  if(tabs){
   document.body.classList.add('feed-nav-visible');
   tabs.inert=false;
   tabs.removeAttribute('aria-hidden');
  }
  if(clubSession.profile){
   welcome.querySelectorAll('[data-feed-welcome-action]').forEach(action=>{
    action.href='onboarding/initialize.html';
    action.textContent=state?'继续初始化':'开始初始化';
   });
  }
  return;
 }
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const tags=[...new Set([...(state.profile?.categories||[]),...(state.profile?.topics||[]),...(state.domains||[])])];document.querySelector('#feed-description').textContent=readingCopy.t('feed.todayDescription',{name:state.profile?.name?state.profile.name+'，':'',time:state.ops?.deliveryTime||'07:30'});const desktopCopy=document.createElement('span');desktopCopy.className='desktop-edition-copy';desktopCopy.textContent='往期阅读按日期保留。';document.querySelector('#feed-description').append(desktopCopy);for(const tag of tags){const n=document.createElement('span');n.textContent=tag;document.querySelector('#profile-tags').append(n)}
 const supported=story=>!!(story.audio&&story.resource?.cover||story.banner||['book','magazine','magazine-article'].includes(story.resource?.kind)&&story.resource?.cover);
 let pool=financeStories.filter(s=>supported(s)&&(state.ops?.formats||['文章','期刊','图书','播客']).includes(s.format));if(!pool.length)pool=financeStories.filter(supported);pool=[...pool].sort((a,b)=>{const score=s=>tags.reduce((n,t)=>n+Number(JSON.stringify([s.title,s.section,s.summary]).includes(t)),0);return score(b)-score(a)});
 const theme=window.personalTheme?{...personalTheme,historyStories:pool}:null,selected=theme?theme.select(state):pool.slice(0,Math.min(20,Math.max(4,state.ops?.dailyCount||7))),editions=personalDailyEditions(selected,state,theme).map(edition=>({...edition,stories:edition.stories.filter(supported)})).filter(edition=>edition.stories.length),host=document.querySelector('#personal-feed');sessionStorage.setItem('personal-feed-entries',JSON.stringify(editions.flatMap(x=>x.stories)));
 function route(s){if(s.href)return s.href;const i=financeStories.findIndex(x=>x.title===s.title);return s.audio?'podcast.html?finance='+i:s.resource?.kind==='book'?'portal.html#/book/personal-finance-book':'portal.html#/article/personal-'+i}
 const coverURL=path=>/^(?:assets\/issue-02\/|onboarding\/|https?:)/.test(path)?path:'onboarding/'+path;
 function renderEdition(edition){const batch=document.createElement('section');batch.className='daily-batch';batch.dataset.date=edition.date;const date=new Date(edition.date+'T12:00:00+08:00'),heading=document.createElement('header');heading.className='daily-edition-heading';const hasFeature=(edition.formats||['文章','播客','图书','期刊']).includes('图书'),contentCount=Math.min(edition.limit||Infinity,edition.stories.length+Number(hasFeature&&!edition.themeId));heading.innerHTML=`<div><span class="eyebrow">DAILY READING</span><h2>${date.getMonth()+1}月${date.getDate()}日<small>${new Intl.DateTimeFormat('zh-CN',{weekday:'long',timeZone:'Asia/Shanghai'}).format(date)}</small></h2></div><p>${esc(edition.time)} · ${contentCount} 份内容</p>`;batch.append(heading);const feature=edition.themeId&&hasFeature?edition.stories.find(s=>s.resource?.kind==='book'):null;if(hasFeature&&(!edition.themeId||feature))batch.append(createFeedEditorFeature(feature));
  for(const story of edition.stories){if(story===feature)continue;const r=story.resource||{},href=route(story);if(story.audio){batch.append(createPodcast(story,href));continue}const type=story.banner?'article':r.kind==='book'?'book':r.coverKind==='magazine'?'magazine':'article';const card=createV3Recommendation({type,href,title:story.title,body:story.summary,resourceTitle:type==='magazine'?(r.publication||r.title):r.title,resourceMeta:r.author||r.issue,cover:coverURL(type==='article'?story.banner:r.cover),guide:story.preview?.[1]||story.summary,why:story.recommendationReason||`从${story.section||'商业阅读'}的具体问题出发，把报道中的事实与自己的判断分开，留下值得继续讨论的线索。`});if(type==='article')fitArticlePreview(card,story);batch.append(applyFeedCardStyle(card,{id:story.id||'finance-'+financeStories.findIndex(x=>x.title===story.title),title:story.title,author:r.author||r.publication||story.author||'',cover:coverURL(story.banner||r.cover),summary:story.summary,href,format:story.format}))}if(!edition.themeId&&hasFeature&&edition.limit&&edition.stories.length>=edition.limit){batch.classList.add('feed-with-feature-limit');batch.lastElementChild.classList.add('feed-last-extra')}if(matchMedia('(min-width:761px)').matches&&edition.date===editions[0]?.date){const hero=batch.children[1];if(hero?.matches('.v3-recommendation:not(.v3-recommendation-article)'))hero.querySelector('.v3-recommendation-copy').append(hero.querySelector('.v3-recommendation-footer'));const podcast=batch.querySelector('.personal-podcast-entry:not(.feed-last-extra)');if(podcast){podcast.classList.add('feed-podcast-wide');batch.insertBefore(podcast,batch.children[4]||null)}}if(matchMedia('(min-width:761px)').matches){let pair=[];const flush=()=>{if(pair.length===2&&pair.some(n=>n.matches('.v3-recommendation')))pair.filter(n=>n.matches('.personal-podcast-entry')).forEach(n=>n.classList.add('feed-podcast-adapts'));pair=[]};[...batch.children].slice(1).filter(n=>!n.classList.contains('feed-last-extra')).forEach((n,i)=>{if(n.classList.contains('feed-podcast-wide')||(edition.date===editions[0]?.date&&i===0)){flush();return}pair.push(n);if(pair.length===2)flush()})}decorateFigmaFeed(batch,edition);return batch
 }
 function fitArticlePreview(card,story){
  const field=card.querySelector('[data-v3-field=articleBody]'),mobile={text:field.textContent,title:field.title},desktop=matchMedia('(min-width:761px)'),paragraphs=[...new Set([story.summary,...(story.body?.length?story.body:story.preview||[])].filter(Boolean))],full=paragraphs.join('\n\n');
  function fit(){if(!desktop.matches)return;const lineHeight=parseFloat(getComputedStyle(field).lineHeight),available=parseFloat(getComputedStyle(card).gridTemplateRows.split(' ')[3])||field.clientHeight,lines=Math.max(1,Math.floor(available/lineHeight));field.style.setProperty('--v3-lines',lines);field.style.maxHeight=lines*lineHeight+'px'}
  function arrange(){field.textContent=desktop.matches?full:mobile.text;field.title=desktop.matches?full:mobile.title;if(!desktop.matches){field.style.removeProperty('--v3-lines');field.style.removeProperty('max-height')}requestAnimationFrame(fit)}
  new ResizeObserver(fit).observe(card);desktop.addEventListener('change',arrange);arrange();
 }
 const intro=document.querySelector('.intro'),introHeading=intro.querySelector('h1'),introEyebrow=intro.querySelector('.eyebrow'),introDescription=document.querySelector('#feed-description'),todayIntro={heading:introHeading.innerHTML,eyebrow:introEyebrow.textContent,description:introDescription.innerHTML};
 if(theme){readingCopy.heading(introHeading,readingIssue.titlePhrases.map(phrase=>phrase==='开始不是东西了'?['开始','不是东西了']:phrase),{mobileOnly:true});introEyebrow.textContent='今天，读懂一点新东西。';introDescription.textContent=theme.subtitle;document.title=readingIssue.title+' · 龙源阅读';todayIntro.eyebrow=introEyebrow.textContent;todayIntro.description=introDescription.innerHTML}else{readingCopy.heading(introHeading,[readingCopy.catalog.feed.todayTitle[0],['读懂一点','新东西。']],{mobileOnly:true})}todayIntro.heading=introHeading.innerHTML;
 function updateDateIntro({date,today}){intro.hidden=date>today;if(intro.hidden)return;if(date===today){introHeading.innerHTML=todayIntro.heading;introEyebrow.textContent=todayIntro.eyebrow;introDescription.innerHTML=todayIntro.description;return}const stamp=Date.parse(date+'T00:00:00+08:00'),days=Math.round((Date.parse(today+'T00:00:00+08:00')-stamp)/86400000),label=new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',month:'long',day:'numeric'}).format(new Date(stamp)),copy=readingCopy.catalog.feed.pastTitles;const phrases=[['回看','那天的阅读'],['好内容，','值得再读'],['重读一点，','想深一点'],['看看','那天的发现'],['回到','关心的话题'],['再看一次，','多懂一点'],['回看','留下的好内容']],index=Math.floor(stamp/86400000)%copy.length,datePhrases=days===1?['昨天，']:[Number(date.slice(5,7))+'月',Number(date.slice(8,10))+'日，'];readingCopy.heading(introHeading,[datePhrases,phrases[index]||copy[index]],{mobileOnly:true});introEyebrow.textContent='YOUR READING ARCHIVE';introDescription.textContent=readingCopy.t('feed.archiveDescription',{date:label})}
 createFeedDayNavigator({host,onDateChange:updateDateIntro,deliveryTime:state.ops?.deliveryTime||'07:30',getEditions:()=>personalDailyEditions(selected,state,theme).map(edition=>({...edition,stories:edition.stories.filter(supported)})).filter(edition=>edition.stories.length),renderEdition});
 setupFeedCardStack(host);
 document.querySelector('#preview .dialog-close').onclick=()=>document.querySelector('#preview').close();
 function createPodcast(story,href){const wrap=document.createElement('section');wrap.className='personal-podcast-entry';wrap.innerHTML=`<article class="v3-podcast feed-podcast-card"><img class="v3-podcast-background" src="${esc(coverURL(story.resource.cover))}" alt=""><div class="feed-podcast-heading"><a class="v3-podcast-square" href="${href}" aria-label="查看${esc(story.audio.title)}播客详情"><img src="${esc(coverURL(story.resource.cover))}" alt="${esc(story.resource.title)}"></a><div class="v3-podcast-copy"><a href="${href}"><h3>${esc(story.title)}</h3></a><p>${esc(story.audio.date)} · ${esc(story.audio.duration)}</p></div></div><div class="v3-audio"><button type="button" aria-label="播放播客" aria-pressed="false"><img src="assets/home-v3/1996e.svg" width="24" height="24" alt=""><i class="iconfont icon-Pause v3-pause-icon" aria-hidden="true"></i></button><div class="feed-podcast-progress"><span data-audio-current>00:00</span><input type="range" min="0" max="100" step="0.1" value="0" disabled aria-label="播放进度"><span data-audio-duration>--:--</span></div><select aria-label="播放速度">${[.75,1,1.25,1.5,2].map(x=>`<option value="${x}" ${x===1?'selected':''}>x${x===1?'1.0':x}</option>`).join('')}</select></div><div class="feed-podcast-footer"><a class="feed-podcast-read" href="${href}" aria-label="查看${esc(story.audio.title)}播客详情"><span class="feed-reading-label">立即阅读</span><span class="editor-reading-icon" aria-hidden="true"></span></a></div></article><p class="v3-audio-status" role="status" hidden></p>`;
  wrap.querySelector('.feed-podcast-footer').prepend(createFeedShareButton({id:story.id||'finance-'+financeStories.findIndex(x=>x.title===story.title),title:story.title,cover:coverURL(story.resource.cover),summary:story.summary,href,format:'播客'}));
  if(story.audio.silent){const play=wrap.querySelector('.v3-audio button'),range=wrap.querySelector('input'),speed=wrap.querySelector('select');let playing=false,current=0;const duration=story.audio.seconds||3300,time=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(Math.floor(n%60)).padStart(2,'0');range.disabled=false;wrap.querySelector('[data-audio-duration]').textContent=story.audio.duration;const draw=()=>{play.classList.toggle('is-playing',playing);play.setAttribute('aria-pressed',String(playing));play.setAttribute('aria-label',playing?'暂停播客':'播放播客');wrap.querySelector('[data-audio-current]').textContent=time(current);range.value=current/duration*100;range.style.setProperty('--audio-progress',range.value+'%')};play.onclick=()=>{if(!playing)document.dispatchEvent(new CustomEvent('personal-audio-play',{detail:wrap}));playing=!playing;draw()};range.oninput=()=>{current=Number(range.value)/100*duration;draw()};const timer=setInterval(()=>{if(playing){current=Math.min(duration,current+Number(speed.value));if(current>=duration)playing=false;draw()}},1000);document.addEventListener('personal-audio-play',e=>{if(e.detail!==wrap){playing=false;draw()}});addEventListener('pagehide',()=>{playing=false;clearInterval(timer)});draw();return wrap;}
  const audio=new Audio('onboarding/'+story.audio.src);audio.preload='metadata';const play=wrap.querySelector('.v3-audio button'),range=wrap.querySelector('input'),speed=wrap.querySelector('select'),status=wrap.querySelector('[role=status]');const time=n=>{n=Math.floor(Number.isFinite(n)?n:0);return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')};function sync(){play.classList.toggle('is-playing',!audio.paused);play.setAttribute('aria-pressed',String(!audio.paused));play.setAttribute('aria-label',audio.paused?'播放播客':'暂停播客');wrap.querySelector('[data-audio-current]').textContent=time(audio.currentTime);const duration=Number.isFinite(audio.duration)?audio.duration:0;wrap.querySelector('[data-audio-duration]').textContent=duration?time(duration):'--:--';range.disabled=!duration;range.value=duration?audio.currentTime/duration*100:0;range.style.setProperty('--audio-progress',range.value+'%')}
  play.onclick=async()=>{if(!audio.paused){audio.pause();return}try{document.dispatchEvent(new CustomEvent('personal-audio-play',{detail:audio}));await audio.play();status.hidden=true}catch{status.hidden=false;status.textContent=readingCopy.t('feed.audioFailed')}};range.oninput=()=>{if(Number.isFinite(audio.duration))audio.currentTime=range.value/100*audio.duration};speed.onchange=()=>audio.playbackRate=Number(speed.value);['loadedmetadata','timeupdate','play','pause','ended','durationchange'].forEach(x=>audio.addEventListener(x,sync));document.addEventListener('personal-audio-play',e=>{if(e.detail!==audio)audio.pause()});addEventListener('pagehide',()=>audio.pause());sync();return wrap;
 }
})();
