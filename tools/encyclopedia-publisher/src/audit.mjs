// Read-only inventory and explicitly approved cleanup of missing-source previews.
import fs from 'node:fs/promises';
import {sha256} from './config.mjs';
import {checkedPath,articlePaths} from './paths.mjs';
import {directoryPaths,manifestPath,catalogPath,readState} from './collection.mjs';
import {verifyOwned,withWriteLock} from './output.mjs';
import {ensureNoPending,promote} from './recovery.mjs';
import {requireCondition as check} from './errors.mjs';

const order=(a,b)=>a<b?-1:a>b?1:0;
async function bytes(c,rel){const p=await checkedPath(c.root,rel,{missing:true});try{const st=await fs.lstat(p);check(st.isFile()&&!st.isSymbolicLink(),'AUDIT_INVALID',`Not a regular file: ${rel}`);return await fs.readFile(p);}catch(e){if(e.code==='ENOENT')return null;throw e;}}
const digest=b=>b===null?null:sha256(b);
export async function audit(c){
  await ensureNoPending(c);
  const {state,hash:manifestHash}=await readState(c);
  const findings=[],candidates=[];
  for(const [source,r] of Object.entries(state.records).sort(([a],[b])=>order(a,b))){
    let expected;
    try{expected=r.kind==='directory'?directoryPaths(source.slice(0,-'/index.md'.length),c):articlePaths(source,c);
      check(expected.outputPath===r.outputPath&&r.ownership==='preview','AUDIT_INVALID','Manifest path or ownership mismatch.');
      const outputRel=`${c.previewRoot}/${r.outputPath}`;
      const sourceBytes=await bytes(c,source),outputBytes=await bytes(c,outputRel);
      const sourceMissing=sourceBytes===null;
      if(!sourceMissing&&digest(sourceBytes)!==r.sourceHash)findings.push({source,code:'SOURCE_CHANGED',severity:'warning'});
      if(sourceMissing)findings.push({source,code:'STALE_SOURCE',severity:'warning'});
      if(outputBytes===null){findings.push({source,code:'OUTPUT_MISSING',severity:'error'});continue;}
      if(digest(outputBytes)!==r.outputHash){findings.push({source,code:'OUTPUT_CHANGED',severity:'error'});continue;}
      verifyOwned(outputBytes.toString('utf8'),source);
      if(sourceMissing)candidates.push({source,outputRel,outputHash:r.outputHash});
    }catch(e){findings.push({source,code:e.code??'AUDIT_INVALID',severity:'error',message:e.message});}
  }
  if(state.catalog){
    const rel=`${c.previewRoot}/${catalogPath}`;
    try{const b=await bytes(c,rel);if(b===null||digest(b)!==state.catalog.outputHash)findings.push({source:rel,code:b===null?'CATALOG_MISSING':'CATALOG_CHANGED',severity:'error'});
      if(state.catalog.stale)findings.push({source:rel,code:'CATALOG_STALE',severity:'warning'});
    }catch(e){findings.push({source:rel,code:e.code??'AUDIT_INVALID',severity:'error',message:e.message});}
  }else{
    const rel=`${c.previewRoot}/${catalogPath}`;
    try{if(await bytes(c,rel)!==null)findings.push({source:rel,code:'CATALOG_UNTRACKED',severity:'error'});}catch(e){findings.push({source:rel,code:e.code??'AUDIT_INVALID',severity:'error',message:e.message});}
  }
  const planDigest=sha256(JSON.stringify({manifestHash,candidates}));
  return {schemaVersion:1,manifestHash,recordCount:Object.keys(state.records).length,findings,candidates,planDigest};
}
export async function pruneStale(c,approvedDigest){return withWriteLock(c,async()=>{
  const report=await audit(c);
  check(report.candidates.length>0,'CLEANUP_EMPTY','No owned previews with missing source files qualify for cleanup.');
  check(approvedDigest===report.planDigest,'CLEANUP_CHANGED','Audit plan digest differs; run --audit again and review the new plan.');
  check(!report.findings.some(f=>f.severity==='error'),'CLEANUP_BLOCKED','Audit errors must be resolved before cleanup.');
  const {state}=await readState(c);
  const referenced=new Set(Object.keys(state.catalog?.sources??{}));
  check(!report.candidates.some(x=>referenced.has(x.source)),'CATALOG_STALE','The catalog still references a cleanup candidate. Rebuild the full root first.');
  const next={...state,records:{...state.records}};
  const changes=[];
  for(const x of report.candidates){const b=await bytes(c,x.outputRel);check(digest(b)===x.outputHash,'CLEANUP_CHANGED',`Preview changed: ${x.outputRel}`);verifyOwned(b.toString('utf8'),x.source);check((await bytes(c,x.source))===null,'CLEANUP_CHANGED',`Source reappeared: ${x.source}`);changes.push({rel:x.outputRel,before:b,after:null});delete next.records[x.source];}
  const before=await bytes(c,manifestPath);check(digest(before)===report.manifestHash,'CLEANUP_CHANGED','Manifest changed after audit.');
  changes.push({rel:manifestPath,before,after:JSON.stringify(next,null,2)+'\n'});
  await promote(c,changes);
  return {removed:report.candidates.map(x=>x.outputRel),manifestUpdated:true};
});}
