(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(Math.max(0,Math.floor(n))).padStart(2,'0');
const rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.floor(Math.random()*a.length)];
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

/* ---------- motion & sound ---------- */
const motion = true;
let soundOn = store.get('csd_sound')!=='off';
const sounds={};
['jingle','sleigh','chime','pop','firework'].forEach(n=>{sounds[n]=new Audio('assets/sounds/'+n+'.mp3');sounds[n].preload='auto';});
sounds.jingle.loop=true; sounds.jingle.volume=.45;
function play(n){ if(!soundOn&&n!=='jingle')return; const a=n==='jingle'?sounds[n]:sounds[n].cloneNode(); if(n!=='jingle')a.volume=.6; a.play().catch(()=>{}); }
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),3200);}

/* ---------- effects layer (drawn ABOVE the page, never blocks clicks) ---------- */
const cv=$('#fx'), cx=cv.getContext('2d'); let W,H;
function size(){const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);} addEventListener('resize',size); size();
const COLORS=['#ff4d5e','#ffc94d','#38d996','#57c7ff','#ff7ad9','#ffffff','#b794ff'];
const snow=Array.from({length:90},()=>({x:rnd(0,W),y:rnd(0,H),r:rnd(1,3.4),v:rnd(.3,1.3),p:rnd(0,6)}));
let parts=[], rockets=[];
function burst(x,y,color,n=70){for(let i=0;i<n;i++){const a=i/n*6.283+rnd(-.1,.1),s=rnd(1,7);parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:rnd(45,90),max:90,c:color||pick(COLORS),r:rnd(1.5,3.5),g:.07,drag:.975});}}
function confetti(n=180,x,y){for(let i=0;i<n;i++){const from=x!=null;parts.push({x:from?x:rnd(0,W),y:from?y:rnd(-H*.4,0),vx:from?rnd(-8,8):rnd(-1.5,1.5),vy:from?rnd(-12,-2):rnd(2,5),life:rnd(120,220),max:220,c:pick(COLORS),w:rnd(6,12),h:rnd(3,7),rot:rnd(0,6),spin:rnd(-.25,.25),g:from?.22:.03,drag:.99,conf:1});}}
function rocket(){rockets.push({x:rnd(W*.1,W*.9),y:H,vy:rnd(-13,-10),ty:rnd(H*.1,H*.45),c:pick(COLORS)});}
let showTimers=[];
function celebrate(big){
  showTimers.forEach(clearTimeout); showTimers=[];
  confetti(big?260:140); burst(W/2,H*.35,null,110); play('firework'); play('chime');
  const n=big?16:6;
  for(let i=0;i<n;i++)showTimers.push(setTimeout(()=>{rocket(); if(i%4===3){play('firework');confetti(50);}},200+i*320));
  if(big){const b=$('#banner');b.classList.remove('show');void b.offsetWidth;b.classList.add('show');document.body.classList.add('partying');showTimers.push(setTimeout(()=>document.body.classList.remove('partying'),6000));}
}
let tick=0;
function fx(){
  tick++; cx.clearRect(0,0,W,H);
  if(motion){cx.fillStyle=document.body.classList.contains('day')?'rgba(180,40,60,.28)':'rgba(255,255,255,.65)';
    for(const f of snow){f.y+=f.v;f.x+=Math.sin(tick*.012+f.p)*.5;if(f.y>H){f.y=-6;f.x=rnd(0,W);}cx.beginPath();cx.arc(f.x,f.y,f.r,0,6.283);cx.fill();}}
  for(let i=rockets.length-1;i>=0;i--){const r=rockets[i];r.y+=r.vy;r.vy+=.09;parts.push({x:r.x+rnd(-2,2),y:r.y,vx:0,vy:1,life:18,max:18,c:'#ffd98a',r:2,g:0,drag:1});
    if(r.y<=r.ty||r.vy>=-1){burst(r.x,r.y,r.c);burst(r.x,r.y,'#fff',20);rockets.splice(i,1);}}
  parts=parts.filter(p=>{p.vx*=p.drag;p.vy=p.vy*p.drag+p.g;p.x+=p.vx;p.y+=p.vy;if(--p.life<=0||p.y>H+20)return false;
    cx.globalAlpha=Math.min(1,p.life/p.max*1.6);cx.fillStyle=p.c;
    if(p.conf){p.rot+=p.spin;cx.save();cx.translate(p.x,p.y);cx.rotate(p.rot);cx.fillRect(-p.w/2,-p.h/2,p.w,p.h*Math.abs(Math.sin(p.rot*1.7))+1);cx.restore();}
    else{cx.beginPath();cx.arc(p.x,p.y,p.r,0,6.283);cx.fill();}
    return true;});
  cx.globalAlpha=1; requestAnimationFrame(fx);
}
addEventListener('pointermove',e=>{if(motion&&e.pointerType==='mouse'&&Math.random()<.35)parts.push({x:e.clientX,y:e.clientY,vx:rnd(-.6,.6),vy:rnd(0,1),life:30,max:30,c:pick(['#ffd98a','#fff','#ff9aa8']),r:rnd(1,2.4),g:.02,drag:1});});

