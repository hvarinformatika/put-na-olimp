const shots=[
 {file:'sea',place:'EGEJSKO MORE',caption:'Između planina, otoka i modrog mora razvila se jedna od najutjecajnijih civilizacija staroga svijeta.',duration:8},
 {file:'polis',place:'GRČKI POLISI',caption:'Otkrij gradove-države, njihove običaje, trgovinu, umjetnost i svakodnevni život.',duration:8},
 {file:'labyrinth',place:'SVIJET MITOVA',caption:'Upoznaj legende o Minotauru, sirenama i junacima čije su priče nadživjele stoljeća.',duration:8},
 {file:'olympus',place:'PLANINA OLIMP',caption:'Znanje, hrabrost i suradnja vodit će te do vrha. Tvoja pustolovina upravo počinje.',duration:8}
];
const $=id=>document.getElementById(id);
export function createFilm(onFinish){
 const audio=$('music'),film=$('film'),scenes=$('filmScenes'),fx=$('filmFX'),ctx=fx.getContext('2d');let start=0,frame=0,active=false,sound=false,current=-1,lastTime=0;
 audio.src='assets/intro.mp3';audio.volume=.55;
 const nodes=shots.map((s,i)=>{const a=document.createElement('div');a.className='shot shot-'+i;a.style.backgroundImage='url("assets/intro-'+s.file+'.jpg")';scenes.append(a);return a});
 const particles=Array.from({length:52},(_,i)=>({x:((i*73+17)%101)/101,y:((i*47+7)%97)/97,s:1+(i%5)*.6,p:i*1.36}));
 function size(){let w=film.clientWidth,h=film.clientHeight;if(!w||!h)return;fx.width=Math.min(w,1400);fx.height=Math.round(fx.width*h/w);}
 function toggleSound(){sound=!sound;$('filmSound').textContent=sound?'♪ Zvuk uključen':'♪ Uključi zvuk';if(sound&&active){audio.currentTime=Math.max(0,lastTime);audio.play().catch(()=>{});}else audio.pause();}
 function draw(t,index){
  const w=fx.width,h=fx.height;if(!w||!h)return;ctx.clearRect(0,0,w,h);
  // Deliberately separate moving layers: gulls, glints, floating dust, light and clouds.
  if(index===0||index===3){for(let i=0;i<5;i++){let x=((.12+i*.19+t*.033)%1.18-.08)*w,y=(.14+i%3*.045+.016*Math.sin(t*1.6+i))*h,r=(9+i%3*3)*w/1000;ctx.strokeStyle='rgba(40,52,55,.7)';ctx.lineWidth=Math.max(1.3,w/1000*2);ctx.beginPath();ctx.moveTo(x-r,y+Math.sin(t*5+i)*r*.35);ctx.quadraticCurveTo(x-r*.5,y-r*.48,x,y);ctx.quadraticCurveTo(x+r*.50,y-r*.45,x+r,y+Math.sin(t*5+i)*r*.35);ctx.stroke();}}
  for(const p of particles){let x=(p.x+.016*t)%1*w,y=(p.y+.006*t)%1*h;let brightness=.09+.26*Math.pow((1+Math.sin(t*2.7+p.p))/2,3);if(index===0){x=w*(.5+p.x*.47);y=h*(.49+p.y*.41);ctx.fillStyle='rgba(255,235,173,'+brightness*.72+')';ctx.fillRect(x,y,2+p.s*2,1.3);}else{ctx.fillStyle='rgba(255,224,153,'+brightness*.62+')';ctx.beginPath();ctx.arc(x,y,p.s*.56,0,Math.PI*2);ctx.fill();}}
  if(index===2||index===3){for(let i=0;i<4;i++){let x=((i*.31+t*.025)%1.4-.2)*w,y=h*(index===3?.67:.75);let grad=ctx.createRadialGradient(x,y,0,x,y,w*.2);grad.addColorStop(0,'rgba(239,232,210,.08)');grad.addColorStop(1,'rgba(239,232,210,0)');ctx.fillStyle=grad;ctx.fillRect(x-w*.2,y-w*.2,w*.4,w*.4);}}
 }
 function step(now){if(!active)return;lastTime=(now-start)/1000;if(lastTime>=32){stop();onFinish();return;}const i=Math.min(3,Math.floor(lastTime/8));if(i!==current){current=i;nodes.forEach((n,j)=>n.classList.toggle('on',j===i));$('filmPlace').textContent=shots[i].place;$('filmCaption').textContent=shots[i].caption;$('filmTitle').hidden=i!==3;}$('filmProgress').style.width=(lastTime/32*100)+'%';draw(lastTime,i);frame=requestAnimationFrame(step);}
 function play(){stop();active=true;current=-1;lastTime=0;start=performance.now();size();audio.currentTime=0;if(sound)audio.play().catch(()=>{});frame=requestAnimationFrame(step)}
 function stop(){active=false;cancelAnimationFrame(frame);audio.pause();nodes.forEach(n=>n.classList.remove('on'))}
 window.addEventListener('resize',size);$('filmSound').onclick=toggleSound;$('filmSkip').onclick=()=>{stop();onFinish()};
 return {play,stop};
}
