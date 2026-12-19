// ===== Discussions avec les dirigeants : compréhension, contexte, réponses (aucune IA externe) =====
// 1. cNorm / cParse : le français tapé vite (SMS, fautes, lettres répétées) → actes de dialogue et sujets
// 2. CV(p) : ce que chaque dirigeant attend de vous (une demande de soutien, une proposition…) et le sujet en cours
// 3. botReply : d'abord la suite de la conversation, puis les sujets (moteur historique botLegacy), puis une relance utile
// 4. convTick : les demandes périmées se referment, les promesses non tenues se remarquent

const CV=p=>{S.conv=S.conv||{};return S.conv[p.id]=S.conv[p.id]||{open:null,topic:null,tAt:0,unk:0}};
const SMS=[[/\bstp\b/g,"s'il te plait"],[/\bsvp\b/g,"s'il vous plait"],[/\bdsl\b/g,'desole'],[/\bjsp\b/g,'je sais pas'],[/\btkt\b/g,"t'inquiete"],[/\b(pk|pq|pourkoi|prk|pkoi)\b/g,'pourquoi'],[/\bkoi\b/g,'quoi'],[/\bcb\b/g,'combien'],
 [/\bmtn\b/g,'maintenant'],[/\bbcp\b/g,'beaucoup'],[/\bpr\b/g,'pour'],[/\bds\b/g,'dans'],[/\bjpp\b/g,'je peux pas'],[/\b(chui|chuis|jsuis)\b/g,'je suis'],[/\bya\b/g,'il y a'],[/\bqd\b/g,'quand'],[/\bslt\b/g,'salut'],[/\bbjr\b/g,'bonjour'],
 [/\b(mrc|mci|merciii?)\b/g,'merci'],[/\bpa\b/g,'pas'],[/\bjpeux\b/g,'je peux'],[/\bjenvoie\b/g,"j'envoie"],[/\bjarrive\b/g,"j'arrive"],[/\bc'?est\b/g,"c'est"],[/\bok+\b/g,'ok'],[/\bdac+\b/g,"d'accord"],[/\bd'?acc?\b/g,"d'accord"]];
