// Private extraction cache. The pointer advances only after a complete staged build.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash,randomUUID} from 'node:crypto';
const digest=x=>createHash('sha256').update(x).digest('hex');
export async function extractionCache({workspace,stage,includes,origin,rebuild=false,checked}){
 const key=digest(JSON.stringify(['rc2-extract-2-coverage',origin,[...new Set(includes)].sort()]));
 const pointer=await checked(workspace,`cache-${key}.json`,{missing:true});
 const cache=path.join(stage,'cache');await fs.mkdir(cache);
 let oldStage,previous=new Map(),valid=false;
 if(!rebuild)try{const p=JSON.parse(await fs.readFile(pointer,'utf8'));if(!/^run-[a-zA-Z0-9]+$/.test(p.run))throw Error('Invalid cache pointer');oldStage=await checked(workspace,p.run);const state=JSON.parse(await fs.readFile(await checked(oldStage,'cache-state.json'),'utf8'));if(state.key!==key||!Array.isArray(state.entries)||state.entries.length>100000)throw Error('Invalid cache state');previous=new Map(state.entries);valid=true;}catch{/* missing or damaged cache is recoverable by re-extraction */}
 const entries=new Map(),seen=new Set();const stats={new:0,modified:0,unchanged:0,reused:0,deleted:0,cacheRecovered:0};
 return {stats,noteSeen(relative){seen.add(relative);},async read(relative,bytes,extract){const fingerprint=digest(bytes);const old=previous.get(relative);let value;const file=digest(relative)+'.json';
 if(!old)stats.new++;else if(old.fingerprint!==fingerprint)stats.modified++;else{stats.unchanged++;try{const b=await fs.readFile(await checked(oldStage,'cache/'+file));if(digest(b)!==old.digest)throw Error('Invalid cache record');value=JSON.parse(b);if(!value||typeof value!=='object')throw Error('Invalid cache record');stats.reused++;}catch{stats.cacheRecovered++;}}
 if(value===undefined)value=extract();const record=JSON.stringify(value);await fs.writeFile(path.join(cache,file),record,{flag:'wx'});entries.set(relative,{fingerprint,digest:digest(record)});return value;},
 async finish(){if(valid)stats.deleted=[...previous.keys()].filter(x=>!seen.has(x)).length;await fs.writeFile(path.join(stage,'cache-state.json'),JSON.stringify({key,entries:[...entries]}));},
 async commit(){const temp=pointer+'.'+randomUUID()+'.tmp';try{await fs.writeFile(temp,JSON.stringify({run:path.basename(stage)}),{flag:'wx'});await fs.rename(temp,pointer);}finally{await fs.rm(temp,{force:true});}}};
}
