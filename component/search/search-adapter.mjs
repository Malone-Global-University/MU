// MGSS v1.0.0: bounded sharded search; retains the original ranking and filters.
import {decodeBloom,mayContain,MAX_SHARDS,MAX_SHARD_BYTES} from './shards.mjs';
export const SCOPES=['All','Department','Library','Lessons','Dictionary','Community','News','Encyclopedia','Textbooks','Public Records'];
const fold=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase();
export const tokens=s=>[...new Set(fold(s).match(/[\p{L}\p{N}]+/gu)??[])];
const safeURL=u=>typeof u==='string'&&/^\/(?!\/)[a-z0-9/._-]*$/i.test(u)&&!u.split('/').some(x=>x==='..'||x==='.');
export function validateIndex(data){if(data?.schemaVersion!==1||!Array.isArray(data.pages)||data.pages.length>10000)throw Error('Unsupported search index');const seen=new Set();for(const p of data.pages){if(typeof p.title!=='string'||!safeURL(p.url)||seen.has(p.url)||!Array.isArray(p.classifications)||p.classifications.some(x=>!SCOPES.slice(1).includes(x))||!Array.isArray(p.sections)||p.sections.some(s=>typeof s.text!=='string'||typeof s.heading!=='string'||!(s.anchor===null||typeof s.anchor==='string')))throw Error('Invalid search page');seen.add(p.url);}return data;}
function excerpt(text,terms){const parts=text.split(/\s+/u);const i=parts.findIndex(p=>tokens(p).some(t=>terms.includes(t)));const start=Math.max(0,i-12);return (start?'… ':'')+parts.slice(start,start+44).join(' ')+(start+44<parts.length?' …':'');}
function filter(p,filters){return Object.entries(filters??{}).every(([k,v])=>{if(!Array.isArray(v)||!v.length)return true;if(k==='scope')return v.includes('All')||v.some(x=>p.classifications.includes(x));if(k==='area')return v.some(x=>['Department','Library'].includes(x)&&p.classifications.includes(x));if(k==='kind')return v.some(x=>['Lessons','Dictionary','Encyclopedia','Textbooks','Public Records'].includes(x)&&p.classifications.includes(x));return false;});}
export const compareResults=(a,b)=>b.rank-a.rank||a.title.localeCompare(b.title,'en')||a.url.localeCompare(b.url,'en');
export function createMemoryAdapter(index){validateIndex(index);const prepared=index.pages.map(p=>({p,title:new Set(tokens(p.title)),sections:p.sections.map(s=>({s,words:new Set(tokens(s.text)),head:new Set(tokens(s.heading))}))}));return {async initialize(){},async search({query='',filters={},offset=0,limit=20,includeRank=false}={}){const q=tokens(String(query).slice(0,500)).slice(0,20);offset=Number.isFinite(offset)?Math.max(0,Math.trunc(offset)):0;limit=Number.isFinite(limit)?Math.min(includeRank?10000:100,Math.max(1,Math.trunc(limit))):20;if(!q.length)return {total:0,results:[]};const results=[];for(const {p,title,sections} of prepared){if(!filter(p,filters)||!q.every(t=>title.has(t)||sections.some(s=>s.words.has(t))))continue;let best=null,score=-1;for(const s of sections){const n=q.reduce((a,t)=>a+(s.words.has(t)?2:0)+(s.head.has(t)?3:0),0);if(n>score){score=n;best=s.s;}}const rank=score+q.reduce((a,t)=>a+(title.has(t)?8:0),0);results.push({rank,title:p.title,url:p.url,excerpt:excerpt(best?.text??p.title,q),...(best?.anchor&&score>0?{sectionUrl:p.url+'#'+encodeURIComponent(best.anchor)}:{}),classifications:p.classifications});}results.sort(compareResults);return {total:results.length,results:results.slice(offset,offset+limit).map(r=>{if(includeRank)return r;const {rank,...rest}=r;return rest;})};}};}
export function createLegacySearchAdapter({url='/search/data/index.json',fetcher=globalThis.fetch}={}){let pending;const load=()=>pending??=(async()=>{const r=await fetcher(url,{cache:'no-store'});if(!r.ok)throw Error('Search index unavailable');return createMemoryAdapter(await r.json());})().catch(e=>{pending=undefined;throw e;});return {async initialize(){await load();},async search(request){return (await load()).search(request);}};}
export function validateManifest(data){
 if(data?.schemaVersion!==2||!Array.isArray(data.shards)||!data.shards.length||data.shards.length>MAX_SHARDS)throw Error('Invalid search manifest');
 const names=new Set();let pages=0;
 for(const s of data.shards){if(!/^shard-[a-f0-9]{64}\.json$/.test(s.file)||names.has(s.file)||!Number.isSafeInteger(s.pages)||s.pages<1||s.pages>10000||!Number.isSafeInteger(s.bytes)||s.bytes<1||s.bytes>MAX_SHARD_BYTES)throw Error('Invalid search shard');decodeBloom(s.bloom);names.add(s.file);pages+=s.pages;}
 if(pages!==data.pages)throw Error('Invalid search page count');return data;
}
export function createSearchAdapter({url='/search/data/manifest.json',fetcher=globalThis.fetch}={}){
 let manifestPromise,cache=null;
 const load=()=>manifestPromise??=(async()=>{const r=await fetcher(url,{cache:'no-cache'});if(!r.ok)throw Error('Search index unavailable');return validateManifest(await r.json());})().catch(e=>{manifestPromise=undefined;throw e;});
 return {async initialize(){await load();},async search({query='',filters={},offset=0,limit=20,signal}={}){
 const q=tokens(String(query).slice(0,500)).slice(0,20);if(!q.length)return {total:0,results:[]};
 offset=Number.isFinite(offset)?Math.min(100000,Math.max(0,Math.trunc(offset))):0;limit=Number.isFinite(limit)?Math.min(100,Math.max(1,Math.trunc(limit))):20;
 const manifest=await load();let total=0,best=[];
 for(const shard of manifest.shards){signal?.throwIfAborted();const bits=decodeBloom(shard.bloom);if(!q.every(t=>mayContain(bits,t)))continue;
 let a;if(cache?.file===shard.file)a=cache.adapter;else{const r=await fetcher(url.slice(0,url.lastIndexOf('/')+1)+shard.file,{signal,cache:'force-cache'});if(!r.ok)throw Error('Search shard unavailable');const data=validateIndex(await r.json());if(data.pages.length!==shard.pages)throw Error('Search shard page count mismatch');a=createMemoryAdapter(data);cache={file:shard.file,adapter:a};}
 const result=await a.search({query,filters,limit:Math.min(shard.pages,offset+limit),includeRank:true});total+=result.total;best=best.concat(result.results).sort(compareResults).slice(0,offset+limit);
 }
 signal?.throwIfAborted();return {total,results:best.slice(offset,offset+limit).map(({rank,...r})=>r)};
 }};
}
