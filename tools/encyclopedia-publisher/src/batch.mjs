import fs from 'node:fs/promises';
import {articlePaths,checkedPath,relativeParts} from './paths.mjs';
import {discover} from './discover.mjs';
import {sha256} from './config.mjs';
import {preflight,withWriteLock,writePreviewLocked} from './output.mjs';
import {requireCondition as check} from './errors.mjs';

const order=(a,b)=>a<b?-1:a>b?1:0;
// Use the same path policy as the single-article publisher. No new eligibility rules.
export function folderPath(folder,c){
  const normalized=relativeParts(folder).join('/');
  articlePaths(`${normalized}/meps-probe.md`,c);
  return normalized;
}
export async function scanFolder(folder,c){
  const scope=folderPath(folder,c);
  const sources=[],excluded=[],errors=[],directories=[];
  async function scan(dir){
    directories.push(dir);
    const absolute=await checkedPath(c.root,dir);
    check((await fs.stat(absolute)).isDirectory(),'FOLDER_INVALID',`Not a directory: ${dir}`);
    const entries=(await fs.readdir(absolute,{withFileTypes:true})).sort((a,b)=>order(a.name,b.name));
    const groups=new Map();
    for(const e of entries){const key=e.name.toLowerCase();groups.set(key,(groups.get(key)??0)+1);}
    for(const e of entries){
      const relative=`${dir}/${e.name}`;
      if(e.isSymbolicLink()) {excluded.push({path:relative,reason:'Symbolic link or junction (not followed).'});continue;}
      if(e.isDirectory()){
        try{folderPath(relative,c);}catch(err){excluded.push({path:relative+'/',reason:err.message+' Entire subtree excluded.'});continue;}
        if(groups.get(e.name.toLowerCase())>1){errors.push({path:relative,code:'OUTPUT_COLLISION',message:'Case-insensitive sibling collision.'});continue;}
        await scan(relative);continue;
      }
      if(!/\.md$/i.test(e.name))continue;
      if(groups.get(e.name.toLowerCase())>1){errors.push({path:relative,code:'OUTPUT_COLLISION',message:'Case-insensitive sibling collision.'});continue;}
      if(!e.isFile()){excluded.push({path:relative,reason:'Not a regular Markdown file.'});continue;}
      try{sources.push(articlePaths(relative,c));}catch(err){excluded.push({path:relative,reason:err.message});}
    }
  }
  await scan(scope);
  sources.sort((a,b)=>order(a.sourcePath,b.sourcePath));
  const seen=new Set();
  for(const r of sources){const key=r.outputPath.toLowerCase();if(seen.has(key))errors.push({path:r.sourcePath,code:'OUTPUT_COLLISION',message:'Duplicate output path.'});seen.add(key);}
  return {scope,sources,excluded,errors,directories};
}
const errorInfo=(path,e)=>({path,code:e.code??'BUILD_FAILED',message:e.message});
const MAX_BATCH_BYTES=128*1024*1024;
// prepare() is injected to reuse the existing parser/template pipeline and test filesystem controls independently.
export async function prepareBatch(c,folder,prepare,{allowEmpty=false,scanSelection=()=>scanFolder(folder,c)}={}){
  const scan=await scanSelection();
  const plans=[],errors=[...scan.errors];let total=0;
  for(const item of scan.sources){
    try{
      const input=await discover(item.sourcePath,c);
      const plan=await prepare(input);
      check(plan.record.sourcePath===input.sourcePath&&plan.record.previewPath===input.previewPath&&plan.record.absolute===input.absolute&&plan.record.sourceHash===input.sourceHash,'BATCH_INVALID','Prepared article changed its source or destination identity.');
      await preflight(c,plan.record);
      check(sha256(await fs.readFile(input.absolute))===input.sourceHash,'SOURCE_CHANGED','Source changed during validation.');
      total+=Buffer.byteLength(plan.html,'utf8');
      check(total<=MAX_BATCH_BYTES,'BATCH_LIMIT','Prepared HTML exceeds 128 MiB. Select a smaller subject folder.');
      // Do not retain source bodies or rich parser state for the full collection.
      const {sourcePath,previewPath,outputPath,canonicalUrl,absolute,sourceHash,title,id,description,contentType,language,tags,classification,uploaded,updated,editorialHash}=plan.record;
      plans.push({record:{sourcePath,previewPath,outputPath,canonicalUrl,absolute,sourceHash,title,id,description,contentType,language,tags,classification,uploaded,updated,editorialHash},html:plan.html,diagnostics:plan.diagnostics,images:plan.images??null,reused:plan.reused??false});
    }catch(e){errors.push(errorInfo(item.sourcePath,e));if(e.code==='BATCH_LIMIT')break;}
  }
  if(!allowEmpty&&!scan.sources.length&&!errors.length)errors.push({path:scan.scope,code:'BATCH_EMPTY',message:'No eligible Markdown articles found.'});
  return {...scan,plans,errors};
}
export async function commitBatch(c,batch){
  check(!batch.errors.length,'BATCH_INVALID','Batch validation failed; no previews written.');
  const completed=[];
  try{return await withWriteLock(c,async()=>{
    // Recheck every source and destination under the shared lock before any file is promoted.
    for(const p of batch.plans){
      try{
        await checkedPath(c.root,p.record.sourcePath);
        check(sha256(await fs.readFile(p.record.absolute))===p.record.sourceHash,'SOURCE_CHANGED','Source changed after batch validation.');
        await preflight(c,p.record);
      }catch(e){return {completed,error:errorInfo(p.record.sourcePath,e)};}
    }
    for(const p of batch.plans){
      try{completed.push({record:p.record,...await writePreviewLocked(c,p.record,p.html)});}
      catch(e){return {completed,error:errorInfo(p.record.sourcePath,e)};}
    }
    return {completed,error:null};
  });}catch(e){if(completed.length)return {completed,error:errorInfo(batch.scope,e)};throw e;}
}
