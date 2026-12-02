// Shared deterministic Bloom filter: no false negatives; false positives only cost a shard read.
export const BLOOM_BYTES=16384;
export const MAX_SHARD_BYTES=4*1024*1024;
export const MAX_SHARDS=1024;
export function positions(term){let a=2166136261,b=0x9e3779b9;for(const c of term){const n=c.codePointAt(0);a=Math.imul(a^n,16777619);b=Math.imul(b^n,2246822519);}b|=1;return Array.from({length:4},(_,i)=>(a+Math.imul(i,b))>>>0).map(x=>x%(BLOOM_BYTES*8));}
export function addTerm(bits,term){for(const i of positions(term))bits[i>>3]|=1<<(i&7);}
export function mayContain(bits,term){return positions(term).every(i=>(bits[i>>3]&(1<<(i&7)))!==0);}
export function decodeBloom(value){if(typeof value!=='string'||value.length!==Math.ceil(BLOOM_BYTES/3)*4)throw Error('Invalid Bloom filter');const bytes=Uint8Array.from(atob(value),c=>c.charCodeAt(0));if(bytes.length!==BLOOM_BYTES)throw Error('Invalid Bloom filter');return bytes;}
