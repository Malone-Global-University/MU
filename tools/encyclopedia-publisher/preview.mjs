import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {loadConfig} from './src/config.mjs';
import {articlePaths,checkedPath} from './src/paths.mjs';
import {verifyOwned} from './src/output.mjs';
import {scanFolder} from './src/batch.mjs';
import {collectionRoutes,readState,catalogPath} from './src/collection.mjs';
import {sha256} from './src/config.mjs';
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.ico':'image/x-icon','.webp':'image/webp','.gif':'image/gif','.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf','.otf':'font/otf'};
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'};
try{
  const args=process.argv.slice(2);
  if(args.length!==2||!['--source','--folder','--collection'].includes(args[0]))throw new Error('Usage: node tools/encyclopedia-publisher/preview.mjs (--source <article.md> | --folder <subject-directory> | --collection <subject-directory>)');
  const c=await loadConfig();const batchMode=args[0]!=='--source';const collectionMode=args[0]==='--collection';
  const scan=batchMode?await scanFolder(args[1],c):{sources:[articlePaths(args[1],c)],errors:[]};
  if(scan.errors.length)throw new Error(scan.errors.map(e=>`${e.path}: ${e.message}`).join('\n'));
  const dirs=collectionMode?await collectionRoutes(c,scan):[];
  if(!scan.sources.length&&!dirs.length)throw new Error('No eligible previews.');
  const routes=new Map();
  for(const record of [...scan.sources,...dirs]){
    const article=await checkedPath(c.root,record.previewPath);verifyOwned(await fs.readFile(article,'utf8'),record.sourcePath);
    const route='/'+record.outputPath;routes.set(route,record);if(record.kind==='directory')routes.set(route.slice(0,-10),record);else routes.set(route.slice(0,-5),record);
  }
  const first='/'+(scan.sources[0]??dirs[0]).outputPath;
  let catalog=null;
  if(collectionMode&&scan.scope===c.sourceRoot){const {state}=await readState(c);const entry=state.catalog; if(entry&&!entry.stale&&entry.sources&&Object.keys(entry.sources).length===scan.sources.length){let current=true;for(const r of scan.sources){if(entry.sources[r.sourcePath]!==sha256(await fs.readFile(await checkedPath(c.root,r.sourcePath)))){current=false;break;}}if(current){const p=await checkedPath(c.root,`${c.previewRoot}/${catalogPath}`);if(sha256(await fs.readFile(p))===entry.outputHash)catalog={path:p,hash:entry.outputHash};}}}
  const rootIndex=dirs.find(r=>r.sourcePath===scan.scope+'/index.md');
  const list=`<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>MEPS batch preview</title><style>body{font:1rem/1.6 system-ui,sans-serif;max-width:900px;margin:2rem auto;padding:0 1rem}li{margin:.4rem 0}a{overflow-wrap:anywhere}</style></head><body><h1>MEPS batch preview</h1><p>${escape(scan.scope??'')} — ${scan.sources.length+dirs.length} verified preview files. This is a local review list, not a published directory.</p>${catalog?`<p><a href="/${catalogPath}">Article catalog (JSON)</a></p>`:''}<ul>${[...dirs,...scan.sources].map(r=>`<li><a href="/${escape(r.outputPath)}">${escape(r.sourcePath)}</a></li>`).join('')}</ul></body></html>`;
  const server=http.createServer(async(req,res)=>{
    try{
      if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return;}
      const url=new URL(req.url,'http://127.0.0.1:4173');const p=decodeURIComponent(url.pathname);
      if(p==='/'||p==='/__meps-review'){
        if(p==='/'&&rootIndex){res.writeHead(302,{Location:'/'+rootIndex.outputPath.slice(0,-10)});res.end();return;}
        if(p==='/'&&!batchMode){res.writeHead(302,{Location:first});res.end();return;}
        res.writeHead(200,{...headers,'Content-Type':mime['.html'],'Content-Length':Buffer.byteLength(list)});res.end(req.method==='HEAD'?undefined:list);return;
      }
      const record=routes.get(p);let file;
      if(record)file=await checkedPath(c.root,record.previewPath);
      else if(catalog&&p==='/'+catalogPath)file=await checkedPath(c.root,`${c.previewRoot}/${catalogPath}`);
      else if(/^\/(component|image|font|fonts)\//.test(p)&&Object.hasOwn(mime,path.extname(p).toLowerCase()))file=await checkedPath(c.root,p.slice(1));
      else throw new Error('Not served by preview');
      const stat=await fs.stat(file);if(!stat.isFile()||stat.size>30_000_000)throw new Error('Not a preview asset');
      const bytes=await fs.readFile(file);
      if(record)verifyOwned(bytes.toString('utf8'),record.sourcePath);
      if(catalog&&p==='/'+catalogPath&&sha256(bytes)!==catalog.hash)throw new Error('Catalog changed');
      res.writeHead(200,{...headers,'Content-Type':mime[path.extname(file).toLowerCase()]??'application/octet-stream','Content-Length':bytes.length});
      res.end(req.method==='HEAD'?undefined:bytes);
    }catch{res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8',...headers});res.end('Not available in the selected preview.');}
  });
  server.on('error',e=>{console.error(`Preview server: ${e.message}`);process.exitCode=1;});
  server.listen(4173,'127.0.0.1',()=>console.log(`MEPS v0.8.0 preview: http://127.0.0.1:4173/${batchMode?'':first.slice(1)}\n${scan.sources.length} article(s). Loopback only. Ctrl+C to stop.`));
}catch(e){console.error(e.message);process.exitCode=1;}
