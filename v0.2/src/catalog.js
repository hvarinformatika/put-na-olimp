const o=(id,label,mark,desc='')=>({id,label,mark,desc});
const color=(id,label,desc='')=>({id,label,color:id,desc});
export const POLIS={
 athens:{name:'Atena',clothColor:'#b9bca1',capeColor:'#546c91',beltColor:'#543726'},
 sparta:{name:'Sparta',clothColor:'#b6a48a',capeColor:'#a13a36',beltColor:'#5c382c'},
 corinth:{name:'Korint',clothColor:'#d1ba8c',capeColor:'#9c7435',beltColor:'#51372b'},
 thebes:{name:'Teba',clothColor:'#b7ae88',capeColor:'#577051',beltColor:'#60432d'},
 miletus:{name:'Milet',clothColor:'#d1c2a6',capeColor:'#337b80',beltColor:'#67452b'},
 argos:{name:'Arg',clothColor:'#c9aa83',capeColor:'#884f73',beltColor:'#644632'},
};
export const defaults={sex:'male',polis:'athens',face:'Basis',skin:'#ecded0',hair:'short01',hairColor:'#4b392f',cloth:'short',clothColor:'#b9bca1',cape:'none',capeColor:'#546c91',beltColor:'#543726',sandal:'simple',armor:'none',helmet:'none',shield:'none',weapon:'none',accessory:'none'};
export const CATEGORIES=[
 {key:'sex',nav:'Lik',title:'Odaberi lik',info:'Dva anatomska 3D modela. Sva oprema i izbor polisa dostupni su oboma.',options:[o('male','Muški lik','♂','Junak'),o('female','Ženski lik','♀','Junakinja')]},
 {key:'polis',nav:'Polis',title:'Odakle dolaziš?',info:'Odaberi svoj grčki polis. Boje su ilustrativne, a ne povijesno propisane uniforme.',options:[o('athens','Atena','🦉','Atika'),o('sparta','Sparta','Λ','Lakonija'),o('corinth','Korint','♞','Korintska prevlaka'),o('thebes','Teba','◈','Beotija'),o('miletus','Milet','≈','Jonija'),o('argos','Arg','☀','Peloponez')]},
 {key:'face',nav:'Lice',title:'Crte lica',info:'Prilagodi oblik lica. Približi kameru za detaljni pregled.',options:[o('Basis','Prirodno','◯'),o('Jaw','Šira čeljust','◉'),o('Nose','Izraženiji nos','◇'),o('Cheeks','Uže lice','⬭')]},
 {key:'skin',nav:'Koža',title:'Ten',info:'Odaberi nijansu kože.',options:[color('#ffffff','Svijetla'),color('#ecded0','Topla'),color('#c6a078','Maslinasta'),color('#9c7959','Tamna'),color('#77563b','Duboka')]},
 {key:'hair',nav:'Kosa',title:'Frizura',info:'Frizure su 3D modeli, a ne samo promjene boje.',options:[o('short01','Kratka kosa','≋'),o('short04','Kosa u stranu','≋'),o('braid01','Pletenica','♧'),o('ponytail01','Vezana kosa','♧')]},
 {key:'hairColor',nav:'Boja kose',title:'Boja kose',info:'Odaberi prirodnu nijansu kose.',options:[color('#322923','Crna'),color('#4b392f','Tamnosmeđa'),color('#826346','Smeđa'),color('#ba965e','Svijetlosmeđa'),color('#aa6449','Crvenkasta')]},
 {key:'cloth',nav:'Odjeća',title:'Hiton i putna odjeća',info:'Odaberi odjevni predmet nadahnut antičkim hitonom. Stilizirana rekonstrukcija, ne točna kopija nalaza.',options:[o('short','Kratki hiton','◫','Za kretanje'),o('long','Dugi hiton','▥','Duga naborana tkanina'),o('travel','Putni hiton','▤','Srednja duljina')]},
 {key:'clothColor',nav:'Boja odjeće',title:'Tkanina i boja',info:'Odjeća nije bila samo bijela; antički tekstili mogli su se bojiti.',options:[color('#e3d3b1','Prirodni lan'),color('#b9bca1','Maslinasti lan'),color('#b87351','Terakota'),color('#899dbd','Plava'),color('#bba277','Oker'),color('#9b5366','Purpurna')]},
 {key:'cape',nav:'Plašt',title:'Plašt',info:'Plašt služi za putovanje i zaštitu od vjetra.',options:[o('none','Bez plašta','—'),o('short','Kratki plašt','◩','Klamida'),o('long','Dugi plašt','▧','Putni ogrtač')]},
 {key:'capeColor',nav:'Boja plašta',title:'Boja plašta',info:'Izaberi boju ogrtača. Za pregled najprije odaberi plašt.',options:[color('#546c91','Kamenoplava'),color('#a13a36','Crvena'),color('#577051','Maslinasta'),color('#9c7435','Oker'),color('#884f73','Purpurna'),color('#dfc7a2','Pješčana')]},
 {key:'sandal',nav:'Sandale',title:'Obuća',info:'Kožne sandale s različitim remenjem.',options:[o('simple','Jednostavne','⌁','Dva remena'),o('laced','Sandale s remenjem','≋','Više remena'),o('high','Visoko vezane','♧','Remenje uz gležanj')]},
 {key:'armor',nav:'Oklop',title:'Zaštita tijela',info:'Oprema junaka nadahnuta brončanim prsnikom. Bitke u igri bit će primjerene učenicima.',options:[o('none','Bez oklopa','—'),o('bronze','Brončani prsnik','▣','Kovinska zaštita')]},
 {key:'helmet',nav:'Kaciga',title:'Kaciga',info:'Grčki tipovi kaciga razlikovali su se po obliku i razdoblju, ne samo prema polisu.',options:[o('none','Bez kacige','—'),o('corinth','Korintska','⛨','Zaštita obraza i nosa'),o('attic','Atička','♜','Otvoreno lice i krijesta'),o('chalcid','Halkidska','⛊','Zaštita obraza')]},
 {key:'shield',nav:'Štit',title:'Štit',info:'Štitovi imaju stilizirane motive odabranog polisa.',options:[o('none','Bez štita','—'),o('hoplon','Okrugli štit','◉','Aspis / hoplon'),o('pelta','Mali štit','◐','Lakši štit')]},
 {key:'weapon',nav:'Oružje',title:'Oprema junaka',info:'Oružje je element avatara; borbene mehanike nisu još uključene.',options:[o('none','Bez oružja','—'),o('spear','Koplje','↟'),o('sword','Mač','⚔','Ksifos'),o('bow','Luk','⌒')]},
 {key:'accessory',nav:'Dodaci',title:'Završni detalji',info:'Dodaj ukras ili torbicu za putovanje.',options:[o('none','Bez dodataka','—'),o('laurel','Lovorov vijenac','❧'),o('brooch','Kopča','✥','Brončani ukras'),o('pouch','Kožna torbica','▣')]},
 {key:'beltColor',nav:'Pojas',title:'Kožni pojas',info:'Boja kožnog pojasa.',options:[color('#543726','Smeđi'),color('#a77c49','Svijetla koža'),color('#292d28','Tamni'),color('#8c4031','Crvenosmeđi')]}
];
export function validate(cfg){const c={...defaults};for(const cat of CATEGORIES)if(cat.options.some(x=>x.id===cfg?.[cat.key]))c[cat.key]=cfg[cat.key];return c;}
