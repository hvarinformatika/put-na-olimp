import * as T from 'three';
import {V,material,object,box,cyl,torus,texture,rng,ell,beam} from './art.js';
import {makeHero} from './characters.js';
import {world,makeSky,makeWater,stations} from './world.js';
import {CATEGORIES,POLIS,defaults,validate,preset,fields} from './catalog.js';
import {createFilm} from './film.js';
const $=id=>document.getElementById(id);
const key='put-na-olimp-prolog-v04',seenKey='put-na-olimp-film-v04';
const snapshot=new URLSearchParams(location.search).has('snapshot');
let saved=null;try{saved=JSON.parse(localStorage.getItem(key)||'null')}catch{}
let profile=saved?.profile||null,cfg=validate(saved?.avatar),tab=0,mode='menu',fromEditor='menu',webgl=true;
let quality='high';try{quality=localStorage.getItem('olimp-v04-quality')==='low'?'low':'high'}catch{}
const state={position:V(0,0,9),velocity:V(),yaw:Math.PI,vy:0,jumpY:0,found:new Set()};
const camTarget=V(0,1.4,7.6),cameraPos=V(0,2.85,14.55);
const pressed=new Set(),touch=new Map();
let renderer,scene,studio,camera,hero,activeWorld,water,sceneClouds,worldReady=false,npcs=[],birds=[],fountainDrops,flags=[],markers=[],near=null,dialog=null,busy=false,clock=0,last=0,lastRender=0,frameCount=0,showYaw=0,focus=0,focusTarget=0,drag=null,raf=0,toastTimer,freeze=false,lastNpcMarker=0;
const characterSize=.82;
const questions={
 temple:{q:'Čemu je služio hram?',a:['Trgovini robom','Štovanju bogova','Održavanju utrka'],correct:1},
 market:{q:'Kako se zvao javni trg polisa?',a:['Agora','Akropola','Labirint'],correct:0},
 harbor:{q:'Što je poticalo pomorstvo u Grčkoj?',a:['Velike pustinje','Jedna ravna obala','Brojni otoci i razvedena obala'],correct:2}
};
const population=[
 {name:'Damon',role:'Putnik',sex:'male',opts:{hairStyle:'curly',skin:'#ae7651',cape:'none',cloth:'#ede0c0',weapon:'staff'},route:[[-3.4,4.0],[-.9,4.0],[-.9,1.0],[-3.4,1.0]],text:'Dobro došao! Grčke zajednice nazivamo polisima. Svaki je polis imao vlastite zakone i način upravljanja.',speed:1.04},
 {name:'Thaleia',role:'Trgovkinja',sex:'female',opts:{hairStyle:'bun',cape:'none',garment:'long',cloth:'#a78036',capeColor:'#347c77',skin:'#e0b48e'},route:[[4.0,1.1],[4.0,4.2],[5.3,4.2],[4.0,4.2]],text:'Na agori možeš kupiti masline, vino, posuđe i druge proizvode. Pristupi oznaci agore i isprobaj zadatak.',speed:.88},
 {name:'Nikias',role:'Mornar',sex:'male',opts:{hairStyle:'short',skin:'#80523b',garment:'exomis',cape:'none',cloth:'#347c77',sandals:'simple'},route:[[12.6,-7.0],[13.2,-8.5],[13.6,-6.8]],text:'Plovimo od otoka do otoka. Uskoro ćeš i ti učiti ploviti Egejskim morem!',speed:.96},
 {name:'Myrto',role:'Stanovnica',sex:'female',opts:{hairStyle:'braid',garment:'chiton',cape:'short',capeColor:'#75638d',cloth:'#ede0c0',skin:'#cf916a'},route:[[-7.0,5.5],[-5.7,6.6],[-3.0,6.6],[-5.7,6.6]],text:'Hram nije nastao samo od bijelog kamena — njegov ukras nekada je bio šaren. Posjeti hram i provjeri što znaš.',speed:.85}
];
function toast(text){$('toast').textContent=text;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2800)}
function save(){try{saved={profile,avatar:{...cfg},progress:{found:[...state.found],position:state.position.toArray(),yaw:state.yaw},version:4};localStorage.setItem(key,JSON.stringify(saved));$('saveFlag').textContent='Spremljeno na ovom uređaju.';return true;}catch{toast('Spremanje nije dostupno u ovom pregledniku.');return false;}}
function restore(data){profile=data?.profile||null;cfg=validate(data?.avatar);state.found=new Set((data?.progress?.found||[]).filter(id=>stations.some(s=>s.id===id)));let pos=data?.progress?.position;state.position.set(0,0,9);if(Array.isArray(pos)&&pos.length===3&&pos.every(Number.isFinite))state.position.set(T.MathUtils.clamp(pos[0],-14.5,13.8),0,T.MathUtils.clamp(pos[2],-14.5,12.8));state.yaw=Number.isFinite(data?.progress?.yaw)?data.progress.yaw:Math.PI;state.jumpY=state.vy=0;state.velocity.set(0,0,0);}
function clearInputs(){pressed.clear();touch.clear();state.velocity.set(0,0,0);document.querySelectorAll('.pressed').forEach(el=>el.classList.remove('pressed'))}
function setMode(m){
 mode=m;for(const id of ['film','menu','profile','editor','hud'])$(id).hidden=(m==='walk'?'hud':m)!==id;
 document.body.classList.toggle('editing',m==='editor');
 if(m!=='film')film.stop();clearInputs();$('hint').hidden=true;$('card').hidden=true;$('settings').hidden=true;
 if(m==='menu'){const has=!!saved?.profile;$('continueBtn').hidden=!has;$('editSavedBtn').hidden=!has;$('menuSave').textContent=has?'Spremljeno: '+saved.profile.nickname+' · '+(saved.progress?.found?.length||0)+'/3 znamenitosti':'Prolog · 0.4';}
 if(m==='editor'){updateEditor();if(webgl&&renderer){attachHero('editor');resize();}else if(!webgl)fallbackPreview();}
 if(m==='walk'){updateHUD();if(renderer&&worldReady){attachHero('walk');resetCamera();resize();}}
}
const film=createFilm(()=>{try{sessionStorage.setItem(seenKey,'1')}catch{}setMode('menu')});
function startFilm(){setMode('film');film.play()}
function initial(){let seen=false;try{seen=sessionStorage.getItem(seenKey)==='1'}catch{}if(snapshot||seen||saved?.profile)setMode('menu');else startFilm()}
function refreshSelection(){document.querySelectorAll('.choice').forEach(b=>{const on=cfg[b.dataset.field]===b.dataset.value;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on))});$('heroName').textContent=profile?.nickname||'Tvoj junak';$('heroOrigin').textContent=POLIS[cfg.polis].name+' · '+(cfg.sex==='male'?'Junak':'Junakinja');$('originInfo').textContent=POLIS[cfg.polis].info+' Odjeću i opremu slobodno kombiniraš.';$('originInfo').hidden=tab!==0;}
function updateEditor(){
 const nav=$('categories');nav.replaceChildren();CATEGORIES.forEach((c,i)=>{const b=document.createElement('button');const symbol=document.createElement('span');symbol.textContent=c.icon;b.append(symbol,document.createTextNode(c.name));b.classList.toggle('selected',tab===i);b.setAttribute('aria-pressed',String(tab===i));b.onclick=()=>{tab=i;updateEditor();$('options').parentElement.scrollTop=0;focusTarget=i===0?0:0};nav.append(b)});
 const container=$('options');container.replaceChildren();for(const f of CATEGORIES[tab].fields){const group=document.createElement('section');group.className='optionGroup';const title=document.createElement('h3');title.textContent=f.label;const row=document.createElement('div');row.className='choices';for(const o of f.options){const b=document.createElement('button');b.className='choice'+(o.color?' color':'');b.dataset.field=f.key;b.dataset.value=o.id;if(o.color){const s=document.createElement('span');s.className='swatch';s.style.background=o.color;b.append(s);}const label=document.createElement('strong');label.textContent=o.label;b.append(label);if(o.desc){const d=document.createElement('small');d.textContent=o.desc;b.append(d)}b.onclick=()=>choose(f.key,o.id);row.append(b);}group.append(title,row);container.append(group)}refreshSelection();$('saveAvatar').textContent=fromEditor==='walk'?'Spremi i nastavi ›':'Kreni u pustolovinu ›';
}
function choose(field,value){
 if(field==='polis')preset(cfg,value);else cfg[field]=value;
 if(field==='sex'){cfg.hairStyle=value==='male'?'short':'braid';}
 if(field==='helmet'&&value!=='none')focusTarget=1;
 if(['hairStyle','hairColor','eyes','skin'].includes(field))focusTarget=1;
 if(['garment','cape','sandals','armor','shield','weapon','shieldMark'].includes(field))focusTarget=0;
 if(field==='capeColor'&&cfg.cape==='none')cfg.cape='short';
 if(field==='shieldMark'&&cfg.shield==='none')cfg.shield='painted';
 if(field==='hairStyle'&&cfg.helmet!=='none')cfg.helmet='none';
 refreshSelection();if(webgl&&renderer)replaceHero();else fallbackPreview();$('saveFlag').textContent='Izmjene još nisu potvrđene.';
}
function openEditor(source='menu'){fromEditor=source;tab=0;showYaw=0;focus=focusTarget=0;setMode('editor');if(webgl&&!renderer)ensureRenderer();else if(renderer)replaceHero();}
function fallbackPreview(){
 if(mode!=='editor'&&mode!=='walk')return;document.body.classList.add('fallback');let img=$('viewport').querySelector('.static-preview');if(!img){img=document.createElement('img');img.className='static-preview';img.alt='Primjer stiliziranog junaka';$('viewport').append(img)}
 img.src='assets/'+(mode==='walk'?'story-world.jpg':cfg.sex==='female'?'story-female.jpg':cfg.armor!=='none'||cfg.helmet!=='none'?'story-warrior.jpg':'story-hero.jpg');$('previewNote').textContent='Statični primjer · za prikaz svih odabira otvori preglednik s WebGL 2.';$('status').textContent='3D nije dostupan · otvori Chrome, Safari ili Edge';$('touch').hidden=!webgl;$('markerLayer').hidden=!webgl;
}
function lights(target,studioMode=false){
 target.add(new T.HemisphereLight(studioMode?0xffead7:0xd9eeff,studioMode?0x677a6c:0x9e845c,studioMode?1.4:1.15));
 const l=new T.DirectionalLight(studioMode?0xffe6ce:0xffe0b0,2.45);l.position.copy(studioMode?V(-3,6,5):V(-18,27,17));l.target.position.copy(studioMode?V(0,.8,0):V(0,0,-1));target.add(l,l.target);l.castShadow=true;
 const bound=studioMode?2.5:22;Object.assign(l.shadow.camera,{left:-bound,right:bound,top:bound,bottom:-bound,near:.1,far:studioMode?18:90});l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.00015;l.shadow.normalBias=studioMode?.012:.035;l.shadow.radius=3;
 if(studioMode){let fill=new T.DirectionalLight(0xc9e7ea,1.3);fill.position.set(1,2,-3);target.add(fill);let rim=new T.DirectionalLight(0xffd999,1.6);rim.position.set(3,3,-2);target.add(rim);}return l;
}
function clouds(){
 const root=new T.Group();const tex=texture((c,s)=>{c.clearRect(0,0,s,s);let r=rng(60);for(let i=0;i<22;i++){let x=s*.20+r()*s*.61,y=s*.33+r()*s*.29,rr=s*(.11+r()*.13),grad=c.createRadialGradient(x,y,0,x,y,rr);grad.addColorStop(0,'rgba(255,255,255,.82)');grad.addColorStop(.60,'rgba(255,250,235,.41)');grad.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=grad;c.fillRect(x-rr,y-rr,rr*2,rr*2)}},256);
 for(const [x,y,z,s] of [[-32,24,-86,22],[-13,28,-95,30],[22,31,-102,28],[49,22,-90,26],[-64,25,-61,24],[35,14,-72,17]]){const m=new T.SpriteMaterial({map:tex,color:0xfff4dd,transparent:true,opacity:.9,depthWrite:false,rotation:.05});const sprite=new T.Sprite(m);sprite.position.set(x,y,z);sprite.scale.set(s,s*.44,1);root.add(sprite)}return root;
}
function makeEnvironment(){
 const equirect=texture((c,s)=>{let g=c.createLinearGradient(0,0,0,s);g.addColorStop(0,'#b4d9ef');g.addColorStop(.4,'#e7e8d0');g.addColorStop(.52,'#d7c6a9');g.addColorStop(1,'#445c57');c.fillStyle=g;c.fillRect(0,0,s,s);c.fillStyle='#fff5de';c.fillRect(s*.14,s*.16,s*.12,s*.24);c.fillStyle='#c2dfeb';c.fillRect(s*.74,s*.21,s*.15,s*.29);},128);equirect.mapping=T.EquirectangularReflectionMapping;return equirect;
}
async function ensureRenderer(){
 if(renderer||busy||!webgl)return;busy=true;$('loading').hidden=false;$('loadText').textContent='Pripremamo tvojeg junaka...';await new Promise(r=>setTimeout(r,40));
 try{
 renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',alpha:false,preserveDrawingBuffer:snapshot});renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1;renderer.shadowMap.enabled=quality==='high';renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 $('viewport').append(renderer.domElement);
 scene=new T.Scene();scene.fog=new T.FogExp2(0xb9dada,.009);scene.add(makeSky(),sceneClouds=clouds());water=makeWater();scene.add(water);lights(scene);
 studio=new T.Scene();studio.background=new T.Color('#54736d');studio.fog=new T.Fog(0x54736d,8,18);lights(studio,true);scene.environment=studio.environment=makeEnvironment();scene.environmentIntensity=.60;studio.environmentIntensity=.72;
 const stage=new T.Group();studio.add(stage);let marble=material('#c7af86',.72),trim=material('#977348',.58,.35);cyl(stage,1.19,1.26,.15,marble,0,-.08,0,64);torus(stage,1.13,.013,trim,0,.001,0,PI/2,64);cyl(stage,1.17,1.20,.045,trim,0,-.18,0,64);let floor=object(stage,new T.PlaneGeometry(200,200),material('#54736d',.94),0,-.203,0);floor.rotation.x=-PI/2;floor.castShadow=false;floor.receiveShadow=true;
 camera=new T.PerspectiveCamera(51,1,.08,180);camera.position.copy(cameraPos);camera.lookAt(camTarget);
 renderer.domElement.addEventListener('pointerdown',e=>{if(mode==='editor'){drag={id:e.pointerId,x:e.clientX};renderer.domElement.setPointerCapture(e.pointerId)}});
 renderer.domElement.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId){showYaw+=(e.clientX-drag.x)*.012;drag.x=e.clientX;}});
 renderer.domElement.addEventListener('pointerup',()=>drag=null);renderer.domElement.addEventListener('pointercancel',()=>drag=null);
 window.addEventListener('resize',resize);resize();replaceHero();last=performance.now();raf=requestAnimationFrame(loop);
 }catch(e){console.error('3D nije dostupan',e);webgl=false;fallbackPreview();}finally{busy=false;$('loading').hidden=true;}
}
const PI=Math.PI,TAU=PI*2;
function resize(){if(!renderer||!camera)return;const w=$('viewport').clientWidth,h=$('viewport').clientHeight;if(!w||!h)return;renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,quality==='high'?1.25:1));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true;}
function disposeHero(o){if(!o)return;const mats=new Set();o.traverse(n=>{if(n.isMesh){n.geometry?.dispose();mats.add(n.material)}});mats.forEach(m=>m?.dispose());o.removeFromParent();}
function attachHero(m){if(!hero)return;hero.root.removeFromParent();if(m==='editor'){studio.add(hero.root);hero.root.scale.setScalar(1.04);hero.root.position.set(0,0,0);hero.root.rotation.y=showYaw;}else if(m==='walk'){scene.add(hero.root);hero.root.scale.setScalar(characterSize);hero.root.position.copy(state.position);hero.root.position.y=state.jumpY;hero.root.rotation.y=state.yaw;}}
function replaceHero(){if(!renderer||!webgl)return;disposeHero(hero?.root);hero=makeHero('story',cfg.sex,'traveler',cfg);attachHero(mode==='editor'?'editor':'walk');renderer.shadowMap.needsUpdate=true;}
function createNPCs(){
 npcs=population.map((data,i)=>{const n=makeHero('story',data.sex,'traveler',{...defaults,...data.opts});n.root.scale.setScalar(.78+(i%3)*.035);n.root.position.set(data.route[0][0],0,data.route[0][1]);scene.add(n.root);return {...data,model:n,way:1,wait:0,yaw:0,pace:0,position:n.root.position,kind:'npc'};});
}
function createLife(){
 const birdMat=material('#e9e4d7',.96),dark=material('#465c60',.94);
 for(let i=0;i<5;i++){const g=new T.Group();scene.add(g);let wings=[];ell(g,.062,.054,.15,birdMat,0,0,0,10);for(const s of [-1,1]){const wing=new T.Group();g.add(wing);let a=ell(wing,.20,.027,.077,birdMat,s*.15,0,-.02,10);a.rotation.y=s*.15;ell(wing,.096,.018,.045,dark,s*.31,-.004,-.05,9);wings.push(wing);}birds.push({g,wings,phase:i*1.12});}
 const count=52,geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(count*3),3));fountainDrops=new T.Points(geo,new T.PointsMaterial({color:'#e4ffff',size:.04,transparent:true,opacity:.8,depthWrite:false}));scene.add(fountainDrops);
 const flagColors=['#a74e39','#3c6b96','#c18c44'];for(const [x,z,c] of [[-4.9,-1.7,0],[6.1,-.9,1],[12.9,-6.8,2]]){const group=new T.Group();group.position.set(x,0,z);scene.add(group);cyl(group,.025,.038,2.7,material('#755438'),0,1.35,0,12);ell(group,.055,.055,.055,material('#c5a06a',.6,.3),0,2.73,0,12);const geo=new T.PlaneGeometry(.68,.46,16,9);geo.translate(.34,2.45,0);const mat=material(flagColors[c],.93);mat.side=T.DoubleSide;const mesh=object(group,geo,mat);mesh.castShadow=false;flags.push({mesh,base:geo.attributes.position.array.slice(),phase:c});}
}
function createMarkers(){
 markers=[];$('markerLayer').replaceChildren();for(const target of [...stations.map(s=>({...s,kind:'station'})),...npcs]){const element=document.createElement('span');element.className='marker'+(target.kind==='npc'?' npc':'');element.textContent=target.kind==='npc'?'•':'✦';$('markerLayer').append(element);markers.push({target,element});}
}
async function ensureWorld(){
 if(worldReady||!webgl)return;busy=true;$('loading').hidden=false;$('loadText').textContent='Gradimo ulice, agoru i luku...';await new Promise(r=>setTimeout(r,45));
 try{activeWorld=world('story');scene.add(activeWorld.group);createNPCs();createLife();createMarkers();worldReady=true;if(isSolid(state.position.x,state.position.z))state.position.set(0,0,9);renderer.shadowMap.needsUpdate=true;}catch(e){console.error(e);webgl=false;fallbackPreview();}finally{busy=false;$('loading').hidden=true;}
}
function resetCamera(){cameraPos.set(state.position.x,2.85,state.position.z+5.55);camTarget.set(state.position.x,1.40,state.position.z-1.4);camera.position.copy(cameraPos);camera.lookAt(camTarget);}
async function enterWalk(){
 if(!profile)return;if(!renderer&&webgl)await ensureRenderer();if(!webgl){toast('Za igranje je potreban preglednik s WebGL 2.');return;}
 await ensureWorld();if(!webgl)return;setMode('walk');attachHero('walk');resetCamera();$('touch').hidden=false;$('markerLayer').hidden=false;save();
}
function updateHUD(){const n=state.found.size;$('counter').textContent=n+'/3';$('missionTitle').textContent=n===3?'Prolog dovršen':'Istraži polis';$('missionText').textContent=n===3?'Upoznali ste polis. Sljedeća postaja: Egejsko more!':'Razgovaraj sa stanovnicima i posjeti tri znamenitosti.';for(let i=0;i<3;i++)$('dot'+i).classList.toggle('done',state.found.has(stations[i].id));for(const m of markers)if(m.target.kind==='station')m.element.classList.toggle('done',state.found.has(m.target.id));}
function isSolid(x,z){if(x<-14.7||x>14.1||z<-14.9||z>13.0)return true;return !!activeWorld?.obstacles.some(b=>Math.abs(x-b.x)<b.w/2+.19&&Math.abs(z-b.z)<b.d/2+.19)}
function turnTo(old,target,dt){return old+Math.atan2(Math.sin(target-old),Math.cos(target-old))*(1-Math.exp(-dt*12))}
function isDir(id,...keys){return [...touch.values()].includes(id)||keys.some(k=>pressed.has(k))}
function stepPlayer(dt){
 let dx=Number(isDir('right','ArrowRight','KeyD'))-Number(isDir('left','ArrowLeft','KeyA')),dz=Number(isDir('down','ArrowDown','KeyS'))-Number(isDir('up','ArrowUp','KeyW'));
 let len=Math.hypot(dx,dz);if(len){dx/=len;dz/=len;state.yaw=turnTo(state.yaw,Math.atan2(dx,dz),dt)}
 let accel=1-Math.exp(-dt*(len?10:17));state.velocity.x=T.MathUtils.lerp(state.velocity.x,dx*2.8,accel);state.velocity.z=T.MathUtils.lerp(state.velocity.z,dz*2.8,accel);
 if(!len&&state.velocity.length()<.04)state.velocity.set(0,0,0);
 const old=state.position.clone(),steps=Math.max(1,Math.ceil(dt/.025)),sub=dt/steps;
 for(let i=0;i<steps;i++){let x=state.position.x+state.velocity.x*sub,z=state.position.z+state.velocity.z*sub;if(!isSolid(x,state.position.z))state.position.x=x;if(!isSolid(state.position.x,z))state.position.z=z;if(state.jumpY>0||state.vy>0){state.jumpY+=state.vy*sub;state.vy-=11.5*sub;if(state.jumpY<0){state.jumpY=0;state.vy=0;}}}
 let actual=dt>0?old.distanceTo(state.position)/dt:0;
 hero.root.position.set(state.position.x,state.jumpY,state.position.z);hero.root.rotation.y=state.yaw;hero.animate(clock,actual,state.jumpY>0||state.vy>0);
 const extra=window.innerWidth<520?1:0;const look=V(state.position.x,1.38+state.jumpY*.28,state.position.z-1.4),goal=V(state.position.x,2.86+extra*.45,state.position.z+5.55+extra);cameraPos.lerp(goal,1-Math.exp(-dt*6.5));camTarget.lerp(look,1-Math.exp(-dt*7.5));camera.position.copy(cameraPos);camera.lookAt(camTarget);
}
function tickLife(dt){
 water.material.uniforms.time.value=clock;sceneClouds.position.x=Math.sin(clock*.025)*3;
 if(activeWorld)for(const [i,b] of activeWorld.boats.entries()){b.position.y=.04+Math.sin(clock*1.2+i*.9)*.055;b.rotation.z=.022*Math.sin(clock*.97+i);b.rotation.x=.021*Math.cos(clock*.82+i);if(i===1)b.position.z=b.userData.baseZ+Math.sin(clock*.065)*2.6;}
 for(const n of npcs){const p=n.position,d=p.distanceTo(state.position);let speed=0,gesture=0;if(d<1.6){n.yaw=turnTo(n.yaw,Math.atan2(state.position.x-p.x,state.position.z-p.z),dt);gesture=d<1.3?1:0;}else if(n.wait>0){n.wait-=dt;}else{const target=n.route[n.way],dx=target[0]-p.x,dz=target[1]-p.z,dist=Math.hypot(dx,dz);if(dist<.08){n.way=(n.way+1)%n.route.length;n.wait=.8+((n.way+1)%3)*.45;}else{speed=Math.min(n.speed,dist/Math.max(.001,dt));n.yaw=turnTo(n.yaw,Math.atan2(dx,dz),dt);const x=p.x+dx/dist*speed*dt,z=p.z+dz/dist*speed*dt;if(!isSolid(x,z)){p.x=x;p.z=z;}else{n.way=(n.way+1)%n.route.length;n.wait=.7;speed=0}}}n.model.root.rotation.y=n.yaw;n.model.animate(clock+n.speed,speed*1.65,false,false,gesture);}
 for(const b of birds){let a=clock*.18+b.phase;b.g.position.set(6+Math.cos(a)*14,5.7+Math.sin(a*1.8)*.8,-5+Math.sin(a)*9);b.g.rotation.y=Math.atan2(-Math.sin(a)*14,Math.cos(a)*9);b.wings[0].rotation.z=Math.sin(clock*8+b.phase)*.55;b.wings[1].rotation.z=-b.wings[0].rotation.z;}
 if(fountainDrops){let p=fountainDrops.geometry.attributes.position;for(let i=0;i<p.count;i++){let a=i*TAU/8,t=(clock*.68+i*.137)%1,r=.08+.51*t;p.setXYZ(i,1.8+Math.cos(a)*r,1.04-.67*t*t,-1.4+Math.sin(a)*r)}p.needsUpdate=true;}
 for(const f of flags){const p=f.mesh.geometry.attributes.position;for(let i=0;i<p.count;i++){let x=f.base[i*3],y=f.base[i*3+1];p.setXYZ(i,x,y,Math.sin(clock*5-x*9+f.phase)*.14*x/.68)}p.needsUpdate=true;f.mesh.geometry.computeVertexNormals();}
}
function updateTargets(){
 near=null;let closest=2.05;for(const m of markers){const s=m.target,p=s.kind==='npc'?s.position:V(...s.position),d=Math.hypot(p.x-state.position.x,p.z-state.position.z);if(d<closest&&d<(s.kind==='npc'?1.65:2.05)){near=s;closest=d;}const point=V(p.x,s.kind==='npc'?1.53:1.48+.08*Math.sin(clock*2.7),p.z).project(camera);let behind=point.z>1||point.z<-1||Math.abs(point.x)>1.03||Math.abs(point.y)>1.03;m.element.style.display=behind?'none':'grid';m.element.style.left=(point.x*.5+.5)*100+'%';m.element.style.top=(-point.y*.5+.5)*100+'%';}
 $('hint').hidden=!near;if(near)$('hintText').textContent=near.kind==='npc'?'Razgovaraj s '+near.name:near.title+(state.found.has(near.id)?' ✓':' — istraži');
}
function jump(){if(mode!=='walk'||busy||!webgl||!$('card').hidden||!$('settings').hidden)return;if(state.jumpY<=.001&&state.vy<=0){state.vy=4.45;state.jumpY=.002;}}
function interact(){if(mode!=='walk'||busy||!near||!$('card').hidden)return;dialog=near;clearInputs();$('card').hidden=false;$('cardKicker').textContent=near.kind==='npc'?near.role:'OTKRIĆE';$('cardTitle').textContent=near.kind==='npc'?near.name:near.title;$('cardText').textContent=near.text;$('cardQuestion').hidden=true;$('cardOK').hidden=false;$('answers').replaceChildren();$('answerFeedback').textContent='';
 if(near.kind==='station'&&!state.found.has(near.id)){const q=questions[near.id];$('cardQuestion').hidden=false;$('cardOK').hidden=true;$('question').textContent=q.q;q.a.forEach((a,i)=>{const b=document.createElement('button');b.textContent=a;b.onclick=()=>{if(i===q.correct){b.classList.add('correct');$('answers').querySelectorAll('button').forEach(x=>x.disabled=true);$('answerFeedback').textContent='Točno! Zabilježeno u tvojem putovanju.';state.found.add(dialog.id);updateHUD();save();$('cardOK').hidden=false;}else{b.classList.add('wrong');$('answerFeedback').textContent='Pokušaj ponovno. Pročitaj objašnjenje iznad.';}};$('answers').append(b)})}
}
function closeCard(){$('card').hidden=true;dialog=null;clearInputs();}
function studioCamera(dt){focus=T.MathUtils.lerp(focus,focusTarget,1-Math.exp(-dt*8));hero.root.rotation.y=T.MathUtils.lerp(hero.root.rotation.y,showYaw,1-Math.exp(-dt*12));hero.animate(clock,0,false,true);const narrow=camera.aspect<.82;const normal=narrow?3.9:3.25;const d=T.MathUtils.lerp(normal,1.45,focus),y=T.MathUtils.lerp(1.24,1.49,focus),targetY=T.MathUtils.lerp(.84,1.38,focus);camera.position.set(0,y,d);camera.lookAt(0,targetY,0);}
function loop(now){raf=requestAnimationFrame(loop);if(freeze)return;let interval=snapshot?100:quality==='high'?16:33;if(now-lastRender<interval)return;lastRender=now;let dt=Math.min(.12,Math.max(.001,(now-last)/1000));last=now;clock+=dt;if(busy||!webgl||!hero||!['walk','editor'].includes(mode))return;
 if(mode==='walk'&&worldReady){if($('card').hidden&&$('settings').hidden){stepPlayer(dt);tickLife(dt);updateTargets();}else hero.animate(clock,0,false);}
 else if(mode==='editor')studioCamera(dt);else return;
 if(quality==='high'&&frameCount++%12===0)renderer.shadowMap.needsUpdate=true;
 renderer.render(mode==='walk'?scene:studio,camera);
}
$('newBtn').onclick=()=>{$('nickname').value='';$('className').value='';setMode('profile')};$('profileBack').onclick=()=>setMode('menu');$('replayBtn').onclick=startFilm;
$('profileForm').onsubmit=e=>{e.preventDefault();const n=$('nickname').value.trim();if(!n)return;profile={nickname:n,grade:$('className').value};cfg={...defaults};state.found.clear();state.position.set(0,0,9);state.yaw=PI;state.vy=state.jumpY=0;openEditor('menu')};
$('continueBtn').onclick=()=>{restore(saved);enterWalk()};$('editSavedBtn').onclick=()=>{restore(saved);openEditor('menu')};$('hudEditor').onclick=()=>openEditor('walk');
$('editorBack').onclick=()=>{if(saved)restore(saved);if(fromEditor==='walk')enterWalk();else setMode('menu')};
$('saveAvatar').onclick=()=>{if(busy)return;if(save()&&webgl)enterWalk();else if(!webgl){toast('Odabir spremljen, ali za 3D igru treba WebGL 2.');setMode('menu')}};
$('randomize').onclick=()=>{for(const f of fields)if(!['sex','polis'].includes(f.key))cfg[f.key]=f.options[Math.floor(Math.random()*f.options.length)].id;focusTarget=0;refreshSelection();if(renderer&&webgl)replaceHero();else fallbackPreview();$('saveFlag').textContent='Izmjene još nisu potvrđene.'};
$('resetAvatar').onclick=()=>{const sex=cfg.sex,polis=cfg.polis;cfg={...defaults,sex,hairStyle:sex==='male'?'short':'braid'};preset(cfg,polis);focusTarget=0;refreshSelection();if(renderer&&webgl)replaceHero();else fallbackPreview();};
$('turnL').onclick=()=>showYaw-=PI/5;$('turnR').onclick=()=>showYaw+=PI/5;$('focusHero').onclick=()=>focusTarget=1;$('resetView').onclick=()=>{showYaw=0;focusTarget=0};
$('hudMenu').onclick=()=>{save();setMode('menu')};$('closeCard').onclick=$('cardOK').onclick=closeCard;$('optionsBtn').onclick=()=>{clearInputs();$('settings').hidden=false};$('closeSettings').onclick=()=>{$('settings').hidden=true};
$('resetProgress').onclick=()=>{state.position.set(0,0,9);state.yaw=PI;state.jumpY=state.vy=0;clearInputs();state.found.clear();updateHUD();resetCamera();save();$('settings').hidden=true;};
for(const b of document.querySelectorAll('[data-quality]')){b.classList.toggle('selected',b.dataset.quality===quality);b.onclick=()=>{quality=b.dataset.quality;try{localStorage.setItem('olimp-v04-quality',quality)}catch{}document.querySelectorAll('[data-quality]').forEach(x=>x.classList.toggle('selected',x.dataset.quality===quality));if(renderer){renderer.shadowMap.enabled=quality==='high';resize();}}}
$('jumpBtn').addEventListener('pointerdown',e=>{e.preventDefault();jump()});$('interactBtn').onclick=interact;
for(const el of document.querySelectorAll('[data-dir]')){
 const stop=e=>{touch.delete(e.pointerId);if(![...touch.values()].includes(el.dataset.dir))el.classList.remove('pressed')};el.addEventListener('pointerdown',e=>{e.preventDefault();if(mode!=='walk'||!$('card').hidden||!$('settings').hidden)return;touch.set(e.pointerId,el.dataset.dir);el.classList.add('pressed');el.setPointerCapture(e.pointerId)});el.addEventListener('pointerup',stop);el.addEventListener('pointercancel',stop);el.addEventListener('lostpointercapture',stop);
}
window.addEventListener('keydown',e=>{if(mode!=='walk'||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyW','KeyA','KeyS','KeyD','KeyE'].includes(e.code))return;if(e.target instanceof HTMLButtonElement&&e.code==='Space'){e.target.blur();}e.preventDefault();if(!$('card').hidden||!$('settings').hidden)return;pressed.add(e.code);if(e.code==='Space'&&!e.repeat)jump();if(e.code==='KeyE'&&!e.repeat)interact();});window.addEventListener('keyup',e=>pressed.delete(e.code));window.addEventListener('blur',clearInputs);
if(snapshot)window.__olimp={state:()=>({mode,cfg:{...cfg},worldReady,webgl,position:state.position.toArray(),jumpY:state.jumpY,found:[...state.found],npcs:npcs.map(n=>n.position.toArray()),render:renderer?.info.render,near:near?.title||near?.name||null}),freeze:()=>{freeze=true},advance:(sec)=>{freeze=true;for(let i=0;i<Math.round(sec*60);i++){clock+=1/60;if(mode==='walk'&&worldReady&&$('card').hidden&&$('settings').hidden){stepPlayer(1/60);tickLife(1/60);updateTargets();}else if(mode==='editor')studioCamera(1/60);}},capture:()=>{freeze=true;if(mode==='editor')studioCamera(1);else if(mode==='walk')resetCamera();renderer.shadowMap.needsUpdate=true;renderer.render(mode==='walk'?scene:studio,camera);const out=renderer.domElement.toDataURL('image/jpeg',.9);freeze=false;return out}};
initial();
