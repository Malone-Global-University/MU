import {loadConfig} from './src/config.mjs';
import {audit,pruneStale} from './src/audit.mjs';
import {recover} from './src/recovery.mjs';
import {withWriteLock} from './src/output.mjs';
const usage='Usage: node tools/encyclopedia-publisher/audit-meps.mjs (--audit | --recover | --prune-stale <PLAN_DIGEST>)';
try{
  const args=process.argv.slice(2);
  if(args.length===1&&args[0]==='--help'){console.log(usage);}else{
    if(!(args.length===1&&['--audit','--recover'].includes(args[0]))&&!(args.length===2&&args[0]==='--prune-stale'&&/^[A-F0-9]{64}$/.test(args[1])))throw new Error(usage);
    const c=await loadConfig();
    const result=args[0]==='--audit'?await audit(c):args[0]==='--recover'?await withWriteLock(c,()=>recover(c)):await pruneStale(c,args[1]);
    console.log(JSON.stringify(result,null,2));
    if(args[0]==='--audit'&&result.findings.some(x=>x.severity==='error'))process.exitCode=1;
  }
}catch(e){console.error(`FAIL ${e.code??'AUDIT_FAILED'}: ${e.message}`);process.exitCode=1;}
