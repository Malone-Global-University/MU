export function report({record,diagnostics,dryRun,output,outputHash}){
  console.log(`MEPS v0.4.0 | ${dryRun?'DRY RUN':'PREVIEW'} | ${record.title}`);
  for(const d of diagnostics)console.log(`${d.severity.toUpperCase()} ${d.code??'RENDERER'}: ${d.message}`);
  console.log(`Source: ${record.sourcePath}\nSource SHA-256: ${record.sourceHash}\nCandidate canonical: ${record.canonicalUrl}\nPreview: ${output??record.previewPath}`);
  if(outputHash)console.log(`Preview SHA-256: ${outputHash}`);
  console.log(dryRun?'PASS: no files written.':'PASS: isolated preview generated. No production files changed.');
  console.log('Editorial schema approval and browser acceptance remain separate gates.');
}

export function reportBatch(batch,result,dryRun){
  const written=new Set(result.completed.map(p=>p.record.sourcePath));
  const failures=[...batch.errors,...(result.error?[result.error]:[])];
  console.log(`MEPS v0.4.0 | ${dryRun?'BATCH DRY RUN':'BATCH PREVIEW'} | ${batch.scope}`);
  for(const e of batch.excluded)console.log(`SKIP ${e.path}: ${e.reason}`);
  for(const p of batch.plans){
    const r=p.record;
    console.log(`${written.has(r.sourcePath)?'WRITTEN':'VALIDATED'} ${r.sourcePath} -> ${r.previewPath}`);
    for(const d of p.diagnostics)console.log(`  ${d.severity.toUpperCase()} ${d.code??'RENDERER'}: ${d.message}`);
  }
  for(const e of failures)console.error(`FAIL ${e.path} [${e.code}]: ${e.message}`);
  console.log(`Eligible: ${batch.sources.length} | Exclusions: ${batch.excluded.length} | Validated: ${batch.plans.length} | Written: ${written.size} | Errors: ${failures.length}`);
  if(failures.length){
    if(written.size)console.error('INCOMPLETE: earlier successful preview writes remain; no production files changed. Resolve the error and rerun.');
    else console.error('FAIL: no completed preview writes recorded. No production files changed.');
  }else console.log(dryRun?'PASS: no files written.':'PASS: batch previews generated. No production files changed.');
}