window.CSD={$,$$,esc,play,toast,burst,confetti,celebrate,rocket,get motion(){return motion}};

/* ---------- top bar ---------- */
$('#celebrate').onclick=()=>{celebrate(true);toast('🎆 Cheers to Christmas 2026 & New Year 2027!');};
const music=$('#music');
music.onclick=()=>{ if(sounds.jingle.paused){sounds.jingle.play().then(()=>{music.classList.add('on');music.textContent='⏸ Music';}).catch(()=>toast('Could not play the music file.'));}
  else{sounds.jingle.pause();music.classList.remove('on');music.textContent='🎵 Music';}};
const sfx=$('#sfx'); const paintSfx=()=>sfx.textContent=soundOn?'🔔':'🔕';
sfx.onclick=()=>{soundOn=!soundOn;store.set('csd_sound',soundOn?'on':'off');paintSfx();play('sleigh');toast(soundOn?'Sound effects on':'Sound effects off');}; paintSfx();
/* theme: follows the system by default; dark is true black */
const sys=matchMedia('(prefers-color-scheme: light)');
let mode=store.get('csd_theme')||'system';
function applyMode(){const day=mode==='light'||(mode==='system'&&sys.matches);document.body.classList.toggle('day',day);$('#mode').textContent={system:'🖥️ System',dark:'🌙 Dark',light:'☀️ Light'}[mode];}
$('#mode').onclick=()=>{mode={system:'dark',dark:'light',light:'system'}[mode];store.set('csd_theme',mode);applyMode();toast('Theme: '+mode);};
sys.addEventListener('change',applyMode);applyMode();

/* ---------- date, hero text, countdowns, clock ---------- */
let sim='live';
function now(){const n=new Date();if(sim!=='live'){const [y,m,d]=sim.split('-').map(Number);n.setFullYear(y,m-1,d);}return n;}
const key=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const HERO={'2026-12-25':['🎄 Merry Christmas','Merry Christmas from CSD'],'2026-12-30':['❄️ Year-End Gratitude','Goodbye 2026, Hello 2027'],'2026-12-31':['🥂 New Year’s Eve','The Final Hours of 2026'],'2027-01-01':['🎆 New Year’s Day','Happy New Year 2027!'],'2027-01-04':['🎉 Celebration Day','Let the Celebration Begin!']};
function hero(){const h=HERO[key(now())]||['✨ Festive Countdown','Christmas Cheer, New Year Sparkle'];$('#badge').textContent=h[0];
  $('#title').innerHTML=h[1].split(' ').map((w,i)=>`<span style="--i:${i}">${w}</span>`).join(' ');}
