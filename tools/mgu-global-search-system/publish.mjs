import fs from 'node:fs/promises';
import path from 'node:path';
import {parseArgs} from 'node:util';
import {checked,publish} from './index.mjs';
import {validateManifest} from '../../component/search/search-adapter.mjs';
try{const {values:v}=parseArgs({options:{root:{type:'string',default:process.cwd()},stage:{type:'string'},apply:{type:'boolean'}}});if(!v.stage||!v.apply)throw Error('Supply --stage <completed run directory> --apply. Publishing replaces the current search coverage.');const root=await fs.realpath(v.root),stage=await fs.realpath(v.stage);if(path.dirname(stage)!==path.join(root,'.mgss-build')||!path.basename(stage).startsWith('run-'))throw Error('Not an MGSS staging run');await checked(root,'.mgss-build/'+path.basename(stage)+'/data');const data=path.join(stage,'data');const manifest=validateManifest(JSON.parse(await fs.readFile(await checked(stage,'data/manifest.json'),'utf8')));console.log('Publishing approved search index:',manifest.pages,'pages');console.log(await publish({root,data,manifest}));}catch(e){console.error('MGSS:',e.message);process.exitCode=1;}
