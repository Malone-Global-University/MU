import fs from 'node:fs/promises';
// JSON Lines: one reviewed path and SHA-256 per line. This is operator-owned
// local configuration, not authoritative content or an automatic approval list.
export async function loadApprovals(file,eligible){
 if(!file)return new Map();const st=await fs.stat(file);if(!st.isFile()||st.size>32*1024**2)throw Error('Invalid coverage approval file');
 const rows=(await fs.readFile(file,'utf8')).replace(/^\uFEFF/,'').split(/\r?\n/).filter(x=>x.trim());if(rows.length>100000)throw Error('Too many coverage approvals');const map=new Map();
 for(const line of rows){const r=JSON.parse(line);if(!r||typeof r.relative!=='string'||!eligible(r.relative)||!/^([a-f0-9]{64})$/.test(r.sha256??'')||map.has(r.relative))throw Error('Invalid or duplicate coverage approval');map.set(r.relative,r.sha256);}
 return map;
}
