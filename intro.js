import * as T from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
const $=id=>document.getElementById(id);
const scene=new T.Scene();scene.background=new T.Color(0x9dcbdc);scene.fog=new T.FogExp2(0x9dcbdc,.008);
const camera=new T.PerspectiveCamera(48,innerWidth/innerHeight,.1,350);
const renderer=new T.WebGLRenderer({antialias:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;document.body.prepend(renderer.domElement);
scene.add(new T.HemisphereLight(0xffefd2,0x597789,2.1));const sun=new T.DirectionalLight(0xffdfae,3);sun.position.set(-15,25,12);scene.add(sun);
const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.8});
function mesh(g,c,x,y,z,parent=scene){const m=new T.Mesh(g,mat(c));m.position.set(x,y,z);parent.add(m);return m}
const box=(w,h,d,c,x,y,z,p)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z,p);
const ball=(r,c,x,y,z,p,s=[1,1,1])=>{const m=mesh(new T.SphereGeometry(r,20,14),c,x,y,z,p);m.scale.set(...s);return m};
const cyl=(a,b,h,c,x,y,z,p,n=20)=>mesh(new T.CylinderGeometry(a,b,h,n),c,x,y,z,p);
const sea=mesh(new T.PlaneGeometry(500,500),0x168fa8,0,-.3,0);sea.rotation.x=-Math.PI/2;
let seed=42;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
function island(x,z,r){const g=new T.Group();g.position.set(x,0,z);scene.add(g);ball(r,0xc3ac78,0,-r*.25,0,g,[1,.32,.78]);for(let i=0;i<8;i++){let a=rand()*6.28,rr=rand()*r*.65;ball(r*(.22+rand()*.28),0x83916b,Math.cos(a)*rr,r*.1,Math.sin(a)*rr,g,[1,.65+rand()*.7,.9])}return g}
for(let i=0;i<13;i++)island((rand()-.5)*140,-15-rand()*130,5+rand()*12);
const land=island(12,1,19);box(15,.5,10,0xe2cba1,0,4.2,0,land);box(12,.6,8,0xf2dfbb,0,4.8,0,land);
for(let x of [-5,-2.5,0,2.5,5])for(let z of [-3,3]){cyl(.32,.43,4,0xf5e4c4,x,7,z,land);box(.9,.25,.9,0xe9d2a7,x,9,z,land)}
box(12.5,.65,8.5,0xe6cba3,0,9.5,0,land);const roof=mesh(new T.CylinderGeometry(0,6.8,2,4),0xa6533d,0,10.8,0,land);roof.rotation.y=Math.PI/4;roof.scale.z=.7;
for(let i=0;i<18;i++){const x=(rand()-.5)*25,z=(rand()-.5)*18;if(Math.abs(x)<7&&Math.abs(z)<5)continue;cyl(.12,.22,1.8,0x705038,x,3,z,land);ball(1.3,0x557c45,x,4.2,z,land,[1,.8,1])}
const ship=new T.Group();scene.add(ship);ball(1,0x77452b,0,.2,0,ship,[3,.45,.8]);cyl(.06,.08,4,0x80552e,0,2,0,ship);box(.08,2.4,2.4,0xf5dfb2,0,2.7,0,ship);
const stage=new T.Group();scene.add(stage);stage.visible=false;stage.position.set(0,0,45);cyl(4,4.3,.5,0xd7bd91,0,-.25,0,stage);const hero=new T.Group();stage.add(hero);
const colors={Atena:0x426b91,Sparta:0xa32e2e,Korint:0xb78a42,Teba:0x69528b,Milet:0x318b80};
function rebuild(){while(hero.children.length){const child=hero.children[0];hero.remove(child);child.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})}const skin=$('skin').value,hair=$('hair').value,c=colors[$('polis').value],female=$('body').selectedIndex===1;
const torso=cyl(female?.37:.45,.34,.85,$('cloth').value==='armor'?0xb58a43:c,0,1.55,0,hero);torso.scale.z=.65;
cyl(.33,.51,.55,c,0,.92,0,hero);for(let s of [-1,1]){cyl(.12,.10,.65,skin,s*.19,.45,0,hero);box(.25,.13,.42,0x68462c,s*.19,.08,.08,hero);const arm=cyl(.105,.085,.75,skin,s*.48,1.45,0,hero);arm.rotation.z=s*.16;ball(.11,skin,s*.54,1.04,0,hero)}
cyl(.13,.14,.18,skin,0,2.02,0,hero);ball(.29,skin,0,2.31,0,hero,[.85,1.15,.88]);ball(.29,hair,0,2.48,-.045,hero,[.87,.63,.89]);if(female)ball(.19,hair,0,2.26,-.22,hero,[.8,1.5,.8]);for(let s of [-1,1])ball(.025,0x30251e,s*.085,2.34,.235,hero);ball(.055,skin,0,2.27,.25,hero,[.65,1,1]);if($('cloth').value==='cloak'){const cape=box(.85,1.35,.07,c,0,1.35,-.28,hero);cape.rotation.x=-.12}if($('helmet').value!=='none'){const helmet=mesh(new T.SphereGeometry(.32,24,12,0,Math.PI*2,0,Math.PI*.56),0xb98c42,0,2.38,0,hero);helmet.scale.z=.9;if($('helmet').value==='corinth'){for(let s of [-1,1])box(.13,.3,.16,0xb98c42,s*.2,2.23,.12,hero);box(.065,.25,.1,0xb98c42,0,2.32,.29,hero)}}
if($('gear').value==='shield'){const shield=cyl(.46,.46,.09,0xb58a43,-.65,1.3,.22,hero,40);shield.rotation.x=Math.PI/2;const face=cyl(.39,.39,.02,c,-.65,1.3,.28,hero,40);face.rotation.x=Math.PI/2;cyl(.025,.025,2.6,0x79502c,.68,1.35,0,hero);cyl(0,.08,.28,0xbfc4c1,.68,2.75,0,hero)}}
let mode='intro',turn=0;function show(id){for(const x of ['intro','login','editor','end'])$(x).hidden=x!==id;mode=id;stage.visible=id==='editor'||id==='end';$('caption').textContent=stage.visible?'3D prikaz • razvojni model':'Egejski svijet • uvodna animacija';if(stage.visible)rebuild()}
$('start').onclick=()=>show('login');$('form').onsubmit=e=>{e.preventDefault();if($('name').value.trim())show('editor')};for(const id of ['polis','body','skin','hair','cloth','helmet','gear'])$(id).onchange=rebuild;$('rotate').onclick=()=>turn+=Math.PI/2;$('finish').onclick=()=>{$('welcome').textContent='Dobro došao, '+$('name').value.trim()+'!';show('end')};$('edit').onclick=()=>show('editor');
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}addEventListener('resize',resize);
function animate(ms){const t=ms*.001;ship.position.set(Math.sin(t*.12)*14,.1+Math.sin(t*2)*.08,9+Math.cos(t*.12)*5);ship.rotation.y=t*.12;if(stage.visible){const mobile=innerWidth<=650;camera.position.set(mobile?0:-2.1,mobile?2.9:1.9,51);camera.lookAt(mobile?0:-1.1,mobile?.3:1.45,45);hero.rotation.y+=(turn-hero.rotation.y)*.08}else{camera.position.set(4+Math.sin(t*.12)*16,10+Math.sin(t*.08)*3,24+Math.cos(t*.12)*9);camera.lookAt(12,5,-12)}renderer.render(scene,camera);requestAnimationFrame(animate)}requestAnimationFrame(animate);
