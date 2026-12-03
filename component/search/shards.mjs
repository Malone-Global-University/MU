// Shared deterministic Bloom filter; the 8 KiB default reduces manifest size for CDN deployment.
// Legacy 16 KiB Bloom entries remain readable during migration and staged rollout.
export const BLOOM_BYTES=8192;
export const LEGACY_BLOOM_BYTES=16384;
export const MAX_SHARD_BYTES=4*1024*1024;
export const MAX_SHARDS=1024;
export function positions(term,byteLength=BLOOM_BYTES){
 if(byteLength!==BLOOM_BYTES&&byteLength!==LEGACY_BLOOM_BYTES)throw Error('Unsupported Bloom filter size');
 let a=2166136261,b=0x9e3779b9;
 for(const c of term){const n=c.codePointAt(0);a=Math.imul(a^n,16777619);b=Math.imul(b^n,2246822519);}
 b|=1;
 return Array.from({length:4},(_,i)=>(a+Math.imul(i,b))>>>0).map(x=>x%(byteLength*8));
}
export function addTerm(bits,term){for(const i of positions(term,bits.length))bits[i>>3]|=1<<(i&7);}
export function mayContain(bits,term){return positions(term,bits.length).every(i=>(bits[i>>3]&(1<<(i&7)))!==0);}
export function decodeBloom(value){
 if(typeof value!=='string')throw Error('Invalid Bloom filter');
 const validLengths=[BLOOM_BYTES,LEGACY_BLOOM_BYTES].map(n=>Math.ceil(n/3)*4);
 if(!validLengths.includes(value.length)||!/^[A-Za-z0-9+/]+={0,2}$/.test(value))throw Error('Invalid Bloom filter');
 const bytes=Uint8Array.from(atob(value),c=>c.charCodeAt(0));
 if(bytes.length!==BLOOM_BYTES&&bytes.length!==LEGACY_BLOOM_BYTES)throw Error('Invalid Bloom filter');
 return bytes;
}
