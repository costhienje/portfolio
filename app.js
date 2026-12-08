const grid=document.querySelector('#projects');
const status=document.querySelector('#load-status');
const modal=document.querySelector('#player');
const video=document.querySelector('#player-video');
let projects=[],current=-1,lastFocus=null,visible=[];
const TABS={short:['AI-Powered Edits','Educational','Ads & UGC','Creative Edits'],long:['Long Form']};
let tab=location.hash==='#short-form'?'short':'long';
const tabButtons=document.querySelectorAll('[data-tab]');
tabButtons.forEach(b=>b.addEventListener('click',()=>{tab=b.dataset.tab;history.replaceState(null,'',tab==='short'?'#short-form':'#work');render()}));
const duration=n=>`${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`;
function render(){
 tabButtons.forEach(b=>{const on=b.dataset.tab===tab;b.classList.toggle('active',on);b.setAttribute('aria-selected',on)});
 const categories=TABS[tab];
 visible=projects.filter(p=>categories.includes(p.category));
 const NOTES={'Long Form':'Premiere × AI'};
 grid.replaceChildren(...categories.map((category,index)=>{
  const items=projects.filter(p=>p.category===category);
  const section=document.createElement('section');section.className='category-section';
  const headingId=`category-${index}`;section.setAttribute('aria-labelledby',headingId);
  const header=document.createElement('div');header.className='category-heading';
  const heading=document.createElement('h2');heading.id=headingId;heading.textContent=category;
  const meta=document.createElement('div');meta.className='category-meta';if(NOTES[category]){const note=document.createElement('p');note.className='category-note';note.textContent=NOTES[category];meta.append(note)}
  section.id='cat-'+category.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  header.append(heading,meta);
  const cards=document.createElement('div');cards.className='project-grid'+(items.length&&items.every(p=>p.width>p.height)?' wide':'');
  cards.append(...items.map((p,i)=>{
  const article=document.createElement('article');article.className='project-card';article.style.animationDelay=`${Math.min(i,7)*35}ms`;
  const button=document.createElement('button');button.className='project-cover';button.dataset.project=p.id;button.setAttribute('aria-label',`Play ${p.title}, ${duration(p.duration)}`);
  const img=document.createElement('img');img.src=p.poster;img.alt=`${p.title} — video still`;img.loading='lazy';if(p.width>p.height){img.width=960;img.height=540}else{img.width=540;img.height=840}
  const play=document.createElement('span');play.className='play';play.textContent='▶';play.setAttribute('aria-hidden','true');
  const time=document.createElement('span');time.className='duration';time.textContent=duration(p.duration);
  const preview=document.createElement('video');preview.className='preview';preview.muted=true;preview.loop=true;preview.playsInline=true;preview.preload='none';preview.setAttribute('aria-hidden','true');preview.dataset.src=p.video;
  button.append(img,preview,play,time);const title=document.createElement('h3');title.textContent=p.title;article.append(button,title);if(p.client){const client=document.createElement('p');client.textContent=p.client;article.append(client)}return article;
  }));
  section.append(header,cards);return section;
 }));
}
function play(id){
 const p=projects.find(p=>p.id===id);if(!p)return;
 current=visible.indexOf(p);
 if(!modal.open){lastFocus=document.activeElement;modal.showModal();document.body.style.overflow='hidden';}
 modal.classList.toggle('wide',p.width>p.height);document.querySelector('#player-title').textContent=p.title;
 document.querySelector('#player-category').textContent=p.category;
 document.querySelector('#player-position').textContent=`${current+1} / ${visible.length} · ${duration(p.duration)}`;
 document.querySelector('#player-error').hidden=true;
 document.querySelector('#direct-video').href=p.video;
 document.querySelector('#previous').disabled=current===0;document.querySelector('#next').disabled=current===visible.length-1;
 video.poster=p.poster;video.src=p.video;video.load();video.play().catch(()=>{});
}
// Muted preview on hover (mouse only, skipped when the user prefers less motion).
if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){
 grid.addEventListener('pointerover',e=>{const c=e.target.closest('.project-cover');if(!c||c.contains(e.relatedTarget))return;const v=c.querySelector('.preview');if(!v.src)v.src=v.dataset.src+'#t=1';v.play().then(()=>c.classList.add('previewing')).catch(()=>{})});
 grid.addEventListener('pointerout',e=>{const c=e.target.closest('.project-cover');if(!c||c.contains(e.relatedTarget))return;c.classList.remove('previewing');c.querySelector('.preview').pause()});
}
document.addEventListener('click',e=>{const button=e.target.closest('[data-project]');if(button)play(button.dataset.project)});
document.querySelector('.close').addEventListener('click',()=>modal.close());
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
modal.addEventListener('close',()=>{video.pause();video.removeAttribute('src');video.load();document.body.style.overflow='';lastFocus?.focus()});
document.querySelector('#previous').addEventListener('click',()=>{if(current>0)play(visible[current-1].id)});
document.querySelector('#next').addEventListener('click',()=>{if(current<visible.length-1)play(visible[current+1].id)});
video.addEventListener('error',()=>{if(video.getAttribute('src'))document.querySelector('#player-error').hidden=false});
fetch('projects.json').then(r=>{if(!r.ok)throw new Error('Project data unavailable');return r.json()}).then(data=>{projects=data;render();status.hidden=true}).catch(()=>{status.textContent='The collection could not load. Please refresh the page to try again.'});
