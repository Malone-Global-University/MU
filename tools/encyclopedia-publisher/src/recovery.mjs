// Durable transaction log for preview and private state. Call under the MEPS write lock.
import fs from 'node:fs/promises';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import {sha256} from './config.mjs';
import {checkedPath} from './paths.mjs';
import {requireCondition as check} from './errors.mjs';

export const recoveryRoot='.mgu-build/encyclopedia/recovery';
const digest=b=>b===null?null:sha256(b);
async function current(c,rel){const p=await checkedPath(c.root,rel,{missing:true});try{const s=await fs.lstat(p);check(s.isFile()&&!s.isSymbolicLink(),'RECOVERY_CONFLICT',`Not a regular file: ${rel}`);return await fs.readFile(p);}catch(e){if(e.code==='ENOENT')return null;throw e;}}
async function durableWrite(p,bytes){const h=await fs.open(p,'wx');try{await h.writeFile(bytes);await h.sync();}finally{await h.close();}}
// Node.js directory fsync is unsupported on Windows; keep regular-file sync intact.
async function durableDirectory(p){if(process.platform==='win32')return;const h=await fs.open(p,'r');try{await h.sync();}finally{await h.close();}}
function validateRel(c,rel){check(typeof rel==='string'&&(rel.startsWith(c.previewRoot+'/')||rel==='.mgu-build/encyclopedia/state/build-manifest.json')&&!rel.includes('\\'),'RECOVERY_INVALID',`Unexpected transaction destination: ${rel}`);}
export async function pending(c){const root=await checkedPath(c.root,recoveryRoot,{missing:true});try{return (await fs.readdir(root,{withFileTypes:true})).filter(x=>x.isDirectory()).map(x=>x.name).sort();}catch(e){if(e.code==='ENOENT')return [];throw e;}}
export async function ensureNoPending(c){const names=await pending(c);check(!names.length,'RECOVERY_PENDING',`Pending recovery transaction(s): ${names.join(', ')}. Run --recover before building or pruning.`);}
async function replace(c,rel,bytes){const dest=await checkedPath(c.root,rel,{missing:true});if(bytes===null){try{await fs.unlink(dest);}catch(e){if(e.code!=='ENOENT')throw e;}return;}await fs.mkdir(path.dirname(dest),{recursive:true});const tmp=path.join(path.dirname(dest),`.meps-recover-${randomUUID()}`);try{await durableWrite(tmp,bytes);await fs.rename(tmp,dest);}finally{await fs.rm(tmp,{force:true});}}
export async function promote(c,changes){
  if(!changes.length)return 0;
  await ensureNoPending(c);
  const base=await checkedPath(c.root,recoveryRoot,{missing:true});await fs.mkdir(base,{recursive:true});
  const dir=path.join(base,randomUUID());await fs.mkdir(dir);
  let journalReady=false;
  try{
    const entries=[];
    for(const [i,change] of changes.entries()){
      validateRel(c,change.rel);
      check(!entries.some(e=>e.rel.toLowerCase()===change.rel.toLowerCase()),'RECOVERY_INVALID','Duplicate transaction destination.');
      const before=change.before===null?null:Buffer.from(change.before);
      const after=change.after===null?null:Buffer.from(change.after);
      check(digest(await current(c,change.rel))===digest(before),'OUTPUT_UNOWNED',`Output changed: ${change.rel}`);
      if(before!==null)await durableWrite(path.join(dir,`${i}.before`),before);
      if(after!==null)await durableWrite(path.join(dir,`${i}.after`),after);
      entries.push({rel:change.rel,beforeHash:digest(before),afterHash:digest(after)});
    }
    await durableWrite(path.join(dir,'journal.json'),JSON.stringify({schemaVersion:1,entries})+'\n');
    await durableDirectory(dir);journalReady=true;
    for(const [i,e] of entries.entries())await replace(c,e.rel,e.afterHash===null?null:await fs.readFile(path.join(dir,`${i}.after`)));
    await fs.rm(dir,{recursive:true});return changes.length;
  }catch(e){
    if(journalReady){try{await recoverOne(c,dir);}catch(failure){throw new Error(`${e.message}; recovery remains pending: ${failure.message}`);}}
    else await fs.rm(dir,{recursive:true,force:true});
    throw e;
  }
}
async function recoverOne(c,dir){
  const journal=JSON.parse(await fs.readFile(path.join(dir,'journal.json'),'utf8'));
  check(journal?.schemaVersion===1&&Array.isArray(journal.entries),'RECOVERY_INVALID','Invalid transaction journal.');
  const items=[];
  for(const [i,e] of journal.entries.entries()){
    validateRel(c,e.rel);
    check(!items.some(x=>x.rel.toLowerCase()===e.rel.toLowerCase()),'RECOVERY_INVALID','Duplicate transaction destination.');
    const before=e.beforeHash===null?null:await fs.readFile(path.join(dir,`${i}.before`));
    const after=e.afterHash===null?null:await fs.readFile(path.join(dir,`${i}.after`));
    check(digest(before)===e.beforeHash&&digest(after)===e.afterHash,'RECOVERY_INVALID',`Damaged recovery snapshot: ${e.rel}`);
    const actual=digest(await current(c,e.rel));
    check(actual===e.beforeHash||actual===e.afterHash,'RECOVERY_CONFLICT',`Externally modified during transaction: ${e.rel}. No recovery writes made.`);
    items.push({...e,before,actual});
  }
  // The manifest is promoted last. All after-images together represent an accepted transaction.
  const complete=items.every(e=>e.actual===e.afterHash);
  if(!complete)for(const e of items)if(e.actual!==e.beforeHash)await replace(c,e.rel,e.before);
  await fs.rm(dir,{recursive:true});
  return complete?'finalized':'rolled-back';
}
export async function recover(c){const names=await pending(c),results=[];const base=await checkedPath(c.root,recoveryRoot,{missing:true});for(const name of names){check(/^[0-9a-f-]{36}$/.test(name),'RECOVERY_INVALID',`Unexpected recovery directory: ${name}`);const dir=path.join(base,name);try{await fs.access(path.join(dir,'journal.json'));}catch(e){if(e.code==='ENOENT'){// A crash before journal creation cannot have modified a destination.
  await fs.rm(dir,{recursive:true});results.push({id:name,status:'abandoned-staging-removed'});continue;}throw e;}
  results.push({id:name,status:await recoverOne(c,dir)});
}return results;}
