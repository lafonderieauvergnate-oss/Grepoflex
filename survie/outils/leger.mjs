// Ajoute à chaque modèle m_*.js une forme légère pour les personnages lointains : mêmes sommets, moins de triangles (champ « l »).
// Usage : node outils/leger.mjs <dossier node_modules contenant meshoptimizer>
import fs from 'fs';import path from 'path';import {pathToFileURL} from 'url';
const {MeshoptSimplifier:M}=await import(pathToFileURL(path.resolve(process.argv[2],'meshoptimizer/index.js')));await M.ready;
const D=new URL('../assets/',import.meta.url),un=(s,C)=>{const b=Buffer.from(s,'base64');return new C(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
for(const f of fs.readdirSync(D).filter(f=>/^m_.*\.js$/.test(f))){const u=new URL(f,D),d=(await import(u)).default,p=un(d.p,Int16Array),P=Float32Array.from(p,v=>v/32767),i=new Uint32Array(un(d.i,Uint16Array)),but=Math.round(i.length*.22/3)*3;
 const [r,e]=M.simplify(i,P,3,but,.05,['Permissive']);delete d.l;d.l=Buffer.from(Uint16Array.from(r).buffer).toString('base64');fs.writeFileSync(u,'export default '+JSON.stringify(d)+';\n');console.log(f,i.length/3,'->',r.length/3,'écart',e.toFixed(4))}
