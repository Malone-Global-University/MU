// v0.4.0 collection preview: deterministic directory pages, catalog, private state.
import fs from 'node:fs/promises';
import path from 'node:path';
import {sha256} from './config.mjs';
import {checkedPath} from './paths.mjs';
import {folderPath,prepareBatch,scanFolder} from './batch.mjs';
import {decodeUTF8} from './discover.mjs';
import {preflight,withWriteLock,ownedHTML,verifyOwned} from './output.mjs';
import {requireCondition as check} from './errors.mjs';
const stateRoot='.mgu-build/encyclopedia/state';
export const manifestPath=`${stateRoot}/build-manifest.json`;
export const datesPath=`${stateRoot}/verified-publication-dates.json`;
export const catalogPath='library/encyclopedia/data/article-catalog.json';
const json=o=>JSON.stringify(o,null,2)+'\n';
const order=(a,b)=>a<b?-1:a>b?1:0;
const collator=new Intl.Collator('en-US',{sensitivity:'base',numeric:false});
const byTitle=(a,b)=>collator.compare(a.title,b.title)||order(a.sourcePath,b.sourcePath);
const parent=p=>path.posix.dirname(p);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const empty=()=>({schemaVersion:1,records:{},catalog:null});
async function readOptional(c,rel){const p=await checkedPath(c.root,rel,{missing:true});try{const st=await fs.lstat(p);check(st.isFile()&&!st.isSymbolicLink(),'STATE_INVALID',`Not a regular file: ${rel}`);return await fs.readFile(p);}catch(e){if(e.code==='ENOENT')return null;throw e;}}
const hash=b=>b===null?null:sha256(b);
function parseJSON(bytes,rel){try{return JSON.parse(decodeUTF8(bytes));}catch(e){check(false,'STATE_INVALID',`Invalid JSON in ${rel}: ${e.message}`);}}
const iso=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
function validDates(d){return d&& (d.uploaded===null||iso(d.uploaded))&&(d.updated===null||iso(d.updated))&&(!d.uploaded||!d.updated||d.updated>=d.uploaded);}
export async function readState(c){
  const bytes=await readOptional(c,manifestPath);const state=bytes===null?empty():parseJSON(bytes,manifestPath);
  check(state?.schemaVersion===1&&state.records&&typeof state.records==='object'&&!Array.isArray(state.records)&&(state.catalog===null||typeof state.catalog?.outputHash==='string'),'STATE_INVALID','Unsupported build manifest. Restore or reconcile manually.');
  for(const [key,r] of Object.entries(state.records))check(key.startsWith(c.sourceRoot+'/')&&r?.sourcePath===key&&typeof r.outputHash==='string'&&validDates(r.verifiedDates)&&validDates(r.declaredDates),'STATE_INVALID',`Invalid manifest entry: ${key}`);
  return {state,hash:hash(bytes)};
}
async function readDates(c){const bytes=await readOptional(c,datesPath);const data=bytes===null?{schemaVersion:1,records:{}}:parseJSON(bytes,datesPath);check(data?.schemaVersion===1&&data.records&&typeof data.records==='object'&&!Array.isArray(data.records),'STATE_INVALID','Invalid verified date register.');for(const [p,d] of Object.entries(data.records))check(p.startsWith(c.sourceRoot+'/')&&validDates(d)&&typeof d.evidence==='string'&&d.evidence.trim(),'STATE_INVALID',`Invalid verified dates or missing evidence: ${p}`);return {records:data.records,hash:hash(bytes)};}
export function directoryPaths(dir,c){const scope=folderPath(dir,c);const sourcePath=scope+'/index.md',outputPath=scope+'/index.html';return {kind:'directory',id:scope.slice(c.sourceRoot.length).replace(/^\//,'')||'/',sourcePath,outputPath,previewPath:`${c.previewRoot}/${outputPath}`,canonicalUrl:`${c.siteOrigin}/${scope}/`,classification:{area:'library',collection:'encyclopedia',path:scope.slice(c.sourceRoot.length).split('/').filter(Boolean)}};}
async function directoryInput(c,dir){const record=directoryPaths(dir,c);const bytes=await readOptional(c,record.sourcePath);if(bytes===null)return null;check(bytes.length<=900000,'SOURCE_LIMIT','Directory source exceeds 900,000 bytes.');return {...record,absolute:await checkedPath(c.root,record.sourcePath),sourceHash:sha256(bytes),text:decodeUTF8(bytes)};}
export function reconcileDates(record,previous,approved){
  const declaredDates={uploaded:record.uploaded??null,updated:record.updated??null};
  const verifiedDates=approved?{uploaded:approved.uploaded,updated:approved.updated}:previous?.verifiedDates??{uploaded:null,updated:null};
  check(validDates(verifiedDates)&&validDates(declaredDates),'STATE_INVALID','Invalid date values.');
  for(const k of ['uploaded','updated'])if(verifiedDates[k]&&declaredDates[k])check(verifiedDates[k]===declaredDates[k],'DATE_CONFLICT',`${record.sourcePath}: source ${k} differs from verified date. Reconcile explicitly.`);
  check(validDates({uploaded:verifiedDates.uploaded??declaredDates.uploaded,updated:verifiedDates.updated??declaredDates.updated}),'DATE_CONFLICT','Combined dates are inconsistent.');
  return {declaredDates,verifiedDates,dateEvidence:approved?.evidence??previous?.dateEvidence??null};
}
export function directoryMembers(dir,articles,directories){return [...directories.filter(r=>parent(parent(r.sourcePath))===dir),...articles.filter(r=>parent(r.sourcePath)===dir)].sort(byTitle);}
export function directoryLinks(members){return `<section class="mgu-directory-list" aria-label="Directory entries"><h2 id="meps-directory-entries">Directory entries</h2>${members.length?`<ul>${members.map(r=>`<li><a href="${esc(new URL(r.canonicalUrl).pathname)}">${esc(r.title)}</a>${r.description?`<p>${esc(r.description)}</p>`:''}</li>`).join('\n')}</ul>`:'<p>No validated direct entries in this preview.</p>'}</section>`;}
export function buildCatalog(articles,dates){return {schemaVersion:1,articles:[...articles].sort(byTitle).map(r=>({id:r.id,title:r.title,description:r.description??null,contentType:r.contentType??null,language:r.language??'en',tags:r.tags??[],hierarchy:r.classification.path,canonicalUrl:r.canonicalUrl,uploaded:dates[r.sourcePath].verifiedDates.uploaded,updated:dates[r.sourcePath].verifiedDates.updated}))};}
async function fingerprints(c){const files=[c.rendererPath,'tools/encyclopedia-publisher/templates/article.html','tools/encyclopedia-publisher/templates/directory.html','tools/encyclopedia-publisher/src/template.mjs','tools/encyclopedia-publisher/src/metadata.mjs','tools/encyclopedia-publisher/build.mjs','tools/encyclopedia-publisher/config.json','component/encyclopedia/article.css','tools/encyclopedia-publisher/src/render.mjs','tools/encyclopedia-publisher/src/presentation.mjs','tools/encyclopedia-publisher/src/collection.mjs'];const out={};for(const f of files)out[f]=sha256(await fs.readFile(await checkedPath(c.root,f)));return out;}
function err(p,e){return {path:p,code:e.code??'BUILD_FAILED',message:e.message};}
export async function prepareCollection(c,folder,prepareArticle,prepareDirectory,{fingerprint=()=>fingerprints(c)}={}){
  const old=await readState(c), register=await readDates(c), fp=await fingerprint();
  const dates={}, migration=[], dirs=[];
  const prepare=async input=>{const p=await prepareArticle(input,old.state.records[input.sourcePath],register.records[input.sourcePath]);return p;};
  const batch=await prepareBatch(c,folder,prepare,{allowEmpty:true});
  const errors=[...batch.errors];const articles=batch.plans.map(p=>p.record);
  // First render directory introductions to resolve real titles; do not synthesize missing index sources.
  for(const dir of batch.directories){try{const input=await directoryInput(c,dir);const legacy=await readOptional(c,dir+'/index.html');if(!input){migration.push({directory:dir,status:legacy?'legacy-index-protected':'missing-index-source',legacyHash:hash(legacy)});continue;}
    const draft=await prepareDirectory(input,[],old.state.records[input.sourcePath],register.records[input.sourcePath]);dirs.push({input,record:draft.record,legacyHash:hash(legacy)});
  }catch(e){errors.push(err(dir,e));}}
  const plans=[...batch.plans];
  for(const d of dirs){try{const members=directoryMembers(parent(d.input.sourcePath),articles,dirs.map(x=>x.record));const plan=await prepareDirectory(d.input,members,old.state.records[d.input.sourcePath],register.records[d.input.sourcePath]);check(plan.record.sourcePath===d.input.sourcePath&&plan.record.previewPath===d.input.previewPath&&plan.record.sourceHash===d.input.sourceHash,'BATCH_INVALID','Directory identity changed.');await preflight(c,plan.record);plan.membershipHash=sha256(json(members.map(r=>({id:r.id,title:r.title,description:r.description??null,canonicalUrl:r.canonicalUrl}))));plans.push(plan);migration.push({directory:parent(d.input.sourcePath),status:d.legacyHash?'comparison-required':'new-directory-candidate',legacyHash:d.legacyHash,previewPath:plan.record.previewPath});}catch(e){errors.push(err(d.input.sourcePath,e));}}
  if(!plans.length&&!errors.length)errors.push({path:folder,code:'BATCH_EMPTY',message:'No eligible articles or authored directory indexes.'});
  const records={...old.state.records},beforeHashes={};
  for(const p of plans){const r=p.record;try{const previous=old.state.records[r.sourcePath];dates[r.sourcePath]=reconcileDates(r,previous,register.records[r.sourcePath]);const existing=await readOptional(c,r.previewPath);beforeHashes[r.sourcePath]=hash(existing);if(previous&&existing)check(sha256(existing)===previous.outputHash,'OUTPUT_UNOWNED',`Preview changed outside collection state: ${r.previewPath}. Review and reconcile.`);records[r.sourcePath]={sourcePath:r.sourcePath,outputPath:r.outputPath,kind:r.kind??'article',id:r.id,sourceHash:r.sourceHash,editorialHash:r.editorialHash??r.sourceHash,membershipHash:p.membershipHash??null,outputHash:sha256(ownedHTML(p.html,r.sourcePath)),ownership:'preview',...dates[r.sourcePath],fingerprints:fp};}catch(e){errors.push(err(r.sourcePath,e));}}
  const total=plans.reduce((sum,p)=>sum+Buffer.byteLength(p.html),0);if(total>128*1024*1024)errors.push(err(folder,{code:'BATCH_LIMIT',message:'Collection exceeds 128 MiB.'}));
  // A global catalog must never be silently replaced by a partial subject catalog.
  let catalog=null,catalogOldHash=null;const global=batch.scope===c.sourceRoot;
  if(global&&!errors.length){catalog=json(buildCatalog(articles,dates));const bytes=await readOptional(c,`${c.previewRoot}/${catalogPath}`);catalogOldHash=hash(bytes);if(bytes&&old.state.catalog?.outputHash!==catalogOldHash)errors.push(err(catalogPath,{code:'OUTPUT_UNOWNED',message:'Catalog is unowned or externally modified.'}));}
  const catalogState=global&&catalog!==null?{outputPath:catalogPath,outputHash:sha256(catalog),stale:false,sources:Object.fromEntries(articles.map(r=>[r.sourcePath,r.sourceHash]))}:old.state.catalog?{...old.state.catalog,stale:true}:null;
  const next={schemaVersion:1,records:Object.fromEntries(Object.entries(records).sort(([a],[b])=>order(a,b))),catalog:catalogState};
  return {...batch,plans,errors,migration,global,catalog,catalogOldHash,manifest:json(next),beforeHashes,manifestOldHash:old.hash,registerHash:register.hash,fp,fingerprint,sourceList:batch.sources.map(r=>r.sourcePath),directoryList:dirs.map(d=>d.input.sourcePath)};
}
// All files are staged before promotion. Rollback restores earlier bytes on caught I/O failures;
// process termination/power loss still requires inspection and recovery (v0.6).
export async function commitCollection(c,batch){check(!batch.errors.length,'BATCH_INVALID','Collection validation failed; no writes.');return withWriteLock(c,async()=>{
  check(hash(await readOptional(c,manifestPath))===batch.manifestOldHash&&hash(await readOptional(c,datesPath))===batch.registerHash,'STATE_CHANGED','State or verified date register changed; rebuild.');
  check(json(await batch.fingerprint())===json(batch.fp),'SOURCE_CHANGED','Build dependencies changed; rebuild.');
  const scan=await scanFolder(batch.scope,c);check(!scan.errors.length&&json(scan.sources.map(r=>r.sourcePath))===json(batch.sourceList),'SOURCE_CHANGED','Collection membership changed; rebuild.');
  const dirs=[];for(const d of scan.directories)if(await directoryInput(c,d))dirs.push(d+'/index.md');check(json(dirs)===json(batch.directoryList),'SOURCE_CHANGED','Directory membership changed; rebuild.');
  const changes=[];
  for(const p of batch.plans){const r=p.record;check(sha256(await fs.readFile(await checkedPath(c.root,r.sourcePath)))===r.sourceHash,'SOURCE_CHANGED',`Source changed: ${r.sourcePath}`);await preflight(c,r);const before=await readOptional(c,r.previewPath);const old=JSON.parse(batch.manifest).records[r.sourcePath];check(old.outputHash===sha256(ownedHTML(p.html,r.sourcePath)),'BATCH_INVALID','Output hash mismatch.');check(hash(before)===batch.beforeHashes[r.sourcePath],'OUTPUT_UNOWNED',`Preview changed since validation: ${r.previewPath}`);changes.push({rel:r.previewPath,before,after:ownedHTML(p.html,r.sourcePath)});}
  if(batch.catalog!==null){const rel=`${c.previewRoot}/${catalogPath}`,before=await readOptional(c,rel);check(hash(before)===batch.catalogOldHash,'OUTPUT_UNOWNED','Catalog changed after validation.');changes.push({rel,before,after:batch.catalog});}
  changes.push({rel:manifestPath,before:await readOptional(c,manifestPath),after:batch.manifest});
  const staged=[],promoted=[],recovery=new Set();try{
    for(const change of changes){const dest=await checkedPath(c.root,change.rel,{missing:true});await fs.mkdir(path.dirname(dest),{recursive:true});await checkedPath(c.root,change.rel,{missing:true});const dir=await fs.mkdtemp(path.join(path.dirname(dest),'.meps-collection-'));const item={...change,dest,dir,temp:path.join(dir,'new'),backup:path.join(dir,'old')};staged.push(item);await fs.writeFile(item.temp,item.after,{flag:'wx'});if(item.before!==null)await fs.writeFile(item.backup,item.before,{flag:'wx'});}
    for(const item of staged){check(hash(await readOptional(c,item.rel))===hash(item.before),'OUTPUT_UNOWNED',`Output changed: ${item.rel}`);await fs.rename(item.temp,item.dest);promoted.push(item);}
  }catch(e){for(const item of promoted.reverse()){try{if(item.before===null)await fs.unlink(item.dest);else await fs.rename(item.backup,item.dest);}catch(x){recovery.add(item.dir);}}if(recovery.size)throw new Error(`${e.message}; rollback incomplete. Recover from ${[...recovery].join(', ')}`);throw e;
  }finally{for(const item of staged){if(!recovery.has(item.dir))await fs.rm(item.dir,{recursive:true,force:true});}}
  return {written:changes.length};
});}
export async function collectionRoutes(c,scan){const routes=[];for(const dir of scan.directories){const input=await directoryInput(c,dir);if(!input)continue;const bytes=await readOptional(c,input.previewPath);if(!bytes)continue;verifyOwned(decodeUTF8(bytes),input.sourcePath);routes.push(input);}return routes;}
