// v0.8.0 validation of concrete metadata contradictions and Encyclopedia HTML links.
// The approved editorial schema is not bundled; missing fields remain review warnings.
import fs from 'node:fs/promises';
import {checkedPath,articlePaths} from './paths.mjs';
import {verifyOwned} from './output.mjs';

const decodeEntities=s=>s.replace(/&(#(?:x[\da-f]+|\d+)|amp|quot|apos|lt|gt);/gi,(_,e)=>{
  if(e[0]==='#'){const n=e[1].toLowerCase()==='x'?parseInt(e.slice(2),16):parseInt(e.slice(1),10);return n>0&&n<=0x10ffff?String.fromCodePoint(n):'\ufffd';}
  return {amp:'&',quot:'"',apos:"'",lt:'<',gt:'>'}[e.toLowerCase()];
});
function attrs(raw){const out={};for(const m of raw.matchAll(/([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g))out[m[1].toLowerCase()]=decodeEntities(m[2]??m[3]??m[4]);return out;}
export function htmlLinks(html){const links=[],ids=new Set();const visible=html.replace(/<!--[\s\S]*?-->/g,'').replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,'');for(const m of visible.matchAll(/<([a-z][\w:-]*)(\s[^<>]*?)?\s*\/?>/gi)){
  const a=attrs(m[2]??'');if(a.id)ids.add(a.id);if(m[1].toLowerCase()==='a'&&a.href!==undefined)links.push(a.href);
}return {links,ids};}
const result=(source,code,severity,message,href)=>({...{source,code,severity,message},...(href?{href}:{} )});
export function validateMetadata(raw,record,body=''){const source=record.sourcePath,issues=[];
  if(!Object.keys(raw).length)issues.push(result(source,'METADATA_LEGACY','warning','No front matter; editorial fields are not certified.'));
  else{
    for(const key of ['title','description','type'])if(!Object.hasOwn(raw,key))issues.push(result(source,'METADATA_MISSING','warning',`No ${key} in front matter.`));
    const normalizedTitle=x=>x.replace(/[“”]/g,'"').replace(/[‘’]/g,"'").replace(/\s+/g,' ').trim();
    if(raw.title&&record.title&&normalizedTitle(raw.title)!==normalizedTitle(record.title))issues.push(result(source,'METADATA_TITLE_CONFLICT','error','Front matter title differs from rendered title.'));
    const heading=/^#\s+(.+?)\s*#*\s*$/m.exec(body)?.[1];
    if(raw.title&&heading&&normalizedTitle(raw.title)!==normalizedTitle(heading))issues.push(result(source,'METADATA_HEADING_REVIEW','warning','Front matter title and the first H1 differ; review the intended display title.'));
    if(source.includes('/biographies/')&&raw.type&&raw.type!=='biography')issues.push(result(source,'METADATA_TYPE_CONFLICT','error','Biography path declares a different type.'));
    if(Array.isArray(raw.tags)&&new Set(raw.tags.map(x=>String(x).trim().toLowerCase())).size!==raw.tags.length)issues.push(result(source,'METADATA_TAG_DUPLICATE','warning','Tags contain duplicates after case normalization.'));
  }return issues;
}
async function file(c,rel){const p=await checkedPath(c.root,rel,{missing:true});try{const st=await fs.lstat(p);if(!st.isFile()||st.isSymbolicLink())throw Object.assign(new Error(`Not a regular file: ${rel}`),{code:'LINK_TARGET_INVALID'});return await fs.readFile(p,'utf8');}catch(e){if(e.code==='ENOENT')return null;throw e;}}
function route(c,url){if(url.origin!==c.siteOrigin||url.search||!url.pathname.startsWith('/'+c.sourceRoot+'/'))return null;
  let rel;try{rel=decodeURIComponent(url.pathname.slice(1));}catch{throw Object.assign(new Error('Invalid percent encoding.'),{code:'LINK_TARGET_INVALID'});}
  if(/[\\\x00-\x1f]/.test(rel)||rel.split('/').some(x=>x==='.'||x==='..'||!x)){
    // A final slash is the directory index route, not an empty internal segment.
    if(!(rel.endsWith('/')&&rel.slice(0,-1).split('/').every(x=>x&&x!=='.'&&x!=='..')))
      throw Object.assign(new Error('Invalid linked path.'),{code:'LINK_TARGET_INVALID'});
  }
  if(/%2f|%5c/i.test(url.pathname))throw Object.assign(new Error('Encoded path separator.'),{code:'LINK_TARGET_INVALID'});
  if(rel.endsWith('.md'))throw Object.assign(new Error('Published link still points to Markdown.'),{code:'LINK_TO_SOURCE'});
  if(!rel.endsWith('/')&&/\.[a-z0-9]+$/i.test(rel)&&!rel.endsWith('.html'))return null;
  const html=rel.endsWith('/')?rel+'index.html':rel.endsWith('.html')?rel:rel+'.html';
  const source=html.replace(/\.html$/,'.md');
  return {html,source,fragment:url.hash?decodeURIComponent(url.hash.slice(1)):null};
}
export async function validateCollectionPlan(c,plan,parseSource){
  const issues=[],byOutput=new Map(plan.plans.map(p=>[p.record.outputPath,p]));
  const content=new Map();
  async function published(record){const out=record.record.outputPath;if(content.has(out))return content.get(out);
    const html=record.reused?await file(c,record.record.previewPath):record.html;
    if(record.reused&&html!==null)verifyOwned(html,record.record.sourcePath);
    const parsed=html===null?null:htmlLinks(html);content.set(out,parsed);return parsed;
  }
  for(const p of plan.plans){
    const source=p.record.sourcePath;
    try{const parsed=parseSource(await file(c,source));issues.push(...validateMetadata(parsed.rawMetadata,p.record,parsed.body));}catch(e){issues.push(result(source,e.code??'METADATA_INVALID','error',e.message));}
    let page;try{page=await published(p);}catch(e){issues.push(result(source,e.code??'LINK_INVALID','error',e.message));continue;}
    if(!page){issues.push(result(source,'PREVIEW_MISSING','error','Validated preview could not be read.'));continue;}
    for(const href of new Set(page.links)){
      let u,target;try{u=new URL(href,p.record.canonicalUrl);target=route(c,u);}catch(e){issues.push(result(source,e.code??'LINK_INVALID','error',e.message,href));continue;}
      if(!target)continue;
      try{
        const planned=byOutput.get(target.html);
        let dest=planned?await published(planned):null;
        if(!dest){const authored=await file(c,target.html);if(authored!==null)dest=htmlLinks(authored);}
        if(!dest){const preview=await file(c,`${c.previewRoot}/${target.html}`);if(preview!==null){verifyOwned(preview,target.source);dest=htmlLinks(preview);}}
        if(!dest){const md=await file(c,target.source);let validSource=true;if(md!==null&&!target.source.endsWith('/index.md'))try{articlePaths(target.source,c);}catch{validSource=false;}
          issues.push(result(source,md===null?'LINK_TARGET_MISSING':validSource?'LINK_TARGET_UNBUILT':'LINK_TARGET_INELIGIBLE',md===null||!validSource?'error':'warning',md===null?'Encyclopedia target does not exist.':validSource?'Target Markdown exists but no HTML preview or authored HTML was found.':'Linked Markdown is ineligible for publication and has no authored HTML.',href));continue;}
        if(target.fragment&&!dest.ids.has(target.fragment))issues.push(result(source,'LINK_ANCHOR_MISSING','error',`Fragment #${target.fragment} is absent from the target HTML.`,href));
      }catch(e){issues.push(result(source,e.code??'LINK_INVALID','error',e.message,href));}
    }
  }
  return {schemaVersion:1,scope:plan.scope,checked:plan.plans.length,errors:issues.filter(x=>x.severity==='error').length,warnings:issues.filter(x=>x.severity==='warning').length,findings:issues};
}
