// MEPS-specific presentation: no mutation of the authoritative Markdown.
import path from 'node:path';
import {createHash} from 'node:crypto';
import {articlePaths} from './paths.mjs';
export const getAttr=(n,k)=>n.attrs?.find(a=>a.name===k)?.value;
export function setAttr(n,k,v){n.attrs??=[];const a=n.attrs.find(a=>a.name===k);if(a)a.value=String(v);else n.attrs.push({name:k,value:String(v)});}
export const content=n=>n.nodeName==='#text'?n.value:(n.childNodes??[]).map(content).join('');
const htmlNS='http://www.w3.org/1999/xhtml';
export const txt=(value,parentNode)=>({nodeName:'#text',value,parentNode});
export function element(tag,attrs={},children=[]){const n={nodeName:tag,tagName:tag,namespaceURI:htmlNS,attrs:Object.entries(attrs).map(([name,value])=>({name,value:String(value)})),childNodes:children,parentNode:null};for(const c of children)c.parentNode=n;return n;}
export function walkTree(n,fn){fn(n);for(const c of [...(n.childNodes??[])])walkTree(c,fn);}
export function sectionId(text){
  const clean=text.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/^\s*\d+(?:\.\d+)*[.)]\s+/,'').replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-+|-+$/g,'');
  return 'section-'+(clean||createHash('sha256').update(text).digest('hex').slice(0,16));
}
export function assignSectionIds(headings){
  const used=new Set();
  for(const h of headings.filter(h=>h.level>1)){
    const base=sectionId(h.text);let id=base,i=2;
    while(used.has(id))id=`${base}-${i++}`;
    used.add(id);h.id=id;setAttr(h.node,'id',id);
  }
}
// Resolve explicitly authored links to eligible Markdown articles, not guessed titles.
export function crossReference(href,record){
  const match=/^([^?#]+\.md)(#[^?]*)?$/.exec(href);
  if(!match||/^[a-z][a-z0-9+.-]*:/i.test(href)||href.startsWith('//'))return null;
  if(!record.sourcePath)return null;
  const target=match[1].startsWith('/')?path.posix.normalize(match[1]).slice(1):path.posix.join(path.posix.dirname(record.sourcePath),match[1]);
  if(!target.startsWith('library/encyclopedia/'))return null;
  if(target.endsWith('/index.md')){try{articlePaths(target.replace(/index\.md$/,'meps-probe.md'),{sourceRoot:'library/encyclopedia',previewRoot:'.mgu-build/encyclopedia/preview',siteOrigin:'https://maloneuniversity.org'});return '/'+target.slice(0,-8)+(match[2]??'');}catch{return null;}}
  try{const p=articlePaths(target,{sourceRoot:'library/encyclopedia',previewRoot:'.mgu-build/encyclopedia/preview',siteOrigin:'https://maloneuniversity.org'});return '/'+p.outputPath.slice(0,-5)+(match[2]??'');}catch{return null;}
}
// A title on a standalone Markdown image is its authored caption. Inline images remain inline.
export function figureImages(fragment){
  walkTree(fragment,n=>{
    if(n.tagName!=='p')return;
    const visible=n.childNodes.filter(c=>c.nodeName!=='#text'||c.value.trim());
    if(visible.length!==1||visible[0].tagName!=='img')return;
    const img=visible[0], caption=getAttr(img,'title');
    if(caption)img.attrs=img.attrs.filter(a=>a.name!=='title');
    const fig=element('figure',{class:'mgu-article-figure'},[img,...(caption?[element('figcaption',{},[txt(caption)])]:[])]);
    const parent=n.parentNode;fig.parentNode=parent;parent.childNodes[parent.childNodes.indexOf(n)]=fig;
  });
}
// Remove only a navigation-only, top-level authored Contents section. The sidebar
// is the sole published article TOC; ordinary prose and unrelated lists survive.
export function removeBodyContents(fragment){
  const removed=new Set();
  const children=fragment.childNodes??[];
  const heading=n=>/^h[2-6]$/.test(n.tagName??'');
  const blank=n=>n.nodeName==='#text'&&!n.value.trim();
  const localLink=n=>n.tagName==='a'&&/^#[^\s]+$/.test(getAttr(n,'href')??'');
  const navItem=n=>{
    let links=0;
    const valid=c=>{
      if(blank(c))return true;
      if(localLink(c)){links++;return true;}
      if(['p','ol','ul','li'].includes(c.tagName))return (c.childNodes??[]).every(valid);
      return false;
    };
    return valid(n)&&links>0;
  };
  for(let i=0;i<children.length;i++){
    const n=children[i];
    if(!heading(n)||!/^(?:contents|table of contents)$/i.test(content(n).trim()))continue;
    let end=i+1;while(end<children.length&&!heading(children[end]))end++;
    const body=children.slice(i+1,end).filter(c=>!blank(c));
    if(!body.length||!body.every(c=>['ol','ul','p'].includes(c.tagName)&&navItem(c)))continue;
    removed.add(n);children.splice(i,end-i);i--;
  }
  return removed;
}
const citationPattern=/\[(\d{1,5}(?:\s*[-–—,;]\s*\d{1,5})*)\]/g;
function citedNumbers(label){
  const out=new Set();
  for(const part of label.split(/[,;]/)){
    const m=/^\s*(\d+)\s*(?:[-–—]\s*(\d+)\s*)?$/.exec(part);if(!m)return null;
    const first=Number(m[1]),last=Number(m[2]??m[1]);if(first<1||last<first||last-first>100)return null;
    for(let i=first;i<=last;i++)out.add(i);
  }return [...out];
}
// Numbered lists and explicitly bracket-numbered reference entries establish targets.
// Preserve citation punctuation, link each printed number, and leave unresolved groups untouched.
export function linkCitations(fragment){
  const children=fragment.childNodes??[];
  const index=children.findIndex(n=>/^h[2-6]$/.test(n.tagName??'')&&/^(?:\d+(?:\.\d+)*[.)]\s+)?(?:references(?: and further reading)?|sources(?: and references)?|bibliography)$/i.test(content(n).trim()));
  if(index<0)return [];
  const level=Number(children[index].tagName[1]);let end=children.length;
  for(let i=index+1;i<children.length;i++)if(/^h[2-6]$/.test(children[i].tagName??'')&&Number(children[i].tagName[1])<=level){end=i;break;}
  const candidates=new Map();
  const explicit=n=>/^\s*\[(\d{1,5})\]\s+(?=\S)/.exec(content(n));
  const add=(n,number)=>{
    if(!Number.isSafeInteger(number)||number<1||number>99999)return;
    if(!candidates.has(number))candidates.set(number,[]);
    candidates.get(number).push(n);
  };
  for(const n of children.slice(index+1,end)){
    if(n.tagName==='ol'||n.tagName==='ul'){
      let number=Number(getAttr(n,'start')??1);
      for(const li of n.childNodes.filter(c=>c.tagName==='li')){
        const match=explicit(li);
        if(match)add(li,Number(match[1]));else if(n.tagName==='ol')add(li,number);
        number++;
      }
    }else if(n.tagName==='p'){
      const match=explicit(n);if(match)add(n,Number(match[1]));
    }
  }
  const refs=new Set(), diagnostics=[];
  for(const [number,nodes] of candidates){
    if(nodes.length!==1){diagnostics.push({severity:'warning',code:'REFERENCE_AMBIGUOUS',message:`Duplicate reference number ${number}; citation not linked.`});continue;}
    setAttr(nodes[0],'id',`meps-ref-${number}`);refs.add(number);
  }
  const missing=new Set();
  const skip=new Set(['a','pre','code','math','script','style','h1','h2','h3','h4','h5','h6']);
  const visit=n=>{
    if(skip.has(n.tagName)||n.namespaceURI&&n.namespaceURI!==htmlNS||getAttr(n,'class')?.split(/\s+/).includes('mgu-math'))return;
    for(const c of [...(n.childNodes??[])]){
      if(c.nodeName!=='#text'){visit(c);continue;}
      const parts=[];let cursor=0;let changed=false;
      for(const m of c.value.matchAll(citationPattern)){
        const numbers=citedNumbers(m[1]);if(!numbers||!numbers.every(x=>refs.has(x))){missing.add(m[0]);continue;}
        changed=true;parts.push(txt(c.value.slice(cursor,m.index)));
        if(/^\d+$/.test(m[1])){
          parts.push(element('a',{class:'mgu-citation',href:`#meps-ref-${numbers[0]}`,'aria-label':`Reference ${numbers[0]}`},[txt(m[0])]));
          cursor=m.index+m[0].length;continue;
        }
        parts.push(txt('['));let offset=0;
        for(const digit of m[1].matchAll(/\d+/g)){
          parts.push(txt(m[1].slice(offset,digit.index)),element('a',{class:'mgu-citation',href:`#meps-ref-${Number(digit[0])}`,'aria-label':`Reference ${Number(digit[0])}`},[txt(digit[0])]));offset=digit.index+digit[0].length;
        }
        parts.push(txt(m[1].slice(offset)+']'));cursor=m.index+m[0].length;
      }
      if(changed){parts.push(txt(c.value.slice(cursor)));for(const p of parts)p.parentNode=n;n.childNodes.splice(n.childNodes.indexOf(c),1,...parts);}
    }
  };
  for(const n of children.slice(0,index))visit(n);
  return [...diagnostics,...[...missing].map(label=>({severity:'warning',code:'REFERENCE_UNRESOLVED',message:`Citation ${label} does not match a unique numbered reference; retained as text.`}))];
}
