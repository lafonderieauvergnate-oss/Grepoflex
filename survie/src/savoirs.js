// Les savoirs : à chaque niveau, deux points pour apprendre des plans. Ce que personne n'a besoin d'apprendre reste libre.
// (importé par game.js et réciproquement : rien ici ne touche à game.js avant le premier appel)
import {BUILDS,RECIPES} from './data.js';
import {fx} from './snd.js';
import * as g from './game.js';
export const PAR=2;
// c : prix en points ; b : constructions ; r : objets. Le niveau est celui du premier plan qu'il contient
export const SAVOIRS={
 tir:{n:'Fronde et bolas',c:1,b:[],r:['fronde','balle','bolas']},
 route:{n:'Vivres de route',c:1,b:[],r:['outre','galette','sel','salaison']},
 charpente:{n:'Charpente',c:1,b:['sol','mur','porte','fenetre','toit','escalier','comptoir','parapet','badigeon'],r:[]},
 maisons:{n:'Maisons',c:1,b:['maisonnette','maison'],r:[]},
 foyer:{n:'Lits et tablées',c:1,b:['lit','table','tente'],r:[]},
 ville:{n:'Rues et places',c:1,b:['rue','place','fontaine','etal','treille','banc','vasque','jarre','agora'],r:[]},
 elevage:{n:'Élevage',c:1,b:['mangeoire'],r:['harnais']},
 champs:{n:'Cultures',c:1,b:['potager','plantation'],r:[]},
 production:{n:'Ateliers de production',c:2,b:['scierie','carriere','mine'],r:[]},
 cuir:{n:'Travail du cuir',c:1,b:[],r:['cuir']},
 palissades:{n:'Enceintes',c:1,b:['palissade','portail','rempart'],r:[]},
 quartier:{n:'Grandes demeures',c:2,b:['echoppe','maisonangle','maisonetage','grandemaison','maisoncour'],r:[]},
 archerie:{n:'Archerie',c:1,b:[],r:['arc','fleche','flechep']},
 guet:{n:'Tours et balistes',c:2,b:['guet','baliste'],r:['carreau']},
 pieges:{n:'Pièges',c:1,b:['pieux','filet'],r:[]},
 peche:{n:'Pêche au filet',c:1,b:['pecherie'],r:['epervier']},
 conserve:{n:'Conserves',c:1,b:['fumoir','cellier'],r:['viandef','poissonf']},
 traque:{n:'Grandes traques',c:1,b:['trophee'],r:['longuevue']},
 forge:{n:'Forge et bronze',c:2,b:['forge'],r:['bronze','hacheb','piocheb']},
 dieux:{n:'Autels et hermès',c:1,b:['autel','herme'],r:[]},
 armes:{n:'Armes de bronze',c:1,b:[],r:['epee','lanceb']},
 mer:{n:'Construction navale',c:2,b:['ponton'],r:[]},
 armures:{n:'Armures',c:2,b:[],r:['panoplie','cuirasse']},
 fer:{n:'Travail du fer',c:2,b:[],r:['charbon','fer','hachef','piochef']},
 obsi:{n:'Pointes d\'obsidienne',c:1,b:[],r:['flecheo']},
 tissus:{n:'Manteaux et lin',c:1,b:[],r:['manteau','lin']},
 armesf:{n:'Armes de fer',c:2,b:[],r:['epeef','lancef']},
 armuref:{n:'Armure de fer',c:2,b:[],r:['armuref']}};
const PB={},PR={},LR=o=>RECIPES.find(r=>r.o==o).l;
for(const k in SAVOIRS){const s=SAVOIRS[k];for(const b of s.b)PB[b]=k;for(const r of s.r)PR[r]=k;s.l=Math.min(...s.b.map(b=>BUILDS[b].l),...s.r.map(LR))}
export const niveauR=LR,sait=k=>!k||!!g.S.sav?.[k];
// vrai si l'on peut bâtir ou fabriquer ; sinon, ce qui manque, en clair
export const okB=k=>g.S.p.l>=BUILDS[k].l&&sait(PB[k]),okR=r=>g.S.p.l>=r.l&&sait(PR[r.o]);
const faute=(l,k)=>g.S.p.l<l?`Niveau ${l} requis`:`Savoir « ${SAVOIRS[k].n} » à apprendre`;
export const fauteB=k=>faute(BUILDS[k].l,PB[k]),fauteR=r=>faute(r.l,PR[r.o]);
export const aPortee=k=>!sait(k)&&g.S.p.l>=SAVOIRS[k].l,peut=k=>aPortee(k)&&(g.S.p.sa||0)>=SAVOIRS[k].c;
export const points=()=>g.S.p.sa||0,choix=()=>Object.keys(SAVOIRS).some(peut);
export function apprends(k){if(!peut(k)){fx('no');return false}g.S.p.sa-=SAVOIRS[k].c;g.S.sav[k]=1;fx('level');g.G.ui.toast(`Savoir appris : ${SAVOIRS[k].n}`,'or');g.G.ui.dirty=1;g.save();return true}
// une partie d'avant les savoirs garde tout ce que son niveau lui avait ouvert, et ce qu'elle a déjà bâti ou fabriqué
export function migre(s){const st=s.st||{},eu=new Set([...Object.keys(st.built||{}),...(s.structs||[]).map(q=>q.k),...(s.sites||[]).map(q=>q.k)]),fa=st.made||{};s.sav={};for(const k in SAVOIRS){const v=SAVOIRS[k];if(v.l<=s.p.l||v.b.some(b=>eu.has(b))||v.r.some(r=>fa[r]))s.sav[k]=1}s.p.sa=0}
// l'objectif en cours demande parfois un savoir : on le dit
const OBJ=[[/plan d'une maison/,'maisons'],[/rue pavée|une fontaine/,'ville'],[/lit à trois/,'foyer'],[/potager/,'champs'],[/poste de production/,'production'],[/fumoir/,'conserve'],[/Pose un piège/,'pieges'],[/naître un petit|ta selle/,'elevage'],[/Construis une forge/,'forge'],[/longue-vue|son trophée/,'traque'],[/à la baliste/,'guet'],[/ponton au bord/,'mer'],[/Fonds du fer/,'fer'],[/manteau/,'tissus']];
let vu=null,vk=null;export function pour(o){if(vu!==o){vu=o;vk=OBJ.find(q=>q[0].test(o.t))?.[1]}return vk&&!sait(vk)?SAVOIRS[vk]:null}
