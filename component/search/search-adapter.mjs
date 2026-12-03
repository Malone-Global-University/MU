// MGSS v1.0.0: bounded sharded search; retains the original ranking and filters.
import {validateLookup,lookupMatches} from './lookup.mjs';
import {decodeBloom,mayContain,MAX_SHARDS,MAX_SHARD_BYTES} from './shards.mjs';
export const SCOPES=['All','Department','Library','Lessons','Dictionary','Orientation','Community','News','Encyclopedia','Textbooks','Public Records'];
const fold=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase();
export const orderedTokens=s=>fold(s).match(/[\p{L}\p{N}]+/gu)??[];
export const tokens=s=>[...new Set(orderedTokens(s))];
export function queryTerms(query){const words=orderedTokens(String(query).slice(0,500)).slice(0,20);return {words,q:[...new Set(words)]};}
// Tier bonuses exceed the maximum ordinary term score (20 * 13).
// Preserve all-term retrieval; rank exact titles, contiguous title phrases,
// then titles containing every term before incidental body references.
export function titleBonus(title,words,q){const normalized=orderedTokens(title).join(' '),phrase=words.join(' ');if(!phrase)return 0;
 const withoutDates=orderedTokens(title.replace(/\s*\(\s*\d{3,4}\s*[–—-]\s*\d{0,4}\s*\)\s*$/u,'')).join(' ');
 if(normalized===phrase||withoutDates===phrase)return 1000;
 if((' '+normalized+' ').includes(' '+phrase+' '))return 600;
 const set=new Set(orderedTokens(title));return q.every(x=>set.has(x))?300:0;}
export const sectionRank=(coverage,score)=>coverage*128+score;

const safeURL=u=>typeof u==='string'&&/^\/(?!\/)[a-z0-9/._-]*$/i.test(u)&&!u.split('/').some(x=>x==='..'||x==='.');
export function validateIndex(data){if(data?.schemaVersion!==1||!Array.isArray(data.pages)||data.pages.length>10000)throw Error('Unsupported search index');const seen=new Set();for(const p of data.pages){if(typeof p.title!=='string'||!safeURL(p.url)||seen.has(p.url)||!Array.isArray(p.classifications)||p.classifications.some(x=>!SCOPES.slice(1).includes(x))||!Array.isArray(p.sections)||p.sections.some(s=>typeof s.text!=='string'||typeof s.heading!=='string'||!(s.anchor===null||typeof s.anchor==='string')))throw Error('Invalid search page');seen.add(p.url);}if(data.postings!==undefined){if(!data.postings||typeof data.postings!=='object'||Array.isArray(data.postings))throw Error('Invalid postings');for(const [term,ids] of Object.entries(data.postings)){if(!term||!Array.isArray(ids)||ids.some((id,i)=>!Number.isInteger(id)||id<0||id>=data.pages.length||(i>0&&id<=ids[i-1])))throw Error('Invalid postings');}}return data;}
function excerpt(text,q,words=q){const parts=text.split(/\s+/u),wanted=new Set(q),hits=parts.map(p=>tokens(p).filter(t=>wanted.has(t)));let best=0,max=-1;const counts=new Map();
 const add=(list,delta)=>{for(const t of list){const n=(counts.get(t)??0)+delta;if(n)counts.set(t,n);else counts.delete(t);}};
 for(let i=0;i<Math.min(44,parts.length);i++)add(hits[i],1);
 for(let i=0;i<=Math.max(0,parts.length-44);i++){if(counts.size>max){max=counts.size;best=i;}if(i+44<parts.length){add(hits[i],-1);add(hits[i+44],1);}}
 // Prefer an actual contiguous query phrase when present. Map normalized words
 // back to original whitespace-delimited text for a readable excerpt.
 if(words.length>1){const seq=[],positions=[];for(let i=0;i<parts.length;i++)for(const t of orderedTokens(parts[i])){seq.push(t);positions.push(i);}const at=seq.findIndex((t,i)=>t===words[0]&&words.every((w,j)=>seq[i+j]===w));if(at>=0)best=Math.max(0,positions[at]-12);}
 else if(q.length===1){const at=hits.findIndex(x=>x.length);if(at>=0)best=Math.max(0,at-12);}
 return (best?'… ':'')+parts.slice(best,best+44).join(' ')+(best+44<parts.length?' …':'');}

