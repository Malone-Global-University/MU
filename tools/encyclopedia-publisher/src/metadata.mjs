import {parseDocument, visit} from 'yaml';
import {warning} from './errors.mjs';

// Optional publication metadata. Invalid editorial fields never discard renderable prose.
const known = new Set(['title','description','type','tags','language','aliases','related','uploaded','updated','author']);
export function parseSource(text) {
  const normalized = text.replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');
  const lines = normalized.split('\n');
  if (lines[0]!=='---') return {body:normalized, rawMetadata:{}, diagnostics:[]};
  const end = lines.findIndex((v,i)=>i>0 && v==='---');
  const fallback=message=>({body:normalized,rawMetadata:{},diagnostics:[warning('METADATA_IGNORED',`${message} Entire source retained as Markdown.`)]});
  if(end<0)return fallback('Opening YAML delimiter has no closing --- line.');
  const yaml = lines.slice(1,end).join('\n');
  if(yaml.length>16384)return fallback('Front matter exceeds the supported size.');
  let rawMetadata;
  try{
    const doc = parseDocument(yaml,{schema:'core',uniqueKeys:true,strict:true,customTags:[]});
    if(doc.errors.length||doc.warnings.length)return fallback('Front matter could not be parsed unambiguously.');
    let unsupported=false;
    visit(doc,{Alias(){unsupported=true;}, Node(_key,node){if(node.tag&&!/^tag:yaml\.org,2002:(?:str|map|seq|int|float|bool|null)$/.test(node.tag))unsupported=true;}});
    if(unsupported)return fallback('Unsupported YAML alias or tag.');
    rawMetadata=doc.toJS({maxAliasCount:0});
    if(!rawMetadata||typeof rawMetadata!=='object'||Array.isArray(rawMetadata)||Object.getPrototypeOf(rawMetadata)!==Object.prototype)return fallback('Front matter is not a mapping.');
  }catch{return fallback('Front matter could not be parsed safely.');}
  const diagnostics = [];
  for (const key of Object.keys(rawMetadata)) if (!known.has(key)) diagnostics.push(warning('METADATA_UNMAPPED',`Field '${key}' is not consumed by the provisional preview adapter.`));
  return {body:lines.slice(end+1).join('\n'),rawMetadata,diagnostics};
}
function optionalText(data,key,diagnostics) {
  if (!Object.hasOwn(data,key)) return null;
  const value=data[key];
  if(typeof value!=='string'||!value.trim()||/[\x00-\x1f\x7f]/.test(value)){diagnostics.push(warning('METADATA_IGNORED',`${key} is not a usable single-line string; default used.`));return null;}
  return value.trim();
}
function optionalList(data,key,diagnostics) {
  if (!Object.hasOwn(data,key)) return [];
  const values=Array.isArray(data[key])?data[key]:[data[key]];
  const valid=values.filter(v=>typeof v==='string'&&v.trim()&&!/[\x00-\x1f\x7f]/.test(v));
  if(valid.length!==values.length)diagnostics.push(warning('METADATA_IGNORED',`Unusable ${key} entries were omitted.`));
  return [...new Set(valid.map(v=>v.trim()))];
}
function dateField(data,key,diagnostics) {
  const value=optionalText(data,key,diagnostics); if(!value) return null;
  const iso=/^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const us=/^(\d{1,2})-(\d{1,2})-(\d{4})$/.exec(value);
  if(!iso&&!us){diagnostics.push(warning('METADATA_IGNORED',`Invalid ${key} date; no date invented.`));return null;}
  const [y,m,d]=iso?[+iso[1],+iso[2],+iso[3]]:[+us[3],+us[1],+us[2]];
  const dt=new Date(Date.UTC(y,m-1,d));
  if(dt.getUTCFullYear()!==y||dt.getUTCMonth()!==m-1||dt.getUTCDate()!==d){diagnostics.push(warning('METADATA_IGNORED',`Invalid ${key} date; no date invented.`));return null;}
  return `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
}
// Recover only the exact human-readable legacy classification convention supplied by MGU.
// Preserve the original section in the Markdown body; do not rewrite editorial content.
function legacyClassification(body) {
  const lines=body.split('\n'); const start=lines.findIndex(l=>/^## Classification\s*$/.test(l));
  if(start<0)return {};
  const values={};
  for(const line of lines.slice(start+1)){
    if(/^#{1,2}\s/.test(line))break;
    const m=/^[-*]\s+\*\*(Collection|Division|Category|Subjects):\*\*\s+(.+?)\s*$/.exec(line);
    if(m)values[m[1].toLowerCase()]=m[2];
  }
  return values;
}
export function normalizeMetadata(parsed,context) {
  const d=parsed.rawMetadata;
  const diagnostics=[...parsed.diagnostics];
  const uploaded=dateField(d,'uploaded',diagnostics);let updated=dateField(d,'updated',diagnostics);
  if(uploaded&&updated&&updated<uploaded){diagnostics.push(warning('METADATA_IGNORED','updated precedes uploaded; updated date omitted.'));updated=null;}
  let language=optionalText(d,'language',diagnostics)||'en';
  if(!/^[a-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/.test(language)){diagnostics.push(warning('METADATA_IGNORED','Invalid language tag; defaulting to en.'));language='en';}
  const legacy=legacyClassification(parsed.body);
  const tags=Object.hasOwn(d,'tags')?optionalList(d,'tags',diagnostics):(legacy.subjects??'').split(',').map(v=>v.trim()).filter(Boolean);
  const record={...context,body:parsed.body,title:optionalText(d,'title',diagnostics),description:optionalText(d,'description',diagnostics),contentType:optionalText(d,'type',diagnostics),language,tags:[...new Set(tags)],legacyClassification:legacy,aliases:optionalList(d,'aliases',diagnostics),related:optionalList(d,'related',diagnostics),author:optionalText(d,'author',diagnostics),uploaded,updated};
  if(legacy.subjects&&!Object.hasOwn(d,'tags'))diagnostics.push(warning('LEGACY_TAGS','Tags recovered from legacy Classification section for preview only.'));
  for(const [label,index] of [['division',0],['category',1]]) {
    const expected=context.classification?.path?.[index];
    if(legacy[label]&&expected&&legacy[label].toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')!==expected)diagnostics.push(warning('CLASSIFICATION_REVIEW',`Legacy ${label} differs from directory hierarchy; review before publication.`));
  }
  return {record,diagnostics};
}
