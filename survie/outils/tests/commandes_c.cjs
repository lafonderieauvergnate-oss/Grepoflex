// des compagnons au travail honorent seuls les commandes
require('./lib.cjs').go(0,async p=>{console.log(await p.evaluate(()=>{const g=OPH.g,L=[],R=camp(),t0=performance.now();g.S.inv={};R.c.inv={};
 for(const k of['frondeur','archer','hoplite'])g.spawn(k,R.e.x+2,R.e.z+3,{fac:'ally',l:6,nm:k,o:{k:'recolter',x:R.e.x,z:R.e.z}});CM.demande(R.t,'archer');let d=0;
 while(R.t.av&&d<720*3&&performance.now()-t0<60000){run(20);d+=20;g.S.p.hp=100;g.S.p.f=g.S.p.s=90;if(d%240==0)L.push(d+' s '+JSON.stringify(R.c.inv)+' '+OPH.G.ents.filter(e=>e.fac=='ally'&&!e.dead).map(e=>e.act).join(' / '))}
 L.push('fini '+d+' s de jeu, garde '+GU.gardes().map(e=>e.nm)+' reste '+JSON.stringify(R.c.inv)+' '+Math.round(performance.now()-t0)+' ms');return L}))});
