// Private manifest cache, not an editorial source or public catalog.
import {sha256} from './config.mjs';
import {verifyOwned} from './output.mjs';
const json = x => JSON.stringify(x);
const keys = ['title','description','contentType','language','tags','uploaded','updated','editorialHash'];
export function cacheFor(plan){
  // Missing image inventory (e.g. older or injected renderer) is not cacheable.
  if(!Array.isArray(plan.images))return null;
  const metadata=Object.fromEntries(keys.map(k=>[k,plan.record[k]??null]));
  const data={metadata,images:plan.images,diagnostics:plan.diagnostics??[]};
  return {...data,hash:sha256(json(data))};
}
export function cachedPlan(input,previous,approved,fp,bytes,reconcileDates){
  if(!previous||!bytes||previous.ownership!=='preview'||previous.sourcePath!==input.sourcePath||previous.outputPath!==input.outputPath||previous.id!==input.id||previous.sourceHash!==input.sourceHash||previous.outputHash!==sha256(bytes)||json(previous.fingerprints)!==json(fp))return null;
  const cache=previous.cache;
  if(!cache||!cache.metadata||!Array.isArray(cache.images)||!Array.isArray(cache.diagnostics))return null;
  const data={metadata:cache.metadata,images:cache.images,diagnostics:cache.diagnostics};
  if(cache.hash!==sha256(json(data)))return null;
  const m=cache.metadata;
  if(typeof m.title!=='string'||!m.title||typeof m.language!=='string'||!Array.isArray(m.tags)||!m.tags.every(x=>typeof x==='string')||!cache.images.every(x=>typeof x==='string'&&x.startsWith('/')&&!x.startsWith('//')))return null;
  if(!keys.every(k=>Object.hasOwn(m,k)))return null;
  const record={...input,...Object.fromEntries(keys.map(k=>[k,m[k]]))};delete record.text;
  const dates=reconcileDates(record,previous,approved);
  if(json(dates.verifiedDates)!==json(previous.verifiedDates)||json(dates.declaredDates)!==json(previous.declaredDates))return null;
  verifyOwned(bytes.toString('utf8'),input.sourcePath);
  return {record,html:'',images:cache.images,diagnostics:cache.diagnostics,reused:true};
}
export function possibleRenames(stale,plans,prior){
  const removed=stale.filter(x=>x.sourceMissing&&x.kind==='article');
  const added=plans.filter(p=>p.record.kind!=='directory'&&!Object.hasOwn(prior,p.record.sourcePath));
  return removed.flatMap(old=>{
    const candidates=added.filter(p=>p.record.sourceHash===old.sourceHash);
    return candidates.length===1&&removed.filter(x=>x.sourceHash===old.sourceHash).length===1?[{from:old.sourcePath,to:candidates[0].record.sourcePath}]:[];
  });
}
