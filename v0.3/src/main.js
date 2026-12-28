import * as T from 'three';
import {V,material,object,box,cyl,torus,texture,rng} from './art.js';
import {makeHero} from './characters.js';
import {world,makeSky,makeWater,stations} from './world.js';
const $=id=>document.getElementById(id);
const state={style:'story',sex:'male',outfit:'traveler',quality:'high',mode:'walk',found:new Set(),position:V(0,0,9),yaw:Math.PI,vy:0,jumpY:0};
const camTarget=V(0,1.58,7.6),cameraPos=V(0,2.85,14.25);
const snapshotMode=new URLSearchParams(location.search).has('snapshot');
if(snapshotMode&&new URLSearchParams(location.search).get('style')==='toy')state.style='toy';
let renderer,scene,studio,camera,hero,water,worlds={},activeWorld,npcs=[],sun,studioSun,env,clock=0,last=0,frameCount=0,lastRender=0,markerNodes=[],near=null,showYaw=0,drag=null,webgl=true,busy=false,raf=0,studioStand;
let freeze=false;const pressed=new Set();const touch=new Set();
function updateUI(){
 for(const [key,value] of [['style',state.style],['sex',state.sex],['outfit',state.outfit],['quality',state.quality]])document.querySelectorAll('[data-'+key+']').forEach(b=>{let on=b.dataset[key]===value;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on))});
 $('counter').textContent=state.found.size+'/3';for(let i=0;i<3;i++){$('dot'+i).classList.toggle('done',state.found.has(stations[i].id));markerNodes[i]?.classList.toggle('done',state.found.has(stations[i].id));}
 $('showcaseName').textContent=state.sex==='male'?'Junak':'Junakinja';$('status').textContent=webgl?(state.style==='story'?'Animirani 3D · filmska stilizacija':'Modularni 3D · originalni igračkasti stil'):'Statični prikaz — WebGL 2 nije dostupan';
 $('mission').hidden=state.mode==='showcase'||!webgl;$('model-controls').hidden=false;$('touch').hidden=state.mode==='showcase'||!webgl;$('showcase').hidden=state.mode!=='showcase'||!webgl;$('markerLayer').hidden=state.mode!=='walk'||!webgl;
 $('hint').hidden=true;$('showcaseBtn').textContent=state.mode==='showcase'?'‹ Vrati se u igru':'◎ Pregled junaka';
}
function lights(target,studioMode=false){
 target.add(new T.HemisphereLight(studioMode?0xffead7:0xd9eeff,studioMode?0x677a6c:0x9e845c,studioMode?1.4:1.15));
 const l=new T.DirectionalLight(studioMode?0xffe6ce:0xffe0b0,studioMode?2.45:2.45);l.position.copy(studioMode?V(-3,6,5):V(-18,27,17));l.target.position.copy(studioMode?V(0,.8,0):V(0,0,-1));target.add(l,l.target);l.castShadow=true;
 const bound=studioMode?2.5:22;Object.assign(l.shadow.camera,{left:-bound,right:bound,top:bound,bottom:-bound,near:.1,far:studioMode?18:90});l.shadow.mapSize.set(studioMode?1024:1536,studioMode?1024:1536);l.shadow.bias=-.00015;l.shadow.normalBias=studioMode?.012:.035;l.shadow.radius=3;
 if(studioMode){let fill=new T.DirectionalLight(0xc9e7ea,1.3);fill.position.set(1,2,-3);target.add(fill);let rim=new T.DirectionalLight(0xffd999,1.6);rim.position.set(3,3,-2);target.add(rim);}
 return l
}
function clouds(){
 const root=new T.Group();const tex=texture((c,s)=>{c.clearRect(0,0,s,s);let r=rng(60);for(let i=0;i<22;i++){let x=s*.20+r()*s*.61,y=s*.33+r()*s*.29,rr=s*(.11+r()*.13),grad=c.createRadialGradient(x,y,0,x,y,rr);grad.addColorStop(0,'rgba(255,255,255,.82)');grad.addColorStop(.60,'rgba(255,250,235,.41)');grad.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=grad;c.fillRect(x-rr,y-rr,rr*2,rr*2)}},256);
 for(const [x,y,z,s] of [[-32,24,-86,22],[-13,28,-95,30],[22,31,-102,28],[49,22,-90,26],[-64,25,-61,24],[35,14,-72,17]]){const m=new T.SpriteMaterial({map:tex,color:0xfff4dd,transparent:true,opacity:.9,depthWrite:false,rotation:.05});const sprite=new T.Sprite(m);sprite.position.set(x,y,z);sprite.scale.set(s,s*.44,1);root.add(sprite)}
 return root
}
function init(){
 renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',alpha:false,preserveDrawingBuffer:snapshotMode});renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 $('viewport').appendChild(renderer.domElement);
 scene=new T.Scene();scene.fog=new T.FogExp2(0xb9dada,.009);scene.add(makeSky(),clouds());water=makeWater();scene.add(water);sun=lights(scene);
 studio=new T.Scene();studio.background=new T.Color('#54736d');studio.fog=new T.Fog(0x54736d,8,18);studioSun=lights(studio,true);
 const equirect=texture((c,s)=>{let g=c.createLinearGradient(0,0,0,s);g.addColorStop(0,'#b4d9ef');g.addColorStop(.4,'#e7e8d0');g.addColorStop(.52,'#d7c6a9');g.addColorStop(1,'#445c57');c.fillStyle=g;c.fillRect(0,0,s,s);c.fillStyle='#fff5de';c.fillRect(s*.14,s*.16,s*.12,s*.24);c.fillStyle='#c2dfeb';c.fillRect(s*.74,s*.21,s*.15,s*.29);},128);equirect.mapping=T.EquirectangularReflectionMapping;scene.environment=studio.environment=equirect;scene.environmentIntensity=.60;studio.environmentIntensity=.72;
 const stage=new T.Group();studio.add(stage);studioStand=stage;
 let marble=material('#c7af86',.72),trim=material('#977348',.58,.35);
 cyl(stage,1.19,1.26,.15,marble,0,-.08,0,64);torus(stage,1.13,.013,trim,0,.001,0,Math.PI/2,64);cyl(stage,1.17,1.20,.045,trim,0,-.18,0,64);
 const floor=object(stage,new T.PlaneGeometry(200,200),material('#54736d',.94),0,-.203,0);floor.rotation.x=-Math.PI/2;floor.castShadow=false;floor.receiveShadow=true;
 camera=new T.PerspectiveCamera(51,1,.08,180);camera.position.copy(cameraPos);camera.lookAt(camTarget);
 for(let i=0;i<stations.length;i++){const el=document.createElement('span');el.className='marker';el.textContent='✦';$('markerLayer').appendChild(el);markerNodes.push(el);}
 renderer.domElement.addEventListener('pointerdown',e=>{if(state.mode==='showcase'){drag={id:e.pointerId,x:e.clientX};renderer.domElement.setPointerCapture(e.pointerId)}});
 renderer.domElement.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId){showYaw+=(e.clientX-drag.x)*.012;drag.x=e.clientX;}});
 renderer.domElement.addEventListener('pointerup',()=>drag=null);renderer.domElement.addEventListener('pointercancel',()=>drag=null);
 window.addEventListener('resize',resize);resize();setStyle(state.style,true);
}
function resize(){if(!renderer||!camera)return;let w=$('viewport').clientWidth,h=$('viewport').clientHeight;renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,state.quality==='high'?1.20:1));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true;}
function disposeHero(o){if(!o)return;o.traverse(n=>{if(n.isMesh){n.geometry?.dispose();n.material?.dispose();}});o.removeFromParent();}
function replaceHero(){
 if(!webgl){fallback();return}
 disposeHero(hero?.root);hero=makeHero(state.style,state.sex,state.outfit);
 if(state.mode==='walk'){scene.add(hero.root);hero.root.position.copy(state.position);hero.root.rotation.y=state.yaw;}else{studio.add(hero.root);hero.root.position.set(0,0,0);hero.root.rotation.y=showYaw;}
 renderer.shadowMap.needsUpdate=true;updateUI();
}
function resetNPCs(){
 for(const n of npcs)disposeHero(n.root);npcs=[];
 const configs=[['female','traveler',5.9,-1.7,-.6]];
 for(const [sex,outfit,x,z,ang] of configs){let n=makeHero(state.style,sex,outfit);n.root.position.set(x,0,z);n.root.rotation.y=ang;n.root.scale.multiplyScalar(.90);scene.add(n.root);npcs.push(n);}
}
async function setStyle(style,first=false){
 if(busy||!webgl)return;if(style===state.style&&!first)return;
 busy=true;state.style=style;updateUI();$('loading').hidden=false;$('loadText').textContent=style==='story'?'Pripremamo animirani 3D svijet...':'Pripremamo modularni 3D svijet...';
 // Let the overlay paint before the first mesh synthesis, then cache the scene for instant comparison.
 await new Promise(r=>setTimeout(r,45));
 try{
  if(activeWorld)scene.remove(activeWorld.group);
  if(!worlds[style]){console.info('Building style',style);worlds[style]=world(style);console.info('Finished style',style);}
  activeWorld=worlds[style];scene.add(activeWorld.group);replaceHero();resetNPCs();renderer.shadowMap.needsUpdate=true;busy=false;$('loading').hidden=true;updateUI();
  if(first){last=performance.now();raf=requestAnimationFrame(loop);}
 }catch(e){console.error(e);webgl=false;busy=false;fallback('3D modele nije moguće prikazati u ovom pregledniku.');}
}
function toggleShowcase(){
 if(!webgl||busy)return;
 if(state.mode==='walk'){
  state.mode='showcase';showYaw=0;scene.remove(hero.root);studio.add(hero.root);hero.root.position.set(0,0,0);hero.root.rotation.y=0;camTarget.set(0,.84,0);cameraPos.set(0,1.30,3.45);
 }else{
  state.mode='walk';studio.remove(hero.root);scene.add(hero.root);hero.root.position.copy(state.position);hero.root.rotation.y=state.yaw;camTarget.set(state.position.x,1.58,state.position.z-1.4);cameraPos.set(state.position.x,2.85,state.position.z+5.25);
 }
 pressed.clear();touch.clear();renderer.shadowMap.needsUpdate=true;updateUI();
}
function isSolid(x,z){if(x<-14.7||x>14.1||z<-14.9||z>13.0)return true;return activeWorld?.obstacles.some(b=>Math.abs(x-b.x)<b.w/2+.24&&Math.abs(z-b.z)<b.d/2+.24)}
function step(dt){
 if(!hero||busy)return;
 let dx=0,dz=0;
 if(pressed.has('ArrowUp')||pressed.has('KeyW')||touch.has('up'))dz--;
 if(pressed.has('ArrowDown')||pressed.has('KeyS')||touch.has('down'))dz++;
 if(pressed.has('ArrowLeft')||pressed.has('KeyA')||touch.has('left'))dx--;
 if(pressed.has('ArrowRight')||pressed.has('KeyD')||touch.has('right'))dx++;
 let speed=Math.hypot(dx,dz)>0?3.45:0;
 if(speed){let len=Math.hypot(dx,dz);dx/=len;dz/=len;const target=Math.atan2(dx,dz),delta=Math.atan2(Math.sin(target-state.yaw),Math.cos(target-state.yaw));state.yaw+=delta*Math.min(1,dt*11);let x=state.position.x+dx*speed*dt,z=state.position.z+dz*speed*dt;
  if(!isSolid(x,state.position.z))state.position.x=x;if(!isSolid(state.position.x,z))state.position.z=z;}
 if(state.jumpY>0||state.vy>0){state.jumpY+=state.vy*dt;state.vy-=11.5*dt;if(state.jumpY<0){state.jumpY=0;state.vy=0;}}
 hero.root.position.set(state.position.x,state.jumpY,state.position.z);hero.root.rotation.y=state.yaw;hero.animate(clock,speed,state.jumpY>0);
 const extra=window.innerWidth<520?1.0:0;const look=V(state.position.x,1.58+state.jumpY*.3,state.position.z-1.4),goal=V(state.position.x,2.85+extra*.45,state.position.z+5.25+extra);cameraPos.lerp(goal,1-Math.exp(-dt*7));camTarget.lerp(look,1-Math.exp(-dt*8));camera.position.copy(cameraPos);camera.lookAt(camTarget);
 near=null;let closest=2.15;for(const s of stations){let d=Math.hypot(state.position.x-s.position[0],state.position.z-s.position[2]);if(d<closest){closest=d;near=s;}}
 if(near){$('hint').hidden=false;$('hintText').textContent=near.title+(state.found.has(near.id)?' ✓':' — istraži');}else $('hint').hidden=true;
 for(let i=0;i<stations.length;i++){let s=stations[i],p=V(s.position[0],1.65+.08*Math.sin(clock*2.7+i),s.position[2]).project(camera),behind=p.z>1||p.z< -1||Math.abs(p.x)>1.03||Math.abs(p.y)>1.03;markerNodes[i].style.display=behind?'none':'grid';markerNodes[i].style.left=(p.x*.5+.5)*100+'%';markerNodes[i].style.top=(-p.y*.5+.5)*100+'%';}
 for(let i=0;i<npcs.length;i++)npcs[i].animate(clock+i*.8,0,false);
}
function jump(){if(!webgl||state.mode!=='walk'||busy||!$('card').hidden||!$('settings').hidden)return;if(state.jumpY===0){state.vy=4.5;}}
function interact(){if(!webgl||state.mode!=='walk'||busy||!near||!$('card').hidden)return;state.found.add(near.id);$('cardTitle').textContent=near.title;$('cardText').textContent=near.text+(state.found.size===3?' Pronašao si sve tri znamenitosti! Isprobaj i drugi grafički stil.':'');$('card').hidden=false;pressed.clear();touch.clear();updateUI();}
function loop(now){raf=requestAnimationFrame(loop);if(freeze)return;if(now-lastRender<(snapshotMode?130:33))return;lastRender=now;let dt=Math.min(.13,Math.max(.001,(now-last)/1000));last=now;clock+=dt;
 if(busy)return;
 if(state.mode==='walk'){
  if($('card').hidden&&$('settings').hidden)step(dt);
  else hero?.animate(clock,0,false);
  water.material.uniforms.time.value=clock;
 }else if(hero){hero.root.rotation.y=showYaw;hero.animate(clock,0,false,true);const d=camera.aspect<.8?4.12:3.45;camera.position.set(0,1.24,d);camera.lookAt(0,.84,0);}
 if(state.quality==='high'&&frameCount++%12===0)renderer.shadowMap.needsUpdate=true;
 renderer.render(state.mode==='walk'?scene:studio,camera);
}
function fallback(msg='WebGL 2 nije dostupan.'){
 webgl=false;document.body.classList.add('fallback');$('loading').hidden=true;$('loading').querySelector('.load-line').hidden=true;
 const vp=$('viewport');let el=vp.querySelector('.static-preview');if(!el){el=document.createElement('img');el.className='static-preview';el.alt='Statična snimka prototipa';vp.appendChild(el);}
 const file='assets/'+state.style+(state.mode==='showcase'?'-hero':'-world')+'.jpg';el.hidden=false;el.src=file;
 el.onerror=()=>{el.hidden=true;let note=vp.querySelector('.fallback-note');if(!note){note=document.createElement('div');note.className='fallback-note';note.textContent=msg+' Otvori demonstraciju u Chromeu, Edgeu ili Safariju s podrškom za 3D.';vp.appendChild(note)}};
 $('status').textContent='Statični prikaz · 3D nije dostupan';$('mission').hidden=true;$('touch').hidden=true;$('markerLayer').hidden=true;$('model-controls').querySelectorAll('[data-sex],[data-outfit]').forEach(x=>x.disabled=true);$('showcaseBtn').textContent=state.mode==='showcase'?'‹ Svijet':'◎ Junak';updateUI();cancelAnimationFrame(raf);
}
document.querySelectorAll('[data-style]').forEach(b=>b.onclick=()=>{if(webgl)setStyle(b.dataset.style);else{state.style=b.dataset.style;fallback()}});
document.querySelectorAll('[data-sex]').forEach(b=>b.onclick=()=>{state.sex=b.dataset.sex;replaceHero()});
document.querySelectorAll('[data-outfit]').forEach(b=>b.onclick=()=>{state.outfit=b.dataset.outfit;replaceHero()});
document.querySelectorAll('[data-quality]').forEach(b=>b.onclick=()=>{state.quality=b.dataset.quality;if(renderer){renderer.shadowMap.enabled=state.quality==='high';resize();}updateUI()});
$('showcaseBtn').onclick=()=>{if(webgl)toggleShowcase();else{state.mode=state.mode==='walk'?'showcase':'walk';fallback()}};
$('returnGame').onclick=toggleShowcase;$('jumpBtn').addEventListener('pointerdown',e=>{e.preventDefault();jump()});$('interactBtn').onclick=interact;
$('closeCard').onclick=$('cardOK').onclick=()=>{$('card').hidden=true;updateUI()};
$('optionsBtn').onclick=()=>{$('settings').hidden=false;pressed.clear();touch.clear()};$('closeSettings').onclick=()=>{$('settings').hidden=true};
$('resetBtn').onclick=()=>{state.position.set(0,0,9);state.yaw=Math.PI;state.jumpY=state.vy=0;state.found.clear();if(webgl&&state.mode==='showcase')toggleShowcase();cameraPos.set(0,2.85,14.25);camTarget.set(0,1.58,7.6);$('settings').hidden=true;updateUI();};
for(const el of document.querySelectorAll('[data-dir]')){
 const stop=e=>{touch.delete(el.dataset.dir);el.classList.remove('pressed');};el.addEventListener('pointerdown',e=>{e.preventDefault();if(!webgl||!$('card').hidden||!$('settings').hidden)return;touch.add(el.dataset.dir);el.classList.add('pressed');el.setPointerCapture(e.pointerId);});el.addEventListener('pointerup',stop);el.addEventListener('pointercancel',stop);el.addEventListener('lostpointercapture',stop);
}
window.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyW','KeyA','KeyS','KeyD','KeyE'].includes(e.code)){if(e.target instanceof HTMLButtonElement&&e.code==='Space')return;e.preventDefault();if(!$('card').hidden||!$('settings').hidden)return;pressed.add(e.code);if(e.code==='Space'&&!e.repeat)jump();if(e.code==='KeyE'&&!e.repeat)interact();}});
window.addEventListener('keyup',e=>pressed.delete(e.code));window.addEventListener('blur',()=>{pressed.clear();touch.clear();document.querySelectorAll('.pressed').forEach(el=>el.classList.remove('pressed'))});
if(snapshotMode)window.__olimpCapture=()=>{freeze=true;if(state.mode==='walk'){cameraPos.set(state.position.x,2.85,state.position.z+5.25);camTarget.set(state.position.x,1.58,state.position.z-1.4);step(0);}else{hero.root.rotation.y=showYaw;camera.position.set(0,1.24,camera.aspect<.8?4.12:3.45);camera.lookAt(0,.84,0);}renderer.shadowMap.needsUpdate=true;renderer.render(state.mode==='walk'?scene:studio,camera);const result=renderer.domElement.toDataURL('image/jpeg',.91);freeze=false;return result};
try{init()}catch(e){console.warn('3D nije dostupan',e);fallback()}
