import {articlePaths} from './paths.mjs';
import {requireCondition as check} from './errors.mjs';
export const publicationStatePath='.mgu-build/encyclopedia/state/production-manifest.json';
export const publicationBackupRoot='.mgu-build/encyclopedia/publication-backups';
export function productionPath(source,c){
  check(typeof source==='string'&&!source.includes('\\'),'PUBLICATION_INVALID','Noncanonical production source path.');
  const index=source.endsWith('/index.md');
  const probe=index?source.replace(/index\.md$/,'meps-probe.md'):source;
  const r=articlePaths(probe,c);
  return index?r.outputPath.replace(/meps-probe\.html$/,'index.html'):r.outputPath;
}
export function isProductionPath(rel,c){
  if(typeof rel!=='string'||!rel.startsWith(c.sourceRoot+'/')||!rel.endsWith('.html'))return false;
  try{return productionPath(rel.slice(0,-5)+'.md',c)===rel;}catch{return false;}
}
