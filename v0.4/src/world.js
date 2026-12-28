import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {V,rng,material,object,box,ell,cyl,beam,torus,shape,lathe,ribbon,sweep,texture,grain,stoneTexture} from './art.js';
const PI=Math.PI,TAU=PI*2;
const MANIFEST=[
 {id:'temple',title:'Hram',text:'Grčki hramovi bili su svetišta posvećena bogovima. Stupovi i oslikani arhitektonski ukrasi bili su važni dijelovi njihova izgleda.',position:[-6.8,0,2.1],icon:'✦'},
 {id:'market',title:'Agora',text:'Agora je bila javni prostor grčkog polisa, gdje su se ljudi okupljali, trgovali i razgovarali o životu zajednice.',position:[5.3,0,3.1],icon:'✦'},
 {id:'harbor',title:'Luka',text:'Razvedene obale i brojni otoci poticali su plovidbu. Pomorska trgovina povezivala je grčke polise s drugim krajevima Sredozemlja.',position:[12.4,0,-6.4],icon:'✦'}
];
export const stations=MANIFEST;
function mats(toy){
 let stone=stoneTexture(toy),plaster=grain(toy?'#f0d7b4':'#e9d8b8',71,.14),roof=grain(toy?'#ca6748':'#c77d56',72,.12),wood=grain('#b79362',62,.13),land=grain(toy?'#99a968':'#9d9c66',33,.13);
 return {
  ivory:material(toy?'#f1e0c3':'#eadcc0',.85,0,plaster), marble:material('#f6e8cc',.72,0,toy?null:grain('#f8ebd3',45,.08)),
  stone:material('#ece0c8',.93,0,stone),stoneDark:material('#b3a28b',.85,0,stone),
  stoneA:material('#d9c6a5',.89,0,toy?null:plaster),stoneB:material('#c5b495',.9,0,toy?null:plaster),stoneC:material('#e5d4b8',.88,0,toy?null:plaster),
  roof:material('#d18c6b',.83,0,roof),roofDark:material('#9a4f3c',.84,0,roof),roofL:material('#df9972',.76,0,roof),
  wood:material('#9c7548',.84,0,wood),woodDark:material('#69492e',.86,0,wood),woodL:material('#bd9161',.84,0,wood),door:material('#4e4936',.82),
  blue:material('#386a9b',.79),red:material('#ad4b35',.8), ochre:material('#d29b4d',.8),gold:material('#c09c54',.55,.38),
  grass:material('#9aa86e',.94,0,land),grass2:material('#828d53',.93),sand:material('#d0b58a',.93,0,grain('#d8bf94',54,.18)),
  leaf:[material('#788849',.95),material('#8c9a5c',.94),material('#617941',.94),material('#9da66a',.92)],
  cypress:material('#4e6d41',.96), bark:material('#80613f',.94,0,wood),
  pottery:[material('#a95334',.83,0,roof),material('#d69253',.81,0,roof),material('#c9764b',.84,0,roof)],
  potteryDark:material('#563a2c',.89),wine:material('#7c405b',.67),greenFruit:material('#86a55a',.69),fruit:material('#bb513a',.74),
  awning:[material('#d7aa69',.91),material('#bc6350',.91),material('#527d9d',.91)],purple:material('#cf7ba8',.85),flower:material('#efb853',.83)
 }
}
function batch(root){
 root.updateMatrixWorld(true);const map=new Map(),skip=[];root.traverse(o=>{if(!o.isMesh||o.material.isShaderMaterial||Array.isArray(o.material))return;let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);const key=o.material.uuid+Object.keys(g.attributes).sort().join(',')+(o.castShadow?'s':'n');if(!map.has(key))map.set(key,{m:o.material,g:[],cast:o.castShadow});map.get(key).g.push(g)});
 const out=new T.Group();for(const {m,g,cast} of map.values()){const mesh=mergeGeometries(g,false);if(mesh){let o=new T.Mesh(mesh,m);o.castShadow=cast;o.receiveShadow=true;out.add(o);g.forEach(geo=>geo.dispose());}else for(const a of g){let o=new T.Mesh(a,m);o.castShadow=cast;o.receiveShadow=true;out.add(o)}}
 return out
}
function roof(g,w,d,h,m,toy){
 const slope=.29*w,sideWidth=Math.hypot(w/2+.24,slope),ang=Math.atan2(slope,w/2+.24);
 shape(g,[[-w/2-.23,0],[w/2+.23,0],[0,slope]],d+.42,m.roofDark,0,h,-d/2-.21,.015);
 // Regular curved roof tile strips and ridge, warm terracotta; modular variant intentionally shows each molded piece.
 for(const side of [-1,1]){
  const panel=new T.Group();g.add(panel);panel.position.set(side*(w*.25+.12),h+slope*.5+.01,0);panel.rotation.z=-side*ang;
  box(panel,sideWidth,.07,d+.44,m.roof,0,0,0,.013);
  const rows=Math.floor((d+.4)/.25);for(let i=0;i<rows;i++){
   let z=-d/2-.18+i*(d+.36)/rows;
   // Overlapping convex terracotta tile sections with scalloped roof surface.
   if(toy){for(let j=0;j<Math.ceil(sideWidth/.48);j++){const x=-sideWidth/2+.23+j*.48;box(panel,.43,.075,.253,(i+j)%5===0?m.roofL:m.roof,x,.060,z,.026);}}else{box(panel,sideWidth,.061,.245,i%7===0?m.roofL:m.roof,0,.057,z,0);}
   let rib=cyl(panel,.041,.041,sideWidth,toy?m.roofL:m.roofDark,0,.068,z-.115,9);rib.rotation.z=PI/2;
  }
 }
 const ridge=cyl(g,.085,.085,d+.48,m.roofDark,0,h+slope+.047,0,12);ridge.rotation.x=PI/2;
 return slope;
}
function masonry(g,w,h,d,m,toy,base=.1){
 box(g,w,h,d,m.ivory,0,base+h/2,0,toy?.065:.038);
 // Stone foundation blocks follow actual silhouette.
 const steps=toy?Math.ceil(w/.48):Math.ceil(w/.67);for(let i=0;i<steps;i++){let x=-w/2+(i+.5)*w/steps;box(g,w/steps-.017,.39,.08,i%4===0?m.stoneB:m.stoneA,x,base+.20,d/2+.028,.025);}
 for(const s of [-1,1])for(let i=0;i<Math.ceil(d/.58);i++)box(g,.08,.39,d/Math.ceil(d/.58)-.018,i%3?m.stoneA:m.stoneB,s*(w/2+.025),base+.20,-d/2+(i+.5)*d/Math.ceil(d/.58),.024)
 // Corner quoin blocks and warm trim.
 for(const s of [-1,1])for(const t of [-1,1])for(let i=0;i<Math.floor(h/.40);i++)box(g,.19,.32,.19,i%2?m.stoneA:m.stoneC,s*(w/2-.02),base+.44+i*.39,t*(d/2-.02),toy?.034:.02);
 box(g,w+.13,.13,d+.13,m.stoneA,0,base+h-.06,0,.016);
}
function door(g,x,y,z,w,h,m,toy){
 box(g,w+.18,h+.12,.095,m.stoneB,x,y+h/2,z,.026);
 box(g,w,h,.10,m.woodDark,x,y+h/2,z+.055,.017);
 for(let i=0;i<5;i++){box(g,w/5-.019,h-.019,.04,i%2?m.wood:m.woodL,x-w/2+(i+.5)*w/5,y+h/2,z+.114,.009)}
 for(let j of [.28,.75])box(g,w-.03,.075,.05,m.woodDark,x,y+h*j,z+.139,.007);
 ell(g,.028,.028,.020,m.gold,x+w*.29,y+h*.51,z+.155,14);
}
function window(g,x,y,z,w,h,m){
 box(g,w+.15,h+.12,.08,m.stoneB,x,y,z,.026);box(g,w,h,.075,m.door,x,y,z+.055,.012);
 for(let u of [-1,1]){box(g,w*.38,h*.98,.045,m.wood,x+u*w*.22,y,z+.091,.006);for(let j=0;j<3;j++)box(g,w*.34,.028,.02,m.woodDark,x+u*w*.22,y-h*.33+j*h*.33,z+.123,.003)}
}
function house(root,x,z,w,d,h,m,toy,rot=0){
 const g=new T.Group();g.position.set(x,0,z);g.rotation.y=rot;root.add(g);masonry(g,w,h,d,m,toy);roof(g,w,d,h+.1,m,toy);
 door(g,-.15,.10,d/2,w*.25,1.3,m,toy);
 if(w>2.65){window(g,w*.31,h*.61,d/2,.45,.56,m);window(g,-w*.31,h*.65,d/2,.39,.51,m)}
 else window(g,w*.29,h*.63,d/2,.36,.48,m);
 // Painted geometric border and side shutters.
 box(g,w-.12,.048,.045,m.red,0,h-.23,d/2+.021,.005);for(let i=0;i<9;i++)box(g,.065,.065,.045,m.blue,-w/2+.21+i*(w-.42)/8,h-.14,d/2+.023,.005);
 const side=new T.Group();side.rotation.y=PI/2;g.add(side);window(side,0,h*.66,w/2,.42,.49,m);
 return g;
}
function column(g,x,y,z,h,r,m,toy){
 cyl(g,r*1.35,r*1.41,.12,m.marble,x,y+.06,z,24);cyl(g,r*1.04,r*1.21,.13,m.marble,x,y+.18,z,24);
 if(toy){
  for(let i=0;i<5;i++)cyl(g,r*(1-.05*i),r*(1-.05*i),h/5-.028,m.marble,x,y+.26+(i+.5)*(h-.28)/5,z,16)
 }else{
  const path=new T.Shape();for(let i=0;i<=144;i++){const a=i/144*TAU,r2=r*(1-.09*(.5+.5*Math.cos(a*18)));const xx=Math.cos(a)*r2,yy=Math.sin(a)*r2;i?path.lineTo(xx,yy):path.moveTo(xx,yy);}
  const geo=new T.ExtrudeGeometry(path,{depth:h-.37,bevelEnabled:false});geo.rotateX(-PI/2);object(g,geo,m.marble,x,y+.23,z);
 }
 cyl(g,r*1.29,r*.96,.14,m.marble,x,y+h-.10,z,24);box(g,r*2.7,.115,r*2.7,m.marble,x,y+h+.035,z,.025)
}
function temple(root,x,z,m,toy){
 const g=new T.Group();g.position.set(x,0,z);root.add(g);
 const w=6.7,d=6.1;
 for(let i=0;i<4;i++){let a=w+.8-i*.44,b=d+1.6-i*.42;box(g,a,.16,b,m.stoneA,0,.08+i*.16,.28,.035)}
 // Distinct masonry on front risers, steps leading to the sanctuary.
 for(let row=0;row<4;row++){const a=w+.8-row*.44,zf=(d+1.6-row*.42)/2+.28;
 for(let i=0;i<12;i++)box(g,a/12-.025,.12,.038,i%2?m.stoneA:m.stoneC,-a/2+(i+.5)*a/12,.075+row*.16,zf+.016,.008);}
 const y=.64,H=3.0;
 box(g,3.82,H-.18,4.5,m.ivory,0,y+(H-.18)/2,-.18,.032);door(g,0,y,2.07,1.08,1.99,m,toy);
 for(let i=0;i<6;i++)for(let s of [-1,1])column(g,-2.61+i*1.045,y,s*2.55,H,.239,m,toy);
 for(let i=1;i<4;i++)for(const s of [-1,1])column(g,s*2.61,y,-2.55+i*1.275,H,.239,m,toy);
 box(g,6.20,.24,5.86,m.marble,0,y+H+.15,0,.027);
 box(g,6.30,.13,5.95,m.red,0,y+H+.331,0,.018);
 box(g,6.42,.27,6.04,m.blue,0,y+H+.53,0,.018);
 for(let i=0;i<25;i++)for(const s of [-1,1]){
  let px=-2.95+i*.245;box(g,.065,.255,.065,m.marble,px,y+H+.53,s*3.057,.006);
  if(i%3===0)box(g,.105,.105,.06,m.gold,px+.105,y+H+.52,s*3.062,.015);
 }
 box(g,6.48,.13,6.13,m.marble,0,y+H+.74,0,.018);
 const peak=1.30,h0=y+H+.80;
 shape(g,[[-3.23,0],[3.23,0],[0,peak]],6.15,m.roofDark,0,h0,-3.075,.012);
 const panel=new T.Group();g.add(panel);panel.position.set(0,h0,3.12);
 shape(panel,[[-3.15,.01],[3.15,.01],[0,1.26]],.042,m.marble,0,0,0,.008);
 shape(panel,[[-2.64,.12],[2.64,.12],[0,1.12]],.055,m.blue,0,0,.055,.006);
 // Original painted pediment: central sun emblem and rhythmic figures.
 torus(panel,.28,.028,m.gold,0,.49,.135,0,32);ell(panel,.155,.155,.027,m.gold,0,.49,.135,18);
 for(const s of [-1,1])for(let i=0;i<3;i++){let x=s*(.55+i*.52),h=.44-i*.09;ell(panel,.075,.075,.032,m.marble,x,.20+h,.13,14);shape(panel,[[x-.10,.16],[x+.10,.16],[x+.075,.16+h],[x-.075,.16+h]],.044,m.marble,0,0,.105,.009)}
 for(let i=0;i<22;i++)for(const s of [-1,1]){let t=box(g,3.55,.058,.24,i%5?m.roof:m.roofL,s*1.63,h0+.65,-2.96+i*.28,.016);t.rotation.z=-s*Math.atan2(peak,3.23);}
 const acro=shape(g,[[-.14,0],[.14,0],[.10,.22],[0,.32],[-.10,.22]],.09,m.gold,0,h0+peak,3.16,.01)
 // Votive urns and a long colored banner on each side.
 for(const side of [-1,1]){
  let banner=new T.Group();banner.position.set(side*3.14,y+H-.36,2.28);g.add(banner);
  beam(banner,[-.27,.06,0],[.27,.06,0],.028,.028,m.woodDark);shape(banner,[[-.235,0],[.235,0],[.235,-.77],[0,-.87],[-.235,-.77]],.019,m.red,0,0,.015,.006);torus(banner,.105,.012,m.gold,0,-.34,.039,0,24);
 }
 return g;
}
function amphora(root,x,y,z,m,scale=1,idx=0){
 const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(scale);root.add(g);let mat=m.pottery[idx%3];
 let points=[[.055,0],[.09,.035],[.15,.105],[.197,.23],[.190,.37],[.142,.49],[.089,.55],[.065,.61],[.093,.622],[.099,.65],[.067,.66],[.061,.61]];
 lathe(g,points,mat,0,0,0,32);torus(g,.083,.012,m.potteryDark,0,.643,0,PI/2,28);
 for(let s of [-1,1])sweep(g,[[s*.069,.585,0],[s*.153,.595,0],[s*.222,.48,0],[s*.193,.365,0]],[.018,.021,.022,.017],mat,24,10);
 torus(g,.197,.013,m.potteryDark,0,.25,0,PI/2,40);torus(g,.182,.008,m.potteryDark,0,.402,0,PI/2,36);
 // Painted band motif. 
 for(let i=0;i<10;i++){let a=i*TAU/10;let x=Math.sin(a)*.194,z=Math.cos(a)*.194;let o=box(g,.046,.048,.011,m.potteryDark,x,.323,z,.003);o.rotation.y=a;o.rotation.z=PI/4}
 return g;
}
function basket(root,x,y,z,m,fruit,scale=1){
 const g=new T.Group();root.add(g);g.position.set(x,y,z);g.scale.setScalar(scale);
 lathe(g,[[.13,0],[.15,.03],[.22,.19],[.24,.25],[.22,.27],[.18,.25],[.12,.025]],m.woodL,0,0,0,32);
 for(let i=0;i<8;i++)torus(g,.146+i*.011,.010,m.wood,0,.03+i*.031,0,PI/2,32);
 torus(g,.232,.023,m.woodDark,0,.254,0,PI/2,32);
 let r=rng(90+Math.floor(x*17));for(let i=0;i<11;i++){let a=i*2.4,rr=.15*Math.sqrt(r());ell(g,.045,.047,.044,fruit,Math.cos(a)*rr,.25+.045*r(),Math.sin(a)*rr,12);}
 return g;
}
function market(root,x,z,m,toy,rot=0,idx=0){
 const g=new T.Group();g.position.set(x,0,z);g.rotation.y=rot;root.add(g);
 const w=2.1,d=1.46;
 for(const a of [-1,1])for(const b of [-1,1]){beam(g,[a*w*.47,.055,b*d*.47],[a*w*.47,2.12,b*d*.47],.05,.045,m.wood,10);box(g,.13,.10,.13,m.stoneB,a*w*.47,.055,b*d*.47,.016);}
 box(g,w,.11,d,m.woodL,0,.76,0,.025);for(let i=0;i<6;i++)box(g,w-.08,.075,d/6-.02,m.wood,0,.84,-d/2+(i+.5)*d/6,.012);
 for(const a of [-1,1])for(const b of [-1,1])box(g,.13,.72,.13,m.woodDark,a*w*.39,.36,b*d*.34,.019);
 beam(g,[-w/2,1.92,-d/2],[w/2,1.92,-d/2],.053,.053,m.woodDark);
 let cloth=new T.Group();g.add(cloth);let vv=[],uv=[],ff=[],N=28,M=10;for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const u=i/N,t=j/M;vv.push((u-.5)*(w+.21),2.22-.26*t-.12*Math.sin(PI*t)+.028*Math.cos(u*8*PI),-d*.56+t*d*1.24);uv.push(u,t)}
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){const k=j*(N+1)+i;ff.push(k,k+1,k+N+2,k,k+N+2,k+N+1)}
 let geo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(vv,3)).setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ff);geo.computeVertexNormals();let mat=m.awning[idx%3].clone();mat.side=T.DoubleSide;object(cloth,geo,mat);
 for(let i=0;i<9;i++){let a=box(g,(w+.20)/9-.006,.13,.035,i%2?m.awning[idx%3]:m.stoneC,-(w+.2)/2+(i+.5)*(w+.2)/9,1.923,d*.69,.015)}
 basket(g,-.57,.885,.36,m,m.wine,.85);basket(g,.25,.885,.3,m,m.fruit,.83);amphora(g,-.52,.88,-.36,m,.74,idx);amphora(g,.55,.88,-.28,m,.61,(idx+1)%3);amphora(g,.0,.08,-.13,m,1.34,idx);
 return g;
}
function tree(root,x,z,m,toy,seed=1,scale=1,type='olive'){
 let r=rng(seed),g=new T.Group();g.position.set(x,-.03,z);g.scale.setScalar(scale);root.add(g);
 if(type==='cypress'){
  beam(g,[0,0,0],[.02,2.9,0],.095,.035,m.bark,10);
  if(toy){
   for(let i=0;i<6;i++)ell(g,.31*(1-i*.11),.47,.31*(1-i*.11),m.cypress,.015*Math.sin(i),.58+i*.43,0,12);
  }else {let pts=[[.12,.25],[.25,.48],[.35,.85],[.34,1.31],[.30,1.73],[.22,2.25],[.10,2.81],[0,3.1]];lathe(g,pts,m.cypress,0,0,0,20);for(let i=0;i<15;i++){let a=i*2.3,t=.5+r()*2.2,s=.24*(1-t/3.3);ell(g,s,.39,s,m.leaf[i%3],Math.sin(a)*s*.63,t,Math.cos(a)*s*.63,12)}}
  return g;
 }
 // Curved branching ancient olive trunk, stylized leaf mass and individual clusters.
 sweep(g,[[0,0,0],[.02,.52,-.04],[-.10,1.02,.035],[.04,1.43,.04]],[.18,.142,.115,.071],m.bark,25,11);
 for(let i=0;i<5;i++){let a=i*TAU/5+.3,r2=.60+r()*.26;const cx=Math.cos(a)*r2,cz=Math.sin(a)*r2,cy=1.62+r()*.30;
  sweep(g,[[0,.90+ r()*.2,0],[cx*.5,1.18,cz*.5],[cx,cy,cz]],[.076,.054,.021],m.bark,18,8);
  let mx=toy?.58:.57,my=toy?.32:.38;ell(g,mx,my,.48,m.leaf[i%4],cx,cy+.15,cz,toy?12:19);
  for(let j=0;j<(scale<.9?2:4);j++){let th=j*TAU/5+r()*.5,rr=.22+r()*.22;ell(g,.24+r()*.10,.17+r()*.10,.23+r()*.09,m.leaf[(i+j+1)%4],cx+Math.cos(th)*rr,cy+.24+r()*.18,cz+Math.sin(th)*rr,toy?10:14);}
 }
 if(!toy){for(let i=0;i<5;i++){let a=i*1.3;beam(g,[Math.cos(a)*.19,0,Math.sin(a)*.19],[Math.cos(a)*.05,.26,Math.sin(a)*.05],.045,.045,m.bark,8)}}
 return g;
}
function flowerPatch(root,x,z,m,toy,seed=1){
 const r=rng(seed);for(let i=0;i<12;i++){let xx=x+(r()-.5)*.8,zz=z+(r()-.5)*.62,y=.12+r()*.20;
 beam(root,[xx,0,zz],[xx,y,zz],.009,.008,m.leaf[1],5);
 let mat=i%3?m.purple:m.flower;for(let j=0;j<4;j++){let th=j*PI/2;ell(root,.046,.024,.046,mat,xx+Math.cos(th)*.037,y,zz+Math.sin(th)*.037,8)}ell(root,.022,.027,.022,m.flower,xx,y+.019,zz,8)
 }
}
function stoneWall(root,x,z,w,h,m,toy,rot=0){
 const g=new T.Group();g.position.set(x,0,z);g.rotation.y=rot;root.add(g);const rows=Math.ceil(h/.31),step=.53;
 for(let j=0;j<rows;j++){let off=j%2?step*.5:0;for(let xx=-w/2+off;xx<w/2-.01;xx+=step){let ww=Math.min(step-.026,w/2-xx);box(g,ww,h/rows-.022,.37,(Math.floor(xx/step)+j+10)%4===0?m.stoneB:m.stoneA,xx+ww/2,j*h/rows+h/rows/2,0,toy?.035:.024)}}
 box(g,w+.06,.11,.44,m.stoneC,0,h+.053,0,.025);return g;
}
function path(root,m,toy){
 // Large paved surface plus individual paving blocks, not one dark gray rectangle.
 const paved=stoneTexture(toy);paved.repeat.set(8,10);
 const pavMat=material('#e4d3b6',.96,0,paved);pavMat.bumpMap=paved;pavMat.bumpScale=toy?.025:.075;
 const plane=object(root,new T.PlaneGeometry(19.8,25),pavMat,.9,-.009,0);plane.rotation.x=-PI/2;plane.castShadow=false;
 let r=rng(707);
 for(let ix=0;ix<12;ix++)for(let iz=0;iz<26;iz++){
  let x=-4.1+ix*.74+(iz%2?.22:0),z=-10+iz*.76;
  if((x>2.9&&z<-3.3)||(x<-3.2&&z<-2.9))continue;
  let w=.69+r()*.045,d=.70+r()*.06;let stone=box(root,w,.045,d,[m.stoneA,m.stoneB,m.stoneC][Math.floor(r()*3)],x,.014,z,toy?.035:.05);stone.rotation.y=toy?0:(r()-.5)*.032;stone.castShadow=false;
 }
 // Painted stone curb, narrow tile joints, and a circular fountain base.
 for(let i=0;i<37;i++){let z=-11.3+i*.63;box(root,.18,.13,.60,m.stoneC,-4.75,.066,z,.025);if(i>6)box(root,.18,.13,.60,m.stoneA,5.45,.065,z,.025)}
}
function fountain(root,x,z,m,toy){
 const g=new T.Group();g.position.set(x,0,z);root.add(g);
 cyl(g,.92,.97,.17,m.stoneA,0,.085,0,32);
 lathe(g,[[.57,.16],[.73,.19],[.78,.44],[.67,.48],[.61,.39]],m.marble,0,0,0,36);
 const pool=object(g,new T.CircleGeometry(.65,48),material('#69adb2',.29,.2),0,.365,0);pool.rotation.x=-PI/2;
 lathe(g,[[.19,.15],[.19,.30],[.10,.50],[.085,.84],[.16,.88],[.14,.94]],m.marble,0,0,0,28);lathe(g,[[.08,.91],[.20,.99],[.23,1.05],[.20,1.1],[.12,1.05]],m.marble,0,0,0,30);
 torus(g,.69,.026,m.blue,0,.455,0,PI/2,36);ell(g,.07,.07,.07,m.gold,0,1.18,0,16);
 for(let a=0;a<8;a++){let angle=a*TAU/8;const pts=Array.from({length:6},(_,i)=>{let t=i/5;return[Math.cos(angle)*(.08+t*.48),1.04-.67*t*t,Math.sin(angle)*(.08+t*.48)]});sweep(g,pts,[.014,.011,.008],material('#94c8c8',.2,.15),15,7)}
 return g;
}
function ship(root,m,toy,x,z){
 const g=new T.Group();root.add(g);g.position.set(x,.04,z);g.rotation.y=.33;let v=[],idx=[],N=33,M=14;
 for(let j=0;j<=N;j++){let t=j/N,wide=Math.pow(Math.sin(PI*t),.6),height=.46*Math.pow(Math.abs(2*t-1),5);for(let i=0;i<=M;i++){let th=i/M*PI;v.push(1.0*wide*Math.cos(th),height-.52*wide*Math.sin(th),(t-.5)*6.8)}}
 for(let j=0;j<N;j++)for(let i=0;i<M;i++){const k=j*(M+1)+i;idx.push(k,k+1,k+M+2,k,k+M+2,k+M+1)}
 let ge=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(v,3));ge.setIndex(idx);ge.computeVertexNormals();let hull=m.wood.clone();hull.side=T.DoubleSide;object(g,ge,hull);
 for(let s of [-1,1]){let pts=Array.from({length:25},(_,i)=>{let t=i/24;return[s*1.0*Math.pow(Math.sin(PI*t),.6),.46*Math.pow(Math.abs(2*t-1),5)+.035,(t-.5)*6.8]});sweep(g,pts,[.06,.07,.06],m.woodDark,48,9)}
 for(let i=0;i<18;i++){let z=-3.0+i*.35;box(g,1.86*Math.pow(Math.sin(PI*(z+3.4)/6.8),.6),.08,.32,m.woodL,0,.025,z,.009)}
 cyl(g,.049,.075,4.0,m.woodDark,0,2,0,14);beam(g,[-1.88,3.56,0],[1.88,3.56,0],.045,.045,m.woodDark,12);
 let sailMat=material('#e9d6a5',.93);sailMat.side=T.DoubleSide;let sv=[],suv=[],si=[],S=30,Q=22;
 for(let j=0;j<=Q;j++)for(let i=0;i<=S;i++){let u=i/S,t=j/Q;sv.push((u-.5)*3.58,3.52-2.53*t,.56*Math.sin(PI*u)*Math.sin(PI*t)+.032*Math.cos(u*24));suv.push(u,t)}
 for(let j=0;j<Q;j++)for(let i=0;i<S;i++){let k=j*(S+1)+i;si.push(k,k+1,k+S+2,k,k+S+2,k+S+1)}
 let sg=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(sv,3)).setAttribute('uv',new T.Float32BufferAttribute(suv,2));sg.setIndex(si);sg.computeVertexNormals();object(g,sg,sailMat);
 for(let s of [-1,1])for(let i=0;i<6;i++){let z=-2.1+i*.7;beam(g,[s*.84,.03,z],[s*1.90,-.43,z-.23],.022,.025,m.wood,8);box(g,.30,.036,.16,m.woodL,s*1.87,-.42,z-.22,.01)}
 let prow=shape(g,[[0,-.3],[.13,.14],[.04,.45],[-.1,.24],[-.03,-.21]],.09,m.woodDark,0,.45,3.34,.01);prow.rotation.y=PI/2;
 return g;
}
function mountain(root,x,z,w,h,d,m,toy,seed){
 let r=rng(seed),geo=new T.PlaneGeometry(w,d,toy?24:42,toy?24:45);geo.rotateX(-PI/2);const p=geo.attributes.position,cols=[];let c1=new T.Color('#667a80'),c2=new T.Color('#b6b9b3'),base=new T.Color('#8a9a73');
 for(let i=0;i<p.count;i++){let u=p.getX(i)/(w*.5),v=p.getZ(i)/(d*.5);let envelope=Math.max(0,1-Math.pow(Math.abs(u),1.4))*Math.max(0,1-Math.pow(Math.abs(v),1.4));let ridge=Math.abs(Math.sin(u*19+v*6)+Math.sin(u*7-v*12))*.11;let y=h*Math.pow(envelope,1.2)*(.72+ridge+.14*Math.sin(u*10+v*3));p.setY(i,y);let c=base.clone().lerp(c1,Math.min(1,y/h*1.2)).lerp(c2,Math.max(0,(y/h-.65)*1.5));c.multiplyScalar(.88+.21*r());cols.push(c.r,c.g,c.b);}
 geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.computeVertexNormals();let mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.96,flatShading:toy});let o=object(root,geo,mat,x,-1.7,z);o.castShadow=false;return o
}
export function makeWater(){
 let g=new T.PlaneGeometry(140,180,90,90);g.rotateX(-PI/2);let mat=new T.ShaderMaterial({uniforms:{time:{value:0}},vertexShader:`uniform float time;varying vec3 wp;void main(){vec3 p=position;p.y+=.045*sin(p.x*1.7+p.z*.8+time*1.2)+.028*sin(p.z*2.5-p.x*.4-time*.8);wp=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,fragmentShader:`uniform float time;varying vec3 wp;void main(){vec3 eye=normalize(cameraPosition-wp);float a=sin(wp.x*1.6+wp.z*.6+time*.9+sin(wp.z*.65)*2.1)+.35*sin(wp.x*5.-wp.z*3.3+time*2.);float b=sin(wp.z*1.7-wp.x*.37-time*.8+sin(wp.x*.83)*1.8)+.3*sin(wp.z*5.+wp.x*4.);vec3 n=normalize(vec3(a*.065,1.,b*.083));float fr=pow(1.-max(dot(eye,n),0.),3.);float coast=1.-smoothstep(15.,25.,wp.x);vec3 c=mix(vec3(.015,.16,.23),vec3(.035,.39,.35),coast*.72);c=mix(c,vec3(.31,.58,.68),fr*.67);float shine=pow(max(dot(reflect(-normalize(vec3(-.6,.65,.42)),n),eye),0.),92.);c+=vec3(.8,.65,.37)*shine*.50;float foam=exp(-pow((wp.x-15.15+.20*sin(wp.z*.8+time)+.15*sin(wp.z*3.))/ .18,2.));c=mix(c,vec3(.64,.79,.69),foam*.58);gl_FragColor=vec4(c,1.); 
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});let o=new T.Mesh(g,mat);o.position.set(84,-.16,-46);return o
}
export function makeSky(){
 const g=new T.SphereGeometry(160,36,22),m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{top:{value:new T.Color('#428ebc')},low:{value:new T.Color('#c7e1d8')}},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform vec3 top,low;varying vec3 v;void main(){vec3 p=normalize(v);float h=max(0.,p.y);vec3 c=mix(low,top,pow(h,.48));float s=max(dot(p,normalize(vec3(-.45,.58,.70))),0.);c+=vec3(1.,.79,.45)*(pow(s,30.)*.17+pow(s,1100.)*1.3);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});return new T.Mesh(g,m)
}
export function world(style){
 const toy=style==='toy',m=mats(toy),root=new T.Group(),r=rng(102),obstacles=[];
 const block=(x,z,w,d)=>obstacles.push({x,z,w,d});
 const terrain=object(root,new T.BoxGeometry(40,.32,48),m.grass,-5,-.21,0);terrain.castShadow=false;
 const shore=object(root,new T.BoxGeometry(1.8,.22,46),m.sand,14.55,-.16,0);shore.castShadow=false;
 path(root,m,toy);
 temple(root,-7.0,-5.7,m,toy);block(-7,-5.45,7.3,7.9);
 const buildings=[[-12.6,2.7,3.3,3.5,2.3,0],[-13.2,-4.5,3.6,3.5,2.35,.10],[-13.1,-11,4.6,3.8,2.6,.04],[-5.7,-13.7,3.7,4.2,2.34,0],[.1,-13.3,4.0,3.5,2.45,0],[5.3,-13.0,3.6,4.0,2.30,-.04],[11.3,-12.1,3.0,3.2,2.15,-.13],[10.8,8.5,3.6,3.8,2.32,PI],[12.15,3.5,3,3.2,2.12,PI/2],[-12.0,11.3,3.8,3.5,2.3,-.08]];
 for(const [x,z,w,d,h,rt] of buildings){house(root,x,z,w,d,h,m,toy,rt);block(x,z,w+.2,d+.2)}
 // Agora stalls and stoa. 
 market(root,6.8,.15,m,toy,-.18,1);block(6.8,.15,2.2,1.7);
 market(root,8.6,-4.4,m,toy,-.11,2);block(8.6,-4.4,2.2,1.7);
 market(root,-1.6,-8.1,m,toy,.07,0);block(-1.6,-8.1,2.2,1.7);
 const stoa=new T.Group();root.add(stoa);stoa.position.set(5.1,0,-8.6);box(stoa,6.3,.19,2.5,m.stoneC,0,.095,0,.03);for(let i=0;i<6;i++)column(stoa,-2.7+i*1.08,.19,1.02,2.12,.14,m,toy);box(stoa,6.15,2.10,.32,m.ivory,0,1.22,-.91,.03);box(stoa,6.35,.18,2.47,m.blue,0,2.4,0,.02);box(stoa,6.43,.09,2.59,m.marble,0,2.53,0,.02);roof(stoa,6.37,2.56,2.59,m,toy);block(5.1,-8.6,6.3,2.4);
 fountain(root,1.8,-1.4,m,toy);block(1.8,-1.4,1.95,1.95);
 for(const [x,z,idx] of [[-5,4.4,1],[-4.8,4.9,0],[-4.4,5.0,2],[-7.8,2.4,1],[9,3.2,2],[9.6,3.5,0],[11.8,-5.2,1],[12.4,-5.15,0],[13,-4.8,2],[-10,9,0],[4.4,6.7,2]]){amphora(root,x,.0,z,m,.75+(idx%3)*.14,idx);block(x,z,.35,.35)}
 // Stone planters, garden walls and steps make a readable little traversal space.
 stoneWall(root,-10.0,5.8,4.0,.62,m,toy,PI/2);block(-10,5.8,.45,4.0);
 stoneWall(root,-9.6,9.3,3.2,.69,m,toy,.0);block(-9.6,9.3,3.2,.45);
 stoneWall(root,7.9,7.2,3.0,.57,m,toy,PI/2);block(7.9,7.2,.45,3.0);
 for(const [x,z,s] of [[-9.2,4.6,1.23],[-9.5,10,1.3],[-3.7,-3.2,.99],[4.9,7.1,1.05],[8.6,5.9,1.25],[11.4,-8.3,1.0],[-14,-8,1.2],[-3.9,-12,1.1],[2.4,-12,1.1],[-11.8,8.9,1.10]]){tree(root,x,z,m,toy,Math.floor((x+15)*(z+18)*13),s);block(x,z,.52,.52)}
 for(const [x,z,s] of [[-11.4,-9,1.0],[-3.8,-10,.9],[-11.2,-1.9,1.15],[-10.6,-13,1.2],[11.7,-10.0,1.05],[7.8,-14.5,1.1],[-14.5,4.2,1.0]])tree(root,x,z,m,toy,123,s,'cypress');
 for(let i=0;i<8;i++)flowerPatch(root,-9.8+(i%2)*.6,4.6+i*.60,m,toy,32+i);
 flowerPatch(root,5.25,6.6,m,toy,93);flowerPatch(root,-3.9,-3.1,m,toy,24);flowerPatch(root,11.5,-8.0,m,toy,44);
 // Boardwalk and mooring rope - true wooden geometry beside an Aegean vessel.
 box(root,4.2,.27,5.2,m.stoneA,13.3,.075,-7.0,.035);
 for(let i=0;i<15;i++)box(root,.32,.16,3.8,i%3?m.woodL:m.wood,15.2+i*.32,.23,-7.1,.016);
 for(let i=0;i<5;i++)for(let q of [-1,1]){cyl(root,.10,.13,.81,m.woodDark,15.3+i*.9,.12,-7.1+q*1.72,12);if(i<4)sweep(root,[[15.3+i*.9,.37,-7.1+q*1.72],[15.75+i*.9,.21,-7.1+q*1.72],[16.2+i*.9,.37,-7.1+q*1.72]],[.016,.016,.016],m.wood,15,7)}
 const living=new T.Group();const boats=[ship(living,m,toy,20.0,-6.8),ship(living,m,toy,26.8,-17.8)].map(b=>{const pos=b.position.clone(),rot=b.rotation.clone();b.position.set(0,0,0);b.rotation.set(0,0,0);const merged=batch(b);living.remove(b);merged.position.copy(pos);merged.rotation.copy(rot);living.add(merged);merged.userData.baseZ=pos.z;return merged;});
 for(let i=0;i<13;i++){let z=-10+i*1.71;box(root,.23,.09,1.48,m.stoneA,14.2,.042,z,.025)}
 // Distant terraced green hills and Olympus, beyond playable space.
 mountain(root,-14,-39,45,11,45,m,toy,12);mountain(root,10,-55,52,21,41,m,toy,58);mountain(root,20,-72,55,31,53,m,toy,93);mountain(root,-36,-60,45,17,45,m,toy,14);
 for(let i=0;i<12;i++){let x=-19+r()*32,z=-18-r()*5,s=.6+r()*.28;tree(root,x,z,m,toy,900+i,s,i%3===0?'cypress':'olive')}
 // Individual little rocks along sandy shore, and bright scraps of ground vegetation.
 for(let i=0;i<55;i++){let x=13.7+r()*1.3,z=-20+r()*39;ell(root,.10+r()*.19,.07+r()*.11,.10+r()*.2,i%3?m.stoneB:m.stoneC,x,-.025,z,12);}
 let result=batch(root);result.add(living);return {group:result,obstacles,materials:m,boats}
}
