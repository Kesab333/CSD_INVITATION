/* 3D scenes built from the Stylized Christmas Pack (assets/models/pack.js). */
(function(){
'use strict';
const C=window.CSD;
const WISH=['Good health all year!','A breakthrough is on its way!','Laughter in every meeting!','May your deadlines be gentle!','A happy surprise awaits you!','Joy to your home!'];
const fail=()=>document.querySelectorAll('.stage3d').forEach(e=>e.classList.add('nogl'));
if(!window.THREE||!window.MODEL_PACK||!THREE.GLTFLoader){fail();return;}
const meshes=[];
function model(re,height){ // a copy of the matching parts, standing on y=0, centred, facing +z
  const inner=new THREE.Group();
  meshes.filter(m=>re.test(m.name)).forEach(m=>{const k=m.clone();k.material=m.material.clone();m.matrixWorld.decompose(k.position,k.quaternion,k.scale);
    if(/ChristmasTree_(Star|Lights|Garland|Ornaments)/.test(m.name)){k.position.x+=455;k.position.y+=5;}
    k.castShadow=true;inner.add(k);});
  inner.rotation.x=Math.PI/2;const wrap=new THREE.Group();wrap.add(inner);wrap.updateMatrixWorld(true);
  const b=new THREE.Box3().setFromObject(inner),s=height/(b.max.y-b.min.y),c=b.getCenter(new THREE.Vector3());
  inner.scale.setScalar(s);inner.position.set(-c.x*s,-b.min.y*s,-c.z*s);return wrap;}
function place(parent,obj,x,y,z,ry=0){const g=new THREE.Group();g.add(obj);g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);return g;}
function stage(el,camPos,look,fit){
  let r;try{r=new THREE.WebGLRenderer({antialias:true,alpha:true});}catch(e){el.classList.add('nogl');return null;}
  r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.outputEncoding=THREE.sRGBEncoding;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;el.appendChild(r.domElement);
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(34,1,.1,300);cam.position.set(...camPos);cam.lookAt(...look);
  scene.add(new THREE.HemisphereLight(0xffffff,0x302018,.9));
  const sun=new THREE.DirectionalLight(0xfff1d8,.85);sun.position.set(6,14,10);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10});sun.shadow.bias=-.002;scene.add(sun);
  const world=new THREE.Group();scene.add(world);
  const resize=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;cam.fov=cam.aspect<fit?2*Math.atan(Math.tan(17*Math.PI/180)*fit/cam.aspect)*180/Math.PI:34;cam.updateProjectionMatrix();};
  new ResizeObserver(resize).observe(el);resize();
  const S={r,scene,cam,world,el,clicks:[],vel:0,visible:true,drag:null};
  new IntersectionObserver(e=>S.visible=e[0].isIntersecting).observe(el);
  const ray=new THREE.Raycaster(),v=new THREE.Vector2();
  const hit=e=>{const b=r.domElement.getBoundingClientRect();v.set((e.clientX-b.x)/b.width*2-1,-(e.clientY-b.y)/b.height*2+1);ray.setFromCamera(v,cam);
    for(const h of ray.intersectObjects(S.clicks,true)){let o=h.object;while(o&&!S.clicks.includes(o))o=o.parent;if(o)return o;}return null;};
  r.domElement.addEventListener('pointerdown',e=>{S.drag={x:e.clientX,sx:e.clientX,sy:e.clientY};r.domElement.setPointerCapture(e.pointerId);});
  r.domElement.addEventListener('pointermove',e=>{if(S.drag){S.vel=(e.clientX-S.drag.x)*.006;world.rotation.y+=S.vel;S.drag.x=e.clientX;}else r.domElement.style.cursor=hit(e)?'pointer':'grab';});
  r.domElement.addEventListener('pointerup',e=>{const d=S.drag;S.drag=null;if(d&&Math.hypot(e.clientX-d.sx,e.clientY-d.sy)<6){const o=hit(e);if(o&&S.onClick)S.onClick(o,e);}});
  r.domElement.addEventListener('pointercancel',()=>S.drag=null);
  return S;
}
const wish=()=>WISH[Math.floor(Math.random()*WISH.length)];
function village(){
  const S=stage(document.getElementById('stage'),[0,9,22],[0,3.1,0],1.05);if(!S)return null;const w=S.world;
  const ground=new THREE.Mesh(new THREE.CylinderGeometry(7,6.4,.8,64),new THREE.MeshStandardMaterial({color:0xc9d4ea,roughness:.9}));ground.position.y=-.4;ground.receiveShadow=true;w.add(ground);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(7,.09,10,90),new THREE.MeshBasicMaterial({color:0xffc94d}));rim.rotation.x=Math.PI/2;w.add(rim);
  const act=[];const add=(o,kind,say)=>{o.userData={kind,say,hop:0,base:o.position.y,ry:o.rotation.y};S.clicks.push(o);act.push(o);return o;};
  add(place(w,model(/ChristmasTree_/,7),0,0,-.8),'tree','🎄 The tree is glowing!');
  add(place(w,model(/Character_Santa/,2.5),2.3,0,3.1,-.2),'who','🎅 Ho ho ho! See you on 4 January!');
  add(place(w,model(/Character_Elf/,1.7),-1.9,0,3.4,.25),'who','🧝 Your gift is being wrapped!');
  add(place(w,model(/Character_Snowman/,2.1),-3.8,0,1,.5),'who','⛄ Stay cool and merry!');
  add(place(w,model(/Character_Gingerbread/,1.4),3.9,0,.9,-.5),'who','🍪 Sweet wishes!');
  add(place(w,model(/GiftSack/,1.3),3.3,0,2.5,-.4),'gift');
  [['01',.3,3.9,.8],['02',-.8,2.6,.95],['03',1.1,2.2,.75],['04',-3,2.7,.7],['05',-1.2,4.6,.55]].forEach(([n,x,z,h])=>add(place(w,model(new RegExp('GiftBox_'+n),h),x,0,z,x),'gift'));
  [[-2.8,-2.6],[2.9,-2.5]].forEach(([x,z])=>place(w,model(/CandyCane_WBA_MAT/,1.8),x,0,z,x*.2));
  // train on a circular track
  const track=new THREE.MeshStandardMaterial({color:0x5b4636,roughness:.8});
  for(const rr of [5.55,6.05]){const t=new THREE.Mesh(new THREE.TorusGeometry(rr,.05,6,120),track);t.rotation.x=Math.PI/2;t.position.y=.05;w.add(t);}
  const cars=[/Train_Engine/,/Train_GiftCart/,/Train_PassengerCart/].map((re,i)=>{const g=place(w,model(re,[1.25,.95,1.1][i]),0,.05,0);g.userData={kind:'train'};S.clicks.push(g);return g;});
  // sleigh and reindeer
  const fly=new THREE.Group();w.add(fly);const rig=new THREE.Group();rig.position.set(5.4,6.4,0);rig.rotation.y=Math.PI;fly.add(rig);
  place(rig,model(/SantaSleigh/,1),0,0,-.6);place(rig,model(/Character_Santa/,1.1),0,.45,-.65);
  const deer=[[-.45,.9],[.45,.9],[0,2]].map(([x,z])=>place(rig,model(/Character_Reindeer/,.95),x,0,z));
  rig.userData={kind:'sleigh'};S.clicks.push(rig);
  const pts=(n,f,s,c)=>{const a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set(f(),i*3);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));return new THREE.Points(g,new THREE.PointsMaterial({color:c,size:s,transparent:true,opacity:.85}));};
  const rn=(a,b)=>a+Math.random()*(b-a);
  const flakes=pts(450,()=>[rn(-10,10),rn(0,12),rn(-8,8)],.08,0xffffff);S.scene.add(flakes);
  const glow=new THREE.PointLight(0xffb347,.9,12);glow.position.set(0,3,2);w.add(glow);
  let speed=1,boost=0,a=0,last=0;
  S.onClick=(o,e)=>{const u=o.userData;
    if(u.kind==='sleigh'){C.play('sleigh');C.celebrate(false);C.toast('🎅 Merry Christmas to all!');}
    else if(u.kind==='train'){boost=2.5;C.play('chime');C.toast('🚂 All aboard the 2027 express!');}
    else{u.hop=1;C.play(u.kind==='gift'?'chime':'pop');C.confetti(u.kind==='tree'?120:60,e.clientX,e.clientY);C.toast(u.kind==='gift'?'🎁 '+wish():u.say);}};
  S.update=t=>{const d=t-last;last=t;boost*=.98;a+=d*(.45+boost)*speed;
    cars.forEach((g,i)=>{const q=a-i*.36;g.position.x=Math.cos(q)*5.8;g.position.z=-Math.sin(q)*5.8;g.rotation.y=q+Math.PI/2;});
    act.forEach((o,i)=>{const u=o.userData;u.hop*=.955;const h=Math.abs(Math.sin(u.hop*11))*u.hop;
      if(u.kind==='tree'){const s=1+h*.07;o.scale.set(s,s,s);glow.intensity=.9+Math.sin(t*4)*.35+h*2;return;}
      o.position.y=u.base+h*1.4+(u.kind==='who'?Math.abs(Math.sin(t*2+i))*.12:0);
      o.rotation.y=u.ry+(u.kind==='gift'?(1-u.hop)*(u.hop>.02?12.566:0):Math.sin(t*1.4+i)*.18+h*3);});
    fly.rotation.y=t*.42;rig.position.y=6.4+Math.sin(t*1.6)*.4;deer.forEach((o,i)=>o.position.y=Math.abs(Math.sin(t*5+i*1.6))*.3);
    const p=flakes.geometry.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i)-.018-(i%3)*.006;if(y<0)y=12;p.setY(i,y);p.setX(i,p.getX(i)+Math.sin(t+i)*.004);}p.needsUpdate=true;
    if(!S.drag){S.vel*=.94;w.rotation.y+=S.vel+.0015;}};
  return S;
}
function mystery(){
  const S=stage(document.getElementById('giftstage'),[0,3.4,9],[0,1.6,0],1);if(!S)return null;
  const box=place(S.world,model(/GiftBox_01/,2.3),0,0,0,.5);S.clicks.push(box);
  const pals=[[/Character_Santa/,'Santa'],[/Character_Elf/,'the Elf'],[/Character_Reindeer/,'Rudolph'],[/Character_Snowman/,'the Snowman'],[/Character_Gingerbread/,'Gingerbread']].map(([re,n])=>{const g=place(S.world,model(re,3),0,0,0);g.visible=false;g.userData.n=n;return g;});
  const orbit=[1,2,3,4,5].map((n,i)=>place(S.world,model(new RegExp('GiftBox_0'+n),.5),0,0,0));
  let k=-1,open=0,target=0,timer;
  S.onClick=(o,e)=>{k=(k+1)%pals.length;pals.forEach((p,i)=>p.visible=i===k);target=1;C.play('chime');C.confetti(110,e.clientX,e.clientY);C.toast('🎁 '+pals[k].userData.n+' says: '+wish());clearTimeout(timer);timer=setTimeout(()=>target=0,3200);};
  S.clicks.push(...pals);
  S.update=t=>{open+=(target-open)*.1;box.scale.setScalar(Math.max(.001,1-open));box.rotation.z=open<.05&&t%3<.7?Math.sin(t*28)*.06:0;
    if(k>=0){const p=pals[k];p.visible=open>.02;p.scale.setScalar(Math.max(.001,open));p.rotation.y=(1-open)*6.283+Math.sin(t*2)*.3;p.position.y=Math.abs(Math.sin(t*4))*.2*open;}
    orbit.forEach((b,i)=>{const q=t*.7+i/5*6.283;b.position.set(Math.cos(q)*2.8,1+Math.sin(t*2+i)*.4,Math.sin(q)*2.8);b.rotation.y=t+i;});
    if(!S.drag){S.vel*=.94;S.world.rotation.y+=S.vel;}};
  return S;
}
const bin=Uint8Array.from(atob(window.MODEL_PACK),c=>c.charCodeAt(0)).buffer;
new THREE.GLTFLoader().parse(bin,'',gltf=>{
  gltf.scene.updateMatrixWorld(true);gltf.scene.traverse(o=>{if(o.isMesh)meshes.push(o);});
  const stages=[village(),mystery()].filter(Boolean);const clk=new THREE.Clock();let t=0,first=2;
  (function loop(){t+=Math.min(clk.getDelta(),.05);stages.forEach(s=>{if(s.visible||first){s.update(t);s.r.render(s.scene,s.cam);}});if(first)first--;requestAnimationFrame(loop);})();
},e=>{console.error(e);fail();});
})();
