import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const bronze=()=>new THREE.MeshStandardMaterial({color:0xb28949,metalness:.67,roughness:.37});
const leather=()=>new THREE.MeshStandardMaterial({color:0x60402a,roughness:.85});
const iron=()=>new THREE.MeshStandardMaterial({color:0xb5b7ad,metalness:.75,roughness:.36});
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
function add(g,geo,mat,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);m.castShadow=true;m.receiveShadow=true;return m;}
function beam(g,a,b,r,mat,r2=r){const va=V(...a),vb=V(...b),diff=vb.clone().sub(va);const m=add(g,new THREE.CylinderGeometry(r2,r,diff.length(),12),mat);m.position.copy(va.add(vb).multiplyScalar(.5));m.quaternion.setFromUnitVectors(V(0,1,0),diff.normalize());return m;}
function patch(g,pts,mat){const geom=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(pts.flat(),3));geom.computeVertexNormals();return add(g,geom,mat);}
function dome(g,style,height,mat){
 const rx=.107,ry=.143,rz=.123;const helmet=add(g,new THREE.SphereGeometry(1,48,24,0,Math.PI*2,0,Math.PI*.57),mat,0,height-.105,.047);helmet.scale.set(rx,ry,rz);
 const rim=add(g,new THREE.TorusGeometry(1,.052,8,56),mat,0,height-.136,.047);rim.rotation.x=Math.PI/2;rim.scale.set(rx,rz,.085);
 if(style==='corinth'){
  for(const s of [-1,1]){const cheek=add(g,new THREE.SphereGeometry(1,24,16),mat,s*.081,height-.183,.090);cheek.scale.set(.031,.084,.052);cheek.rotation.z=s*.2;}
  const nose=add(g,new THREE.BoxGeometry(.022,.101,.027),mat,0,height-.164,.166);nose.rotation.x=-.11;
 }else if(style==='chalcid'){
  for(const s of [-1,1]){const cheek=add(g,new THREE.SphereGeometry(1,16,12),mat,s*.092,height-.176,.061);cheek.scale.set(.019,.059,.046)}
 }
 if(style==='corinth'||style==='attic'){
  const crest=new THREE.Group();g.add(crest);const hair=new THREE.MeshStandardMaterial({color:0x8c322a,roughness:.98});
  for(let i=0;i<24;i++){let t=(i/23-.5)*Math.PI*.91;let strand=add(crest,new THREE.BoxGeometry(.064,.055,.011),hair,0,height+.019+Math.cos(t)*.052,.044+Math.sin(t)*.133);strand.rotation.x=-t;}
  const strip=add(crest,new THREE.TorusGeometry(.117,.012,8,42,Math.PI),mat,0,height-.023,.047);strip.rotation.y=Math.PI/2;
 }
}
function shield(g,type,h,polis){
 const p=new THREE.Group();g.add(p);p.position.set(.35*h/1.79,h*.60,.23);p.rotation.y=.18;p.rotation.z=-.12;
 const wood=leather(),metal=bronze();const r=type==='pelta'?.23:.31;
 const disk=add(p,new THREE.SphereGeometry(1,40,20),type==='pelta'?wood:metal);disk.scale.set(r,type==='pelta'?r*.88:r,.065);
 const back=add(p,new THREE.CylinderGeometry(r*.93,r*.93,.04,48),wood,0,0,-.015);back.rotation.x=Math.PI/2;
 add(p,new THREE.TorusGeometry(r*.94,.016,8,48),metal,0,0,.026);
 const emblemMat=new THREE.MeshStandardMaterial({color:polis==='sparta'?0x963c37:0x282e29,roughness:.7,metalness:.18});
 if(polis==='sparta'){beam(p,[-r*.37,-r*.31,.07],[0,r*.40,.07],.022,emblemMat);beam(p,[0,r*.40,.07],[r*.37,-r*.31,.07],.022,emblemMat)}
 else if(polis==='athens'){for(const s of [-1,1])add(p,new THREE.SphereGeometry(.055,16,12),emblemMat,s*.066,.048,.062).scale.z=.3;add(p,new THREE.SphereGeometry(.079,16,12),emblemMat,0,-.038,.064).scale.set(.8,1.1,.22);}
 else {for(let i=0;i<8;i++){const t=i*Math.PI/4;beam(p,[Math.cos(t)*r*.17,Math.sin(t)*r*.17,.07],[Math.cos(t)*r*.61,Math.sin(t)*r*.61,.06],.018,emblemMat);}}
 add(p,new THREE.SphereGeometry(.047,20,12),metal,0,0,.075).scale.z=.45;
}
function weapon(g,type,h){
 const p=new THREE.Group();g.add(p);p.position.set(-.37*h/1.79,h*.56,.18);const metal=iron(),wood=leather(),b=bronze();
 if(type==='spear'){beam(p,[0,-h*.55,0],[0,h*.64,0],.014,wood);const tip=add(p,new THREE.ConeGeometry(.035,.19,4),metal,0,h*.70,0);tip.rotation.y=Math.PI/4;add(p,new THREE.CylinderGeometry(.025,.025,.06,12),b,0,h*.59,0);}
 if(type==='sword'){
  p.rotation.z=-.13;beam(p,[0,-.12,0],[0,.055,0],.021,wood);beam(p,[-.065,.047,0],[.065,.047,0],.013,b);
  const pts=[[-.032,.065,0],[.032,.065,0],[.044,.31,0],[0,.48,0],[-.044,.31,0]];
  const shape=new THREE.Shape();pts.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();add(p,new THREE.ExtrudeGeometry(shape,{depth:.014,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:1}),metal);
 }
 if(type==='bow'){const curve=new THREE.CatmullRomCurve3([V(0,-.49,0),V(-.12,-.28,0),V(-.19,0,0),V(-.12,.28,0),V(0,.49,0)]);add(p,new THREE.TubeGeometry(curve,40,.016,10,false),wood);beam(p,[0,-.49,0],[0,.49,0],.003,new THREE.MeshStandardMaterial({color:0xe8c78d,roughness:1}));}
}
function accessories(g,type,h){
 const mat=bronze();
 if(type==='laurel'){const ring=add(g,new THREE.TorusGeometry(.101,.004,6,40),mat,0,h-.065,.044);ring.rotation.x=Math.PI/2;
 const leafmat=new THREE.MeshStandardMaterial({color:0x767c43,metalness:.15,roughness:.65});for(let i=0;i<16;i++){const a=i/16*2*Math.PI;const m=add(g,new THREE.SphereGeometry(1,12,8),leafmat,.10*Math.cos(a),h-.059,.044+.10*Math.sin(a));m.scale.set(.029,.006,.012);m.rotation.y=-a+.7;}}
 if(type==='brooch'){const m=add(g,new THREE.SphereGeometry(.035,24,12),mat,.13,h*.81,.18);m.scale.z=.35;add(g,new THREE.TorusGeometry(.022,.004,8,24),mat,.13,h*.81,.192);}
 if(type==='pouch'){const m=add(g,new THREE.SphereGeometry(1,20,14),leather(),-.19,h*.53,.16);m.scale.set(.08,.095,.047);add(g,new THREE.BoxGeometry(.12,.03,.065),mat,-.19,h*.58,.17);}
}
export class AvatarView{
 constructor(host,loading){
  this.host=host;this.loading=loading;this.scene=new THREE.Scene();this.camera=new THREE.PerspectiveCamera(36,1,.05,30);this.camera.position.set(0,1.10,3.55);
  this.renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.6));this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.03;this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;host.appendChild(this.renderer.domElement);
  this.controls=new OrbitControls(this.camera,this.renderer.domElement);this.controls.enablePan=false;this.controls.enableDamping=true;this.controls.minDistance=.65;this.controls.maxDistance=5.1;this.controls.minPolarAngle=.55;this.controls.maxPolarAngle=1.78;this.controls.target.set(0,.94,0);
  this.scene.add(new THREE.HemisphereLight(0xf7f0e2,0x657980,1.75));let key=new THREE.DirectionalLight(0xffebd5,2.5);key.position.set(3,5,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=key.shadow.camera.bottom=-2;key.shadow.camera.right=key.shadow.camera.top=2;key.shadow.normalBias=.021;this.scene.add(key);let fill=new THREE.DirectionalLight(0xc1d7de,1.05);fill.position.set(-3,2,1);this.scene.add(fill);let rim=new THREE.DirectionalLight(0xffe2b8,1.8);rim.position.set(1,2,-3);this.scene.add(rim);
  const standMat=new THREE.MeshStandardMaterial({color:0x827961,roughness:.86});const stand=add(this.scene,new THREE.CylinderGeometry(.76,.80,.095,72),standMat,0,-.074,0);stand.receiveShadow=true;add(this.scene,new THREE.TorusGeometry(.705,.009,8,72),bronze(),0,-.023,0).rotation.x=Math.PI/2;
  for(let i=0;i<32;i++){const a=i*Math.PI/16;let m=add(this.scene,new THREE.BoxGeometry(.033,.003,.045),bronze(),Math.cos(a)*.67,-.025,Math.sin(a)*.67);m.rotation.y=-a}
  // A soft studio backdrop with stone framing, not a second fake avatar.
  const floor=add(this.scene,new THREE.PlaneGeometry(200,200),new THREE.ShadowMaterial({opacity:.27}),0,-.126,0);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;
  this.cache={};this.current=null;this.request=0;this.model=null;this.cfg=null;this.front=true;this.loader=new GLTFLoader();this.resizeObserver=new ResizeObserver(()=>this.resize());this.resizeObserver.observe(host);this.resize();
 }
 resize(){const w=this.host.clientWidth,h=this.host.clientHeight;if(!w||!h)return;this.renderer.setSize(w,h,false);this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.reset()}
 reset(){const h=this.cfg?.sex==='female'?1.67:1.79,a=this.camera.aspect||1;const spear=this.cfg?.weapon==='spear';this.camera.position.set(0,h*(spear?.70:.59),Math.max(3.55,2.75/a)*(spear?1.14:1));this.controls.target.set(0,h*(spear?.61:.51),0);this.controls.update()}
 face(){const h=this.cfg?.sex==='female'?1.67:1.79;this.camera.position.set(.0,h-.03,.82);this.controls.target.set(0,h-.12,0);this.controls.update()}
 rotate(a){const offset=this.camera.position.clone().sub(this.controls.target);offset.applyAxisAngle(V(0,1,0),a);this.camera.position.copy(this.controls.target).add(offset);this.controls.update()}
 async set(cfg){
  this.cfg={...cfg};const req=++this.request;let sex=cfg.sex;
  if(sex!==this.current){
   this.loading.hidden=false;this.loading.textContent='Učitavanje 3D modela...';
   try{if(!this.cache[sex])this.cache[sex]=this.loader.loadAsync('assets/'+sex+'.glb').then(g=>{g.scene.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.castShadow=true;o.receiveShadow=true;}});return g}).catch(e=>{delete this.cache[sex];throw e});const gltf=await this.cache[sex];if(req!==this.request)return;
    if(this.model)this.scene.remove(this.model);this.model=gltf.scene;this.scene.add(this.model);this.current=sex;this.mixer=new THREE.AnimationMixer(this.model);if(gltf.animations.length)this.mixer.clipAction(gltf.animations.at(-1)).play();this.reset();
   }catch(e){if(req===this.request){this.loading.textContent='Model nije učitan. Odaberi lik ponovno.';console.error(e)}return;}
  }
  if(req!==this.request||!this.model)return;this.loading.hidden=true;this.apply(this.cfg);
 }
 apply(c){
  this.model.traverse(o=>{
   if(!o.isMesh)return;const n=o.name;
   if(n.startsWith('Cloth_')){o.visible=n.startsWith('Cloth_'+c.cloth);if(!n.endsWith('_Hem'))o.material.color.set(c.clothColor);}
   else if(n.startsWith('Cape_')){o.visible=n==='Cape_'+c.cape;o.material.color.set(c.capeColor);}
   else if(n.startsWith('Sandal_'))o.visible=n.startsWith('Sandal_'+c.sandal+'_');
   else if(n.startsWith('Hair_')){o.visible=n==='Hair_'+c.hair;o.material.color.set(c.hairColor);}
   else if(n==='Brows')o.material.color.set(c.hairColor);
   else if(n==='Armor_bronze')o.visible=c.armor==='bronze';
   else if(n==='Body'){o.material.color.set(c.skin);if(o.morphTargetDictionary){for(const [k,i] of Object.entries(o.morphTargetDictionary))o.morphTargetInfluences[i]=k===c.face?1:0;}}
   else if(n==='Belt')o.material.color.set(c.beltColor);
  });
  if(this.gear){this.gear.removeFromParent();this.gear.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}})}
  this.gear=new THREE.Group();this.model.add(this.gear);const h=c.sex==='female'?1.67:1.79;
  if(c.helmet!=='none')dome(this.gear,c.helmet,h,bronze());
  if(c.shield!=='none')shield(this.gear,c.shield,h,c.polis);
  if(c.weapon!=='none')weapon(this.gear,c.weapon,h);
  if(c.accessory!=='none')accessories(this.gear,c.accessory,h);
 }
 tick(dt){if(this.host.clientWidth===0)return;this.mixer?.update(dt);this.controls.update();this.renderer.render(this.scene,this.camera)}
}
