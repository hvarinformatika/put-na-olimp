import * as T from 'three';
import {V,material,object,box,ell,cyl,beam,torus,shape,lathe,ribbon,sweep,superHead,ringShell,textile} from './art.js';
const PI=Math.PI,TAU=PI*2;
let clothMap;
function palette(style,sex){
 const toy=style==='toy',female=sex==='female';clothMap??=textile();
 const linen=material(toy?'#f2dfb6':'#eadcc0',toy?.58:.93,0,toy?null:clothMap);linen.side=T.DoubleSide;
 const cloth=material(female?'#337b80':'#395d9a',toy?.58:.9,0,toy?null:clothMap);cloth.side=T.DoubleSide;
 const cape=material(female?'#397d81':'#a54538',toy?.62:.87,0,toy?null:clothMap);cape.side=T.DoubleSide;
 const gold=material('#bd8d43',.49,.62),bronze=material('#b88a47',.43,.68),darkBronze=material('#73512b',.48,.5);
 return {skin:material(female?'#d69a76':'#cf916a',toy?.56:.71),blush:material('#cc805f',.86),linen,cloth,cape,trim:material('#d4a450',.72,.1),leather:material('#6e4327',.78),leather2:material('#9d6a41',.76),hair:material('#3d2c24',.72),hairHi:material('#594132',.71),eye:material('#fff3dd',.52),iris:material('#655037',.48),black:material('#221b18',.57),lip:material('#86503f',.7),gold,bronze,darkBronze,red:material('#a23f32',.72),steel:material('#bbc0b5',.47,.66),white:material('#fff6de',.32)}
}
function hairCap(g,m,toy){
 const vv=[],ff=[],N=48,M=18;for(let j=0;j<=M;j++){let v=j/M;for(let i=0;i<=N;i++){let t=i/N*TAU;let front=Math.cos(t);let max=1.72-.82*Math.max(front,0)+.07*Math.sin(t*5)+.045*Math.sin(t*9);let a=v*max;let x=.243*Math.sin(a)*Math.sin(t),y=.271*Math.cos(a)+.025,z=.215*Math.sin(a)*Math.cos(t);if(toy){x=Math.sign(x)*Math.pow(Math.abs(x)/.243,.8)*.243;y=Math.sign(y)*Math.pow(Math.abs(y)/.31,.86)*.31;z=Math.sign(z)*Math.pow(Math.abs(z)/.215,.82)*.215;}vv.push(x,y,z);}}
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){const k=j*(N+1)+i;ff.push(k,k+1,k+N+2,k,k+N+2,k+N+1)}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vv,3));geo.setIndex(ff);geo.computeVertexNormals();let mat=m.clone();mat.side=T.DoubleSide;object(g,geo,mat)
}
function face(parent,p,toy,female){
 const g=new T.Group();g.position.set(0,1.355,0.015);parent.add(g);
 const head=superHead(g,p.skin,toy?.237:.224,toy?.243:.263,toy?.205:.192,toy?.57:.94);
 // ears and defined cheek volume
 for(const s of [-1,1]){ell(g,.045,.066,.032,p.skin,s*(toy?.231:.219),-.022,.003,18);ell(g,.019,.032,.016,p.blush,s*(toy?.248:.236),-.022,.028,14)}
 const facial=new T.Group();g.add(facial);facial.position.z=toy?.037:0;ell(facial,.047,.048,.054,p.skin,0,-.025,.183,20);
 for(const side of [-1,1]){
  const x=side*.09;const eg=new T.Group();eg.position.set(x,.039,.159);eg.rotation.y=side*.10;facial.add(eg);
  ell(eg,.061,.063,.024,p.black,0,0,.002,24);ell(eg,.053,.055,.025,p.eye,0,-.002,.016,24);
  ell(eg,.027,.032,.012,p.iris,-side*.007,-.002,.039,20);ell(eg,.014,.021,.009,p.black,-side*.007,-.002,.050,18);ell(eg,.009,.010,.005,p.white,-.013,.014,.058,14);
  sweep(facial,[[x-side*.056,.128,.173],[x,.147,.179],[x+side*.054,.125,.164]],[.012,.018,.012],p.hair,18,8);
  if(female)sweep(facial,[[x-side*.052,.069,.175],[x,.096,.173],[x+side*.060,.054,.157]],[.007,.010,.006],p.hair,18,8);
 }
 sweep(facial,[[-.055,-.104,.167],[-.018,-.119,.185],[.026,-.118,.183],[.059,-.097,.164]],[.008,.009,.009,.005],p.lip,20,9);
 if(!toy){ell(g,.043,.018,.013,p.skin,0,-.137,.162,18)}
 // Sculpted hairstyle with thick tapered locks, never a photoreal scalp or literal brick-figure head.
 const hairGroup=new T.Group();hairGroup.name='Hair';g.add(hairGroup);hairCap(hairGroup,p.hair,toy);
 if(!female){
  const locks=[[[.21,.096,.105],[.22,.19,.11],[.16,.258,.115],[.057,.287,.077]],[[.14,.20,.16],[.09,.284,.12],[-.018,.304,.085],[-.088,.246,.10]],[[.08,.246,.16],[-.03,.276,.163],[-.14,.211,.17],[-.205,.108,.12]],[[-.14,.17,.13],[-.22,.19,.08],[-.235,.11,.015]],[[-.10,.28,-.04],[-.014,.304,-.10],[.12,.264,-.12],[.19,.176,-.13]]];
  for(let i=0;i<locks.length;i++){sweep(hairGroup,locks[i],[.025,.057,.051,.01],i%3===0?p.hairHi:p.hair,25,12);if(!toy){const pts=locks[i].map(([x,y,z])=>[x,y+.026,z+.012]);sweep(hairGroup,pts,[.004,.008,.007,.002],p.hairHi,20,6)}}
 }else{
  const sideLocks=[[[.20,.04,.075],[.23,.14,.12],[.15,.235,.14],[.013,.292,.11]],[[-.20,.02,.08],[-.235,.14,.12],[-.145,.25,.155],[.013,.29,.12]],[[.012,.255,.17],[.112,.205,.18],[.192,.15,.13],[.226,.07,.07]],[[-.03,.25,.17],[-.12,.22,.186],[-.20,.08,.115],[-.235,-.075,.07]]];
  for(let i=0;i<sideLocks.length;i++)sweep(hairGroup,sideLocks[i],[.018,.05,.05,.016],i%2?p.hair:p.hairHi,25,12);
  // Visible three-dimensional braided ponytail.
  const braid=new T.Group();hairGroup.add(braid);braid.position.set(-.11,-.03,-.176);
  for(let i=0;i<8;i++){let t=i/7,xx=-.055*t+.023*Math.sin(i*2.6),yy=-.034-i*.044,zz=-.027-.07*t;const l=ell(braid,.064*(1-.35*t),.048,.056*(1-.34*t),i%2?p.hair:p.hairHi,xx,yy,zz,18);l.rotation.z=(i%2?1:-1)*.52;}
  torus(braid,.034,.009,p.gold,-.051,-.367,-.095,PI/2,20);ell(braid,.035,.038,.03,p.hair,-.056,-.411,-.10,16);
 }
 return g;
}
function garment(root,p,toy,female){
 const torsoLevels=toy?[[.73,.168,.104,0,0],[.78,.175,.11],[.89,.205,.116],[1.035,.231,.108],[1.09,.195,.093],[1.116,.074,.063,0,0]]:[[.72,.157,.102,0,.25],[.78,.165,.113,0,.3],[.89,.19,.118,0,.45],[.99,.209,.112,0,.65],[1.055,.217,.105,0,.55],[1.102,.15,.091,0,.3],[1.121,.076,.061,0,0]];
 ringShell(root,torsoLevels,p.linen,toy?.004:.010,48);
 const skirtLevels=toy?[[.535,.256,.153,0,.05],[.58,.242,.142],[.66,.214,.123],[.74,.168,.106]]:[[.515,.244,.154,0,1.0],[.55,.238,.15,0,1],[.62,.212,.133,0,.8],[.69,.184,.119,0,.55],[.75,.164,.107,0,.25]];
 ringShell(root,skirtLevels,p.linen,toy?.005:.014,56);
 const hem=skirtLevels[0];
 ringShell(root,[[hem[0]+.003,hem[1]+.002,hem[2]+.003,0,1],[hem[0]+.024,hem[1]-.005,hem[2]-.002,0,.9]],p.cloth,toy?.005:.014,56);
 // Greek decorative vertical trim and draped neckline; fabric has modeled folds and no second intersecting torso.
 ribbon(root,[[-.15,1.063,.090],[-.095,1.017,.125],[0,.992,.136],[.10,1.018,.127],[.17,1.062,.085]],.038,p.cloth,V(0,0,1),30);
 ribbon(root,[[-.12,.975,.125],[-.08,.911,.139],[-.015,.835,.132],[.04,.767,.112]],.030,p.linen,V(0,0,1),26);
 const cross=ribbon(root,[[.15,1.072,.083],[.07,.971,.133],[-.03,.87,.13],[-.17,.758,.10]],.038,p.leather,V(0,0,1),28);
 ringShell(root,[[.744,.178,.117,0,0],[.787,.177,.118,0,0]],p.leather,0,40);
 box(root,.072,.054,.025,p.darkBronze,0,.767,.125,.008);box(root,.045,.035,.026,p.gold,0,.768,.14,.006);box(root,.018,.019,.025,p.leather,0,.768,.155,.003);
 const bag=new T.Group();root.add(bag);bag.position.set(-.18,.715,.04);bag.rotation.z=-.1;
 box(bag,.145,.154,.088,p.leather,0,0,.031,.023);box(bag,.147,.072,.10,p.leather2,0,.048,.035,.017);ell(bag,.016,.018,.010,p.gold,0,.011,.091,14);
 let cape=new T.Group();root.add(cape);cape.position.set(0,1.065,-.095);const v=[],uv=[],f=[],N=32,M=25;
 for(let j=0;j<=M;j++){let t=j/M;for(let i=0;i<=N;i++){let u=i/N*2-1;let x=u*(.162+.093*t),y=-.485*t+.024*Math.abs(u)*Math.sin(t*PI),z=-.02-.126*t-.019*Math.cos(u*8.2+t*2)*t;v.push(x,y,z);uv.push(i/N,t)}}for(let j=0;j<M;j++)for(let i=0;i<N;i++){let k=j*(N+1)+i;f.push(k,k+1,k+N+2,k,k+N+2,k+N+1)}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(f);geo.computeVertexNormals();object(cape,geo,p.cape);
 // mantle wraps one shoulder, and clasp sits along the collar
 sweep(root,[[.173,1.058,-.084],[.176,1.092,-.005],[.163,1.07,.071],[.128,1.036,.116]],[.045,.049,.043,.027],p.cape,24,12);const brooch=ell(root,.044,.043,.018,p.gold,.14,1.045,.122,20);torus(root,.025,.005,p.darkBronze,.14,1.045,.14,0,24);
 return {cape,bag};
}
function arm(root,p,toy,side){
 const a=new T.Group();a.position.set(side*.209,1.024,0);root.add(a);a.rotation.z=side*.16;
 if(toy){box(a,.135,.205,.134,p.skin,0,-.105,0,.043);ell(a,.075,.065,.071,p.skin,0,-.025,0,20);}else ringShell(a,[[-.218,.060,.057],[-.18,.065,.060],[-.12,.071,.064],[-.055,.078,.07],[-.005,.074,.069]],p.skin,0,24);
 // Small integrated fabric shoulder piece.
 if(toy)box(a,.158,.075,.146,p.linen,0,-.01,0,.027);else ell(a,.085,.064,.079,p.linen,0,.002,0,20);
 const fore=new T.Group();fore.position.y=-.207;a.add(fore);ell(fore,.061,.061,.057,p.skin,0,0,0,18);
 if(toy)box(fore,.119,.172,.12,p.skin,0,-.087,.005,.033);else ringShell(fore,[[-.180,.046,.048],[-.13,.052,.050],[-.065,.061,.056],[.012,.060,.055]],p.skin,0,24);
 const cuff=cyl(fore,.064,.063,.052,p.leather2,0,-.134,0,20);torus(fore,.062,.005,p.gold,0,-.108,0,PI/2,20);
 if(toy){box(fore,.13,.106,.12,p.skin,0,-.215,.008,.035);ell(fore,.038,.04,.04,p.skin,-side*.052,-.188,.033,14);}
 else{ell(fore,.067,.079,.047,p.skin,0,-.207,.008,20);ell(fore,.031,.045,.036,p.skin,-side*.055,-.180,.025,16);sweep(fore,[[.027,-.245,.037],[0,-.258,.041],[-.027,-.245,.037]],[.004,.004,.004],p.blush,11,6);}
 return {a,fore};
}
function leg(root,p,toy,side){
 const hip=new T.Group();hip.position.set(side*.112,.593,0);root.add(hip);
 if(toy)box(hip,.151,.239,.151,p.skin,0,-.119,0,.036);else ringShell(hip,[[-.24,.073,.069],[-.16,.077,.071],[-.07,.088,.08],[.012,.085,.080]],p.skin,0,24);
 const knee=new T.Group();knee.position.y=-.235;hip.add(knee);ell(knee,.074,.065,.070,p.skin,0,0,0,20);
 if(toy)box(knee,.129,.232,.136,p.skin,0,-.124,0,.031);else ringShell(knee,[[-.248,.047,.045],[-.19,.052,.048],[-.12,.068,.058],[-.055,.074,.065],[.006,.073,.066]],p.skin,0,24);
 const foot=new T.Group();foot.position.set(0,-.246,.026);knee.add(foot);
 // Sculpted foot and shaped sandal sole, crossed leather straps.
 if(toy)box(foot,.145,.035,.226,p.leather,0,-.058,.043,.04);else ell(foot,.075,.019,.115,p.leather,0,-.058,.043,24);
 if(toy)box(foot,.130,.077,.193,p.skin,0,-.016,.040,.034);
 else ell(foot,.069,.047,.101,p.skin,0,-.014,.04,24);
 for(const z of [.04,.10]){sweep(foot,[[-.064,-.037,z],[-.049,.011,z],[0,.036,z+.005],[.05,.011,z],[.064,-.036,z]],[.011,.013,.012,.011,.011],p.leather2,18,8)}
 let strap=torus(foot,.054,.010,p.leather2,0,.028,-.028,PI/2,22);
 sweep(knee,[[-.049,-.224,.026],[.036,-.187,.041],[-.035,-.149,.046],[.043,-.114,.029]],[.009,.010,.009,.008],p.leather2,20,8);
 sweep(knee,[[.049,-.224,.026],[-.036,-.187,.041],[.035,-.149,.046],[-.043,-.114,.029]],[.009,.010,.009,.008],p.leather2,20,8);
 return {hip,knee,foot}
}
function helmet(head,p,toy){
 const h=new T.Group();head.add(h);
 const dome=object(h,new T.SphereGeometry(1,42,24,0,TAU,0,PI*.405),p.bronze,0,.025,0);dome.scale.set(.264,.291,.232);
 // Open face guard sweeps around ears and nape; front remains uncovered.
 const vv=[],idx=[],rows=9,n=32;
 for(let j=0;j<=rows;j++){let v=j/rows;for(let i=0;i<=n;i++){let a=.98+i/n*(TAU-1.96);let x=.260*Math.sin(a)*(1-.14*v),z=.225*Math.cos(a)*(1-.07*v),y=.105-v*.235+v*.035*Math.cos(a);vv.push(x,y,z)}}
 for(let j=0;j<rows;j++)for(let i=0;i<n;i++){let k=j*(n+1)+i;idx.push(k,k+1,k+n+2,k,k+n+2,k+n+1)}
 let g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(vv,3));g.setIndex(idx);g.computeVertexNormals();const mt=p.bronze.clone();mt.side=T.DoubleSide;object(h,g,mt);
 // Contoured cheek plates leave eyes, nose, and mouth visible.
 for(const s of [-1,1]){
  let cheek=shape(h,[[s*.175,.092],[s*.23,.092],[s*.235,-.086],[s*.195,-.177],[s*.169,-.143],[s*.175,-.075]],.022,p.bronze,0,0,.153,.008);cheek.rotation.y=s*.15;
  ell(h,.018,.019,.009,p.gold,s*.19,-.045,.196,16);
 }
 sweep(h,[[-.247,.105,.059],[-.167,.110,.177],[0,.120,.225],[.167,.110,.177],[.247,.105,.059]],[.01,.014,.016,.014,.01],p.gold,36,9);
 const brow=shape(h,[[-.025,.12],[.025,.12],[.013,.005],[-.013,.005]],.024,p.gold,0,0,.227,.006);
 // Crest base and compressed red horsehair strands.
 const crestBase=sweep(h,[[0,.20,.185],[0,.298,.092],[0,.319,-.056],[0,.236,-.188]],[.022,.028,.028,.019],p.darkBronze,34,10);
 for(let i=0;i<28;i++){let t=i/27,ang=-1.24+2.42*t;let z=.19*Math.sin(ang),y=.265+.066*Math.cos(ang);let len=.065+.025*Math.cos(ang);let o=box(h,.067,len,.017,p.red,0,y+len*.48,z,.008);o.rotation.x=-ang*.65;}
 return h;
}
function armor(root,p,toy){
 const g=new T.Group();root.add(g);let pts=[[-.158,.02],[-.206,.16],[-.194,.28],[-.116,.326],[-.038,.299],[.038,.299],[.116,.326],[.194,.28],[.206,.16],[.158,.02],[0,-.013]];
 let front=shape(g,pts,.024,p.bronze,0,.773,.108,.018);
 const back=shape(g,pts,.023,p.darkBronze,0,.773,-.132,.014);
 for(const s of [-1,1]){
  const p1=ell(g,.080,.067,.024,p.bronze,s*.089,.986,.153,24);p1.rotation.z=s*.07;
  sweep(g,[[s*.17,1.078,.11],[s*.15,1.12,-.005],[s*.16,1.055,-.116]],[.029,.025,.025],p.bronze,24,8);
  box(g,.082,.035,.032,p.leather,s*.19,.865,0,.006);
  sweep(g,[[s*.14,.795,.142],[s*.165,.87,.148],[s*.184,.985,.137]],[.009,.011,.009],p.gold,20,7)
 }
 for(let i=0;i<3;i++){for(let side of [-1,1])ell(g,.065,.017,.016,p.darkBronze,side*.074,.861+i*.038,.149,20);}
 box(g,.032,.085,.012,p.gold,0,.936,.159,.006);
 // Leather pteruges under the breastplate.
 for(let i=0;i<7;i++){const angle=(i-3)*.31;let s=box(g,.057,.145,.022,p.leather2,Math.sin(angle)*.18,.706,.126*Math.cos(angle),.009);s.rotation.y=angle;ell(g,.012,.013,.008,p.gold,s.position.x,.657,s.position.z+.014,12)}
 return g;
}
function makeShield(root,p,toy){
 const g=new T.Group();root.add(g);g.position.set(.03,-.133,.137);g.rotation.y=.12;g.rotation.x=.88;
 // A convex shield with a sculpted rim and central boss, not a featureless flat disk.
 const geo=new T.LatheGeometry([new T.Vector2(0,.075),new T.Vector2(.055,.067),new T.Vector2(.14,.051),new T.Vector2(.213,.030),new T.Vector2(.238,.003),new T.Vector2(.235,-.012),new T.Vector2(0,-.018)],48);
 const disk=object(g,geo,p.bronze);disk.rotation.x=PI/2;
 torus(g,.226,.015,p.darkBronze,0,0,.012,0,48);torus(g,.211,.007,p.gold,0,0,.027,0,48);
 ell(g,.044,.044,.027,p.gold,0,0,.082,24);
 const emblem=material('#5d6448',.63,.18);
 for(const side of [-1,1]){
  const pts=Array.from({length:6},(_,i)=>{let a=-1.0+i*.25;return [side*(.06+.10*Math.sin(i/5*PI)),.12-i*.043,.059]});
  sweep(g,pts,[.007,.007,.006],emblem,24,7);
  for(let i=0;i<5;i++){const [x,y,z]=pts[i];let e=ell(g,.024,.012,.006,emblem,x+side*.013,y+.009,z,16);e.rotation.z=side*-.65;}
 }
 return g;
}
function shortSword(root,p){const g=new T.Group();g.position.set(0,-.22,.02);root.add(g);g.rotation.x=-.22;
 beam(g,[0,-.07,0],[0,.065,0],.021,.021,p.leather,12);beam(g,[-.06,.07,0],[.06,.07,0],.013,.013,p.gold,12);
 shape(g,[[-.025,.079],[.025,.079],[.034,.23],[0,.36],[-.034,.23]],.012,p.steel,0,0,0,.005);return g;}
