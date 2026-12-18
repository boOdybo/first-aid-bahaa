'use strict';
const $=(s,root=document)=>root.querySelector(s), all=(s,root=document)=>Array.from(root.querySelectorAll(s));
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const two=n=>String(n).padStart(2,'0');
const frame=$('#frame'),stage=$('#stage'),modal=$('#modal');
const paths={
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 reload:'M20 6v5h-5M4 18v-5h5M20 11a8 8 0 0 0-14-5M4 13a8 8 0 0 0 14 5',
 notes:'M5 3h14v18H5zM9 8h6M9 12h6M9 16h3',
 focus:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 full:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
 left:'M20 12H4m7-7-7 7 7 7',right:'M4 12h16m-7-7 7 7-7 7',
 image:'M3 4h18v16H3zM3 17l5-5 4 4 4-5 5 6M10 8a1.4 1.4 0 1 1-2.8 0A1.4 1.4 0 0 1 10 8',
 video:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M10 8l6 4-6 4Z',
 close:'M5 5l14 14M19 5 5 19',plus:'M9 2h6v7h7v6h-7v7H9v-7H2V9h7Z',
 book:'M12 6Q6 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6V20',
 ask:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4 3q-1 .4-1 2m0 3h.1',
 pulse:'M1 12h6l3-9 4 18 3-9h6',
 shield:'M12 2 3 6v5q0 7 9 11 9-4 9-11V6ZM8 12l3 3 5-6',
 heart:'M12 21 3 12C-2 5 7-1 12 6c5-7 14-1 9 6Z',
 eye:'M2 12q10-16 20 0-10 16-20 0M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 sound:'M2 10h4l5-5v14l-5-5H2ZM15 8q4 4 0 8m3-11q7 7 0 14',
 wind:'M2 8h10a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M2 16h10a3 3 0 1 1-3 3',
 alert:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 7v6m0 4h.01'
};
function icon(id){return '<i aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[id]+'"/></svg></i>'}
all('[data-icon]').forEach(e=>e.outerHTML=icon(e.dataset.icon));
const btn=(cmd,label,ic='',cl='minor',attrs='')=>'<button class="'+cl+'" data-do="'+cmd+'" '+attrs+'>'+(ic?icon(ic):'')+esc(label)+'</button>';
let monitor=null, paceID=null;
let course, assets, page=1, focused=0, scan=0, busy=false, mode='', prevPanel='', origin='', restored=null;
const pages=[], selected={}, checked={}, clocks={}, activeFlights=new Set();
const LIGHT_ACCENTS={1:'#0A6E7D',5:'#087E8B',12:'#C62828',20:'#C66A1B',27:'#5B47B0'};
const sNow=()=>course.slides[page-1],section=n=>course.sections.filter(a=>a.start<=n).at(-1);
const sectionAccent=sec=>LIGHT_ACCENTS[sec?.start]||sec?.accent||'#0A6E7D';
const files=n=>assets.filter(a=>a.slide_number===n);
const current=n=>files(n)[selected[n]||0];
function motion(el,frames,duration=500,delay=0,easing='cubic-bezier(.2,.78,.18,1)'){
 if(!el||typeof el.animate!=='function')return null;
 try{return el.animate(frames,{duration,delay,easing,fill:'backwards'})}catch{return null}
}
function enter(el,dir=1,k=0){
 motion(el,[{opacity:0,transform:'translate('+dir*36+'px,18px) scale(.976)'},{opacity:1,transform:'none'}],545,55+k*54);
}
function emblem(){
 const wave='M0 90H134Q149 90 155 83Q165 70 177 87L194 90H243L262 112L291 17L320 165L345 76L359 90H400Q420 88 431 75Q445 58 459 78Q468 90 486 90H620';
 return '<div class="emblem" data-morph="mark" aria-hidden="true"><div class="model">'+Array.from({length:40},(_,i)=>'<div class="face" style="--depth:'+(i-20)+'px"></div>').join('')+'</div><svg class="trace" viewBox="0 0 620 180"><path d="'+wave+'"/><path d="'+wave+'"/></svg></div>'
}
function mediaMarkup(n){
 const list=files(n);
 if(!list.length)return '';
 return '<aside class="visual" data-morph="media">'+(list.length<2?'':'<div class="tabs">'+list.map((a,i)=>btn('tab',a.media_type==='video'?'Video':'Image '+(list.filter(f=>f.media_type==='image').length>1?i+1:''),a.media_type,'','data-tab="'+i+'" aria-pressed="'+(i===0)+'" title="'+esc(a.description)+'"')).join('')+'</div>')+
 list.map((a,i)=>'<div class="media" id="'+a.placeholder_id+'" data-type="'+a.media_type+'" '+(i?'hidden':'')+'></div>').join('')+(n===1?'':'<div class="info"></div>')+'</aside>'
}
function refreshSlot(a){
 const box=document.getElementById(a.placeholder_id),n=a.slide_number;
 box.dataset.status=a.insertion_status;
 const avail=a.insertion_status==='available';
 const media=avail?(a.media_type==='image'?'<img alt="'+esc(a.description)+'" data-do="expand" src="'+a.url+'">':'<video controls playsinline preload="metadata" aria-label="'+esc(a.description)+'" src="'+a.url+'"></video>')+btn('expand','','full','expand','aria-label="Enlarge media"'):
 (n===1?emblem():'')+'<div class="placeholder"><div class="mark"><b>'+a.insertion_status+'</b><span>'+a.aspect_ratio+'</span></div>'+icon(a.media_type)+'<strong>'+esc(a.filename)+'</strong><small>'+esc(a.description)+'</small><code>'+esc(a.placeholder_id)+'</code></div>';
 box.innerHTML=media;
 if(avail){
  const el=$('video,img',box);
  el.onerror=()=>{if(box.contains(el)){a.insertion_status='unreadable';refreshSlot(a)}};
 }
 updateInfo(n);
}
function updateInfo(n){
 const info=$('.info',pages[n]),a=current(n);
 if(info)info.innerHTML=a.insertion_status==='available'?'<span class="ok">Available</span> &nbsp; '+esc(a.filename):'';
}
function switchFile(i){
 const root=pages[page], list=files(page);
 if(!list[i])return;
 selected[page]=i;
 all('video',root).forEach(v=>v.pause());
 all('.tabs button',root).forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
 list.forEach((a,j)=>document.getElementById(a.placeholder_id).hidden=i!==j);
 updateInfo(page);enter(document.getElementById(list[i].placeholder_id));
}
async function inspect(a,available,token,direct=false,bust=false){
 a.url=bust?(a.relative_path+'?v='+Date.now()+'-'+token):a.relative_path;
 if(!direct&&!available.has(a.placeholder_id)){a.insertion_status='missing';refreshSlot(a);return}
 let status='missing';
 if(direct){
  try{
   const res=await fetch(a.url,{method:'HEAD',cache:bust?'no-store':'default'});
   status=res.ok?'available':'missing';
  }catch{
   status=await new Promise(resolve=>{
    const node=new Image();
    node.onload=()=>resolve('available');
    node.onerror=()=>resolve('missing');
    node.src=a.url;
   });
  }
 }else{
  status=await new Promise(resolve=>{
   const node=document.createElement(a.media_type==='video'?'video':'img');
   let done=false;
   const finish=value=>{
    if(done)return;done=true;clearTimeout(timeout);resolve(value);
    if(node.tagName==='VIDEO'){node.removeAttribute('src');node.load()}
   };
   const timeout=setTimeout(()=>finish('available'),15000);
   node.onload=node.onloadeddata=()=>finish('available');
   node.onerror=()=>finish('unreadable');node.preload='auto';node.muted=true;node.src=a.url;
  });
 }
 a.insertion_status=status;refreshSlot(a)
}
async function rescan(show){
 if(busy)return;
 busy=true;const token=++scan,control=$('#refresh');control.disabled=true;control.classList.add('busy');
 try{
  for(const a of assets){a.insertion_status='loading';refreshSlot(a)}
  let available=null, direct=false;
  try{
   available=new Set(await json('availability?t='+Date.now()));
  }catch{
   direct=true;
  }
  const queue=assets.slice();
  await Promise.all(Array.from({length:6},async()=>{while(queue.length) await inspect(queue.shift(),available,token,direct,show)}));
  $('#refresh').title=countStatus()+' (R)';syncMonitor();if(show)report();
 }catch(e){for(const a of assets){if(a.insertion_status==='loading'){a.insertion_status='offline';refreshSlot(a)}}openPanel('error','Media scan unavailable','Check that the presentation is served over HTTP/HTTPS, then click Refresh Media.')}
 finally{busy=false;control.disabled=false;control.classList.remove('busy')}
}
function countStatus(){return assets.filter(a=>a.insertion_status==='available').length+' of '+assets.length+' files available'}
function report(){
 const count=s=>assets.filter(a=>a.insertion_status===s).length;
 openPanel('report','Media report','<h3>'+count('available')+' available &nbsp; / &nbsp; '+count('missing')+' missing &nbsp; / &nbsp; '+count('unreadable')+' unreadable</h3><p>Select a file to visit its frame.</p><div class="resultlist">'+assets.map((a,i)=>'<button data-do="file" data-i="'+i+'"><span>'+esc(a.filename)+'</span><small class="'+(a.insertion_status==='available'?'ok':'')+'">'+a.insertion_status+'</small></button>').join('')+'</div>')
}
function key(k){return Object.hasOwn(paths,k)?icon(k):esc(k)}
function cards(d){
 return '<div class="items">'+d.items.map((it,i)=>'<button class="item" data-enter data-do="'+(d.layout==='abc'?'jump':'step')+'" data-i="'+i+'" '+(d.layout==='abc'?'data-n="'+Math.min(7+i,10)+'"':'')+'><span class="key" data-morph="'+(d.layout==='abc'?'survey'+it.key:'key'+i)+'">'+key(it.key)+'</span><span><span class="title">'+esc(it.title)+'</span><span class="explain">'+esc(it.text)+'</span></span></button>').join('')+'</div>';
}
function clockHTML(seconds){
 return '<aside class="visual"><div class="timer" data-morph="media"><svg viewBox="0 0 320 320" aria-hidden="true"><circle cx="160" cy="160" r="146" stroke="#CBD8E3" fill="none" stroke-width="8"/><circle class="hand" transform="rotate(-90 160 160)" cx="160" cy="160" r="146" stroke="var(--accent)" stroke-width="9" stroke-linecap="round" pathLength="1" stroke-dasharray="1" fill="none"/></svg><div><time>'+two(Math.floor(seconds/60))+':'+two(seconds%60)+'</time><small>PRACTICE TIMER</small></div></div><div class="actions">'+btn('time','Start','video','solid')+btn('reset','Reset','reload')+'</div></aside>'
}
function html(d){
 const n=d.number,sec=section(n);
 if(n===1){
 const words=d.title.split(' ');
 return '<div class="hero"><div class="eyebrow" data-enter>'+esc(words.slice(0,2).join(' '))+'</div><h1><span data-enter>'+esc(words.slice(2,5).join(' '))+'</span> <span data-enter class="ink">'+esc(words[5])+'</span> <span data-enter class="ink">'+esc(words[6])+'</span></h1><div class="byline" data-enter><b>'+esc(course.presenter)+'</b><small>'+esc(course.role)+'</small>'+(course.preparedBy?'<div class="prepared"><b>'+esc(course.preparedBy)+'</b>'+(course.preparedRole?'<small>'+esc(course.preparedRole)+'</small>':'')+'</div>':'')+'</div></div>'+mediaMarkup(1);
 }
 const survey=['A','B','C','D'][n-7];
 const cap=(sec.start===1?'Introduction':sec.label+' &nbsp; / &nbsp; '+esc(sec.title));
 const head='<div class="head"><div><div class="eyebrow" data-morph="section"><span class="medicon" data-morph="mark">'+icon('plus')+'</span>'+cap+'</div><h1>'+(survey?'<span class="badge" data-morph="survey'+survey+'">'+(n===10?'D/E':survey)+'</span>':'')+'<span class="heading" data-morph="heading">'+esc(d.title)+'</span></h1></div><div class="head-actions" data-enter>'+
 (d.quiz&&n!==2?btn('quiz','Try the scenario','ask','check'):'')+btn('source','Source','book','source')+'</div></div>';
 const intro=d.intro?'<p class="intro" data-enter>'+esc(d.intro)+'</p>':'';
 const alert=d.alert?'<div class="alert '+([7,8,16,18,23,29].includes(n)?'urgent':[9,10,11,14,17,20,21,24,25,26,27,28].includes(n)?'warn':'')+'" data-enter>'+(n===30?'':icon([2,5,6,13,15,19].includes(n)?'pulse':'alert'))+'<span>'+esc(d.alert)+'</span></div>':'';
 let content=n===2?'<div class="tag" data-enter>Illustrative clinical scenario</div><p class="stem" data-enter>'+esc(d.quiz.story)+'</p><h2 class="question" data-enter>'+esc(d.quiz.question)+'</h2><div data-enter>'+btn('quiz','Choose your answer','ask','solid')+'</div>':([8,23,26].includes(n)?cards(d)+intro:intro+cards(d));
 return head+'<div class="layout"><div class="copy">'+content+(n!==30?alert:'')+'</div>'+(n===19||n===8?clockHTML(n===19?120:10):mediaMarkup(n))+'</div>'+(n===30?alert:'')
}
function create(){
 stage.innerHTML='';
 for(const d of course.slides){
  const el=document.createElement('section');
  el.id='slide-'+d.number;el.className='slide '+d.layout;el.hidden=true;el.setAttribute('aria-label',d.title);
  el.innerHTML=html(d);
  $('.eyebrow',el).dataset.short=d.number===1?'':section(d.number).label;
  if(d.number===13){
   const panel=document.createElement('div');panel.className='pace';panel.dataset.enter='';
   panel.innerHTML=btn('pace','Practice rhythm','pulse','minor','aria-pressed="false"')+'<span class="beats" aria-hidden="true">'+Array.from({length:8},()=>'<b></b>').join('')+'</span><output>110 / min</output>';
   $('.copy',el).append(panel)
  }
  if([5,9,12,14,17,20,22,25,28].includes(d.number))el.classList.add('reverse');
  if([10,26,29].includes(d.number)){
   const t=document.createElement('div');t.className='tag chart-label';t.textContent=({10:'AVPU response scale',26:'RICE for sprains',29:'FAST stroke check'})[d.number];
   t.dataset.enter='';$('.items',el).before(t)
  }
  if(d.number===14)el.querySelector('.item .key').classList.add('ratio');
  if(d.number!==1&&d.number!==8&&d.number!==19&&!files(d.number).length)el.classList.add('no-visual');
  pages[d.number]=el;stage.append(el)
 }
 $('#cases').innerHTML=course.sections.map(c=>btn('jump',c.label,'','','data-n="'+c.start+'" title="'+esc(c.title)+'"')).join('');
 $('#rail').innerHTML=course.slides.map(d=>btn('jump','','',section(d.number).start===d.number&&d.number>1?'break':'','style="--part:'+sectionAccent(section(d.number))+'" data-n="'+d.number+'" aria-label="'+d.number+' '+esc(d.title)+'" title="'+two(d.number)+' • '+esc(d.title)+'"')).join('');
}
function setScale(){
 const fluid=innerWidth<960||innerHeight<560;
 document.body.classList.toggle('fluid',fluid);
 const scale=fluid?1:Math.min(innerWidth/1440,innerHeight/810);
 frame.style.setProperty('--scale',scale);
 if(course&&pages[page])updateChrome()
}
function updateChrome(){
 const c=section(page),d=sNow(),menu=$('#cases'),acc=sectionAccent(c);
 frame.style.setProperty('--x',pages[page].classList.contains('reverse')?'19%':'80%');
 document.body.dataset.section=c.start;
 document.documentElement.style.setProperty('--accent',acc);
 if($('#count b').textContent!==two(page))motion($('#count b'),[{transform:'translateY(12px)',opacity:0},{transform:'none',opacity:1}],360);
 $('#count b').textContent=two(page);
 all('button',menu).forEach(b=>{b.classList.toggle('active',+b.dataset.n===c.start);b.setAttribute('aria-current',+b.dataset.n===c.start?'true':'false')});
 const active=$('.active',menu);
 menu.style.setProperty('--lineW',active.offsetWidth+'px');menu.style.setProperty('--lineX',active.offsetLeft+'px');
 all('#rail button').forEach((b,i)=>{b.classList.toggle('past',i+1<page);b.classList.toggle('now',i+1===page);b.setAttribute('aria-current',i+1===page?'step':'false')});
 $('#prev').disabled=page===1;$('#next').disabled=page===course.slides.length;
 $('#focus').hidden=!d.items.length;
 $('#next span').textContent=page===1?'Begin':'Next';
 $('#announce').textContent='Slide '+page+'. '+d.title;
 syncMonitor();
}
function fit(root){
 if(root.classList.contains('cover'))return;
 root.classList.remove('compact','dense');
 if(document.body.classList.contains('fluid'))return;
 const box=$('.layout',root),copy=$('.copy',root);
 for(const cl of ['compact','dense'])if(copy.scrollHeight>box.clientHeight+1)root.classList.add(cl);
}
function go(n,animate=true){
 if(!pages[n])return;
 closePanel();
 const previous=pages[page],next=pages[n],dir=n>=page?1:-1,initial=previous.hidden;
 if(previous===next&&!initial)return;
 if(clocks[page])pauseTimer(page);
 if(paceID)pace();
 all('video',previous).forEach(v=>v.pause());
 for(const el of activeFlights){el.getAnimations?.().forEach(a=>a.cancel());el.remove()}
 activeFlights.clear();
 for(const el of pages.slice(1)){
  el.getAnimations?.({subtree:true}).filter(a=>a.constructor.name==='Animation').forEach(a=>a.cancel());
  el.classList.remove('leaving');
  if(el!==previous)el.hidden=true
 }
 const last=page;
 page=n;updateChrome();
 if(document.body.classList.contains('fluid'))stage.scrollTop=0;
 next.hidden=false;next.inert=false;next.style.zIndex=2;next.style.setProperty('--accent',sectionAccent(section(page)));
 fit(next);
 history.replaceState(null,'','#'+page);
 if(initial||!animate){
  if(previous!==next)previous.hidden=true;
  if(initial){all('[data-enter]',next).forEach((e,i)=>enter(e,1,i));motion($('.visual',next),[{opacity:0,transform:'scale(.78) rotate(-6deg)'},{opacity:1,transform:'none'}],950,120)}
  return;
 }
 previous.inert=true;previous.style.zIndex=1;previous.classList.add('leaving');
 const matched=new Set();
 // FLIP uses screen rectangles, then converts distances back to slide units.
 const scale=frame.getBoundingClientRect().width/frame.offsetWidth;
 const pairs=all('[data-morph]',next).map(el=>[$('[data-morph="'+el.dataset.morph+'"]',previous),el]);
 if(last===6&&page===10)pairs.push([$('.item:nth-child(5) .key',previous),$('.badge',next)]);
 if(section(last)!==section(page)){
  const glint=document.createElement('div');glint.className='glint';stage.append(glint);
  const wipe=motion(glint,[{transform:'translateX('+(-dir*110)+'%) skew(-22deg)',opacity:0},{opacity:.8,offset:.41},{transform:'translateX('+(dir*120)+'%) skew(-22deg)',opacity:0}],830);
  if(wipe)wipe.onfinish=()=>glint.remove(); else glint.remove();
 }
 for(const [from,to] of pairs){
  if(!from||!to||matched.has(to))continue;
  const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();
  if(!a.width||!b.width)continue;
  if(to.dataset.morph==='mark'){
   if(last===1||page===1){
    const distance=(v,w,k)=>(v[k]+v[k==='left'?'width':'height']/2-w[k]-w[k==='left'?'width':'height']/2)/scale;
    const dx=distance(b,a,'left'),dy=distance(b,a,'top');
    const fly=from.cloneNode(true);fly.classList.add('morphmark');fly.setAttribute('aria-hidden','true');
    const f=frame.getBoundingClientRect();
    Object.assign(fly.style,{left:(a.x-f.x)/scale+'px',top:(a.y-f.y)/scale+'px',width:a.width/scale+'px',height:a.height/scale+'px',position:'absolute',color:getComputedStyle(from).color});
    frame.append(fly);activeFlights.add(fly);
    motion(from,[{opacity:0},{opacity:0}],345);
    const travel=motion(fly,[{transform:'none',opacity:1},{transform:'translate('+dx*.5+'px,'+(dy*.5-72)+'px) rotate(48deg) scale('+(.45+.04*b.width/a.width)+')',offset:.46,opacity:.72},{transform:'translate('+dx+'px,'+dy+'px) rotate(90deg) scale('+b.width/a.width+')',opacity:0}],790,0,'cubic-bezier(.56,0,.2,1)');
    if(travel)travel.onfinish=()=>{activeFlights.delete(fly);fly.remove()}; else{activeFlights.delete(fly);fly.remove()}
   }
   continue;
  }
  matched.add(to);
  const dx=(a.left-b.left+(a.width-b.width)/2)/scale,dy=(a.top-b.top+(a.height-b.height)/2)/scale;
  const sx=a.width/b.width,sy=a.height/b.height;
  const head=['heading','section'].includes(to.dataset.morph);
  if(head){
   if(from.textContent===to.textContent){motion(from,[{opacity:0},{opacity:0}],360);continue}
   motion(to,[{opacity:0,transform:'translateX('+dir*65+'px)',clipPath:'inset(0 100% 0 0)'},{opacity:1,transform:'none',clipPath:'inset(0 0% 0 0)'}],565,90);continue
  }
  const move='translate('+dx+'px,'+dy+'px) scale('+sx+','+sy+')';
  if(to.dataset.morph==='media'){
   if(last===1||page===1){
    motion(to,[{opacity:0,transform:'scale(.76) translateY(60px)'},{opacity:1,transform:'none'}],740,190);
    continue
   }
   const distance=Math.abs(dx);
   motion(to,[{opacity:0,transform:move},{opacity:.74,transform:'translate('+dx*.62+'px,'+(dy*.62-(distance>200?35:0))+'px) scale(.90)',offset:.41},{opacity:1,transform:'none'}],740,0,'cubic-bezier(.46,.02,.12,1)');
   motion($('.placeholder',to),[{opacity:0,transform:'scale(.82)'},{opacity:1,transform:'none'}],430,245);
   motion(from,[{opacity:1,transform:'none'},{opacity:0,transform:'translate('+-dx+'px,'+-dy+'px) scale('+(1/sx)+','+(1/sy)+')'}],355);
  }else{
   const same=to.textContent===from.textContent&&to.textContent.trim();
   if(same||to.dataset.morph.startsWith('survey')){
    motion(to,[{transform:move,backgroundColor:getComputedStyle(from).backgroundColor,color:getComputedStyle(from).color},{transform:'none'}],715,0,'cubic-bezier(.42,.03,.14,1)');
   }else motion(to,[{opacity:0,transform:'translateY(24px) scale(.72)'},{opacity:1,transform:'none'}],540,145);
   motion(from,[{opacity:0},{opacity:0}],360);
  }
 }
 // Retire the old layer only when its own exit has finished.
 const fade=motion(previous,[{opacity:1},{opacity:0}],305,0,'ease-in');
 if(fade)fade.onfinish=()=>{previous.classList.remove('leaving');if(previous!==pages[page])previous.hidden=true};
 else{previous.classList.remove('leaving');if(previous!==pages[page])previous.hidden=true}
 all('[data-enter],.head h1',previous).forEach((el,i)=>motion(el,[{transform:'none'},{transform:'translateX('+-dir*(45+i*6)+'px) scale(.96)',opacity:0}],255));
 all('[data-enter]',next).forEach((el,i)=>{
  if(el.querySelector('[data-morph]')&&matched.has($('.key',el))){
   const label=el.lastElementChild;
   if(getComputedStyle(label).display==='contents')Array.from(label.children).forEach(child=>enter(child,dir,i));
   else enter(label,dir,i)
  }
  else enter(el,dir,i)
 });
 if(!$('.head',previous))enter($('.head',next),dir);
 if($('.badge',next)&&!matched.has($('.badge',next)))motion($('.badge',next),[{opacity:0,transform:'translateY(30px) scale(.5)'},{opacity:1,transform:'none'}],510,140);
 if(headingIsNew(previous,next))enter($('.eyebrow',next),dir);
 const visual=$('.visual',next);
 if(visual&&!matched.has(visual)&&!$('.timer',visual))enter(visual,dir,2)
}
function headingIsNew(a,b){return $('.eyebrow',a)?.textContent!==$('.eyebrow',b)?.textContent}
function dismiss(){
 if(!modal.open){closePanel();return}
 const was=mode,el=was==='focusView'?all('.item',pages[page])[focused]:null;
 let end='translateY(14px) scale(.96)';
 if(el){
 const a=el.getBoundingClientRect(),b=modal.getBoundingClientRect();
 end='translate('+(a.left-b.left+(a.width-b.width)/2)+'px,'+(a.top-b.top+(a.height-b.height)/2)+'px) scale('+a.width/b.width+','+a.height/b.height+')';
 }
 const a=motion(modal,[{opacity:1,transform:'none'},{opacity:0,transform:end}],el?290:155,0,'cubic-bezier(.55,0,.78,.42)');
 if(a)a.onfinish=()=>{if(mode===was)closePanel()};
 else closePanel();
}
function closePanel(){
 if(!modal.open)return;
 modal.getAnimations().forEach(a=>a.cancel());
 modal.close();modal.innerHTML='';mode='';prevPanel='';
 if(restored?.isConnected)restored.focus({preventScroll:true});
 restored=null;
}
function openPanel(kind,title,html){
 if(!modal.open){
  restored=document.activeElement;
  all('video',pages[page]).forEach(v=>v.pause());
 }
 modal.getAnimations().forEach(a=>a.cancel());mode=kind;modal.className=kind;
 modal.innerHTML='<header><h2 id="modtitle">'+esc(title)+'</h2>'+btn('close','','close','','aria-label="Close"')+'</header><div class="dialogbody">'+html+'</div>';
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
 motion(modal,[{opacity:0,transform:'translateY(18px) scale(.94)'},{opacity:1,transform:'none'}],310);
}
function over(){
 openPanel('map','Slide index','<div class="overview">'+course.slides.map(d=>'<button style="--s:'+sectionAccent(section(d.number))+'" class="'+(d.number===page?'selected':'')+'" data-do="jump" data-n="'+d.number+'"><b>'+two(d.number)+'</b>'+esc(d.title)+'</button>').join('')+'</div>');
 $('.selected',modal)?.scrollIntoView({block:'nearest'});
}
function pace(){
 const b=$('[data-do=pace]'),dots=all('.beats b');
 const enabled=!paceID;
 clearInterval(paceID);paceID=null;
 b.setAttribute('aria-pressed',String(enabled));
 b.innerHTML=icon('pulse')+(enabled?'Stop rhythm':'Practice rhythm');
 dots.forEach(el=>el.classList.remove('beat'));
 if(enabled){
  let j=0;
  function tick(){
   dots.forEach((el,k)=>el.classList.toggle('beat',k===j));
   motion(dots[j],[{transform:'scaleY(1)'},{transform:'scaleY(2.5)',offset:.3},{transform:'scaleY(1)'}],440);
   j=(j+1)%dots.length;
  }
  tick();paceID=setInterval(tick,60000/110)
 }
}
function syncMonitor(){
 if(!monitor||monitor.closed)return;
 const d=sNow(),n=monitor.document,video=files(page).find(v=>v.media_type==='video');
 n.title='Presenter • '+two(page);
 n.body.style.setProperty('--accent',sectionAccent(section(page)));
 n.body.innerHTML='<div class="board"><div class="tag">Presenter notes &nbsp; / &nbsp; '+two(page)+' of 30</div><h1>'+esc(d.title)+'</h1><h3>Learning objective</h3><p>'+esc(d.objective)+'</p><h3>Discussion and practice</h3>'+d.notes.map(c=>'<p>'+esc(c)+'</p>').join('')+
 (video?'<h3>Video cue</h3><p>'+esc(video.description)+' ('+video.insertion_status+')</p>':'')+
 (d.quiz?'<h3>Audience question</h3><p>'+esc(d.quiz.question)+'</p><p>'+esc(d.quiz.explanation)+'</p>':'')+
 (d.review?'<div class="verification"><b>SOURCE VERIFICATION REQUIRED</b>'+esc(d.review)+'</div>':'')+
 (d.source?'<details><summary>Original source</summary><pre>'+esc(d.source)+'</pre></details>':'')+
 '<div class="subnav">'+btn('prev','Previous','left','minor',page===1?'disabled':'')+btn('next','Next','right','solid',page===30?'disabled':'')+'</div></div>';
 n.documentElement.scrollTop=0;
}
function separate(){
 if(!monitor||monitor.closed){
  monitor=window.open('','_blank','popup,width=685,height=840');
  if(!monitor){$('.dialogbody',modal).insertAdjacentHTML('afterbegin','<p>Allow pop-ups for this local page, or use the notes here.</p>');return}
  const doc=monitor.document,link=doc.createElement('link');link.rel='stylesheet';link.href=new URL('styles.css',document.baseURI).href;
  doc.head.append(link);doc.body.className='monitor';
  doc.addEventListener('click',e=>{const ctl=e.target.closest('button');if(ctl)controls[ctl.dataset.do]?.()});
  doc.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')go(page-1);if(e.key==='ArrowRight')go(page+1)});
 }
 syncMonitor();closePanel();monitor.focus()
}
function notes(){
 const d=sNow(),video=files(page).find(a=>a.media_type==='video');
 const q=d.quiz?.question||d.notes.join(' ').match(/[^.?!]*\?/g)?.at(-1)||'Which action comes first, and why?';
 openPanel('present','Presenter  /  '+two(page)+'   '+d.title,btn('separate','Open separate window','full')+'<h3>Learning objective</h3><p>'+esc(d.objective)+'</p><h3>Explanation</h3><p>'+esc(d.notes[0])+'</p><h3>Practical demonstration</h3><p>'+d.notes.slice(1).map(esc).join('</p><p>')+'</p><h3>Ask the audience</h3><p>'+esc(q)+'</p>'+
 (video?'<h3>Video cue</h3><p>'+esc(video.description)+'. Pause at the key action and ask what comes next.</p><p>'+esc(video.filename)+' ('+video.insertion_status+')</p>':'')+
 '<div class="subnav">'+btn('notePrev','Previous','left','minor',page===1?'disabled':'')+btn('source','Source review','book')+btn('noteNext','Next','right','minor',page===30?'disabled':'')+'</div>');
}
function sourcePanel(){
 const d=sNow();prevPanel=mode;
 openPanel('sourceview','Source  /  '+two(page)+'   '+d.title,(prevPanel?btn('back','Back','left'):'')+
 (d.review?'<div class="verification"><b>SOURCE VERIFICATION REQUIRED</b>'+esc(d.review)+'</div>':'')+
 (d.supplementary?'<h3>Supplementary clinical guidance</h3><p>The teaching slide includes safety qualifications from the references below. The source text is preserved here for comparison.</p>':'')+
 (d.source?'<h3>Original course text for review</h3><pre>'+esc(d.source)+'</pre>':'<p><b>'+esc(course.presenter)+'</b><br>'+esc(course.role)+(course.preparedBy?'<br><br><b>'+esc(course.preparedBy)+'</b><br>'+esc(course.preparedRole||''):'')+'</p>')+
 '<h3>Supplementary references</h3><p class="references">'+d.references.map(esc).join('\n\n')+'</p>');
}
function quiz(){
 const d=sNow(),q=d.quiz;
 openPanel('quiz','Knowledge check','<span class="tag">Illustrative clinical scenario</span><p class="stem">'+esc(q.story)+'</p><h3 class="question">'+esc(q.question)+'</h3><div class="answers">'+q.choices.map((a,i)=>'<button data-do="answer" data-i="'+i+'">'+String.fromCharCode(65+i)+' &nbsp; '+esc(a)+'</button>').join('')+'</div><div role="status" class="feedback"></div><div class="actions">'+btn('source','Original source','book')+btn('retry','Reset','reload')+'</div>');
 if(checked[page]!==undefined)answer(checked[page]);
}
function answer(i){
 const q=sNow().quiz;checked[page]=i;
 all('.answers button',modal).forEach((el,k)=>{el.className=k===q.correct?'right':k===i?'wrong':'';el.setAttribute('aria-pressed',k===i)});
 const hint=$('.feedback',modal);hint.innerHTML='<b>'+(q.correct===i?'Correct. ':'The best answer is '+String.fromCharCode(65+q.correct)+'. ')+'</b>'+esc(q.explanation);
 enter(hint);hint.scrollIntoView({block:'nearest'})
}
function focusStep(i=0){
 const d=sNow(),it=d.items[i];
 if(!it){dismiss();return}
 const from=mode==='focusView'?$('.detail',modal):all('.item',pages[page])[i];
 const r=from.getBoundingClientRect(),dir=i>=focused?1:-1,changed=mode==='focusView';
 focused=i;
 openPanel('focusView',d.title,'<div class="detail"><div class="tag">'+key(it.key)+' &nbsp; / &nbsp; '+two(i+1)+' of '+two(d.items.length)+'</div><h3 class="big">'+esc(it.title)+'</h3><p>'+esc(it.text)+'</p></div><div class="subnav">'+btn('backStep','Previous','left','minor',!i?'disabled':'')+btn('close','Overview','grid')+btn('forwardStep',i===d.items.length-1?'Finish':'Next','right','solid')+'</div>');
 if(changed)enter($('.detail',modal),dir);
 else{
  modal.getAnimations().forEach(a=>a.cancel());
  const t=modal.getBoundingClientRect();
  motion(modal,[{opacity:.25,transform:'translate('+(r.x-t.x+(r.width-t.width)/2)+'px,'+(r.y-t.y+(r.height-t.height)/2)+'px) scale('+r.width/t.width+','+r.height/t.height+')'},{opacity:1,transform:'none'}],435)
 }
}
function expand(){
 const a=current(page);if(!a||a.insertion_status!=='available')return;
 const v=$('video',document.getElementById(a.placeholder_id));
 const time=v?.currentTime||0;
 openPanel('lightbox',a.description,a.media_type==='image'?'<img src="'+a.url+'" alt="'+esc(a.description)+'">':'<video src="'+a.url+'" controls playsinline></video>');
 if(v){const big=$('video',modal);big.currentTime=time;big.ontimeupdate=()=>{if(Number.isFinite(big.currentTime))v.currentTime=big.currentTime}}
}
function renderTime(n){
 const t=clocks[n],root=pages[n],secs=Math.ceil(t.ms/1000);
 $('time',root).textContent=two(Math.floor(secs/60))+':'+two(secs%60);
 $('.hand',root).style.strokeDashoffset=1-t.ms/t.total;
 $('[data-do=time]',root).innerHTML=icon('video')+(t.id?'Pause':!t.ms?'Restart':t.total===t.ms?'Start':'Resume');
 $('.timer small',root).textContent=t.ms?'PRACTICE TIMER':'TIME IS UP';
}
function pauseTimer(n){const t=clocks[n];clearInterval(t.id);t.id=0;renderTime(n)}
function timer(reset=false){
 const n=page,total=n===19?120000:10000;
 const t=clocks[n]??={total,ms:total,id:0};
 if(reset){t.ms=total;pauseTimer(n);return}
 if(t.id){pauseTimer(n);return}
 const end=performance.now()+(t.ms||total);
 t.id=setInterval(()=>{t.ms=Math.max(0,end-performance.now());if(!t.ms)pauseTimer(n);else renderTime(n)},80);
 renderTime(n);
}
function noteMove(dir){
 const n=page+dir;if(!pages[n])return;
 go(n,false);notes()
}
async function fullscreen(){
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{openPanel('help','Fullscreen','Use the browser fullscreen command (F11 on Windows).')}
}
const controls={
 index:over,full:fullscreen,refresh:()=>rescan(true),presenter:notes,prev:()=>go(page-1),next:()=>go(page+1),focus:()=>focusStep(),
 close:dismiss,step:b=>focusStep(+b.dataset.i),jump:b=>go(+b.dataset.n),quiz,answer:b=>answer(+b.dataset.i),source:sourcePanel,
 tab:b=>switchFile(+b.dataset.tab),file:b=>{const a=assets[b.dataset.i];go(a.slide_number);switchFile(files(page).indexOf(a))},
 back:()=>prevPanel==='quiz'?quiz():notes(),retry:()=>{delete checked[page];quiz()},
 separate,pace,expand,time:()=>timer(),reset:()=>timer(true),notePrev:()=>noteMove(-1),noteNext:()=>noteMove(1),backStep:()=>focusStep(Math.max(0,focused-1)),forwardStep:()=>focusStep(focused+1)
};
function wire(){
 document.addEventListener('click',e=>{
  const el=e.target.closest('[data-do],button');
  if(el)controls[el.dataset.do||el.id]?.(el);
  else if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel()}
 });
 modal.oncancel=e=>{e.preventDefault();closePanel()};
 document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.target.tagName==='VIDEO')return;
  const k=e.key.toLowerCase();
  if(k===' '&&e.target.matches('button:focus-visible')&&mode!=='focusView'&&modal.open)return;
  if(modal.open){
   if(k==='escape'||(mode==='present'&&k==='p')){e.preventDefault();dismiss()}
   else if(mode==='focusView'&&['arrowleft','arrowright',' '].includes(k)){e.preventDefault();focusStep(Math.max(0,focused+(k==='arrowleft'?-1:1)))}
   else if(mode==='present'&&['arrowleft','arrowright'].includes(k)){e.preventDefault();noteMove(k==='arrowleft'?-1:1)}
   return;
  }
  const act={arrowleft:controls.prev,arrowright:controls.next,home:()=>go(1),end:()=>go(course.slides.length),f:fullscreen,m:over,p:notes,r:controls.refresh,' ':()=>sNow().items.length?focusStep():go(page+1),q:()=>sNow().quiz&&quiz(),s:sourcePanel}[k];
  if(act){e.preventDefault();act()}
 });
 let x,y;
 stage.addEventListener('touchstart',e=>{if(e.target.closest('video'))return;x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
 stage.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;if(Math.abs(dx)>55&&Math.abs(dx)>2*Math.abs(dy))go(page+(dx<0?1:-1));x=y=undefined},{passive:true});
 window.addEventListener('resize',()=>{setScale();fit(pages[page])});
 window.addEventListener('pagehide',()=>{if(monitor&&!monitor.closed)monitor.close()});
 window.addEventListener('hashchange',()=>go(+location.hash.slice(1)));
}
async function json(url){
 const response=await fetch(url,{cache:'no-store'});
 if(!response.ok)throw Error(url);
 return response.json()
}
async function start(){
 setScale();
 try{
  if(location.protocol==='file:')throw Error('local');
  [course,assets]=await Promise.all([json('slides.json'),json('manifest.json')]);
  if(course.slides.length!==30||new Set(assets.map(a=>a.placeholder_id)).size!==assets.length)throw Error('Invalid course files');
  create();wire();go(pages[+location.hash.slice(1)]?+location.hash.slice(1):1);await rescan(false)
 }catch(e){stage.innerHTML='<div id="boot"><h1>Start the local presentation</h1><br>Open start_local_server.bat on Windows, or run sh start_local_server.sh on macOS or Linux. Keep the server window open.<br><br>If the server is already running, check slides.json and manifest.json.</div>';if(location.protocol!=='file:')console.error(e)}
}
start();

