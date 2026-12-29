require('./lib.cjs').go(0,async(p,lance)=>{
console.log(await p.evaluate(()=>{const g=OPH.g,L=[],ok=(n,v)=>L.push((v?'ok ':'KO ')+n),S=()=>g.S;const R=camp(),B=q=>[...document.querySelectorAll('#pbody '+q)];
 g.S.inv={};R.c.inv={};OPH.show('st',R.t);ok('deux boutons commander',B('[data-recrute]').filter(b=>!b.disabled&&/Commander/.test(b.innerText)).length==2);
 B('[data-recrute=archer]')[0].click();ok('commande prise',R.t.av?.k=='archer'&&!GU.gardeDe(R.t));L.push(txt().slice(0,500));
 ok('manque = besoins',JSON.stringify(CM.manqueAv(R.e,{})).includes('viande'));
 B('[data-recrute=frondeur]')[0].click();ok('on change de commande',R.t.av.k=='frondeur');B('[data-recrute=archer]')[0].click();
 OPH.close();run(6);ok('rien sans matériel',!GU.gardeDe(R.t));R.c.inv={viandec:9,bois:35,peau:3};run(4);ok('partiel : rien pris',R.c.inv.viandec==9&&R.t.av);
 g.save();return L}));
await lance(true);
console.log(await p.evaluate(()=>{const g=OPH.g,L=[],ok=(n,v)=>L.push((v?'ok ':'KO ')+n),f=k=>OPH.G.structs.find(s=>s.k==k);const t=f('guet'),c=f('coffre');const B=q=>[...document.querySelectorAll('#pbody '+q)];window.add=(k,x,z,y,r,e)=>g.addStruct({k,x,z,y,r,...e});
 ok('commande gardée après relance',t.av?.k=='archer');c.inv.peau=4;run(4);ok('garde arrivé',GU.gardes().length==1&&GU.gardeDe(t)?.k=='archer'&&!t.av);ok('payé juste',c.inv.viandec==1&&c.inv.bois==5&&!c.inv.peau);
 run(4);ok('une seule fois',GU.gardes().length==1);
 // paiement direct
 const t2=g.addStruct({k:'guet',x:t.x+16,z:t.z,y:W.H(t.x+16,t.z),r:0});g.S.inv={viandec:6,fibre:20};OPH.show('st',t2);ok('recruter direct',/Recruter/.test(B('[data-recrute=frondeur]')[0].innerText));B('[data-recrute=frondeur]')[0].click();ok('recruté direct',GU.gardeDe(t2)?.k=='frondeur'&&!g.S.inv.fibre);OPH.close();
 // bateau
 let o=null;for(let r=0;r<160&&!o;r+=3)for(let a=0;a<6.28&&!o;a+=.1){const x=g.S.p.x+Math.cos(a)*r,z=g.S.p.z+Math.sin(a)*r;OPH.G.cible={x,z};const q=NA.place('ponton');if(q.ok)o=q}OPH.G.cible=null;
 if(!o)return L.concat('pas de rive');g.S.p.x=o.x;g.S.p.z=o.z;g.S.p.y=o.y;const P=g.addStruct({k:'ponton',x:o.x,z:o.z,y:o.y,r:o.r});const C=g.addStruct({k:'coffre',x:o.x-Math.sin(o.r)*6,z:o.z-Math.cos(o.r)*6,y:o.y,r:0});NA.amarre(P);g.S.inv={};c.inv={};
 OPH.show('st',P);ok('trière verrouillée',B('[data-chantier=triere]')[0].disabled);B('[data-chantier=barque]')[0].click();ok('barque commandée',P.av?.k=='barque');L.push(txt().slice(0,900));const n=NA.nb();OPH.close();
 C.inv={bois:80,fibre:70,peau:10};run(4);ok('barque à flot',NA.nb()==n+1&&NA.tous().some(b=>b.k=='barque')&&!P.av&&!C.inv.bois);
 P.av={k:'barque'};NA.construit(P,'voilier',1);ok('port plein',NA.nb()>=NA.places(P));C.inv={bois:80,fibre:70,peau:10};run(4);ok('port plein : attend',P.av&&C.inv.bois==80);OPH.show('st',P);ok('dit port plein',/Le port est plein/.test(txt()));B('[data-avnon]')[0].click();ok('annulé',!P.av&&C.inv.bois==80);OPH.close();
 // attelage
 C.inv={};const e=g.spawn('cheval',C.x+3,C.z,{fac:'ally',l:5,o:{k:'suivre'},nm:'Xanthos'});OPH.show('unit',e);const b=B('[data-attele]')[0];ok('atteler -> commander',/Commander/.test(b?.innerText));b?.click();ok('attelage commandé',e.av?.k=='char');ok('bouton',/Commandé/.test(B('[data-attele]')[0].innerText));L.push(txt().slice(0,700));OPH.close();
 g.save();ok('sauvé',JSON.parse(g.brut()).allies.some(a=>a.av?.k=='char'));C.inv={bois:40,peau:6,fibre:20};g.S.p.x=C.x;g.S.p.z=C.z;run(4);ok('attelé',e.char==1&&!e.av&&!C.inv.bois);
 // abri
 const p=g.S.p,m=(k)=>{g.S.met={k,t:1e6,der:'',vu:{}};};GU.grimpe(t);ok('perché',GU.perche()===t);ok('couvert',CI.couvert(p));
 g.S.t=720*.36;const mes=(x,z,y)=>{for(let i=0;i<400;i++){p.x=x;p.z=z;p.y=y;p.hp=100;p.f=p.s=90;g.S.t=720*.36;g.step(.1)}return p.tc.toFixed(1)+' froid '+OPH.G.froid+' plu '+(p.plu>0)};
 for(const k of['clair','chaud','pluie']){m(k);L.push(k+' tour '+mes(t.x,t.z,t.y+4.6)+' | dehors '+mes(t.x+5,t.z+6,W.H(t.x+5,t.z+6)))}
 return L}));
});
