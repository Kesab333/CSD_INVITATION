/* Gallery: shows whatever is in assets/gallery. See README.txt for how new files are picked up. */
(function(){
'use strict';
const C=window.CSD,{$,$$,esc}=C;
const DIR='assets/gallery/';
const IMG=/\.(jpe?g|png|gif|webp|avif|bmp|svg)$/i, VID=/\.(mp4|webm|ogv|mov|m4v)$/i;
const found=new Map(), extra=[]; let items=[], view='ring', idx=0, angle=0, spin=true, auto=null, sig='';
const add=name=>{if((IMG.test(name)||VID.test(name))&&!found.has(name))found.set(name,{name,src:DIR+encodeURIComponent(name),video:VID.test(name)});};

function manifest(){return new Promise(res=>{const s=document.createElement('script');window.GALLERY_FILES=null;
  s.src=DIR+'manifest.js'+(location.protocol==='file:'?'':'?t='+Date.now());
  s.onload=()=>{s.remove();res(window.GALLERY_FILES||[])};s.onerror=()=>{s.remove();res([])};document.head.appendChild(s);});}
async function listing(){ // works on local servers and hosts that list folders
  if(!location.protocol.startsWith('http'))return [];
  try{const r=await fetch(DIR,{cache:'no-store'});if(!r.ok)return [];const d=new DOMParser().parseFromString(await r.text(),'text/html');
    return [...d.querySelectorAll('a[href]')].map(a=>decodeURIComponent(a.getAttribute('href').split('?')[0]).replace(/\\/g,'/').split('/').pop()).filter(Boolean);}catch(e){return [];}}
const exists=name=>new Promise(res=>{const v=VID.test(name),el=v?document.createElement('video'):new Image();
  el[v?'onloadedmetadata':'onload']=()=>res(true);el.onerror=()=>res(false);el.src=DIR+name;});
async function numbered(){ // 1.jpg, 2.png ... are found even with no manifest
  const out=[];for(let start=1;start<200;start+=10){const names=[];for(let n=start;n<start+10;n++)for(const e of ['jpg','jpeg','png','webp','gif','mp4'])names.push(n+'.'+e);
    const ok=await Promise.all(names.map(exists));const hit=names.filter((_,i)=>ok[i]);if(!hit.length)break;out.push(...hit);}return out;}
let probed=null;
async function scan(announce){
  const [m,l]=await Promise.all([manifest(),listing()]);
  if(probed===null||announce)probed=await numbered();
  // the folder listing is the truth when available; otherwise use the manifest
  const names=l.length?l:[...m,...probed];
  const ok=await Promise.all(names.map(n=>IMG.test(n)||VID.test(n)?exists(encodeURIComponent(n)):false));
  found.clear();names.filter((_,i)=>ok[i]).forEach(add);
  items=[...[...found.values()].sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true})),...extra];
  const s=items.map(i=>i.src).join();if(s!==sig){sig=s;render();}
  if(announce)C.toast(items.length+' items in the gallery');
}
const media=(it,full)=>it.video?`<video src="${esc(it.src)}" ${full?'controls autoplay':'muted loop autoplay'} playsinline></video>`:`<img src="${esc(it.src)}" alt="${esc(it.name)}" draggable="false" ${full?'':'loading="lazy"'}>`;
const title=it=>it.name.replace(/\.[^.]+$/,'').replace(/^\d+[-_ ]*/,'').replace(/[-_]+/g,' ');
let slots=[],target=null,speed=0,front=-1,cine=null,cidx=0,top=10;
function render(){
  const box=$('#gal');$('#galcount').textContent=items.length+' photos & videos';clearInterval(cine);front=-1;target=null;
  if(!items.length){box.className='';box.innerHTML='<p class="empty">No photos yet. Put them in <b>assets/gallery</b>, then run the update script (see README).</p>';return;}
  box.className=view;
  const card=(it,i,style='')=>`<button type="button" class="shot" data-i="${i}" style="${style}">${media(it)}<span>${esc(title(it))}</span></button>`;
  if(view==='ring'){ // short lists are repeated so the ring always looks full
    slots=[];const n=items.length<6?items.length*Math.ceil(6/items.length):Math.min(items.length,18);for(let i=0;i<n;i++)slots.push(i%items.length);
    box.innerHTML=`<div class="rays"></div><div class="carousel">${slots.map(i=>card(items[i],i)).join('')}</div><button type="button" class="arrow l" aria-label="Previous">‹</button><button type="button" class="arrow r" aria-label="Next">›</button><p class="caption"></p><div class="thumbs">${items.slice(0,18).map((it,i)=>`<button type="button" data-t="${i}">${media(it)}</button>`).join('')}</div>`;
    $('.arrow.l',box).onclick=()=>turnBy(-1);$('.arrow.r',box).onclick=()=>turnBy(1);
    $$('[data-t]',box).forEach(b=>b.onclick=()=>face(slots.indexOf(+b.dataset.t)));
    $$('.carousel .shot',box).forEach((b,s)=>b.onclick=()=>{if(moved)return;if(s===front)open(+b.dataset.i);else face(s);});
    place();
  } else if(view==='scatter'){
    box.innerHTML=items.map((it,i)=>card(it,i)).join('')+'<p class="hint">Drag the photos around • double-tap to open • tap 🔀 to toss again</p><button type="button" class="toss">🔀 Toss again</button>';
    $('.toss',box).onclick=()=>{toss();C.play('sleigh');};
    $$('.shot',box).forEach(b=>{let p=null;
      b.onpointerdown=e=>{p={x:e.clientX-b.offsetLeft,y:e.clientY-b.offsetTop};b.style.zIndex=++top;b.classList.add('lift');b.setPointerCapture(e.pointerId);C.play('pop');};
      b.onpointermove=e=>{if(!p)return;b.style.left=Math.max(0,Math.min(box.clientWidth-b.offsetWidth,e.clientX-p.x))+'px';b.style.top=Math.max(0,Math.min(box.clientHeight-b.offsetHeight,e.clientY-p.y))+'px';};
      b.onpointerup=b.onpointercancel=()=>{p=null;b.classList.remove('lift');};
      b.ondblclick=()=>open(+b.dataset.i);});
    toss();
  } else if(view==='cinema'){
    box.innerHTML='<div class="screen"></div><div class="progress"><i></i></div><p class="caption"></p>';
    const screen=$('.screen',box);
    const next=()=>{const i=cidx++%items.length,it=items[i],d=document.createElement('div');d.className='frame k'+(cidx%4);d.innerHTML=media(it);d.onclick=()=>open(i);screen.appendChild(d);while(screen.children.length>2)screen.firstChild.remove();
      $('.caption',box).textContent=title(it);const bar=$('.progress i',box);bar.style.animation='none';void bar.offsetWidth;bar.style.animation='';};
    next();cine=setInterval(()=>{if($('#light').hidden)next();},4000);
  } else {
    box.innerHTML=items.map((it,i)=>card(it,i,`--d:${i%8*90}ms`)).join('');
    $$('.shot',box).forEach(b=>{b.onclick=()=>open(+b.dataset.i);
      b.onpointermove=e=>{if(e.pointerType!=='mouse')return;const r=b.getBoundingClientRect(),x=(e.clientX-r.x)/r.width,y=(e.clientY-r.y)/r.height;b.style.transform=`perspective(700px) rotateX(${(.5-y)*22}deg) rotateY(${(x-.5)*22}deg) scale(1.05)`;b.style.setProperty('--mx',x*100+'%');b.style.setProperty('--my',y*100+'%');};
      b.onpointerleave=()=>b.style.transform='';});
  }
}
function toss(){const box=$('#gal');$$('.shot',box).forEach((b,i)=>{const W=box.clientWidth-b.offsetWidth,H=box.clientHeight-b.offsetHeight-50,n=items.length;
  const x=n<6?W*(i+.5)/n+(Math.random()-.5)*60:Math.random()*W;b.style.left=Math.max(0,Math.min(W,x))+'px';b.style.top=Math.random()*H+'px';b.style.rotate=(Math.random()*24-12)+'deg';});}