export function makeHero(style,sex,outfit){
 const toy=style==='toy',female=sex==='female',p=palette(style,sex);const root=new T.Group(),body=new T.Group();root.add(body);root.scale.setScalar(toy?1.02:1.04);
 const neck=ell(body,.079,.087,.071,p.skin,0,1.139,0,20);const garments=garment(body,p,toy,female);
 const legs=[leg(body,p,toy,-1),leg(body,p,toy,1)],arms=[arm(body,p,toy,-1),arm(body,p,toy,1)];
 const head=face(body,p,toy,female);
 if(outfit==='warrior'){
  armor(body,p,toy);head.getObjectByName('Hair').visible=false;helmet(head,p,toy);makeShield(arms[1].fore,p,toy);shortSword(arms[0].fore,p);garments.bag.visible=false;
 }
 let last=0;
 function animate(t,speed,jumping,showcase=false){
  const phase=t*(speed>.1?10:2.1),run=Math.min(1,speed/3.5),idle=Math.sin(t*2.1)*.014;
  body.position.y=showcase?0:Math.abs(Math.sin(phase))*run*.035+idle;
  body.rotation.z=Math.sin(phase)*run*.025;head.rotation.z=Math.sin(t*1.6)*.025;head.rotation.y=showcase?Math.sin(t*.8)*.035:0;
  for(let i=0;i<2;i++){let s=i===0?-1:1,sw=Math.sin(phase+s*PI/2)*run;
   legs[i].hip.rotation.x=jumping?-0.43+s*.14:sw*.73;legs[i].knee.rotation.x=jumping?.64:Math.max(0,-sw)*.67;
   arms[i].a.rotation.x=jumping?-0.59:-sw*.67;arms[i].a.rotation.z=s*(.11+run*.12);arms[i].fore.rotation.x=-(.13+run*.31);
   if(outfit==='warrior'&&i===1){arms[i].a.rotation.x=-.35+sw*.18;arms[i].fore.rotation.x=-.55;arms[i].a.rotation.z=.24;}
   if(outfit==='warrior'&&i===0)arms[i].fore.rotation.x=-.48;
  }garments.cape.rotation.x=-.03-run*.22-Math.sin(t*4)*.03;garments.cape.rotation.z=Math.sin(phase)*run*.045;
 }
 return {root,body,animate,style,sex,outfit}
}