$('#sim').onchange=e=>{sim=e.target.value;hero();clock();calendars();if(sim==='2027-01-01'||sim==='2027-01-04')celebrate(true);};
const T={ny:Date.parse('2027-01-01T00:00:00+05:30'),ev:Date.parse('2027-01-04T09:00:00+05:30')};
function flip(el,v){if(el.textContent!==v){el.textContent=v;el.classList.remove('flip');void el.offsetWidth;el.classList.add('flip');}}
function clock(){const n=now();
  for(const k of ['ny','ev']){const ms=Math.max(0,T[k]-n.getTime());const v=[ms/864e5,ms/36e5%24,ms/6e4%60,ms/1e3%60];$$('#cd-'+k+' b').forEach((b,i)=>flip(b,pad(v[i])));
    const days=$('#days-left');if(k==='ev'&&days)days.textContent=ms?(ms>864e5?'in '+Math.ceil(ms/864e5)+' days':'almost here'):'today!';
    $('#st-'+k).textContent=ms?(k==='ny'?'Almost time to raise a toast to 2027':'Wrap your gift and pick your colours'):(k==='ny'?'🎆 Happy New Year 2027!':'🎉 It’s celebration day!');}
  const h=n.getHours(),m=n.getMinutes(),s=n.getSeconds();
  $('#hh').style.transform=`rotate(${h%12*30+m/2}deg)`;$('#mh').style.transform=`rotate(${m*6+s/10}deg)`;$('#sh').style.transform=`rotate(${s*6}deg)`;
  $('#digital').textContent=`${pad(h%12||12)}:${pad(m)}:${pad(s)} ${h>=12?'PM':'AM'}`;
  $('#today').textContent=n.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'});}

/* ---------- calendar ---------- */
const EV={'2026-12-25':['xmas','🎄 Christmas Day 2026: joy, kindness and the magic of giving.'],'2026-12-31':['eve','🥂 New Year’s Eve: the last evening of 2026.'],'2027-01-01':['ny','🎆 New Year’s Day 2027: a joyous year ahead to all.'],'2027-01-04':['party','🎉 CSD Celebration, Monday 4 January: full day, Secret Santa and games. Red, Green, White.']};
function month(el,y,m,title){let h=`<h4>${title}</h4><div class="cal">`+['Su','Mo','Tu','We','Th','Fr','Sa'].map(d=>`<i>${d}</i>`).join('');
  h+='<span></span>'.repeat(new Date(y,m,1).getDay());
  for(let d=1;d<=new Date(y,m+1,0).getDate();d++){const k=`${y}-${pad(m+1)}-${pad(d)}`,e=EV[k];h+=`<button type="button" class="${e?e[0]:''}${k===key(now())?' today':''}" ${e?`data-k="${k}"`:''}>${d}</button>`;}
  el.innerHTML=h+'</div>';
  $$('[data-k]',el).forEach(b=>b.onclick=()=>{$('#calnote').textContent=EV[b.dataset.k][1];play('chime');const r=b.getBoundingClientRect();burst(r.x+r.width/2,r.y+r.height/2,null,36);});}
function calendars(){month($('#dec'),2026,11,'December 2026');month($('#jan'),2027,0,'January 2027');}
$$('.ics').forEach(b=>b.onclick=()=>{const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//CSD NITK//NY2027//EN','BEGIN:VEVENT','UID:csd-nitk-ny2027@nitk.ac.in','DTSTAMP:20261230T073000Z','DTSTART;VALUE=DATE:20270104','DTEND;VALUE=DATE:20270105','SUMMARY:CSD NITK Christmas & New Year 2027 Celebration + Secret Santa','DESCRIPTION:Full day event. Dress code: Red / Green / White. Bring your Secret Santa gift.','LOCATION:Centre for System Design\\, NITK Surathkal','END:VEVENT','END:VCALENDAR'].join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));a.download='CSD_NITK_Celebration_2027.ics';a.click();toast('Calendar file downloaded');});

/* ---------- quotes ---------- */
const Q=[['May the last pages of 2026 be filled with gratitude, and the first pages of 2027 with courage and curiosity.','A CSD festive thought'],
['बीते लम्हों की खुशबू साथ रहे,\nनए सपनों की हर सुबह खास रहे;\nहँसी, उमंग और अपनापन यूँ ही बना रहे,\nCSD परिवार का हर दिन रोशन रहे।','CSD परिवार की ओर से'],
['Great things are built by people who bring their ideas, effort and kindness together.','A CSD festive thought'],
['दीपों-सी चमके हर एक राह,\nसपनों को मिले नई परवाज़;\nमेहनत, दोस्ती और खुशियों का संग रहे,\nहर दिन लाए सफलता का पैग़ाम।','नववर्ष की शुभकामनाएँ'],
['The smallest act of generosity can brighten someone’s entire year.','A CSD festive thought']];
let qi=0;
function quote(d){qi=(qi+d+Q.length)%Q.length;const el=$('#quote');el.classList.remove('swap');void el.offsetWidth;el.classList.add('swap');$('#qtext').textContent=Q[qi][0];$('#qby').textContent='— '+Q[qi][1];}
$('#qprev').onclick=()=>quote(-1);$('#qnext').onclick=()=>quote(1);setInterval(()=>{if(motion)quote(1)},9000);

/* ---------- people: faculty first, ordered by designation ---------- */
const RANK={'Professor':1,'Retd. Professor':2,'Associate Professor':3,'Assistant Professor':4,
 'Project Research Scientist - I':1,'Research associate':2,'Project Manager':3,'Senior Research Fellow':4,'Junior Research Fellow':5,'Project Associate':6,'Technical Assistant':7,'Technical Support Assistant- II':8,'Project Assistant':9,'Junior Project Assistant':10,'Junior Assistant':11,'Junior assistant':11};
const ROLE={'Research associate':'Research Associate','Junior assistant':'Junior Assistant','Technical Support Assistant- II':'Technical Support Assistant - II'};
TEAM.forEach(p=>{p.title=ROLE[p.role]||p.role;
  if(p.type==='faculty')p.display=(/Professor$/.test(p.role)&&!/^(Assistant|Associate)/.test(p.role)?'Prof. ':'Dr. ')+p.name;
  else p.display=p.name==='ANUP A MAHENDERKAR'?'Anup A Mahenderkar':p.name;});
TEAM.sort((a,b)=>(a.type!==b.type?(a.type==='faculty'?-1:1):(RANK[a.role]-RANK[b.role])||a.name.localeCompare(b.name)));

const TIER={
 prof:{color:'#f5c451',dark:'#3a2606',gif:'twinkle-tree',head:'With deep respect and warm regards',hello:'Respected',
  body:'Your wisdom and mentorship give CSD its direction. As 2026 closes, we thank you for guiding people and ideas with such generosity. May 2027 bring you excellent health, distinguished achievements and the joy of seeing those you mentor succeed.',
  verse:'ज्ञान का दीपक यूँ ही जलता रहे,\nआपका मार्गदर्शन हर राह सँवारता रहे।'},
 retd:{color:'#ff9f68',dark:'#3b1408',gif:'twinkle-tree',head:'With lasting gratitude',hello:'Respected',
  body:'What you have given to teaching and research continues to inspire us. This season we send you our heartfelt thanks. May 2027 bring you robust health, peaceful days and many happy moments with family and friends.',
  verse:'आपके अनुभव की रोशनी साथ रहे,\nहर दिन सुकून और सम्मान की बात रहे।'},
 assoc:{color:'#4ee0a5',dark:'#06301f',gif:'fireworks-2027',head:'Here’s to leading the way',hello:'Dear',
  body:'Your leadership turns good questions into meaningful work. Thank you for the energy you bring to CSD. May 2027 bring ambitious projects, strong collaborations, notable publications and time to enjoy every success.',
  verse:'हौसलों की उड़ान और ऊँची रहे,\nहर कोशिश नई पहचान गढ़ती रहे।'},
 asst:{color:'#6cc4ff',dark:'#07233f',gif:'fireworks-2027',head:'Fresh ideas, bright horizons',hello:'Dear',
  body:'Your fresh thinking and enthusiasm light up our community. Thank you for all you bring to students and colleagues. May 2027 open generous opportunities, rewarding research and remarkable growth for you.',
  verse:'नए विचारों की महक साथ रहे,\nहर सुबह तरक़्क़ी की सौग़ात रहे।'},
 research:{color:'#c39bff',dark:'#1f1040',gif:'waving-snowman',head:'To curiosity and discovery',hello:'Dear',
  body:'Your questions, experiments and late evenings move our work forward. Thank you for your dedication this year. May 2027 bring clear results, proud publications, new skills and confidence in every step.',
  verse:'मेहनत की रोशनी हो, सपनों का आसमान हो,\nहर दिन नई खोज हो, हर पल मुस्कान हो।'},
 manager:{color:'#ff6b7d',dark:'#3d0a16',gif:'secret-santa',head:'To the ones who make it happen',hello:'Dear',
  body:'You keep people, plans and promises moving together. Thank you for turning busy schedules into finished work. May 2027 bring smooth milestones, supportive teams, well-earned recognition and restful weekends.',
  verse:'साथ मिलकर जो राह बनाई, वह और निखरती जाए,\nनए साल की हर किरण आपके जीवन में खुशियाँ लाए।'},
 support:{color:'#4fe3e3',dark:'#062f33',gif:'secret-santa',head:'With heartfelt thanks',hello:'Dear',
  body:'So much at CSD runs well because of the care you give it. Thank you for your patient, dependable work all year. May 2027 bring you good health, happiness at home, fresh opportunities and plenty to smile about.',
  verse:'रिश्तों में अपनापन, काम में नई उड़ान रहे,\nआपके जीवन में सुख, शांति और सम्मान रहे।'}};
const EXTRA=['आने वाले हर कल में खुशियों के नए रंग रहें,\nबीते साल की अच्छी यादें हमेशा संग रहें।','हर सुबह नई रोशनी लेकर आए,\nहर कोशिश नई मंज़िल तक जाए।','आपकी मुस्कान से महकता रहे CSD का हर कोना,\nनया साल लाए खुशियाँ, हर सपना हो सलोना।'];
const tierOf=p=>p.type==='faculty'?({'Professor':'prof','Retd. Professor':'retd','Associate Professor':'assoc','Assistant Professor':'asst'}[p.role]):/Manager/.test(p.role)?'manager':/Research|Scientist|associate|Associate/.test(p.role)?'research':'support';
const initials=n=>n.replace(/^(Dr|Prof)\.\s*/i,'').split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
const imgURL=u=>u.startsWith('https://csd.nitk.ac.in/strapi/uploads/')?`https://csd.nitk.ac.in/_next/image?q=75&url=${encodeURIComponent(u)}&w=640`:u;
function photo(p){const f=`<div class="initials" ${p.img?'hidden':''}>${esc(initials(p.name))}</div>`;
  return p.img?`<img src="${esc(imgURL(p.img))}" data-direct="${esc(p.img)}" alt="${esc(p.display)}" loading="lazy">`+f:f;}
document.addEventListener('error',e=>{const i=e.target;if(i.tagName!=='IMG'||!i.dataset.direct)return;if(!i.dataset.tried){i.dataset.tried=1;i.src=i.dataset.direct;}else{i.nextElementSibling.hidden=false;i.remove();}},true);

let filter='all',query='',shown=[];
const HEAD={'Professor':'Professors','Retd. Professor':'Retired Professor','Associate Professor':'Associate Professors','Assistant Professor':'Assistant Professors','Project Research Scientist - I':'Research Scientist','Research associate':'Research Associate','Project Manager':'Project Managers','Senior Research Fellow':'Senior Research Fellow','Junior Research Fellow':'Junior Research Fellows','Project Associate':'Project Associates'};
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.05});
function team(){
  const q=query.trim().toLowerCase();
  shown=TEAM.filter(p=>(filter==='all'||p.type===filter)&&(!q||(p.display+' '+p.title+' '+p.dept).toLowerCase().includes(q)));
  let html='';
  for(const type of ['lead','faculty','staff']){
    const list=shown.filter(p=>type==='lead'?p.lead:p.type===type&&!p.lead); if(!list.length)continue;
    html+=`<h3 class="group">${{lead:'⭐ CSD Coordinators',faculty:'🎓 Faculty',staff:'🤝 Staff'}[type]} <small>${list.length}</small></h3>`;
    let last='';
    list.forEach((p,i)=>{const head=p.lead?'Heads of CSD':HEAD[p.role]||'Technical & Office Team';
      if(head!==last){if(last)html+='</div>';html+=`<h4 class="sub">${head}</h4><div class="grid">`;last=head;}
      const t=tier(p);
      html+=`<button type="button" class="person" data-id="${p.id}" style="--c:${t.color};--d:${i%6*70}ms"><span class="ph">${photo(p)}</span><span class="info"><strong>${esc(p.display)}</strong><em>${esc(p.title)}</em><small>${esc(p.dept)}</small><u>Open invitation ✉</u></span></button>`;});
    html+='</div>';
  }
  $('#people').innerHTML=html||'<p class="empty">No one matches that search.</p>';
  $('#count').textContent=`Showing ${shown.length} of ${TEAM.length}`;
  $$('#people .person').forEach(c=>{io.observe(c);c.onclick=()=>invite(c.dataset.id);
    c.onpointermove=e=>{if(!motion||e.pointerType!=='mouse')return;const r=c.getBoundingClientRect();c.style.setProperty('--rx',((.5-(e.clientY-r.y)/r.height)*14)+'deg');c.style.setProperty('--ry',(((e.clientX-r.x)/r.width-.5)*14)+'deg');};
    c.onpointerleave=()=>{c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg');};});
}
$$('#tabs button').forEach(b=>b.onclick=()=>{filter=b.dataset.f;$$('#tabs button').forEach(x=>x.classList.toggle('on',x===b));team();play('pop');});
$('#search').oninput=e=>{query=e.target.value;team();};

/* ---------- coordinators, always first ---------- */
const LEADS=[['f-1','Dr. K. V. Gangadharan','PIC','Participating Institute Coordinator'],['f-2','Dr. Pruthviraj Umesh','IDC','Institute Development Coordinator'],['f-3','Dr. Mohit P. Tahiliani','IIC','Institute Integration Coordinator'],['f-4','Dr. Mervin Joe Thomas','IOC','Institute Outreach Coordinator'],['f-42','Dr. Sowmya Kamath S','App Development','Virtual Lab Mobile App Development Coordinator']];
LEADS.forEach(([id,name,code,post],i)=>{const p=TEAM.find(x=>x.id===id);Object.assign(p,{display:name,title:post+(code==='App Development'?'':' ('+code+')'),lead:i+1,code,post});});
TEAM.sort((a,b)=>(a.lead||99)-(b.lead||99)); /* stable sort: everyone else keeps their order */
$('#leads').innerHTML=TEAM.filter(p=>p.lead).map((p,i)=>`<button type="button" class="lead-card" data-id="${p.id}" style="--d:${i*.15}s"><span class="halo"><span class="face">${photo(p)}</span></span><b>${esc(p.code)}</b><strong>${esc(p.display)}</strong><em>${esc(p.post)}</em><small>${esc(p.dept)}</small><u>Open invitation ✉</u></button>`).join('');
$$('#leads .lead-card').forEach(c=>c.onclick=()=>invite(c.dataset.id));
const leadTier=p=>({color:'#ffd166',head:'With gratitude for leading CSD',hello:'Respected',verse:TIER.prof.verse,
  body:`As our ${p.post}, you give CSD its direction and the confidence to aim higher. As 2026 closes, we thank you for your leadership and care. May 2027 bring you excellent health, proud milestones and every success for the initiatives you champion.`});
const tier=p=>p.lead?leadTier(p):TIER[tierOf(p)];

/* ---------- personal invitation: envelope -> card ---------- */
let cur=null,verse=0,typer=null;
const modal=$('#modal');
const wishOf=p=>WISHES[p.id]||'May 2027 be kind and bright for you.';
const verses=p=>[tier(p).verse,...EXTRA];
function type(el,text){clearInterval(typer);if(!motion){el.textContent=text;return;}let i=0;el.textContent='';typer=setInterval(()=>{el.textContent=text.slice(0,i+=3);if(i>=text.length)clearInterval(typer);},18);}
function fill(p){
  cur=p;verse=0;const t=tier(p);
  modal.style.setProperty('--c',t.color);
  $('#env-name').textContent=p.display;
  $('#m-photo').innerHTML=photo(p);
  $('#m-name').textContent=p.display;$('#m-role').textContent=p.title;$('#m-dept').textContent=p.dept;
  $('#m-head').textContent=t.head;$('#m-hello').textContent=`${t.hello} ${p.display},`;
  $('#m-body').textContent=t.body;$('#m-wish').textContent=wishOf(p);$('#m-verse').textContent=verses(p)[0];
}
function openCard(){modal.classList.add('open');play('chime');confetti(120,W/2,H*.55);type($('#m-wish'),wishOf(cur));}
function invite(id,direct){const p=TEAM.find(x=>x.id===id);if(!p)return;fill(p);modal.classList.remove('open');modal.hidden=false;document.body.style.overflow='hidden';play('sleigh');if(direct)openCard();}
function close(){modal.hidden=true;document.body.style.overflow='';clearInterval(typer);}
function step(d){const list=shown.length?shown:TEAM;const i=list.findIndex(p=>p.id===cur.id);fill(list[(i+d+list.length)%list.length]);openCard();}
$('#envelope').onclick=()=>{const e=$('#envelope');e.classList.add('opening');setTimeout(()=>{e.classList.remove('opening');openCard();},motion?900:0);};
$('#m-close').onclick=close;modal.onclick=e=>{if(e.target===modal)close();};
$('#m-prev').onclick=()=>step(-1);$('#m-next').onclick=()=>step(1);
$('#m-again').onclick=()=>{verse=(verse+1)%verses(cur).length;type($('#m-verse'),verses(cur)[verse]);play('pop');};
$('#m-party').onclick=()=>celebrate(false);
const message=()=>`${tier(cur).hello} ${cur.display},\n\n${tier(cur).body}\n\n${wishOf(cur)}\n\n${$('#m-verse').textContent||verses(cur)[verse]}\n\nYou are invited: Monday, 4 January 2027, full-day celebration.\nSecret Santa and fun games. Dress code: Red, Green, White. Please bring your wrapped gift.\n\nWarm wishes,\nCentre for System Design, NITK Surathkal`;
function copy(text,done){const fb=()=>{const a=document.createElement('textarea');a.value=text;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();toast(done);};
  navigator.clipboard?navigator.clipboard.writeText(text).then(()=>toast(done),fb):fb();}
$('#m-copy').onclick=()=>copy(message(),'Invitation text copied');
$('#m-link').onclick=()=>copy(location.href.split(/[?#]/)[0]+'?to='+cur.id,location.protocol==='file:'?'Link copied. It works only on this computer until the folder is hosted.':'Personal link copied');
$('#m-save').onclick=()=>{ // personal card as a PNG (no remote photo, so the browser allows saving)
  const t=tier(cur),c=document.createElement('canvas');c.width=1080;c.height=1350;const g=c.getContext('2d');
  const gr=g.createLinearGradient(0,0,0,1350);gr.addColorStop(0,'#000');gr.addColorStop(1,'#14070a');g.fillStyle=gr;g.fillRect(0,0,1080,1350);
  for(let i=0;i<180;i++){g.fillStyle=`rgba(255,255,255,${rnd(.2,.8)})`;g.beginPath();g.arc(rnd(0,1080),rnd(0,1350),rnd(1,3.5),0,7);g.fill();}
  g.strokeStyle=t.color;g.lineWidth=4;g.strokeRect(40,40,1000,1270);g.textAlign='center';
  let y=140;const line=(s,font,col,lh,gap=0)=>{g.font=font;g.fillStyle=col;for(const para of s.split('\n')){let row='';for(const w of para.split(' ')){if(g.measureText(row+w).width>880&&row){g.fillText(row.trim(),540,y);y+=lh;row='';}row+=w+' ';}g.fillText(row.trim(),540,y);y+=lh;}y+=gap;};
  line('CSD • NITK SURATHKAL','bold 30px sans-serif',t.color,40,40);line('Christmas 2026 & New Year 2027','bold 48px Georgia,serif','#fff',60,40);
  line(cur.display,'bold 56px Georgia,serif',t.color,68);line(cur.title,'28px sans-serif','#cfd6ee',38,40);
  line(t.body,'28px sans-serif','#fff',42,24);line(wishOf(cur),'italic 32px Georgia,serif','#ffe9b0',46,30);line(verses(cur)[verse],'30px "Noto Sans Devanagari",sans-serif','#fff',48,34);
  line('Monday, 4 January 2027 • Full day','bold 34px sans-serif',t.color,48);line('Secret Santa • Games • Red | Green | White','26px sans-serif','#cfd6ee',38);
  const a=document.createElement('a');a.href=c.toDataURL('image/png');a.download='Invitation_'+cur.display.replace(/[^\p{L}\p{N}]+/gu,'_')+'.png';a.click();toast('Card saved as an image');};
addEventListener('keydown',e=>{if(modal.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1);});

/* ---------- Secret Santa ---------- */
$$('#checks input').forEach(c=>c.onchange=()=>{const n=$$('#checks input:checked').length;$('#bar').style.width=n*25+'%';$('#ready').textContent=n===4?'4 / 4: you are Secret Santa ready! 🎉':n+' / 4 festive steps ready';play(n===4?'chime':'pop');if(n===4)celebrate(false);});
const CLUES=['A little gift wrapped with cheer: guess who sits nearby when deadlines are near!','I love great coffee and big ideas, and I surely wore something festive today.','Ho ho ho! You stayed on the nice list all of 2026. Enjoy this surprise!','Look for the person smiling a little too mysteriously during the games.','From lab benches to laughter, this small token carries big wishes.','Unwrap slowly! Your Secret Santa thinks you are a true star.'];
$('#clue').onclick=()=>{$('#cluebox').textContent='“'+pick(CLUES)+'”';play('pop');};
let pairs=null;const sel=$('#who');sel.innerHTML=TEAM.map(p=>`<option value="${p.id}">${esc(p.display)}</option>`).join('');
$('#shuffle').onclick=()=>{const ids=TEAM.map(p=>p.id);for(let i=ids.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]];}
  pairs={};ids.forEach((id,i)=>pairs[id]=ids[(i+1)%ids.length]); /* one big circle: nobody draws themselves */
  $('#lookup').hidden=false;$('#match').textContent='';play('sleigh');confetti(90);toast('Demo pairings shuffled for all '+ids.length);};
$('#reveal').onclick=()=>{if(!pairs)return;const r=TEAM.find(p=>p.id===pairs[sel.value]);$('#match').textContent='🎁 '+r.display+' • '+r.title;play('chime');};
$('#hide').onclick=()=>$('#match').textContent='';

/* ---------- greeting film, reveal on scroll ---------- */
$('#film').addEventListener('play',()=>{if(!sounds.jingle.paused)music.click();});
$$('.reveal').forEach(e=>io.observe(e));
for(let i=1;i<=12;i++){const n=document.createElementNS('http://www.w3.org/2000/svg','text');const a=i*Math.PI/6;n.setAttribute('x',100+Math.sin(a)*72);n.setAttribute('y',100-Math.cos(a)*72);n.textContent=i;$('#nums').appendChild(n);}
const lights=$('#lights');lights.innerHTML=Array.from({length:32},(_,i)=>`<i style="--c:${COLORS[i%5]};--d:${i%7*.18}s"></i>`).join('');

hero();clock();setInterval(clock,1000);calendars();quote(0);team();fx();
const to=new URLSearchParams(location.search).get('to');
if(to)invite(to); else if(motion)setTimeout(()=>{confetti(110);rocket();rocket();},700);
})();