let drag=null,moved=false;
const g=$('#gal');
g.addEventListener('pointerdown',e=>{moved=false;if(view==='ring'&&!e.target.closest('.arrow,.thumbs')){drag={x:e.clientX,a:angle,last:e.clientX};target=null;speed=0;}});
addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientX-drag.x;if(Math.abs(d)>6)moved=true;angle=drag.a+d*.35;speed=(e.clientX-drag.last)*.35;drag.last=e.clientX;});
addEventListener('pointerup',()=>drag=null);addEventListener('pointercancel',()=>{drag=null;});
function face(s){const step=360/slots.length;let a=-s*step;while(a-angle>180)a-=360;while(angle-a>180)a+=360;target=a;speed=0;C.play('pop');}
function turnBy(d){face((front+d+slots.length)%slots.length);}
function place(){const list=$$('#gal .carousel .shot');if(!list.length)return;const step=2*Math.PI/list.length,w=list[0].offsetWidth,R=Math.max(0,Math.min(g.clientWidth/2-w*.45,w*1.55));
  let best=0,bf=-1;list.forEach((el,i)=>{const t=i*step+angle*Math.PI/180,x=Math.sin(t),f=(Math.cos(t)+1)/2;if(f>bf){bf=f;best=i;}
    el.style.transform=`translate(${x*R}px,${(f-1)*55}px) scale(${.45+.65*f}) perspective(900px) rotateY(${-x*38}deg)`;el.style.zIndex=Math.round(f*100);el.style.opacity=.25+.75*f;el.style.filter=`brightness(${.45+.55*f})`;});
  if(best!==front){front=best;list.forEach((el,i)=>el.classList.toggle('front',i===best));const i=slots[best];$('#gal .caption').textContent=title(items[i]);$$('#gal [data-t]').forEach((b,n)=>b.classList.toggle('on',n===i));}}
