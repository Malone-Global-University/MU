import fs from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {parseArgs} from 'node:util';
import {checked} from './index.mjs';
import {validateManifest} from '../../component/search/search-adapter.mjs';
const {values:v}=parseArgs({options:{root:{type:'string',default:process.cwd()},port:{type:'string',default:'4174'},stage:{type:'string'},include:{type:'string',multiple:true},'browse-include':{type:'string',multiple:true}}});
const root=await fs.realpath(v.root),stage=v.stage?await fs.realpath(v.stage):null;
if(stage&&(path.dirname(stage)!==path.join(root,'.mgss-build')||!/^run-[a-zA-Z0-9]+$/.test(path.basename(stage))))throw Error('Stage must be a direct .mgss-build run directory');
if(stage)validateManifest(JSON.parse(await fs.readFile(await checked(stage,'data/manifest.json'),'utf8')));
const port=Number(v.port);if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Invalid port');
// Explicitly reviewed browse scopes are independent of indexing. Legacy --include remains supported.
const includes=v['browse-include']??v.include??['index.html','orientation','community','library','department','news','image'];
const forbidden=/^(?:\..*|drafts?|private|archives?|node_modules|tools|tests?|templates?|state|reports|admin|internal|backups?|department-tools|source|src|dist|build|vendor|deprecated-code|software-releases)$/i;
const safe=rel=>rel.split('/').every(s=>s&&s!=='.'&&s!=='..'&&!/[\\:\x00]/.test(s)&&!forbidden.test(s));
if(includes.some(i=>!safe(i)))throw Error('Unsafe browse scope');
const types={'.html':'text/html; charset=utf-8','.htm':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.gif':'image/gif','.avif':'image/avif','.ico':'image/x-icon','.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf','.otf':'font/otf','.pdf':'application/pdf','.csv':'text/csv; charset=utf-8','.txt':'text/plain; charset=utf-8','.mp3':'audio/mpeg','.mp4':'video/mp4','.wav':'audio/wav','.ogg':'audio/ogg','.webm':'video/webm','.wasm':'application/wasm','.xml':'application/xml'};
const approved=rel=>includes.some(i=>rel===i||rel.startsWith(i+'/'));
const shared=rel=>/^component\/(?:search\/[a-z-]+\.(?:mjs|css)|[a-z0-9-]+\.(?:css|js)|(?:header|footer|bottom-nav|bottom-nav-sibling)\.html|encyclopedia\/[a-z0-9-]+\.css)$/.test(rel)||rel.startsWith('image/');
const searchData=rel=>/^search\/data\/(?:manifest|(?:shard|lookup)-[a-f0-9]{64})\.json$/.test(rel);
const allowed=rel=>safe(rel)&&(searchData(rel)||rel==='search/index.html'||shared(rel)||approved(rel))&&Object.hasOwn(types,path.extname(rel).toLowerCase());
const server=http.createServer(async(req,res)=>{try{if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end();}const url=new URL(req.url,'http://127.0.0.1');let rel=decodeURIComponent(url.pathname).slice(1);if(!rel||rel.endsWith('/'))rel+='index.html';
 // Compatibility for old extensionless navigation. Prefer a real directory index; do not merge search records.
 if(!path.extname(rel)&&safe(rel)){for(const candidate of [rel+'/index.html',rel+'.html']){if(!allowed(candidate))continue;try{if((await fs.stat(await checked(root,candidate))).isFile()){res.writeHead(302,{Location:'/'+candidate.split('/').map(encodeURIComponent).join('/')+url.search});return res.end();}}catch{}}}
 if(!allowed(rel))throw Error('Not allowed');const file=searchData(rel)&&stage?await checked(stage,'data/'+path.basename(rel)):await checked(root,rel);const st=await fs.stat(file);if(!st.isFile())throw Error('Not a preview file');const ext=path.extname(file).toLowerCase();const headers={'Content-Type':types[ext],'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
 // Inject only in the response, never on disk. Pages with main.js already loading MGSS are idempotent.
 if(ext==='.html'&&st.size<=16*1024**2){let body=await fs.readFile(file,'utf8');if(!rel.startsWith('component/')&&!body.includes('/component/search/search.mjs')){const script='<script type="module" src="/component/search/search.mjs"></script>';body=/<\/body\s*>/i.test(body)?body.replace(/<\/body\s*>/i,script+'$&'):body+script;}res.writeHead(200,headers);return res.end(req.method==='HEAD'?undefined:body);}
 res.writeHead(200,{...headers,'Content-Length':st.size});if(req.method==='HEAD')return res.end();const stream=createReadStream(file);stream.on('error',()=>res.destroy());res.on('close',()=>stream.destroy());stream.pipe(res);
 }catch{if(!res.headersSent)res.writeHead(404,{'Content-Type':'text/plain'});res.end('Not available in the approved local preview.');}});
server.listen(port,'127.0.0.1',()=>console.log(`MGSS preview: http://127.0.0.1:${port}/index.html\nAdvanced search: http://127.0.0.1:${port}/search/index.html\nBrowse: ${includes.join(', ')}\nIndex: ${stage??'published search/data'}`));
