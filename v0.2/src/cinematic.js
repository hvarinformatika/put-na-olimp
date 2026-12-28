import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const rand=(()=>{let s=2941;return()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296})();
const mix=(a,b,t)=>a+(b-a)*t, smooth=t=>t*t*(3-2*t);
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
function terrainHeight(x,z){
 const coast=-3+3*Math.sin(x*.085)+2*Math.cos(x*.17);
 const land=THREE.MathUtils.smoothstep(coast-z,0,20);
 const hills=15*Math.exp(-((x+44)**2+(z+57)**2)/1090)+34*Math.exp(-((x-47)**2+(z+92)**2)/1220);
 const island1=5.8*Math.exp(-((x+40)**2+(z-22)**2)/135),island2=8*Math.exp(-((x+79)**2+(z-51)**2)/230);
 const noise=(Math.sin(x*.18+z*.13)*Math.sin(z*.19)*1.6+Math.cos(x*.48+z*.31)*.72+Math.sin(x*.82-z*.73)*.21)*(land*.8);
 let h=-1.3+land*(2.5+hills+noise)+island1+island2;
 const flat=1-THREE.MathUtils.smoothstep(Math.hypot((x-8)*.72,(z+22)),9,21);h=mix(h,1.35,flat);
 const peak=1-THREE.MathUtils.smoothstep(Math.hypot(x-47,z+91),4,10);h=mix(h,32.4,peak);
 return h;
}
function makeTexture(base,spots=8){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const ctx=canvas.getContext('2d');ctx.fillStyle=base;ctx.fillRect(0,0,256,256);
 for(let i=0;i<3200;i++){const a=rand()*.1, p=rand()*256,q=rand()*256,r=rand()*spots+.5;ctx.fillStyle=rand()>.5?'rgba(255,244,218,'+a+')':'rgba(42,33,24,'+a+')';ctx.fillRect(p,q,r,rand()*3+1)}
 const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,2);return t;
}
function box(w,h,d,mat,x,y,z,parent){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);parent.add(m);m.castShadow=true;m.receiveShadow=true;return m;}
function cyl(top,bottom,h,n,mat,x,y,z,parent){const m=new THREE.Mesh(new THREE.CylinderGeometry(top,bottom,h,n),mat);m.position.set(x,y,z);parent.add(m);m.castShadow=true;m.receiveShadow=true;return m;}
function triPrism(w,h,d,mat,parent,x,y,z){
 const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.closePath();
 const m=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),mat);m.position.set(x,y,z-d/2);parent.add(m);m.castShadow=true;return m;
}
function buildTemple(parent,x,y,z,scale=1){
 const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(scale);parent.add(g);
 const marble=new THREE.MeshStandardMaterial({color:0xc9baa1,map:makeTexture('#d5c7ac'),roughness:.8});
 const dark=new THREE.MeshStandardMaterial({color:0x746044,roughness:.9});const roof=new THREE.MeshStandardMaterial({color:0x975e43,map:makeTexture('#9c664b'),roughness:.88});const gold=new THREE.MeshStandardMaterial({color:0x9a6b30,metalness:.45,roughness:.54});
 for(let i=0;i<3;i++)box(9.8-i*.50,.23,13.4-i*.5,marble,0,.115+i*.23,0,g);
 const columns=[];for(let i=0;i<6;i++)for(const p of [-1,1])columns.push([-3.8+i*1.52,p*5.45]);for(let i=1;i<6;i++)for(const p of [-1,1])columns.push([p*3.8,-5.45+i*1.82]);
 const fluteShape=new THREE.Shape();for(let i=0;i<=144;i++){const a=i/144*Math.PI*2,r=.35-.035*(.5+.5*Math.cos(a*18));const x=r*Math.cos(a),y=r*Math.sin(a);i?fluteShape.lineTo(x,y):fluteShape.moveTo(x,y)}
 const colGeo=new THREE.ExtrudeGeometry(fluteShape,{depth:3.18,bevelEnabled:false});colGeo.rotateX(-Math.PI/2);
 for(const [a,b] of columns){box(.83,.16,.83,marble,a,.76,b,g);cyl(.37,.40,.16,24,marble,a,.92,b,g);const column=new THREE.Mesh(colGeo,marble);column.position.set(a,1,b);g.add(column);column.castShadow=true;column.receiveShadow=true;cyl(.48,.35,.19,24,marble,a,4.27,b,g);box(.86,.14,.86,marble,a,4.42,b,g)}
 box(6.6,3.54,8.5,marble,0,2.47,-.25,g);box(1.48,2.7,.04,dark,0,2.05,4.025,g);
 box(8.7,.32,11.86,marble,0,4.65,0,g);box(8.9,.18,12.05,dark,0,4.9,0,g);box(9.15,.22,12.25,marble,0,5.08,0,g);
 for(let i=0;i<35;i++)for(const p of [-1,1])box(.13,.25,.13,marble,-4.3+i*.253,4.93,p*6.02,g);
 triPrism(9.15,1.45,12.1,roof,g,0,5.15,0);for(const p of [-1,1]){triPrism(9.16,1.43,.17,marble,g,0,5.15,p*6.06);triPrism(7.7,.92,.19,dark,g,0,5.30,p*6.16);const med=cyl(.24,.24,.14,24,gold,0,5.75,p*6.3,g);med.rotation.x=Math.PI/2;}
 for(let i=0;i<28;i++)for(const p of [-1,1]){const r=box(4.85,.075,.09,roof,p*2.35,5.94,-5.95+i*.44,g);r.rotation.z=-p*.304;}
 return g;
}
function house(parent,x,z,w,d,h,stone,roof,wood){
 const y=terrainHeight(x,z);const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=(rand()-.5)*.24;parent.add(g);
 box(w,h,d,stone,0,h/2,0,g);box(w+.1,.34,d+.1,stone,0,.16,0,g);
 triPrism(w+.48,.9,d+.38,roof,g,0,h,0);
 for(let i=0;i<Math.floor(d/.3);i++)for(const s of [-1,1]){let t=box(w*.56,.065,.09,roof,s*w*.25,h+.46,-d/2+i*.3,g);t.rotation.z=-s*Math.atan2(.9,w/2+.24)}
 box(.78,1.55,.07,wood,0,.94,d/2+.041,g);for(const p of [-1,1])box(.42,.52,.06,wood,p*w*.31,h*.68,d/2+.04,g);
}
function makeShip(root){
 const ship=new THREE.Group();root.add(ship);const wood=new THREE.MeshStandardMaterial({color:0x69402c,map:makeTexture('#98653c'),roughness:.72}),edge=new THREE.MeshStandardMaterial({color:0x362a23,roughness:.83}),sailMat=new THREE.MeshStandardMaterial({color:0xe9d5a5,roughness:1,side:THREE.DoubleSide});
 const verts=[],ind=[],N=38,M=18;
 for(let j=0;j<=N;j++){const f=j/N,z=(f-.5)*8,s=Math.pow(Math.sin(Math.PI*f),.62),bow=.65*Math.pow(Math.abs(2*f-1),5);for(let i=0;i<=M;i++){const t=i/M*Math.PI;verts.push(1.16*s*Math.cos(t),-.70*s*Math.sin(t)+bow,.15+z)}}
 for(let j=0;j<N;j++)for(let i=0;i<M;i++){let a=j*(M+1)+i;ind.push(a,a+1,a+M+2,a,a+M+2,a+M+1)}
 const geo=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setIndex(ind);geo.computeVertexNormals();const h=new THREE.Mesh(geo,wood);h.material.side=THREE.DoubleSide;ship.add(h);
 for(const side of [-1,1]){let curve=new THREE.CatmullRomCurve3(Array.from({length:25},(_,i)=>{let f=i/24;return V(side*1.16*Math.pow(Math.sin(Math.PI*f),.62),.65*Math.pow(Math.abs(2*f-1),5)+.07,(f-.5)*8+.15)}));ship.add(new THREE.Mesh(new THREE.TubeGeometry(curve,48,.065,7,false),edge));}
 for(let i=0;i<13;i++){let z=-3.2+i*.49,f=(z+4)/8;box(2*Math.pow(Math.sin(Math.PI*f),.62),.07,.42,wood,0,.02,z,ship);}
 cyl(.055,.085,5.5,12,edge,0,2.75,.15,ship);let bar=cyl(.055,.055,4.6,12,edge,0,4.7,.15,ship);bar.rotation.z=Math.PI/2;
 const sv=[],si=[];for(let j=0;j<=24;j++)for(let i=0;i<=32;i++){const u=i/32,v=j/24;sv.push((u-.5)*4.4*(.91+.09*v),4.65-v*3.24,.15+.85*Math.sin(Math.PI*u)*Math.sin(Math.PI*v)+.075*Math.sin(u*19));}for(let j=0;j<24;j++)for(let i=0;i<32;i++){let a=j*33+i;si.push(a,a+1,a+34,a,a+34,a+33)}
 const sg=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(sv,3));sg.setIndex(si);sg.computeVertexNormals();ship.add(new THREE.Mesh(sg,sailMat));
 for(const side of [-1,1])for(let i=0;i<7;i++){const o=cyl(.024,.024,2.6,7,wood,side*1.36,-.18,-2.36+i*.72,ship);o.rotation.z=side*1.22;}
 ship.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return ship;
}
function batchArchitecture(scene,root){
 root.updateMatrixWorld(true);const groups=new Map();
 root.traverse(o=>{if(!o.isMesh||Array.isArray(o.material))return;const mat=o.material;const ge=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();ge.applyMatrix4(o.matrixWorld);const key=mat.uuid+Object.keys(ge.attributes).sort().join(',');if(!groups.has(key))groups.set(key,{mat,geos:[]});groups.get(key).geos.push(ge)});
 const batch=new THREE.Group();for(const {mat,geos} of groups.values()){const merged=mergeGeometries(geos,false);if(!merged){for(const ge of geos)batch.add(new THREE.Mesh(ge,mat));continue}const m=new THREE.Mesh(merged,mat);m.receiveShadow=true;m.castShadow=true;batch.add(m);geos.forEach(g=>g.dispose());}
 scene.remove(root);scene.add(batch);
}
function vegetation(scene){
 const trunkMat=new THREE.MeshStandardMaterial({color:0x594d3c,roughness:1}),leaf=new THREE.MeshStandardMaterial({color:0x546544,roughness:1});const leaf2=new THREE.MeshStandardMaterial({color:0x3c563d,roughness:1});
 const trunkGeo=new THREE.CylinderGeometry(.065,.13,1.4,7),leafGeo=new THREE.IcosahedronGeometry(.85,1),cypressGeo=new THREE.IcosahedronGeometry(.65,1);
 const count=185,trunks=new THREE.InstancedMesh(trunkGeo,trunkMat,count),crowns=new THREE.InstancedMesh(leafGeo,leaf,count*3),cypress=new THREE.InstancedMesh(cypressGeo,leaf2,count);
 const dummy=new THREE.Object3D();let t=0,k=0,c=0;for(let i=0;i<1000&&t<count;i++){
 const x=(rand()-.5)*164,z=-6-rand()*91,y=terrainHeight(x,z);if(y<.45||y>25||Math.hypot(x-8,z+22)<13)continue;const s=.65+rand()*.8;dummy.position.set(x,y+.67*s,z);dummy.scale.set(s,s,s);dummy.rotation.set(0,rand()*6.28,0);dummy.updateMatrix();trunks.setMatrixAt(t++,dummy.matrix);
 if(i%4===0){dummy.position.set(x,y+1.6*s,z);dummy.scale.set(.62*s,2.5*s,.62*s);dummy.updateMatrix();cypress.setMatrixAt(c++,dummy.matrix)}else for(let j=0;j<3;j++){dummy.position.set(x+(rand()-.5)*.8*s,y+(1.35+rand()*.48)*s,z+(rand()-.5)*.8*s);dummy.scale.set(s*1.1,s*.78,s);dummy.updateMatrix();crowns.setMatrixAt(k++,dummy.matrix);}
 }
 trunks.count=t;crowns.count=k;cypress.count=c;for(const m of [trunks,crowns,cypress]){m.castShadow=true;m.receiveShadow=true;scene.add(m);}
}
export const SHOTS=[
 {start:0,end:10,place:'EGEJSKO MORE',heading:'More koje povezuje',caption:'Prije više tisuća godina, more je povezivalo otoke, obale i narode istočnog Sredozemlja.',a:[47,17,60],b:[27,10,37],la:[-4,2,-14],lb:[0,2,-9]},
 {start:10,end:20,place:'PUTOVANJE',heading:'Preko nemirnih valova',caption:'Grci su plovili, trgovali i osnivali naselja. Njihove priče putovale su s njima.',a:[12,3.7,23],b:[5.6,2.8,14],la:[-1,2.2,15],lb:[-1,2.0,12]},
 {start:20,end:31,place:'GRČKI POLISI',heading:'Svijet gradova',caption:'U samostalnim polisima razvijali su se različiti načini života, umjetnost, sport i ideje.',a:[13,4.3,-4],b:[12,3.4,-14],la:[8,3.7,-23],lb:[8,3.4,-24]},
 {start:31,end:42,place:'TVOJA PUSTOLOVINA',heading:'Odaberi svoj put',caption:'Upoznat ćeš stvarnu povijest antičke Grčke i priče o junacima, čudovištima i bogovima.',a:[4.2,2.7,-10.9],b:[.2,2.5,-11.8],la:[2,2.5,-14],lb:[2,2.6,-14]},
 {start:42,end:52,place:'PLANINA OLIMP',heading:'Put na Olimp',caption:'Mudrost, hrabrost i znanje otvorit će ti put do vrha Olimpa. Tvoja legenda tek počinje.',a:[21,14,-49],b:[26,31,-63],la:[47,28,-91],lb:[47,34,-91]}
];
export class Cinematic{
 constructor(host){
  this.host=host;this.scene=new THREE.Scene();this.scene.fog=new THREE.FogExp2(0xc4d2d3,.0065);this.camera=new THREE.PerspectiveCamera(54,1,.1,420);
  this.renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5));this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.0;this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;this.renderer.shadowMap.autoUpdate=false;this.renderer.shadowMap.needsUpdate=true;host.appendChild(this.renderer.domElement);
  this.scene.add(new THREE.HemisphereLight(0xd8e8f0,0x9b9977,1.3));this.sun=new THREE.DirectionalLight(0xffe3bd,2.7);this.sun.position.set(-35,62,20);this.sun.target.position.set(6,0,-18);this.sun.castShadow=true;this.sun.shadow.mapSize.set(1024,1024);Object.assign(this.sun.shadow.camera,{left:-36,right:36,top:36,bottom:-36,near:1,far:170});this.sun.shadow.normalBias=.08;this.scene.add(this.sun,this.sun.target);
  const sky=new THREE.Mesh(new THREE.SphereGeometry(280,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{top:{value:new THREE.Color('#337fa6')},bottom:{value:new THREE.Color('#b6d2d8')},sun:{value:V(-.65,.32,.5).normalize()}},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 top,bottom,sun;varying vec3 v;void main(){vec3 n=normalize(v);float h=max(0.,n.y);vec3 c=mix(bottom,top,pow(h,.23));float s=max(dot(n,sun),0.);c+=vec3(1.,.75,.35)*(pow(s,40.)*.20+pow(s,850.)*1.8);gl_FragColor=vec4(c,1.); #include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'.replace('; #include',';\n#include')}));this.scene.add(sky);
  let geo=new THREE.PlaneGeometry(230,210,198,182);geo.rotateX(-Math.PI/2);geo.translate(0,0,-18);let p=geo.attributes.position,cols=[];let c=new THREE.Color();for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i),h=terrainHeight(x,z);p.setY(i,h);const grain=.5+.5*Math.sin(x*.48+Math.sin(z*.66))*Math.cos(z*.44);let low=new THREE.Color(h<.5?'#b9a17c':'#81865b'),high=new THREE.Color(h>18?'#a8a095':'#565f3d');c.copy(low).lerp(high,grain*.55+THREE.MathUtils.smoothstep(h,7,30)*.40);cols.push(c.r,c.g,c.b)}geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));geo.computeVertexNormals();const dirt=makeTexture('#d5c9ab',5);dirt.repeat.set(28,26);const ground=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,map:dirt,bumpMap:dirt,bumpScale:.38,roughness:.96}));ground.receiveShadow=true;this.scene.add(ground);
  this.water=new THREE.Mesh(new THREE.PlaneGeometry(440,440,100,100),new THREE.ShaderMaterial({uniforms:{time:{value:0}},vertexShader:'uniform float time;varying vec3 wp;void main(){vec3 p=position;p.z+=.055*sin(p.x*1.8+time*1.3)+.035*sin(p.y*2.6-time);wp=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}',fragmentShader:'uniform float time;varying vec3 wp;void main(){vec3 eye=normalize(cameraPosition-wp);float a=sin(wp.x*1.7+wp.z*.43+time*.9+sin(wp.z*.65)*2.1)+.35*sin(wp.x*5.-wp.z*3.3+time*2.);float b=sin(wp.z*1.9-wp.x*.27-time*.8+sin(wp.x*.83)*1.8)+.3*sin(wp.z*5.+wp.x*4.);vec3 n=normalize(vec3(a*.06,1.,b*.075));float fr=pow(1.-max(dot(eye,n),0.),3.);vec3 c=mix(vec3(.008,.11,.14),vec3(.22,.40,.48),fr*.82);float glint=pow(max(dot(reflect(-normalize(vec3(-.6,.48,.5)),n),eye),0.),95.);c+=vec3(1.,.76,.39)*glint*.7;c+=.011*sin(wp.x*4.+wp.z*6.+a);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));this.water.rotation.x=-Math.PI/2;this.water.position.y=.04;this.scene.add(this.water);
  const architecture=new THREE.Group();this.scene.add(architecture);buildTemple(architecture,8,1.35,-25,.92);buildTemple(architecture,47,32.35,-91,.72);
  const stone=new THREE.MeshStandardMaterial({color:0xd9cdb5,map:makeTexture('#d9cbb2'),roughness:.92}),roof=new THREE.MeshStandardMaterial({color:0xbd7655,map:makeTexture('#ae7252'),roughness:.9}),wood=new THREE.MeshStandardMaterial({color:0x583f30,roughness:.88});
  [[-5,-13],[17,-12],[21,-21],[-5,-22],[-10,-32],[22,-33],[17,-37],[-2,-38],[31,-16],[-16,-12],[-16,-22],[0,-9],[25,-7],[30,-27]].forEach(([x,z])=>house(architecture,x,z,3+rand()*1.7,4+rand()*2,1.7+rand()*.8,stone,roof,wood));
  const paving=new THREE.MeshStandardMaterial({color:0xc5b394,map:makeTexture('#b7a486'),roughness:.93});box(5.5,.09,19.5,paving,8,1.43,-13,architecture);
  for(let i=0;i<10;i++){let a=box(.85,.055,5.2,paving,8,1.49,-4.3-i*1.75,architecture);a.rotation.y=Math.PI/2}
  const quay=new THREE.Group();architecture.add(quay);for(let i=0;i<21;i++)box(.48,.15,2.8,wood,-4+i*.48,.6,1.7,quay);for(let i=0;i<10;i++)cyl(.11,.15,1.15,10,wood,-4+i*.98,.15,.4,quay);
  batchArchitecture(this.scene,architecture);vegetation(this.scene);
  const rocks=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshStandardMaterial({color:0x9e9989,roughness:1}),190),shrubs=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshStandardMaterial({color:0x68744c,roughness:1}),190);
  let rr=0,ss=0;const tmp=new THREE.Object3D();for(let i=0;i<800&&rr<190;i++){const x=(rand()-.5)*140,z=-5-rand()*91,y=terrainHeight(x,z);if(y<.3||Math.hypot(x-8,z+22)<14)continue;const r=.18+rand()*.65;tmp.position.set(x,y+r*.11,z);tmp.rotation.set(rand()*.7,rand()*6.28,rand()*.5);tmp.scale.set(r*(.8+rand()),r*.56,r);tmp.updateMatrix();rocks.setMatrixAt(rr++,tmp.matrix);if(y<22&&ss<190){tmp.position.set(x+.8,y+.19,z+.6);tmp.rotation.set(0,rand()*6.28,0);tmp.scale.set(.4,.26,.38);tmp.updateMatrix();shrubs.setMatrixAt(ss++,tmp.matrix);}}rocks.count=rr;shrubs.count=ss;rocks.castShadow=shrubs.castShadow=true;rocks.receiveShadow=shrubs.receiveShadow=true;this.scene.add(rocks,shrubs);this.ship=makeShip(this.scene);this.ship.position.set(-1,.38,16);this.ship.rotation.y=.27;
  // Distant sailing vessels, using the same original hull design.
  for(const [x,z,s] of [[-18,38,.68],[35,14,.62]]){const b=makeShip(this.scene);b.position.set(x,.31,z);b.scale.setScalar(s);b.rotation.y=.4}
  this.heroes=[];const loader=new GLTFLoader();for(const [sex,x,z,ry] of [['male',2,-14,.16],['female',.9,-14.5,.36]])loader.load('assets/'+sex+'.glb',g=>{const r=g.scene;r.traverse(o=>{if(!o.isMesh)return;let n=o.name;o.visible=!((n.startsWith('Cloth_')&&!n.startsWith(sex==='male'?'Cloth_short':'Cloth_long'))||(n.startsWith('Hair_')&&n!==(sex==='male'?'Hair_short01':'Hair_braid01'))||(n.startsWith('Sandal_')&&!n.startsWith('Sandal_simple'))||n.startsWith('Armor_')||n.startsWith('Cape_'));if(n.startsWith('Cloth_')&&!n.endsWith('_Hem')){o.material=o.material.clone();o.material.color.set(sex==='male'?'#ad8d58':'#c7835b');}});r.position.set(x,terrainHeight(x,z)+.04,z);r.rotation.y=ry;this.scene.add(r);if(g.animations.length){const m=new THREE.AnimationMixer(r);m.clipAction(g.animations[0]).play();this.heroes.push(m);}},undefined,()=>{});
  this.resize();this.menu(0);
 }
 resize(){const w=this.host.clientWidth||innerWidth,h=this.host.clientHeight||innerHeight;this.renderer.setSize(w,h,false);this.camera.aspect=w/h;this.camera.updateProjectionMatrix()}
 film(t,dt){let s=SHOTS.find(x=>t<x.end)||SHOTS[4],f=smooth(THREE.MathUtils.clamp((t-s.start)/(s.end-s.start),0,1));this.camera.position.copy(V(...s.a).lerp(V(...s.b),f));this.camera.lookAt(V(...s.la).lerp(V(...s.lb),f));this.render(t,dt);return s}
 menu(t,dt=0){this.camera.position.set(24+Math.sin(t*.075)*3,8.5,12+Math.cos(t*.075)*2);this.camera.lookAt(0,3,-22);this.render(t,dt)}
 render(t,dt){this.water.material.uniforms.time.value=t;this.ship.position.y=.36+.07*Math.sin(t*1.6);this.ship.position.z=16-(t%52)*.20;this.ship.rotation.z=Math.sin(t*1.4)*.025;for(const m of this.heroes)m.update(dt);this.renderer.render(this.scene,this.camera)}
}