let idle=0;
(function turn(){if(view==='ring'&&$('#light').hidden){
  if(drag){}else if(target!==null){angle+=(target-angle)*.09;if(Math.abs(target-angle)<.3){angle=target;target=null;idle=150;}}
  else if(Math.abs(speed)>.25){angle+=speed;speed*=.95;}else if(idle>0)idle--;else if(spin&&!g.matches(':hover'))angle+=.22;
  place();}requestAnimationFrame(turn);})();

const light=$('#light');
const FX=['zoom','slidein','spinin','dropin'];
function show(){const it=items[idx],s=$('#slide');s.innerHTML=media(it,true);s.className='';void s.offsetWidth;s.className=FX[Math.floor(Math.random()*FX.length)];$('#cap').textContent=(idx+1)+' / '+items.length+' • '+title(it);}
function open(i){idx=i;light.hidden=false;document.body.style.overflow='hidden';show();C.play('chime');}
function close(){light.hidden=true;document.body.style.overflow='';$('#slide').innerHTML='';stop();}
function go(d){idx=(idx+d+items.length)%items.length;show();C.play('pop');}
function stop(){clearInterval(auto);auto=null;$('#l-play').textContent='▶ Slideshow';}
function love(x,y){for(let i=0;i<14;i++){const h=document.createElement('b');h.className='heart';h.textContent=['❤️','🎄','⭐','🎁','❄️'][i%5];h.style.left=x+(Math.random()*160-80)+'px';h.style.top=y+'px';h.style.animationDelay=Math.random()*.4+'s';document.body.appendChild(h);setTimeout(()=>h.remove(),2400);}C.play('pop');}
$('#l-love').onclick=e=>{const r=e.currentTarget.getBoundingClientRect();love(r.x+r.width/2,r.y);};
$('#slide').ondblclick=e=>love(e.clientX,e.clientY);
$('#l-play').onclick=()=>{if(auto)return stop();auto=setInterval(()=>go(1),3500);$('#l-play').textContent='⏸ Pause';};
$('#l-close').onclick=close;$('#l-prev').onclick=()=>go(-1);$('#l-next').onclick=()=>go(1);
light.onclick=e=>{if(e.target===light)close();};
let sx=null;light.addEventListener('pointerdown',e=>sx=e.clientX);light.addEventListener('pointerup',e=>{if(sx!=null&&Math.abs(e.clientX-sx)>60)go(e.clientX<sx?1:-1);sx=null;});
addEventListener('keydown',e=>{if(light.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1);});

$$('#views button').forEach(b=>b.onclick=()=>{view=b.dataset.v;$$('#views button').forEach(x=>x.classList.toggle('on',x===b));render();});
$('#slideshow').onclick=()=>{if(items.length){open(0);$('#l-play').click();}};
$('#rescan').onclick=()=>scan(true);
$('#pick').onchange=e=>{for(const f of e.target.files){const v=f.type.startsWith('video/');if(v||f.type.startsWith('image/'))extra.push({name:f.name,src:URL.createObjectURL(f),video:v});}
  items=[...items,...extra.filter(x=>!items.includes(x))];sig='';render();sig=items.map(i=>i.src).join();C.toast('Added for this viewing only. Copy files into assets/gallery to keep them.');};
scan();setInterval(()=>{if(light.hidden&&!drag)scan();},20000);
})();