function filter(p,filters){return Object.entries(filters??{}).every(([k,v])=>{if(!Array.isArray(v)||!v.length)return true;if(k==='scope')return v.includes('All')||v.some(x=>p.classifications.includes(x));if(k==='area')return v.some(x=>['Department','Library','Orientation','Community','News'].includes(x)&&p.classifications.includes(x));if(k==='kind')return v.some(x=>['Lessons','Dictionary','Encyclopedia','Textbooks','Public Records'].includes(x)&&p.classifications.includes(x));return false;});}
export const compareResults=(a,b)=>b.rank-a.rank||a.title.localeCompare(b.title,'en')||a.url.localeCompare(b.url,'en');
export function makePostings(pages){const postings=Object.create(null);pages.forEach((p,i)=>{for(const term of tokens([p.title,...p.sections.flatMap(s=>[s.heading,s.text])].join(' ')))(postings[term]??=[]).push(i);});return postings;}
export function createMemoryAdapter(index){validateIndex(index);const postings=index.postings??makePostings(index.pages);return {async initialize(){},async search({query='',filters={},offset=0,limit=20,includeRank=false}={}){const {q,words}=queryTerms(query);offset=Number.isFinite(offset)?Math.max(0,Math.trunc(offset)):0;limit=Number.isFinite(limit)?Math.min(includeRank?10000:100,Math.max(1,Math.trunc(limit))):20;if(!q.length)return {total:0,results:[]};const results=[];const lists=q.map(t=>Object.hasOwn(postings,t)?postings[t]:[]).sort((a,b)=>a.length-b.length);const other=lists.slice(1).map(x=>new Set(x));for(const i of lists[0]){if(!other.every(x=>x.has(i)))continue;const p=index.pages[i];if(!filter(p,filters))continue;const title=new Set(tokens(p.title)),sections=p.sections.map(s=>({s,words:new Set(tokens(s.text)),head:new Set(tokens(s.heading))}));if(!q.every(t=>title.has(t)||sections.some(s=>s.words.has(t)||s.head.has(t))))continue;let best=null,score=0,coverage=0;for(const s of sections){const n=q.reduce((a,t)=>a+(s.words.has(t)?2:0)+(s.head.has(t)?3:0),0),covered=q.filter(t=>s.words.has(t)||s.head.has(t)).length;if(!best||sectionRank(covered,n)>sectionRank(coverage,score)){score=n;coverage=covered;best=s.s;}}const rank=titleBonus(p.title,words,q)+score+q.reduce((a,t)=>a+(title.has(t)?8:0),0)+coverage;results.push({rank,title:p.title,url:p.url,excerpt:excerpt(best?.text??p.title,q,words),...(best?.anchor&&score>0?{sectionUrl:p.url+'#'+encodeURIComponent(best.anchor),heading:best.heading}:{}),classifications:p.classifications});}results.sort(compareResults);return {total:results.length,results:results.slice(offset,offset+limit).map(r=>{if(includeRank)return r;const {rank,...rest}=r;return rest;})};}};}
export function createLegacySearchAdapter({url='/search/data/index.json',fetcher=globalThis.fetch}={}){let pending;const load=()=>pending??=(async()=>{const r=await fetcher(url,{cache:'no-store'});if(!r.ok)throw Error('Search index unavailable');return createMemoryAdapter(await r.json());})().catch(e=>{pending=undefined;throw e;});return {async initialize(){await load();},async search(request){return (await load()).search(request);}};}
export function validateManifest(data){
 if(data?.schemaVersion!==2||!Array.isArray(data.shards)||!data.shards.length||data.shards.length>MAX_SHARDS)throw Error('Invalid search manifest');
 const names=new Set();let pages=0;
 for(const s of data.shards){if(!/^shard-[a-f0-9]{64}\.json$/.test(s.file)||names.has(s.file)||!Number.isSafeInteger(s.pages)||s.pages<1||s.pages>10000||!Number.isSafeInteger(s.bytes)||s.bytes<1||s.bytes>MAX_SHARD_BYTES)throw Error('Invalid search shard');if(s.lookupFile!==undefined&&(!/^lookup-[a-f0-9]{64}\.json$/.test(s.lookupFile)||!Number.isSafeInteger(s.lookupBytes)||s.lookupBytes<1||s.lookupBytes>MAX_SHARD_BYTES||names.has(s.lookupFile)))throw Error('Invalid inverted lookup file');if(s.lookupFile)names.add(s.lookupFile);decodeBloom(s.bloom);names.add(s.file);pages+=s.pages;}
 if(pages!==data.pages)throw Error('Invalid search page count');return data;
}
// MGSS v1.0.1: concurrency and bounded decoded-JSON caches.
// This function replaces ONLY createSearchAdapter in the sharded v1.0.0 adapter.
export function createSearchAdapter({url='/search/data/manifest.json',fetcher=globalThis.fetch}={}) {
  const LOOKUP_BUDGET = 64 * 1024 * 1024;
  const BODY_BUDGET = 24 * 1024 * 1024;
  const MAX_CONCURRENT = 6;
  const lookupCache = new Map();
  const bodyCache = new Map();
  const lookupPending = new Map();
  const bodyPending = new Map();
  let lookupCacheBytes = 0;
  let bodyCacheBytes = 0;
  let manifestPromise;

  // LRU budgets use the serialized byte counts already declared in the manifest.
  // Decoded JavaScript objects can use more memory than these source byte counts.
  function readCache(map, key) {
    if (!map.has(key)) return undefined;
    const entry = map.get(key);
    map.delete(key);
    map.set(key, entry);
    return entry.data;
  }
  function putCache(map, key, data, declaredBytes, budget, type) {
    if (!Number.isSafeInteger(declaredBytes) || declaredBytes < 1 || declaredBytes > budget) return;
    if (map.has(key)) {
      const old = map.get(key);
      if (type === 'lookup') lookupCacheBytes -= old.bytes;
      else bodyCacheBytes -= old.bytes;
      map.delete(key);
    }
    map.set(key, {data, bytes: declaredBytes});
    if (type === 'lookup') lookupCacheBytes += declaredBytes;
    else bodyCacheBytes += declaredBytes;
    while (map.size && (type === 'lookup' ? lookupCacheBytes : bodyCacheBytes) > budget) {
      const oldest = map.keys().next().value;
      const removed = map.get(oldest);
      map.delete(oldest);
      if (type === 'lookup') lookupCacheBytes -= removed.bytes;
      else bodyCacheBytes -= removed.bytes;
    }
  }

  // A cancelled search stops waiting immediately. Shared downloads continue to
  // completion for other consumers and cache warming, so one search cannot abort
  // another search's request for the same asset.
  function awaitWithAbort(promise, signal) {
    if (!signal) return promise;
    signal.throwIfAborted();
    return new Promise((resolve, reject) => {
      const onAbort = () => reject(signal.reason ?? new DOMException('Aborted', 'AbortError'));
      signal.addEventListener('abort', onAbort, {once:true});
      promise.then(
        value => { signal.removeEventListener('abort', onAbort); resolve(value); },
        error => { signal.removeEventListener('abort', onAbort); reject(error); }
      );
    });
  }
  function shared(pending, key, loader, signal) {
    signal?.throwIfAborted();
    let promise = pending.get(key);
    if (!promise) {
      promise = Promise.resolve().then(loader);
      pending.set(key, promise);
      const clear = () => { if (pending.get(key) === promise) pending.delete(key); };
      promise.then(clear, clear);
    }
    return awaitWithAbort(promise, signal);
  }

  const load = () => manifestPromise ??= (async() => {
    const r = await fetcher(url, {cache:'no-cache'});
    if (!r.ok) throw Error('Search index unavailable');
    return validateManifest(await r.json());
  })().catch(e => { manifestPromise = undefined; throw e; });

  const dataURL = url.slice(0, url.lastIndexOf('/') + 1);
  async function get(file) {
    const r = await fetcher(dataURL + file, {cache:'force-cache'});
    if (!r.ok) throw Error('Search shard unavailable');
    return r.json();
  }
  async function lookup(shard, signal) {
    const key = shard.lookupFile;
    const cached = readCache(lookupCache, key);
    if (cached !== undefined) {
      signal?.throwIfAborted();
      return cached;
    }
    return shared(lookupPending, key, async () => {
      const data = validateLookup(await get(key), shard.pages);
      putCache(lookupCache, key, data, shard.lookupBytes, LOOKUP_BUDGET, 'lookup');
      return data;
    }, signal);
  }
  async function body(shard, signal) {
    const key = shard.file;
    const cached = readCache(bodyCache, key);
    if (cached !== undefined) {
      signal?.throwIfAborted();
      return cached;
    }
    return shared(bodyPending, key, async () => {
      const data = validateIndex(await get(key));
      if (data.pages.length !== shard.pages) throw Error('Search shard page count mismatch');
      putCache(bodyCache, key, data, shard.bytes, BODY_BUDGET, 'body');
      return data;
    }, signal);
  }

  // Results are assigned to source indexes and merged in manifest/result order;
  // network completion order never changes sorting, pagination or score ties.
  async function mapBounded(items, worker, signal) {
    const results = new Array(items.length);
    let next = 0, failure = null;
    async function work() {
      while (next < items.length && !failure) {
        if (signal?.aborted) { failure = signal.reason ?? new DOMException('Aborted', 'AbortError'); return; }
        const i = next++;
        try { results[i] = await worker(items[i], i); }
        catch (error) { if (!failure) failure = error; return; }
      }
    }
    await Promise.all(Array.from({length:Math.min(MAX_CONCURRENT, items.length)}, work));
    if (failure) throw failure;
    signal?.throwIfAborted();
    return results;
  }

  return {
    async initialize() { await load(); },
    async search({query='', filters={}, offset=0, limit=20, signal}={}) {
      const {q,words} = queryTerms(query);
      if (!q.length) return {total:0, results:[]};
      offset = Number.isFinite(offset) ? Math.min(100000, Math.max(0, Math.trunc(offset))) : 0;
      limit = Number.isFinite(limit) ? Math.min(100, Math.max(1, Math.trunc(limit))) : 20;
      const manifest = await awaitWithAbort(load(), signal);
      signal?.throwIfAborted();
      const candidates = manifest.shards.filter(shard => {
        const bits = decodeBloom(shard.bloom);
        return q.every(t => mayContain(bits, t));
      });
      const contributions = await mapBounded(candidates, async shard => {
        if (shard.lookupFile) {
          const data = await lookup(shard, signal);
          const matches = lookupMatches(data, q, filters, filter, words);
          return {total:matches.length, results:matches.slice(0, offset+limit).map(r => ({...r,shard}))};
        }
        const data = await body(shard, signal);
        const match = await createMemoryAdapter(data).search({
          query, filters, limit:Math.min(shard.pages,offset+limit), includeRank:true
        });
        return {total:match.total, results:match.results};
      }, signal);
      let total = 0, best = [];
      for (const contribution of contributions) {
        total += contribution.total;
        best = best.concat(contribution.results).sort(compareResults).slice(0, offset+limit);
      }
      const selected = best.slice(offset, offset+limit);
      const hydrated = await mapBounded(selected, async r => {
        if (!r.shard) {
          const {rank,...rest} = r;
          return rest;
        }
        const p = (await body(r.shard, signal)).pages[r.index];
        if (!p || p.url !== r.url) throw Error('Search lookup does not match body shard');
        const section = p.sections[r.section];
        if (!section) throw Error('Search lookup section mismatch');
        return {
          title:p.title,
          url:p.url,
          excerpt:excerpt(section.text,q,words),
          ...(section.anchor && r.score > 0 ? {
            sectionUrl:p.url+'#'+encodeURIComponent(section.anchor),
            heading:section.heading
          } : {}),
          classifications:p.classifications
        };
      }, signal);
      signal?.throwIfAborted();
      return {total, results:hydrated};
    }
  };
}
