const choice=(id,label,desc='',color)=>({id,label,desc,color});
export const POLIS={
 athens:{name:'Atena',info:'Atena je poznata po demokraciji, pomorstvu, umjetnosti i božici Ateni.',cloth:'#ede0c0',capeColor:'#395d9a',shieldMark:'owl'},
 sparta:{name:'Sparta',info:'Sparta je bila poznata po strogom odgoju i vojnoj organizaciji.',cloth:'#ede0c0',capeColor:'#a8463a',shieldMark:'lambda'},
 corinth:{name:'Korint',info:'Korint je bio važan trgovački polis između dvaju mora.',cloth:'#ede0c0',capeColor:'#347c77',shieldMark:'wave'},
 thebes:{name:'Teba',info:'Teba je bila snažan polis u Beotiji, području s plodnim ravnicama.',cloth:'#ede0c0',capeColor:'#a78036',shieldMark:'sun'}
};
export const defaults={sex:'male',polis:'athens',skin:'#cf916a',hairStyle:'short',hairColor:'#3d2c24',eyes:'#655037',garment:'chiton',cloth:'#ede0c0',cape:'short',capeColor:'#395d9a',sandals:'laced',helmet:'none',armor:'none',shield:'none',shieldMark:'owl',weapon:'none'};
const colors=[choice('#ede0c0','Prirodno platno','','#ede0c0'),choice('#a8463a','Terakota','','#a8463a'),choice('#395d9a','Egejska plava','','#395d9a'),choice('#347c77','Zelenoplava','','#347c77'),choice('#a78036','Oker','','#a78036'),choice('#75638d','Ljubičasta','','#75638d')];
export const CATEGORIES=[
 {name:'Junak',icon:'◉',fields:[
 {key:'sex',label:'Lik',options:[choice('male','Junak'),choice('female','Junakinja')]},
 {key:'polis',label:'Odakle dolaziš?',options:Object.entries(POLIS).map(([id,p])=>choice(id,p.name))},
 {key:'skin',label:'Ton kože',options:[choice('#e0b48e','Svijetli','','#e0b48e'),choice('#cf916a','Topli','','#cf916a'),choice('#ae7651','Maslinasti','','#ae7651'),choice('#80523b','Tamni','','#80523b')]},
 {key:'hairStyle',label:'Frizura',options:[choice('short','Kratka'),choice('braid','Pletenica'),choice('curly','Kovrčava'),choice('bun','Punđa')]},
 {key:'hairColor',label:'Boja kose',options:[choice('#302622','Crna','','#302622'),choice('#3d2c24','Smeđa','','#3d2c24'),choice('#825232','Kesten','','#825232'),choice('#b08d54','Zlatna','','#b08d54')]},
 {key:'eyes',label:'Boja očiju',options:[choice('#655037','Smeđa','','#655037'),choice('#426d80','Plava','','#426d80'),choice('#56764a','Zelena','','#56764a')]}
 ]},
 {name:'Odjeća',icon:'◈',fields:[
 {key:'garment',label:'Odjevni predmet',options:[choice('chiton','Hiton','Nabrana tunika'),choice('exomis','Eksomis','Radna tunika'),choice('long','Dugi hiton','Duža tkanina')]},
 {key:'cloth',label:'Boja tkanine',options:colors},
 {key:'cape',label:'Plašt',options:[choice('none','Bez plašta'),choice('short','Klamida','Kratki plašt'),choice('long','Dugi plašt')]},
 {key:'capeColor',label:'Boja plašta',options:colors},
 {key:'sandals',label:'Obuća',options:[choice('simple','Jednostavne sandale'),choice('laced','Sandale s vezicama'),choice('boots','Visoke čizme')]}
 ]},
 {name:'Oprema',icon:'◇',fields:[
 {key:'helmet',label:'Kaciga',options:[choice('none','Bez kacige'),choice('open','Otvorena','Brončana'),choice('pilos','Pilos','Stožasta')]},
 {key:'armor',label:'Oklop',options:[choice('none','Bez oklopa'),choice('linen','Laneni','Slojevita tkanina'),choice('bronze','Brončani','Prsni oklop')]},
 {key:'shield',label:'Štit',options:[choice('none','Bez štita'),choice('round','Okrugli','Brončani'),choice('painted','Oslikani','Okrugli')]},
 {key:'shieldMark',label:'Ukras štita',options:[choice('owl','Sova'),choice('lambda','Lambda'),choice('wave','Valovi'),choice('sun','Sunce')]},
 {key:'weapon',label:'Oprema u ruci',options:[choice('none','Slobodne ruke'),choice('staff','Putnički štap'),choice('spear','Koplje'),choice('sword','Mač')]}
 ]}
];
export const fields=CATEGORIES.flatMap(c=>c.fields);
export function validate(data){const c={...defaults};for(const f of fields)if(f.options.some(o=>o.id===data?.[f.key]))c[f.key]=data[f.key];return c;}
export function preset(c,id){const p=POLIS[id];if(!p)return;c.polis=id;c.cloth=p.cloth;c.capeColor=p.capeColor;c.shieldMark=p.shieldMark;}
