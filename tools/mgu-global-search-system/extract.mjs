// Extract only main/article content from an HTML5 tree (parse5).
const attr=(n,k)=>n?.attrs?.find(a=>a.name===k)?.value;
const tag=n=>n?.tagName;
const children=n=>n?.childNodes??[];
const skip=n=>['script','style','head','noscript','template','nav','aside','header','footer','form','button','svg','iframe'].includes(tag(n))||attr(n,'hidden')!==undefined||attr(n,'aria-hidden')==='true'||attr(n,'data-search-ignore')!==undefined||attr(n,'data-pagefind-ignore')!==undefined||/(?:^|\s)(?:mgu-toc|mgu-directory-list|breadcrumb|bottom-nav)(?:\s|$)/.test(attr(n,'class')??'')||/^(header|footer|bottom-nav)-placeholder$/.test(attr(n,'id')??'');
const norm=s=>s.replace(/\s+/gu,' ').trim();
function find(n,p){if(p(n))return n;for(const c of children(n)){const f=find(c,p);if(f)return f;}}
function all(n,p,out=[]){if(p(n))out.push(n);for(const c of children(n))all(c,p,out);return out;}
const raw=n=>n?.nodeName==='#text'?n.value:skip(n)?'':children(n).map(raw).join(['p','div','li','tr','td','th','section','br','h1','h2','h3','h4','h5','h6','pre'].includes(tag(n))?' ':'');
export const cleanPath=p=>p;
export const hasPreviewMarker=tree=>!!find(tree,n=>n.nodeName==='#comment'&&/^\s*MEPS-PREVIEW-1\b/.test(n.data??''));
export function classifications(url,extra=[]){const p=url.toLowerCase().split('/').filter(Boolean);const s=new Set();if(p[0]==='department'||p[0]==='departments')s.add('Department');if(p[0]==='library')s.add('Library');if(p.some(x=>x==='lesson'||x==='lessons'))s.add('Lessons');if(p.some(x=>x==='dictionary'||x==='dictionaries'))s.add('Dictionary');if(p[0]==='orientation')s.add('Orientation');if(p[0]==='community')s.add('Community');if(p[0]==='news')s.add('News');if(p.includes('encyclopedia'))s.add('Encyclopedia');if(p.some(x=>x==='textbook'||x==='textbooks'))s.add('Textbooks');if(p.includes('mgu-public-records'))s.add('Public Records');for(const x of extra)if(['Department','Library','Lessons','Dictionary','Orientation','Community','News','Encyclopedia','Textbooks','Public Records'].includes(x))s.add(x);return [...s].sort();}
export function extractPage(tree,url,{preview=false,origin='https://maloneuniversity.org'}={}){
  const meta=all(tree,n=>tag(n)==='meta');const robots=meta.filter(n=>['robots','googlebot','bingbot'].includes((attr(n,'name')??'').toLowerCase())).map(n=>attr(n,'content')??'').join(',');
  if(!preview&&/\b(?:noindex|none)\b/i.test(robots))return {excluded:'noindex',robots:robots.slice(0,500)};
  if(meta.some(n=>(attr(n,'http-equiv')??'').toLowerCase()==='refresh'))return {excluded:'redirect'};
  const canonical=find(tree,n=>tag(n)==='link'&&(attr(n,'rel')??'').toLowerCase().split(/\s+/).includes('canonical'));
  if(canonical){try{const u=new URL(attr(canonical,'href'),new URL(url,origin));if(u.origin!==origin||![url, ...(url.endsWith('/index.html')?[url.slice(0,-10)]:[url.replace(/\.html$/,'')])].includes(u.pathname))return {excluded:'canonical alias',canonical:u.href.slice(0,500)};}catch{return {excluded:'invalid canonical',canonical:(attr(canonical,'href')??'').slice(0,500)};}}
  const article=find(tree,n=>tag(n)==='article'&&(attr(n,'class')??'').split(/\s+/).includes('mgu-encyclopedia-article'));const main=article??find(tree,n=>attr(n,'data-pagefind-body')!==undefined)??find(tree,n=>tag(n)==='main'||attr(n,'role')==='main')??find(tree,n=>tag(n)==='article')??find(tree,n=>attr(n,'id')==='main-content')??find(tree,n=>tag(n)==='body');if(!main)return {excluded:'no main-content region'};
  const h1=find(main,n=>tag(n)==='h1'&&norm(raw(n)))??find(tree,n=>tag(n)==='h1'&&norm(raw(n)));const title=norm(raw(h1??{}))||norm(raw(find(tree,n=>tag(n)==='title'&&norm(raw(n)))??{}))||norm(meta.find(n=>['og:title','twitter:title'].includes((attr(n,'property')??attr(n,'name')??'').toLowerCase())&&norm(attr(n,'content')??''))?.attrs.find(a=>a.name==='content')?.value??'');if(!title)return {excluded:'no title'};
  const sections=[];let current={heading:'',anchor:null,text:''};const ids=new Map();for(const n of all(tree,n=>attr(n,'id')!==undefined)){const id=attr(n,'id');ids.set(id,(ids.get(id)??0)+1);}
  const flush=()=>{const text=norm(current.text);if(text)sections.push({...current,text});};
  function walk(n){if(skip(n))return;if(/^h[2-6]$/.test(tag(n)??'')){flush();const heading=norm(raw(n)),id=attr(n,'id');current={heading,anchor:id&&ids.get(id)===1?id:null,text:heading+' '};return;}if(n.nodeName==='#text'){current.text+=n.value;return;}for(const c of children(n))walk(c);if(['p','div','li','tr','td','th','section','br','pre','blockquote'].includes(tag(n)))current.text+=' ';}
  walk(main);flush();if(!sections.length)return {excluded:'empty main content'};const extra=meta.filter(n=>(attr(n,'name')??'').toLowerCase()==='mgu-search-facet').flatMap(n=>(attr(n,'content')??'').split(',').map(s=>s.trim()));return {title,url,classifications:classifications(url,extra),sections};
}
