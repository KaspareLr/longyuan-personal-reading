(()=>{'use strict';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const people=discoveryLeaders,grid=document.querySelector('#discovery-people-grid'),filters=document.querySelector('#discovery-interests'),empty=document.querySelector('#discovery-empty');let term='',interest='全部';
 const profileUrl=p=>p.profileHref||('index.html?person='+encodeURIComponent(p.id));
 const sampleId=new URLSearchParams(location.search).get('person');
 const sample=people.find(p=>p.id===sampleId&&!p.profileHref);
 if(sample){
  document.title=sample.name+' · 领读';
  document.querySelector('.discovery-main').innerHTML=`<article class="discovery-person-detail discovery-sample-profile"><img src="${esc(sample.portrait)}" width="112" height="112" alt=""><h1>${esc(sample.name)}</h1><p class="discovery-person-detail-role">${esc(sample.role)}</p><p class="discovery-person-detail-intro">${esc(sample.intro)}</p><p class="discovery-person-bio">${esc(sample.bio)}</p><div class="discovery-person-tags">${sample.tags.map(tag=>'<span>'+esc(tag)+'</span>').join('')}</div><a class="button" href="index.html">返回发现</a></article>${renderLecturerSections(sample.id)}`;
  return;
 }
 readingCopy.heading(document.querySelector('#discover-title'),['遇见一个人，',['打开','一种新视角。']]);
 document.querySelector('#discovery-avatar-wall').innerHTML=people.map(p=>`<a href="${esc(profileUrl(p))}" aria-label="进入${esc(p.name)}的主页" title="${esc(p.name)}"><img src="${esc(p.portrait)}" width="80" height="80" alt=""></a>`).join('');
 const interests=['全部',...new Set(people.flatMap(p=>p.tags))];
 filters.innerHTML=interests.map(t=>`<button type="button" data-interest="${esc(t)}" aria-pressed="false">${esc(t)}</button>`).join('');
 function render(){
  const results=people.filter(p=>(interest==='全部'||p.tags.includes(interest))&&(!term||[p.name,p.role,p.intro,...p.tags].join(' ').toLocaleLowerCase().includes(term)));
  filters.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.interest===interest)));
  grid.innerHTML=results.map(p=>`<a class="discovery-person-card" href="${esc(profileUrl(p))}" aria-label="进入${esc(p.name)}的主页"><img class="discovery-person-avatar" src="${esc(p.portrait)}" width="112" height="112" alt="" loading="lazy"><span class="discovery-person-name">${esc(p.name)}</span><span class="discovery-person-role">${esc(p.role)}</span><span class="discovery-person-intro">${esc(p.intro)}</span><span class="discovery-person-action">查看主页 <i class="font_family icon-Arrow_Forward-2" aria-hidden="true"></i></span></a>`).join('');
  empty.hidden=results.length>0;grid.hidden=!results.length;
  document.querySelector('#discovery-count').textContent=term?`找到 ${results.length} 位同行的人`:`${results.length} 位同行的人`;
  document.querySelector('#discovery-result-status').textContent=`${interest}，找到${results.length}位同行的人`;
 }
 document.querySelector('.discovery-main').addEventListener('click',e=>{const filter=e.target.closest('[data-interest]');if(filter){interest=filter.dataset.interest;render();return}if(e.target.closest('[data-reset]')){interest='全部';term='';render()}});
 render();
})();
