'use strict';
function mount(signal){
function on(target,name,handler){target.addEventListener(name,handler,{signal})}
const one = (sel,ctx = document) => ctx.querySelector(sel);
const many = (sel,ctx = document) => [...ctx.querySelectorAll(sel)];
const {projects,work}=JSON.parse(one('#data').textContent);
function escapeText(value){const temp=document.createElement('span');temp.textContent=value;return temp.innerHTML}
const portfolioCards=one('#portfolio')?.innerHTML||'';
const grid = one('#portfolio');
const dialog=one('#viewer');
const screenEl=one('.screen');
const menu=one('#menu');
const hamburger=one('.hamb');
const filters=many('[data-filter]');
const thumbList=one('.thumbs');
const types={social:'Social content',video:'Video',insight:'Performance report'};
const listOrder=['s24','s13','b02','s18','s20','h01','s11','s07','s25','b04','h02','s12','s19','s23','s06','h04','s10','b05','s15','s21','s09','s14','s22','s08','s16','s03','b01','h03','h00','b03','s02','s04','s05','s17','b00','h05','m03','m00','m02','m04','m01','v00','v01','v02','v03'];
const sorted=[...new Set([...(projects.sellerexa?.items||[]),...listOrder,...Object.keys(work)])].filter(k=>work[k]);
const group=type=>sorted.filter(k=>work[k].type===type);
const symbol = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
let active='projects', sequence=[], position=0, returnFocus;
function menuState(open){
  menu.classList.toggle('open',open);
  hamburger.setAttribute('aria-expanded',String(open));
  hamburger.setAttribute('aria-label',open?'Close menu':'Open menu');
}
hamburger.addEventListener('click',()=>menuState(!menu.classList.contains('open')));
on(document,'click',e=>{
  if(!e.target.closest('.hamb') && menu.classList.contains('open'))menuState(false);
});
on(matchMedia('(max-width:790px)'),'change',()=>menuState(false));
function currentSection(){
  for(const link of many('.menu a')){
    const isHere = link.hash === ((document.documentElement.dataset.projectPage||location.pathname.includes('/work/'))?'#work':location.hash||'#home');
    if(isHere) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
currentSection();
on(window,'hashchange',currentSection);
function assetCard(key){
  const entry=work[key], video=entry.type==='video';
  return '<button class="piece" data-item="'+key+'"><span class="thumb">'+
    '<img loading="lazy" src="'+entry.thumb+'" alt="">'+(video?'<span class="duration">'+escapeText(entry.duration)+'</span>':'')+
    '<span class="expand">'+symbol(video?'play':'max')+'</span></span><span class="card-name">'+escapeText(entry.title)+'</span><span class="card-label">'+escapeText(entry.client)+'</span></button>';
}
function filter(category){
  active=category;
  for(const b of filters)b.setAttribute('aria-pressed',String(b.dataset.filter===category));
  const isProjects=category==='projects';
  const entries=isProjects?Object.entries(projects):group(active);
  grid.className=isProjects?'projects':'media-grid '+category;
  grid.innerHTML=isProjects?portfolioCards:entries.map(assetCard).join('');
  one('#announce').textContent=entries.length+' '+(isProjects?'projects':types[category]+' items');
}
filters.forEach(b=>{
  const name=b.dataset.filter;
  if(one('sup',b)) one('sup',b).textContent=group(name).length;
  b.addEventListener('click',()=>{if(active!==name)filter(name)});
});
many('[data-browse]').forEach(a=>a.addEventListener('click',()=>filter(a.dataset.browse)));
if(grid)filter(active);
function clearMedia(){
  const v=one('video',screenEl);
  if(v){v.pause();v.removeAttribute('src');v.load()}
  screenEl.replaceChildren();
  screenEl.classList.remove('zoom');
  screenEl.scrollTo(0,0);
}
function launch(title){
  returnFocus=document.activeElement;
  one('#media-title').textContent=title;
  if(!dialog.open) dialog.showModal();
  one('.close').focus({preventScroll:true});
}
// A portfolio visit only loads the saved covers. Connect to Instagram on selection.
function playReel(entry){
  if(!/^[a-zA-Z0-9_-]{11}$/.test(entry.reel))return;
  const frame=document.createElement('iframe');
  frame.title='Instagram reel · '+entry.title;
  frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
  frame.allowFullscreen=true;
  frame.referrerPolicy='strict-origin-when-cross-origin';
  frame.src='https://www.instagram.com/reel/'+entry.reel+'/embed/';
  screenEl.append(frame);
}
function play(src,poster,title){
  const player=document.createElement('video');
  player.controls=true;
  player.playsInline=true;
  player.autoplay=true;
  player.preload='metadata';
  player.setAttribute('aria-label',title);
  player.poster=poster;
  player.src=src;
  screenEl.append(player);
  player.play().catch(()=>{});
}
const zoom=one('.enlarge');
function changeZoom(event){
  const img=one('img',screenEl);if(!img)return;
  const bounds=img.getBoundingClientRect();
  const center=event.target===img ? [(event.clientX-bounds.left)/bounds.width,(event.clientY-bounds.top)/bounds.height] : [.5,.32];
  const expanded=screenEl.classList.toggle('zoom');
  zoom.textContent=expanded?'Fit image':'Zoom image';
  zoom.setAttribute('aria-pressed',String(expanded));
  screenEl.scrollTo(expanded?img.clientWidth*center[0]-screenEl.clientWidth/2:0,expanded?img.clientHeight*center[1]-screenEl.clientHeight/2:0);
}
zoom.addEventListener('click',changeZoom);
function showAt(index){
  position=(index+sequence.length)%sequence.length;
  clearMedia();
  const key=sequence[position], entry=work[key], video=entry.type==='video';
  one('#medium').textContent=(entry.subbrand || (entry.client===one('#media-title').textContent?types[entry.type]:entry.client))+(video?'  /  '+entry.duration:'');
  if(entry.reel)one('#medium').textContent='SellerExa  /  '+entry.duration+(entry.views?'  /  '+entry.views+' views':'');
  one('#caption').textContent=entry.title;
  dialog.classList.toggle('is-reel',!!entry.reel);
  one('.original').textContent=entry.reel?'Open on Instagram ↗':'Open original';
  one('#description').textContent=entry.description;
  one('.original').href=entry.drive?'https://drive.google.com/file/d/'+entry.drive+'/view':entry.src;
  one('#count').textContent=(position+1)+' of '+sequence.length;
  one('.nav-media').hidden=sequence.length<2;
  zoom.hidden=video;
  zoom.textContent='Zoom image';
  zoom.setAttribute('aria-pressed','false');
  if(entry.reel){
    playReel(entry);
  }else if(video){
    play(entry.src,entry.thumb,entry.title);
  }else{
    const picture=new Image();
    picture.alt=entry.alt||entry.client+' — '+entry.title+'. '+entry.description;
    picture.src=entry.src;
    picture.addEventListener('click',changeZoom);
    screenEl.append(picture);
  }
  one('.info').scrollTop=0;
  const thumbs=many('button',thumbList);
  thumbs.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===position)));
  const current=thumbs[position];
  if(current){
    const delta=current.getBoundingClientRect().left-thumbList.getBoundingClientRect().left;
    thumbList.scrollTo({left:thumbList.scrollLeft+delta-thumbList.clientWidth/2+current.clientWidth/2,behavior:'instant'});
  }
}
function openGallery(items,first,project=null){
  sequence=items;
  thumbList.replaceChildren();
  for(const [i,id] of sequence.entries()){
    const b=document.createElement('button');
    b.setAttribute('aria-label','Show '+work[id].title);
    b.innerHTML='<img loading="lazy" src="'+work[id].thumb+'" alt="">';
    b.addEventListener('click',()=>showAt(i));
    thumbList.append(b);
  }
  launch(project||'Portfolio');
  showAt(first);
}
on(document,'click',event=>{
  const target=event.target.closest('[data-project],[data-item]');
  if(!target)return;
  const {project,item}=target.dataset;
  if(project){
    const p=projects[project];if(!p)return;
    if(target.tagName==='A'){
      if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      event.preventDefault();
    }
    openGallery(p.items,Math.max(p.items.indexOf(target.dataset.start),0),p.name);
  }else{
    if(!work[item])return;
    const sequence=group(work[item].type);
    openGallery(sequence,sequence.indexOf(item),{social:'Social content',video:'Videos',insight:'Campaign insights'}[work[item].type]);
  }
});
one('.next').addEventListener('click',()=>showAt(position+1));
one('.previous').addEventListener('click',()=>showAt(position-1));
one('.close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
dialog.addEventListener('close',()=>{
  clearMedia();sequence=[];
  if(returnFocus&&returnFocus.isConnected)returnFocus.focus({preventScroll:true});
});
on(document,'keydown',event=>{
  if(dialog.open){
    if(!sequence.length || event.target.tagName==='VIDEO')return;
    if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
      event.preventDefault();showAt(position+(event.key==='ArrowRight'?1:-1));
    }
  }else if(event.key==='Escape'&&menu.classList.contains('open')){
    menuState(false);hamburger.focus();
  }
});
let touch=null;
screenEl.addEventListener('touchstart',e=>{
  touch=e.touches.length===1&&!screenEl.classList.contains('zoom')&&one('img',screenEl)?e.touches[0]:null;
},{passive:true});
screenEl.addEventListener('touchend',e=>{
  if(!touch||!sequence.length)return;
  const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
  if(Math.abs(dx)>62&&Math.abs(dx)>Math.abs(dy)*1.7)showAt(position+(dx<0?1:-1));
  touch=null;
},{passive:true});

}
// GitHub Pages serves the saved HTML first. Fetch only the published version, without cookies.
async function latest(){
 if(location.origin!=='https://abdullahyousaf-creator.github.io')return;
 const current=document.documentElement.dataset.projectPage||'';
 const slug=current||new URLSearchParams(location.search).get('project')||'';
 if(slug&&!/^[a-z0-9-]{1,74}$/.test(slug))return;
 const endpoint=new URL('https://abdullah-hameed.alluringmongoose32.chatgpt.site/portfolio-feed');
 if(slug)endpoint.searchParams.set('project',slug);
 let engaged=false;
 const stop=()=>{engaged=true};
 const events=['pointerdown','keydown'];
 events.forEach(ev=>addEventListener(ev,stop,{once:true,capture:true}));
 try{
   const response=await fetch(endpoint,{credentials:'omit',cache:'no-cache',redirect:'error',signal:AbortSignal.timeout(7500)});
   if(response.status===204)return;
   if(response.status===404){location.replace('./#work');return}
   if(!response.ok||!response.headers.get('Content-Type')?.startsWith('text/html'))return;
   const html=await response.text();
   if(engaged)return;
   const fresh=new DOMParser().parseFromString(html,'text/html');
   if(fresh.documentElement.dataset.projectPage!==slug||!fresh.querySelector('#data')||!fresh.querySelector('#main'))return;
   const newData=JSON.parse(fresh.querySelector('#data').textContent);
   if(!newData.projects||!newData.work)return;
   // Copy the server-rendered public HTML only. Keep all scripts and styles under the repository's control.
   fresh.body.querySelectorAll('script,iframe,object,embed,base,link,style').forEach(el=>el.remove());
   for(const el of fresh.body.querySelectorAll('*')) for(const attr of [...el.attributes]){
     if(/^on/i.test(attr.name)||/^\s*javascript:/i.test(attr.value))el.removeAttribute(attr.name);
   }
   document.title=fresh.title;
   document.querySelector('#data').textContent=fresh.querySelector('#data').textContent;
   for(const el of document.head.querySelectorAll('meta[name="description"],meta[property^="og:"],meta[name^="twitter:"],link[rel="canonical"],script[type="application/ld+json"]'))el.remove();
   for(const el of fresh.head.querySelectorAll('meta[name="description"],meta[property^="og:"],meta[name^="twitter:"],link[rel="canonical"],script[type="application/ld+json"]'))document.head.append(el.cloneNode(true));
   document.documentElement.dataset.projectPage=slug;
   controller.abort();
   document.body.replaceChildren(...Array.from(fresh.body.childNodes));
   controller=new AbortController();
   mount(controller.signal);
   if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'});
 }catch{ /* The static pages stay usable if the live editor is unreachable. */ }
 finally{events.forEach(ev=>removeEventListener(ev,stop,true))}
}
// Keep bookmarks to the previous homepage useful.
if(location.pathname==='/'||location.pathname==='/index.html'){
 const section=location.hash==='#projects'?'work':location.hash==='#experience'?'about':'';
 if(section){history.replaceState(null,'','/'+location.search+'#'+section);document.getElementById(section)?.scrollIntoView({behavior:'instant'});}
}
let controller=new AbortController();
mount(controller.signal);
latest();

