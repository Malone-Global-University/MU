import {loadConfig,sha256} from './src/config.mjs';
import {discover} from './src/discover.mjs';
import {requireCondition as check} from './src/errors.mjs';
import fs from 'node:fs/promises';
import {preflight,writePreview} from './src/output.mjs';
import {report,reportBatch} from './src/report.mjs';
import {prepareBatch,commitBatch} from './src/batch.mjs';
import {prepareCollection,commitCollection,directoryLinks,reconcileDates,readState} from './src/collection.mjs';
import {ensureNoPending} from './src/recovery.mjs';
import {preparePublication,reportPublication} from './src/publication.mjs';
const usage='Usage: node tools/encyclopedia-publisher/build.mjs (--source <article.md> | --folder <subject-directory> | --collection <subject-directory>) [--dry-run] [--incremental (collection or publication)] [--diagnostics] [--publish [--replace-existing] [--backup-production]]';
try{
  const args=process.argv.slice(2);
  if(args.length===1&&args[0]==='--help'){console.log(usage);process.exit(0);}
  let source,folder,collection,dryRun=false,incremental=false,diagnostics=false,publish=false,replaceExisting=false,backupProduction=false;
  for(let i=0;i<args.length;i++){
    if(args[i]==='--source'&&!source){source=args[++i];check(source&&!source.startsWith('--'),'CLI_INVALID',usage);}
    else if(args[i]==='--folder'&&!folder){folder=args[++i];check(folder&&!folder.startsWith('--'),'CLI_INVALID',usage);}
    else if(args[i]==='--collection'&&!collection){collection=args[++i];check(collection&&!collection.startsWith('--'),'CLI_INVALID',usage);}
    else if(args[i]==='--dry-run'&&!dryRun)dryRun=true;
    else if(args[i]==='--incremental'&&!incremental)incremental=true;
    else if(args[i]==='--publish'&&!publish)publish=true;
    else if(args[i]==='--replace-existing'&&!replaceExisting)replaceExisting=true;
    else if(args[i]==='--backup-production'&&!backupProduction)backupProduction=true;
    else if((args[i]==='--diagnostics'||args[i]==='--validate')&&!diagnostics)diagnostics=true;
    else check(false,'CLI_INVALID',usage);
  }
  check([source,folder,collection].filter(Boolean).length===1,'CLI_INVALID',usage);
  check(!incremental||collection||publish,'CLI_INVALID','--incremental requires --collection or --publish.');
  check(!replaceExisting||publish,'CLI_INVALID','--replace-existing requires --publish.');
  check(!backupProduction||publish,'CLI_INVALID','--backup-production requires --publish.');
  const c=await loadConfig();
  await ensureNoPending(c);
  const {parseSource,normalizeMetadata}=await import('./src/metadata.mjs');
  const {loadRenderer,renderArticle}=await import('./src/render.mjs');
  const {assemble}=await import('./src/template.mjs');
  const {validatePage,validateAssets,validateArticleImages}=await import('./src/validate.mjs');
  const renderer=await loadRenderer(c);
  await validateAssets(c);
  async function prepare(input,previous,approved,members=null){
    const {text,...context}=input;
    const parsed=parseSource(text);
    const normalized=normalizeMetadata(parsed,context);
    normalized.record.editorialHash=sha256(JSON.stringify({body:parsed.body,metadata:Object.fromEntries(Object.entries(parsed.rawMetadata).filter(([k])=>!['uploaded','updated'].includes(k)).sort(([a],[b])=>a<b?-1:a>b?1:0))}));
    const dates=(collection||publish)?reconcileDates(normalized.record,previous,approved):null;
    const rendered=renderArticle(normalized.record,renderer,{diagnostics});
    await validateArticleImages(c,rendered);
    if(members!==null){
      rendered.html+=directoryLinks(members);
      rendered.toc.push({level:2,id:'meps-directory-entries',text:'Directory entries'});
    }
    const displayed=dates?{uploaded:dates.verifiedDates.uploaded??rendered.record.uploaded,updated:dates.verifiedDates.updated??rendered.record.updated}:null;
    if(displayed?.uploaded&&displayed?.updated&&displayed.updated<displayed.uploaded){
      if(!dates.verifiedDates.updated)displayed.updated=null;
      else displayed.uploaded=null;
    }
    const forTemplate=dates?{...rendered,record:{...rendered.record,...displayed}}:rendered;
    const html=await assemble(forTemplate);validatePage(html,rendered);
    const dateNotices=diagnostics&&dates?['uploaded','updated'].filter(k=>dates.verifiedDates[k]&&dates.declaredDates[k]&&dates.verifiedDates[k]!==dates.declaredDates[k]).map(k=>({severity:'warning',code:'DATE_REVIEW',message:`Source ${k} differs from the verified date; the verified date was retained.`})):[];
    return {record:rendered.record,html,images:rendered.images??[],diagnostics:[...(diagnostics?normalized.diagnostics:[]),...dateNotices,...rendered.diagnostics]};
  }
  if(collection||publish){
    const selection=collection?null:source?{source}:{articlesOnly:true};
    const plan=await prepareCollection(c,collection??folder??c.sourceRoot,prepare,(input,members,previous,approved)=>prepare(input,previous,approved,members),{incremental:incremental||publish,selection,validateImages:images=>validateArticleImages(c,{images})});
    if(diagnostics&&!plan.errors.length){
      try{
        const {validateCollectionPlan}=await import('./src/validation.mjs');
        const validation=await validateCollectionPlan(c,plan,parseSource);
        for(const f of validation.findings)console.log(`${f.severity.toUpperCase()} ${f.source} [${f.code}]: ${f.message}${f.href?` (${f.href})`:''}`);
        console.log(`Publication diagnostics: ${validation.checked} page(s), ${validation.findings.length} notice(s); diagnostics do not block publication.`);
      }catch(e){console.log(`WARNING DIAGNOSTICS_UNAVAILABLE: ${e.message}`);}
    }
    for(const x of plan.excluded)if(!x.path.endsWith('/index.md'))console.log(`SKIP ${x.path}: ${x.reason}`);
    for(const m of plan.migration)console.log(`MIGRATION ${m.status}: ${m.directory}${m.legacyHash?` | legacy SHA-256 ${m.legacyHash}`:''}${m.previewPath?` | candidate ${m.previewPath}`:''}`);
    for(const p of plan.plans){console.log(`${p.reused?'REUSED':'VALIDATED'} ${p.record.sourcePath} -> ${p.record.previewPath}`);for(const d of p.diagnostics)console.log(`  ${d.severity.toUpperCase()} ${d.code??'RENDERER'}: ${d.message}`);}
    if(plan.incremental){
      for(const item of plan.stale)console.log(`STALE ${item.sourcePath} | ${item.outputStatus} | retained; no deletion`);
      for(const item of plan.renames)console.log(`POSSIBLE_RENAME ${item.from} -> ${item.to} | identical source hash; no identity/date transfer`);
      console.log(`Incremental: ${plan.plans.filter(p=>!p.reused).length} rendered, ${plan.plans.filter(p=>p.reused).length} reused, ${plan.stale.length} stale record(s).`);
    }
    for(const e of plan.errors)console.error(`FAIL ${e.path} [${e.code}]: ${e.message}`);
    console.log(`Collection: ${plan.plans.length} validated page(s); global catalog: ${plan.global?'requested':'not generated for a partial scope'}.`);
    if(plan.errors.length)process.exitCode=1;
    else if(publish){
      const publication=await preparePublication(c,plan,{replaceExisting});
      reportPublication(publication);
      if(dryRun)console.log('PASS: production dry run; no files written.');
      else{const result=await commitCollection(c,plan,{publication,backupProduction});console.log(`PASS: ${result.productionCount} production HTML file(s) written; ${result.written} total files written including preview and private state. No Git commit or push performed.`);}
    }else if(dryRun)console.log('PASS: no files written.');else{const result=await commitCollection(c,plan);console.log(`PASS: ${result.written} files written (isolated preview and private state). No production files changed.`);}
  }else if(folder){
    const state=(await readState(c)).state;
    const batch=await prepareBatch(c,folder,async input=>{check(!state.records[input.sourcePath],'COLLECTION_MANAGED','Use --collection for this manifest-managed article.');return prepare(input);});
    let result={completed:[],error:null};
    if(!dryRun&&!batch.errors.length){try{result=await commitBatch(c,batch);}catch(e){result.error={path:batch.scope,code:e.code??'BUILD_FAILED',message:e.message};}}
    reportBatch(batch,result,dryRun);
    if(batch.errors.length||result.error)process.exitCode=1;
  }else{
    const input=await discover(source,c);
    const state=(await readState(c)).state;
    check(!state.records[input.sourcePath],'COLLECTION_MANAGED','Use --collection on the containing folder for this manifest-managed article.');
    const plan=await prepare(input);
    await preflight(c,plan.record);
    check(sha256(await fs.readFile(input.absolute))===input.sourceHash,'SOURCE_CHANGED','Source changed during build; retry.');
    const output=dryRun?{}:await writePreview(c,plan.record,plan.html);
    report({record:plan.record,diagnostics:plan.diagnostics,dryRun,...output});
  }
}catch(e){console.error(`FAIL ${e.code??'BUILD_FAILED'}: ${e.message}`);process.exitCode=1;}
