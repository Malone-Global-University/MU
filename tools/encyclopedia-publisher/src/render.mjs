import {parseFragment,serialize} from 'parse5';
import {pathToFileURL} from 'node:url';
import {assignSectionIds,crossReference,figureImages,linkCitations,removeBodyContents,setAttr} from './presentation.mjs';
import {verifyRenderer} from './config.mjs';
import {requireCondition as check, warning} from './errors.mjs';
export const escapeHTML = s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function walk(node,fn){fn(node);for(const child of node.childNodes??[])walk(child,fn);}
export function attr(node,name){return node.attrs?.find(a=>a.name===name)?.value;}
export function textContent(node){if(node.nodeName==='#text')return node.value;if(node.tagName==='math'){let tex;walk(node,n=>{if(n.tagName==='annotation'&&attr(n,'encoding')==='application/x-tex')tex=(n.childNodes??[]).map(textContent).join('');});if(tex!==undefined)return tex;}return (node.childNodes??[]).map(textContent).join('');}
export function safeHref(value){return typeof value==='string' && value.length>0 && !/[\x00-\x20\x7f\\]/.test(value) && !value.startsWith('//') && (!/^[a-z][a-z0-9+.-]*:/i.test(value)||/^(https?:|mailto:)/i.test(value));}
export function inspectMarkdown(body, renderer) {
  try{
    const diagnostics=renderer.inspectMarkdown(body,{features:{presentation:true}});
    return Array.isArray(diagnostics)?diagnostics.map(d=>({...d,severity:'warning'})):[warning('INSPECTION_UNAVAILABLE','Renderer did not provide diagnostics.')];
  }catch(e){return [warning('INSPECTION_UNAVAILABLE',`Optional inspection failed: ${e.message}`)];}
}
export async function loadRenderer(c){
  const file=await verifyRenderer(c);
  const r=await import(pathToFileURL(file).href);
  check(r.RENDERER_NAME===c.rendererName && r.RENDERER_VERSION===c.rendererVersion && typeof r.renderMarkdown==='function' && typeof r.inspectMarkdown==='function' && typeof r.safeImage==='function' && r.MAX_SOURCE_LENGTH===200000,'RENDERER_MISMATCH','Unexpected renderer exports or source limit.');
  return r;
}
export function renderArticle(record,renderer,{diagnostics=false}={}){
  check(record.body.length<=renderer.MAX_SOURCE_LENGTH,'SOURCE_LIMIT','Markdown body exceeds renderer limit.');
  const inspection=diagnostics?inspectMarkdown(record.body,renderer):[];
  const result=renderer.renderMarkdown(record.body,{inertLinks:false,outline:true,headingIds:true,features:{presentation:true}});
  check(result&&typeof result.html==='string'&&Array.isArray(result.outline)&&Array.isArray(result.diagnostics),'RENDER_FAILED','Unexpected renderer output contract.');
  check(!result.diagnostics.some(d=>d.severity==='error'),'RENDER_FAILED',JSON.stringify(result.diagnostics));
  const fragment=parseFragment(result.html);
  const headings=[];const ids=new Set();
  walk(fragment,n=>{
    if(n.tagName){
      check(!['script','iframe','object','embed','form','base','meta','link','style','svg','audio','video'].includes(n.tagName),'HTML_INVALID',`Unexpected renderer element: ${n.tagName}`);
      for(const a of n.attrs??[]){check(!/^on/i.test(a.name)&&a.name!=='srcdoc','HTML_INVALID','Unexpected executable attribute.');if(['href','src','xlink:href'].includes(a.name))check(safeHref(a.value),'UNSAFE_LINK','Unsafe rendered link.');}
      if(n.tagName==='img')check(renderer.safeImage(attr(n,'src'))&&attr(n,'alt')?.trim(),'UNSAFE_IMAGE','Invalid rendered image.');
      if(n.tagName==='a'){const href=attr(n,'href');const target=crossReference(href,record);if(target)setAttr(n,'href',target);}
      const id=attr(n,'id');if(id){check(!ids.has(id),'HTML_INVALID',`Duplicate fragment ID: ${id}`);ids.add(id);}
      if(/^h[1-6]$/.test(n.tagName))headings.push({node:n,level:Number(n.tagName[1]),id,text:textContent(n).trim()});
    }
  });
  const h1=headings.filter(h=>h.level===1);
  const first=fragment.childNodes.find(n=>n.tagName||n.nodeName==='#text'&&n.value.trim());
  const stem=record.kind==='directory'&&record.id==='/'?'Encyclopedia':(record.id?.split('/').at(-1)||record.sourcePath?.split('/').at(-1)?.replace(/\.md$/,'')||'Article');
  const defaultTitle=stem.replace(/[-_]+/g,' ').replace(/\b\p{L}/gu,c=>c.toUpperCase());
  const title=record.title||h1[0]?.text||headings[0]?.text||defaultTitle;
  const normalizeTitleQuotes=value=>value.replace(/[\u201C\u201D]/g,'"').replace(/[\u2018\u2019]/g,"'").trim();
  const titleHeading=h1.find(h=>h.node===first&&normalizeTitleQuotes(h.text)===normalizeTitleQuotes(title));
  // Use the first matching leading H1 in the hero. Other H1 elements remain visible as H2.
  for(const h of h1)if(h!==titleHeading){h.level=2;h.node.nodeName='h2';h.node.tagName='h2';}

  let toc=headings.filter(h=>h.level>1);
  for(const h of headings)if(!h.text)h.text='Untitled section';
  assignSectionIds(headings);
  const removed=record.kind==='directory'?new Set():removeBodyContents(fragment);
  toc=toc.filter(h=>!removed.has(h.node));
  // Move the validated leading title to the shared hero, preserving its anchor.
  // The article body must not repeat the H1. No source Markdown is rewritten.
  const titleId=titleHeading?.id;
  if(titleHeading) fragment.childNodes.splice(fragment.childNodes.indexOf(titleHeading.node),1);
  // Label an unheaded opening prose block in the generated article only.
  // Preserve all renderer-generated section anchors and any authored opening heading.
  const opening=fragment.childNodes.find(n=>n.tagName||n.nodeName==='#text'&&n.value.trim());
  if(record.kind!=='directory' && opening?.tagName==='p' && opening.childNodes.some(n=>n.nodeName==='#text'&&n.value.trim()||n.tagName&&n.tagName!=='img')) {
    let id='mgu-overview', suffix=2;
    while(ids.has(id))id=`mgu-overview-${suffix++}`;
    const overview=parseFragment(`<h2 id="${id}">Overview</h2>`).childNodes[0];
    overview.parentNode=fragment;
    fragment.childNodes.splice(fragment.childNodes.indexOf(opening),0,overview);
    toc.unshift({node:overview,level:2,id,text:'Overview'});
  }
  figureImages(fragment);
  const referenceDiagnostics=linkCitations(fragment);
  const finalIds=new Set([titleId,'top']);walk(fragment,n=>{const id=attr(n,'id');if(id)finalIds.add(id);});
  const broken=new Set();walk(fragment,n=>{const href=attr(n,'href');if(n.tagName==='a'&&href?.startsWith('#')&&href.length>1){let id=href.slice(1);try{id=decodeURIComponent(id);}catch{}if(!finalIds.has(id))broken.add(href);}});
  const anchorDiagnostics=[...broken].map(h=>warning('ANCHOR_UNRESOLVED',`Local anchor ${h} not found.`));
  const images=[];walk(fragment,n=>{if(n.tagName==='img')images.push(attr(n,'src'));});
  const html=serialize(fragment);
  return {record:{...record,title},titleId,html,images:[...new Set(images)],toc:toc.map(({level,id,text})=>({level,id,text})),diagnostics:[...result.diagnostics,...(diagnostics?[...inspection,...referenceDiagnostics,...anchorDiagnostics,...(h1.length>1?[warning('HEADING_NORMALIZED','Additional H1 headings displayed as H2 in the generated page.')]:[]),...(!record.title?[warning('TITLE_DERIVED','Display title derived from a heading or source filename.')]:[])]:[])]};
}
