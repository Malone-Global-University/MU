// Explicit production promotion. Preview files and their ownership markers remain private.
import fs from 'node:fs/promises';
import {sha256} from './config.mjs';
import {checkedPath} from './paths.mjs';
import {verifyOwned} from './output.mjs';
import {decodeUTF8} from './discover.mjs';
import {productionPath,publicationStatePath} from './publication-paths.mjs';
import {requireCondition as check} from './errors.mjs';
const hash=b=>b===null?null:sha256(b);
const json=o=>JSON.stringify(o,null,2)+'\n';
const robots='<meta name="robots" content="noindex, nofollow">';
async function read(c,rel){const p=await checkedPath(c.root,rel,{missing:true});try{const s=await fs.lstat(p);check(s.isFile()&&!s.isSymbolicLink(),'OUTPUT_COLLISION',`Not a regular file: ${rel}`);return await fs.readFile(p);}catch(e){if(e.code==='ENOENT')return null;throw e;}}
async function state(c){
  const bytes=await read(c,publicationStatePath);let data;
  try{data=bytes===null?{schemaVersion:1,records:{}}:JSON.parse(decodeUTF8(bytes));}catch(e){check(false,'STATE_INVALID',`Invalid production manifest: ${e.message}`);}
  check(data?.schemaVersion===1&&data.records&&typeof data.records==='object'&&!Array.isArray(data.records),'STATE_INVALID','Invalid production manifest.');
  for(const [source,r] of Object.entries(data.records))check(r&&r.outputPath===productionPath(source,c)&&/^[A-F0-9]{64}$/.test(r.outputHash)&&/^[A-F0-9]{64}$/.test(r.sourceHash),'STATE_INVALID',`Invalid production record: ${source}`);
  return {bytes,data};
}
export function productionHTML(html){
  const headEnd=html.indexOf('</head>');const headStart=html.indexOf('<head>');
  check(html.startsWith('<!DOCTYPE html>\n')&&headStart>=0&&headEnd>headStart&&!html.startsWith('<!DOCTYPE html>\n<!-- MEPS-PREVIEW-1 '),'PUBLICATION_INVALID','Expected validated, unmarked preview HTML.');
  const head=html.slice(headStart,headEnd);
  check(head.split(robots).length===2,'PUBLICATION_INVALID','Expected exactly one preview robots directive in the head.');
  return html.slice(0,headStart)+head.replace(robots,'<meta name="robots" content="index, follow">')+html.slice(headEnd);
}
export async function preparePublication(c,batch,{replaceExisting=false}={}){
  check(!batch.errors.length,'BATCH_INVALID','Build failed; no production plan.');
  const old=await state(c),records={...old.data.records},entries=[],seen=new Set();
  const nextPreview=JSON.parse(batch.manifest);
  let total=0;
  for(const p of batch.plans){
    const r=p.record,rel=productionPath(r.sourcePath,c);
    check(r.outputPath===rel&&r.previewPath===`${c.previewRoot}/${rel}`&&!seen.has(rel.toLowerCase()),'OUTPUT_COLLISION',`Invalid or duplicate production route: ${rel}`);seen.add(rel.toLowerCase());
    let html=p.html;
    if(p.reused){const bytes=await read(c,r.previewPath);check(bytes!==null&&sha256(bytes)===nextPreview.records[r.sourcePath].outputHash,'OUTPUT_UNOWNED',`Cached preview changed: ${r.previewPath}`);const text=decodeUTF8(bytes);verifyOwned(text,r.sourcePath);html='<!DOCTYPE html>\n'+text.slice(text.indexOf('\n', '<!DOCTYPE html>\n'.length)+1);}
    const after=Buffer.from(productionHTML(html));
    const before=await read(c,rel),beforeHash=hash(before),afterHash=sha256(after),prior=records[r.sourcePath];
    if(prior&&before!==null)check(beforeHash===prior.outputHash,'PRODUCTION_CONFLICT',`Managed production HTML was edited outside MEPS: ${rel}. Preserve/reconcile the edit before publishing.`);
    let action;
    if(before!==null&&!prior&&!replaceExisting)action='protected';
    else if(beforeHash===afterHash)action=prior?'unchanged':'adopted';
    else action=before===null?'created':prior?'updated':'replaced';
    entries.push({source:r.sourcePath,rel,action,beforeHash,afterHash,after: ['created','updated','replaced'].includes(action)?after:null});
    if(action!=='protected')records[r.sourcePath]={outputPath:rel,outputHash:afterHash,sourceHash:r.sourceHash};
    total+=(before?.length??0)+after.length;check(total<=256*1024*1024,'BATCH_LIMIT','Production plan exceeds 256 MiB. Select a smaller folder.');
  }
  const manifest=Buffer.from(json({schemaVersion:1,records:Object.fromEntries(Object.entries(records).sort(([a],[b])=>a<b?-1:a>b?1:0))}));
  return {entries,stateHash:hash(old.bytes),manifest};
}
// Called under the existing shared write lock, after preview/source/dependency checks.
export async function publicationChanges(c,plan){
  const old=await state(c);check(hash(old.bytes)===plan.stateHash,'STATE_CHANGED','Production manifest changed; rerun.');
  const changes=[];
  for(const e of plan.entries){
    const before=await read(c,e.rel);check(hash(before)===e.beforeHash,'PRODUCTION_CONFLICT',`Production destination changed since planning: ${e.rel}`);
    if(e.after!==null){check(sha256(e.after)===e.afterHash,'PUBLICATION_INVALID','Production plan bytes changed.');changes.push({rel:e.rel,before,after:e.after});}
  }
  if(plan.entries.some(e=>e.action!=='protected')&&hash(old.bytes)!==sha256(plan.manifest))changes.push({rel:publicationStatePath,before:old.bytes,after:plan.manifest});
  return changes;
}
export function reportPublication(plan){
  const counts={created:0,updated:0,replaced:0,adopted:0,unchanged:0,protected:0};
  for(const e of plan.entries){counts[e.action]++;console.log(`PRODUCTION ${e.action.toUpperCase()} ${e.rel}`);}
  console.log(`Production: ${Object.entries(counts).map(([k,v])=>`${v} ${k}`).join(', ')}. No production deletions.`);
  if(counts.protected)console.log('Existing unmanaged HTML retained. Use --replace-existing only for a reviewed scope if replacement is intended.');
  return counts;
}