function cNorm(t){let s=norm(String(t||'')).replace(/([a-z])\1{2,}/g,'$1').replace(/\s+/g,' ').trim();for(const[a,b]of SMS)s=s.replace(a,b);return s}
const ACT={
 yes:/^(oui|ouais|ouai|ouep|ok|okay|oki|d'accord|yes|yep|carrement|bien sur|evidemment|volontiers|avec plaisir|ca marche|ca roule|go|vas[- ]?y|entendu|parfait|ca me va|deal|top|ca va (le )?faire)\b|\b(pas de (souci|probleme)|j'arrive|je m'en occupe|je t'envoie|j'envoie|je les envoie|c'est parti|je te couvre|compte sur moi|je viens|en route)\b/,
 no:/^(non|nan|nope|niet|pas question|hors de question|jamais|sans facon)\b|\b(je (ne )?peux pas|pas possible|impossible|pas dispo|rien de dispo|j'ai rien|je n'ai rien|pas de troupes?|pas les moyens|je (ne )?vais pas pouvoir|pas cette fois)\b/,
 late:/(trop tard|deja (passe|arrive|tombe|fini|la)|c'est mort|plus le temps|pas le temps|(arriverai|arrivera|serai|serais|arriverais|arriveront|arrivent) (pas|jamais)( a temps)?|pas a temps|a temps ?\?|trop loin|trop court|trop juste)/,
 when:/\b(quand|a quelle heure|dans combien|quelle heure|ca arrive quand|ca tombe quand|il reste combien)\b/,
 who:/\b(qui|par qui|c'est qui)\b/,where:/\b(ou ca|quelle (ville|cite)|laquelle|sur quelle)\b|\bou ?\?/,
 size:/\b(combien de|quelle taille|quelles troupes|il envoie quoi|c'est gros|grosse|gros comment|de quoi)\b/,why:/\bpourquoi\b/,
 thanks:/\b(merci|thx|cimer|remercie)\b/,sorry:/\b(desole|pardon|excuse)\b/,laugh:/\b(lol|mdr|ptdr|haha+|hihi|xd)\b|😂|😄|🤣/,
 bye:/\b(bye|a plus|a\+|bonne nuit|a demain|ciao|tchao|bonne soiree|je file|je dois y aller|je me deco)\b/,greet:/\b(salut|bonjour|bonsoir|coucou|hello|yo|hey)\b/};
const TOPIC={help:/(aide|soutien|renfort|defend|secours|protege)/,trade:/(commerce|echange|ressource|vendre|acheter|troque|bois|pierre|argent)/,ally:/(allian|allie|pacte|coalition)/,peace:/(paix|treve|cessez)/,war:/(guerre|ennemi)/,atk:/(attaqu|taper|frapper|raser|cibl|conqu)/,news:/(nouvelle|quoi de neuf|le plus fort|le plus faible|classement|qui m'attaque)/};
const TOPN={help:'de soutien',trade:'d’un échange',ally:'d’alliance',peace:'de paix',war:'de la guerre',atk:'d’une attaque',news:'des nouvelles du coin'};
function cParse(t){const s=cNorm(t),A={};for(const k in ACT)A[k]=ACT[k].test(s);A.q=/\?/.test(t);A.s=s;A.short=s.split(' ').length<=6;let tp=null;for(const k in TOPIC)if(TOPIC[k].test(s)){tp=k;break}A.topic=tp;return A}
const mins=ms=>{const m=Math.max(0,Math.round(ms/60000));return m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+String(m%60).padStart(2,'0'):'')};

// soutien le plus rapide que le joueur pourrait envoyer vers une cité
function fastSup(c){let best=null;for(const x of citiesOf(S.pid)){if(x.id==c.id)continue;const u={};for(const k of DEFK())if((x.u[k]||0)>=5)u[k]=x.u[k];if(!uCount(u))continue;let sec;try{sec=travelSec(x,c,u,'sup')}catch(e){continue}if(!best||sec<best.sec)best={c:x,sec}}return best}

// ---- suites de conversation : ce que le dirigeant vous a demandé
const CTX={
 help(p,o,A,say){const c=S.cities[o.c],a=S.players[o.a];if(!c)return false;const left=o.arr-S.gt,gone=left<=0||!S.mv.some(m=>m.id==o.mv);
  const mine=S.mv.filter(m=>m.k=='sup'&&m.o==S.pid&&m.t==c.id).sort((x,y)=>x.at-y.at),here=c.sup.some(z=>z.o==S.pid);
  if(A.late){if(gone){say(pick(['Oui, c’est déjà tombé.','C’est passé, oui.']));say(c.o!==p.id?'Et j’ai perdu '+c.n+'…':c.siege?'Ils ont posé un siège, je vais devoir le briser.':pick(['J’ai tenu, ça va.','Ma cité tient encore.']));o.done=1;return true}
   const f=fastSup(c);if(f&&f.sec*1000<left-30e3){say('Pas forcément ! Ça tombe à '+tclk(o.arr)+', dans '+mins(left)+'.');say('Depuis '+f.c.n+' tu mettrais '+mins(f.sec*1000)+' : ça passe encore.');return true}
   say(pick(['Oui, c’est trop juste : ça tombe à '+tclk(o.arr)+'.','Ouais, tu n’arriveras pas avant '+tclk(o.arr)+'.']));say(pick(['Pas grave, merci quand même.','T’inquiète, je vais faire avec.','Tant pis, je me débrouillerai.']));o.late=1;return true}
  if(A.yes&&!A.no){o.ok=1;p.sc=Math.min(100,p.sc+2);if(mine.length)say('Merci ! Tes troupes arrivent à '+tclk(mine[0].at)+(mine[0].at<o.arr?', avant l’attaque 👍':', après l’attaque… mais ça m’aidera pour la suite.'));
   else if(here)say('Merci, tes troupes sont déjà sur place.');else say(pick(['Merci, tu me sauves !','Top, merci !','Génial, merci.'])+' Ça tombe à '+tclk(o.arr)+(left>0?' (dans '+mins(left)+')':'')+'.');return true}
  if(A.no){say(pick(['Pas de souci, je comprends.','Ok, tant pis.','D’accord, je me débrouillerai.']));o.no=1;p.sc=Math.max(-100,p.sc-1);return true}
  if(A.when){say(gone?'C’est déjà tombé.':'Ça tombe à '+tclk(o.arr)+', dans '+mins(left)+'.');return true}
  if(A.who){say('C’est '+(a?a.name+' ('+F(ppts(a.id))+' points)':'un inconnu')+'.');return true}
  if(A.where){say('À '+c.n+'.');return true}
  if(A.size){say(pick(['Aucune idée de ce qu’il envoie, je n’ai pas d’espion sur lui.','Je ne sais pas, mais je préfère être prudent.','Je n’ai pas vu ses troupes, je préfère ne pas prendre de risque.']));return true}
  return false},
 siege(p,o,A,say){const c=S.cities[o.c];if(!c||!c.siege){say('Le siège est levé, merci quand même !');o.done=1;return true}const left=c.siege.end-S.gt;
  if(A.late){say(left>0?'Il reste '+mins(left)+' avant la fin du siège ('+tclk(c.siege.end)+').':'C’est fini, oui.');if(left<=0)o.done=1;return true}
  if(A.yes&&!A.no){o.ok=1;p.sc=Math.min(100,p.sc+2);say('Merci ! Il faut frapper '+c.n+' avant '+tclk(c.siege.end)+' : une attaque qui gagne coule leur colonisateur.');return true}
  if(A.no){say('Je comprends. On verra si je tiens.');o.done=1;return true}
  if(A.when){say('Le siège tombe à '+tclk(c.siege.end)+', dans '+mins(left)+'.');return true}
  if(A.who){const sg=S.players[c.siege.o];say('C’est '+(sg?sg.name:'un inconnu')+'.');return true}
  if(A.where){say('À '+c.n+'.');return true}
  return false}};

// ---- relance quand rien n'a été compris : jamais deux fois la même phrase, et des pistes utiles
function cFallback(p,A,say){const v=CV(p),st=rel(S.pid,p.id),W=st=='war';
 if(A.laugh&&A.short)return say(pick(['😄','Haha.','Mdr.']));if(A.sorry&&A.short)return say(pick(['Pas grave.','T’inquiète.','Aucun souci.']));
 if(A.bye)return say(pick(W?['C’est ça.','Bon vent.']:['À plus !','Bonne soirée.','À bientôt.']));
 if(A.thanks)return say(pick(['De rien !','Avec plaisir.']));
 if(A.yes&&A.short)return say(pick(['Ok 👍','Ça marche.','Parfait.']));
 if(A.no&&A.short)return say(pick(['Ok, comme tu veux.','Pas de souci.','D’accord.']));
 if((A.late||A.when||A.who||A.where)&&A.short)return say(v.topic&&S.gt-v.tAt<3600e3?'Tu parles '+TOPN[v.topic]+' ? Donne-moi un peu plus de détails.':pick(['De quoi tu parles exactement ?','Je ne vois pas à quoi tu fais allusion.','Tu peux préciser ? Je ne suis pas sûr de te suivre.']));
 if(A.s.length<=12&&!A.q&&!A.topic)return say(pick(W?['Hm.','Et ?','…']:p.sc>30?['Je t’écoute.','Oui ?','Dis-moi.']:p.sc<-20?['Mouais.','Fais court.']:['Je t’écoute.','Dis-moi ce que tu veux.']));
 const atk=S.mv.find(m=>m.k=='atk'&&m.o!=S.pid&&S.cities[m.t]&&S.cities[m.t].o==p.id);
 const L=W?['Si tu veux la paix ou parler d’un tribut, dis-le clairement.','Entre ennemis, je ne parle que de paix ou de tribut.','Je n’ai rien à te dire tant que la guerre dure, sauf si tu proposes la paix.']
  :[(atk?'Si c’est pour l’attaque sur '+S.cities[atk.t].n+', tu peux m’envoyer du soutien. Sinon, ':'')+'dis-moi ce que tu cherches : un échange, une alliance, des renforts ?','Je ne suis pas sûr de te suivre. Tu veux commercer, t’allier, ou parler de quelqu’un en particulier ?','Pas compris, désolé. Tu peux reformuler ? Par exemple « échange 1000 bois contre 1000 pierre » ou « qui est le plus fort du coin ? ».'];
 let r=pick(L);for(let i=0;i<4&&r===v.lastU;i++)r=pick(L);v.lastU=r;v.unk++;say(r)}

function botReply(p,ms,late){const v=CV(p),A=cParse(ms.join(' \n ')),out=[],say=x=>{if(x)out.push(x)};
 if(v.open&&(v.open.done||v.open.exp<=S.gt-60e3))v.open=null;
 let used=false;if(v.open&&CTX[v.open.k]){used=CTX[v.open.k](p,v.open,A,say);if(v.open&&v.open.done)v.open=null}
 // ce que le contexte a couvert n'a pas besoin du moteur de sujets, sauf si le message parle d'autre chose
 const legacyNeeded=!used||(A.topic&&A.topic!=(v.open?v.open.k:null)&&!A.short);
 let leg='';if(legacyNeeded){leg=botLegacy(p,ms,late)||'';if(used)leg=leg.split('\u0001').filter(x=>x&&x!='\u0002'&&!/^(Dsl|Désolé pour le délai|Je viens de voir|Pardon, j’étais)/.test(x)).join('\u0001')}
 else if(late&&Math.random()<.6)out.unshift(pick(['Dsl, j’étais pas connecté.','Désolé pour le délai.','Je viens de voir ton message.']));
 let parts=leg?leg.split('\u0001').filter(Boolean):[];
 if(parts.includes('\u0002')){const fb=[];cFallback(p,A,x=>fb.push(x));parts=parts.flatMap(x=>x=='\u0002'?fb:[x])}
 const all=out.concat(parts);if(A.topic){v.topic=A.topic;v.tAt=S.gt}if(!all.length&&!used){cFallback(p,A,x=>all.push(x))}
 return [...new Set(all)].join('\u0001')}

// ---- demandes envoyées par les dirigeants : elles ouvrent un contexte et se périment
function cvOpen(p,o){const v=CV(p);v.open=Object.assign({at:S.gt},o)}
function convTick(){if(!S.conv)return;for(const id in S.conv){const v=S.conv[id],o=v.open,p=S.players[id];if(!o||!p)continue;
 if(o.k=='help'&&S.gt>o.arr+60e3){const c=S.cities[o.c],sent=c&&(c.sup.some(z=>z.o==S.pid)||S.mv.some(m=>m.k=='sup'&&m.o==S.pid&&m.t==c.id));
  if(o.ok&&!sent&&!o.done){p.sc=Math.max(-100,p.sc-4);dm(p,pick(['Tu avais dit que tu envoyais du soutien à '+(c?c.n:'ma cité')+'… rien n’est arrivé.','J’ai attendu tes troupes à '+(c?c.n:'ma cité')+', elles ne sont jamais venues.']),1,'prom'+id+o.at,null,{exp:S.gt+3*3600e3})}
  else if(c&&c.siege&&c.o==p.id&&c.siege.o!==S.pid&&rel(S.pid,p.id)!='war'&&p.sc>20){const sg=S.players[c.siege.o];dm(p,'Ils ont posé un siège sur '+c.n+' ('+(sg?sg.name:'?')+') jusqu’à '+tclk(c.siege.end)+'. Tu peux attaquer la cité pour le briser ?',2,'sg'+c.id+c.siege.st,null,{exp:c.siege.end-120e3,open:{k:'siege',c:c.id,exp:c.siege.end}})}
  v.open=null}
 else if(o.exp&&S.gt>o.exp+60e3)v.open=null}}

// ---- interface : carte d'action au-dessus de la saisie, et suggestions selon le contexte
function chatCard(pid){const p=S.players[pid],v=S.conv&&S.conv[pid],o=v&&v.open;if(!o||o.done)return '';const c=S.cities[o.c];if(!c)return '';
 if(o.k=='help'){if(o.arr<=S.gt)return '';const a=S.players[o.a],f=fastSup(c),mine=S.mv.find(m=>m.k=='sup'&&m.o==S.pid&&m.t==c.id);
  return `<div class="chcard"><div><b>⚔ ${esc(a?a.name:'?')} attaque ${esc(c.n)}</b><span class="sub">Arrivée ${clock(o.arr)} · dans <span class="t" data-at="${o.arr}"></span>${f?' · votre soutien le plus rapide : '+esc(f.c.n)+', '+mins(f.sec*1000)+(f.sec*1000<o.arr-S.gt?' ✔':' (trop tard)'):' · aucune troupe défensive disponible'}${mine?' · vos troupes arrivent '+clock(mine.at):''}</span></div>
  <div class="acts"><button class="mini up" data-chsup="${c.id}" data-chpid="${pid}">Envoyer du soutien</button><button class="mini" data-chsend="${esc(pick(['Ok, j’envoie du soutien.','J’arrive, je t’envoie des troupes.']))}">J’envoie !</button><button class="mini" data-chsend="Trop tard, désolé.">Trop tard</button><button class="mini" data-chsend="Je ne peux pas, désolé.">Je ne peux pas</button></div></div>`}
 if(o.k=='siege'&&c.siege)return `<div class="chcard"><div><b>⚑ Siège sur ${esc(c.n)}</b><span class="sub">Fin du siège ${clock(c.siege.end)} · dans <span class="t" data-at="${c.siege.end}"></span>. Une attaque qui gagne coule le colonisateur.</span></div><div class="acts"><button class="mini up" data-chatk="${c.id}">Attaquer ${esc(c.n)}</button><button class="mini" data-chsend="J’y vais, je frappe le siège.">J’y vais</button><button class="mini" data-chsend="Je ne peux pas, désolé.">Je ne peux pas</button></div></div>`;
 return ''}
function chatChips(pid){if(chatCard(pid))return [];const p=S.players[pid],st=rel(S.pid,pid),pd=p.pend&&S.gt-(p.pend.at||0)<2*86400e3?p.pend:null;
 if(pd&&pd.k=='trib')return ['Ok, je paie.','C’est trop cher.','Non, on continue la guerre.'];
 if(pd&&pd.k=='joint')return ['Ok, on y va.','Pas maintenant.'];
 const en=Object.values(S.players).filter(x=>!x.dead&&!x.hum&&x.id!=pid&&rel(pid,x.id)=='war').sort((a,b)=>ppts(b.id)-ppts(a.id))[0];
 return st=='war'?['Je propose la paix.','Combien pour la paix ?','Pourquoi tu m’attaques ?']:st=='ally'||p.al&&p.al==me().al?['Tu as besoin de soutien ?',en?'Attaquons '+en.name.split(' ')[0]+' ensemble.':'Qui est le plus faible du coin ?','Qui m’attaque ?','Quoi de neuf ?']:st=='peace'?['On fait une alliance ?','Échange 1000 bois contre 1000 pierre ?','Qui est le plus fort du coin ?','Quoi de neuf ?']:['On fait la paix ?','Échange 1000 bois contre 1000 pierre ?','Qui es-tu ?','Qui est le plus fort du coin ?']}
