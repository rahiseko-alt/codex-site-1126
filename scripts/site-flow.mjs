import { createHash, createPublicKey, verify } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { chmodSync, copyFileSync, existsSync, linkSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { compareTables } from '../.agents/skills/verify-site-motion/scripts/compare-tables.mjs';
import { compileMotionPlan } from '../.agents/skills/verify-site-motion/scripts/run-motion-plan.mjs';

const verifySkill = 'verify-site-motion';
const arrangeSkill = 'localize-recreated-site';
const stages = {
  analysis: verifySkill, design: verifySkill, implementation: verifySkill,
  verification: verifySkill, 'reproduction-review': verifySkill, 'reproduction-approval': verifySkill,
  arrangement: arrangeSkill, 'arrangement-verification': arrangeSkill, 'arrangement-review': arrangeSkill, 'arrangement-release': arrangeSkill,
};
const sitePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ignored = new Set(['dist','node_modules','.git','test-results','playwright-report']);
const same = (a,b) => JSON.stringify(a)===JSON.stringify(b);
function check(ok, message) {
  if (!ok) throw new Error(message);
}
const sha256 = data => createHash('sha256').update(data).digest('hex');
export const digest = value => sha256(JSON.stringify(value));

function json(path) {
  check(existsSync(path), `必要な成果物がありません: ${path}`);
  return JSON.parse(readFileSync(path,'utf8'));
}

function filesIn(root, skip = new Set()) {
  check(existsSync(root) && lstatSync(root).isDirectory(), `ディレクトリがありません: ${root}`);
  const files=[];
  function walk(dir,prefix) {
    const entries=readdirSync(dir,{withFileTypes:true});
    for (const entry of entries.sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0)) {
      const path=prefix+entry.name;
      if (skip.has(path)) continue;
      if (entry.isDirectory()) walk(join(dir,entry.name),path+'/');
      else {
        check(entry.isFile(),`通常ファイル以外は成果物に含められません: ${path}`);
        const absolute=join(dir,entry.name);
        files.push([path,sha256(readFileSync(absolute)),Boolean(lstatSync(absolute).mode & 0o111)]);
      }
    }
  }
  walk(root,'');
  return files;
}

export function fingerprints(folder) {
  const build=filesIn(join(folder,'dist'));
  check(build.some(([path])=>path==='index.html'),'dist/index.html がありません');
  return {sourceDigest:digest(filesIn(folder,ignored)),buildDigest:digest(build)};
}

function compare(before,after,materialIds=[]) {
  const result=compareTables(before,after,materialIds);
  const problem=result.changes.find(change=>change.type!=='allowed-material');
  check(result.ok,`照合不合格: ${problem?.type} ${problem?.path}`);
}

function checkDesign(original,design) {
  check(design?.version===1 && design.site===original.site && Object.keys(design).every(key=>
    ['version','site','observationDigest','rowIds','motionPlans'].includes(key)),
  '設計図に書けるのは原版の参照、行ID、演出と要素の対応です');
  check(design.observationDigest===digest(original),'設計図が参照する原版JSONが変わっています');
  check(Array.isArray(design.rowIds)&&same([...design.rowIds].sort(),original.rows.map(row=>row.id).sort()),
    '設計図に行の省略、追加、または重複があります');
  const scopeKey=({route,viewport,section,state})=>JSON.stringify([route,viewport,section,state]);
  const scopes=new Set(original.rows.filter(row=>row.kind==='motion').map(scopeKey));
  check(Array.isArray(design.motionPlans),'設計図に motionPlans が必要です');
  for (const plan of design.motionPlans) {
    check(plan.scope && scopes.delete(scopeKey(plan.scope)), '演出計画の範囲が原版と違うか重複しています');
    compileMotionPlan(original,plan);
  }
  check(!scopes.size,'実行計画のない演出があります');
}

function checkRecordedBuild(folder, observations) {
  const build=fingerprints(folder);
  check(build.sourceDigest===observations.sourceDigest && build.buildDigest===observations.buildDigest,
    '実測表と現在のソースまたはビルドのSHA-256が違います');
  return {...build,tableDigest:digest(observations)};
}

export function gate({root,site,stage,key,statement=false}) {
  check(sitePattern.test(site??'') && !site.endsWith('-arranged'),'サイトIDが不正です');
  check(Object.hasOwn(stages,stage),`未定義の工程: ${stage}`);
  const record=join(root,'docs','site-workflows',site);
  const read=name=>json(join(record,name+'.json'));
  const source=read('site');
  check(source.version===1 && source.site===site && typeof source.originalUrl==='string' &&
    /^https?:\/\//.test(source.originalUrl),'site.json のサイトまたは原版URLが不正です');
  const pass=details=>({ok:true,stage,site,skill:stages[stage],skillFile:`.agents/skills/${stages[stage]}/SKILL.md`,...details});
  function approve(name, claim) {
    const expected={version:1,site,stage:name,skill:stages[name],claim};
    if (statement && stage===name) return expected;
    const receipt=read(name+'.approval');
    check(same(receipt.statement,expected)&&typeof receipt.signature==='string',
      `承認先が違うか、承認後に変更されました: ${name}`);
    check(key,'所有者の承認公開鍵 SITE_FLOW_APPROVER_PUBLIC_KEY が必要です');
    const publicKey=createPublicKey(key);
    check(publicKey.asymmetricKeyType==='ed25519' && verify(null,Buffer.from(JSON.stringify(expected)),publicKey,Buffer.from(receipt.signature,'base64')),
      `承認者の署名が確認できません: ${name}`);
    return null;
  }

  const activation=approve('analysis',{originalUrl:source.originalUrl});
  if (stage==='analysis') return pass({statement:activation});
  const original=json(join(root,'docs','site-audits',site,'original.json'));
  check(original.site===site && original.source===source.originalUrl,'原版JSONのサイトまたはURLが違います');
  compare(original,original);
  if (stage==='design') return pass({original:digest(original)});
  const design=read('design');
  checkDesign(original,design);
  if (stage==='implementation') return pass({design:digest(design)});

  const reproductionFolder=join(root,'sites',site);
  if (stage==='verification') return pass(fingerprints(reproductionFolder));
  const reproduction=read('reproduction');
  compare(original,reproduction);
  const base=checkRecordedBuild(reproductionFolder,reproduction);
  const reproductionClaim={original:digest(original),design:digest(design),...base};
  if (stage==='reproduction-review') return pass(reproductionClaim);
  const accepted=approve('reproduction-approval',reproductionClaim);
  if (stage==='reproduction-approval') return pass({statement:accepted});

  const materials=read('materials');
  const rows=new Map(reproduction.rows.map(row=>[row.id,row]));
  check(Array.isArray(materials) && materials.length && materials.length===new Set(materials).size &&
    materials.every(id=>rows.get(id)?.kind==='material'),'指定できる差し替えは既存の素材行だけです');
  const arrangement=approve('arrangement',{reproduction:base,materials});
  if (stage==='arrangement') return pass({statement:arrangement});

  const variantFolder=join(root,'sites',site+'-arranged');
  const immutable=folder=>filesIn(folder,ignored).filter(([path])=>path!=='materials.json');
  check(same(immutable(reproductionFolder),immutable(variantFolder)),'素材データ以外のファイルが変わっています');
  const before=json(join(reproductionFolder,'materials.json'));
  const after=json(join(variantFolder,'materials.json'));
  const originalSlots=Object.keys(before).sort();
  check(same(originalSlots,Object.keys(after).sort()) &&
    materials.every(id=>Object.hasOwn(before,id)) &&
    originalSlots.every(id=>materials.includes(id)||same(before[id],after[id])),
  '許可されていない素材の追加、削除、変更があります');
  if (stage==='arrangement-verification') return pass(fingerprints(variantFolder));

  const variant=read('arranged');
  compare(reproduction,variant,materials);
  const candidateRows=new Map(variant.rows.map(row=>[row.id,row]));
  for (const id of materials) {
    check(before[id]===rows.get(id).value.content && after[id]===candidateRows.get(id).value.content,
      `差し替えデータと実測が一致しません: ${id}`);
  }
  const release=checkRecordedBuild(variantFolder,variant);
  if (stage==='arrangement-review') return pass(release);
  const approval=approve('arrangement-release',{...release,reproduction:base,materials});
  return pass({statement:approval,...release});
}

export function generateArrangement({root,site,key,replacements}) {
  gate({root,site,stage:'arrangement',key});
  const source=join(root,'sites',site);
  const output=join(root,'sites',site+'-arranged');
  const slots=json(join(source,'materials.json'));
  const approved=json(join(root,'docs','site-workflows',site,'materials.json'));
  check(replacements && !Array.isArray(replacements) && Object.keys(replacements).length &&
    Object.entries(replacements).every(([id,value])=>approved.includes(id) &&
      Object.hasOwn(slots,id) && typeof value==='string' && value.trim()),
    '指定済みの素材行に置く値だけを入力できます');
  const files=filesIn(source,ignored);
  mkdirSync(output);
  for (const [path,,executable] of files) {
    if (path==='materials.json') continue;
    const to=join(output,path);
    mkdirSync(resolve(to,'..'),{recursive:true});
    copyFileSync(join(source,path),to);
    chmodSync(to,executable?0o755:0o644);
  }
  writeFileSync(join(output,'materials.json'),JSON.stringify({...slots,...replacements},null,2)+'\n',{flag:'wx'});
  return output;
}

function changedSites(root,gitArgs) {
  const changes=execFileSync('git',['diff','--name-only','-z',...gitArgs],{cwd:root,encoding:'utf8'});
  const folders=new Set(changes.split('\0').flatMap(path=>/^sites\/([^/]+)\//.exec(path)?.[1]??[]));
  return [...folders].filter(folder=>existsSync(join(root,'sites',folder))).map(folder=>{
    const arranged=folder.endsWith('-arranged');
    return {folder,arranged,site:arranged?folder.slice(0,-9):folder};
  });
}

function checkStaged(root,key) {
  for (const {folder,site,arranged} of changedSites(root,['--cached','--diff-filter=ACMRD'])) {
    const paths=[`sites/${folder}`,`docs/site-workflows/${site}`,`docs/site-audits/${site}`];
    check(!execFileSync('git',['diff','--name-only','--',...paths],{cwd:root,encoding:'utf8'}).trim(),
      'このサイトや工程の未ステージ変更を確認してからコミットしてください');
    gate({root,site,stage:arranged?'arrangement-verification':'implementation',key});
  }
}

function checkChanged(root,base,key) {
  check(/^[0-9a-f]{40}$/i.test(base??''),'git-base は比較元のコミットSHAを使います');
  const build=folder=>{
    const cwd=join(root,'sites',folder);
    if (!existsSync(join(cwd,'package.json'))) return;
    execFileSync('npm',['ci'],{cwd,stdio:'inherit'});
    execFileSync('npm',['run','build'],{cwd,stdio:'inherit'});
  };
  const built=new Set();
  for (const {folder,site,arranged} of changedSites(root,[base+'...HEAD'])) {
    gate({root,site,stage:'implementation',key});
    for (const name of arranged?[site,folder]:[folder]) {
      if (!built.has(name)) { build(name); built.add(name); }
    }
    gate({root,site,stage:arranged?'arrangement-release':'reproduction-review',key});
  }
}

function main(args) {
  const [action,site,stage,path]=args;
  const root=process.cwd();
  const key=process.env.SITE_FLOW_APPROVER_PUBLIC_KEY;
  if (args.length===1 && action==='staged') return checkStaged(root,key);
  if (args.length===2 && action==='changed') return checkChanged(root,site,key);
  if (args.length===2 && action==='fingerprints') {
    check(sitePattern.test(site),'サイトIDが不正です');
    console.log(JSON.stringify(fingerprints(join(root,'sites',site)),null,2));
    return;
  }
  if (args.length===3 && action==='generate-arrangement') {
    console.log(generateArrangement({root,site,key,replacements:json(stage)}));
    return;
  }
  if (args.length===4 && action==='package') {
    check(['reproduction-review','arrangement-release'].includes(stage),'公開成果物を生成できない工程です');
    const result=gate({root,site,stage,key});
    const folder=join(root,'sites',stage==='arrangement-release'?site+'-arranged':site);
    const target=resolve(path);
    check(!existsSync(target)&&!target.startsWith(folder+'/'),'サイトフォルダ外の新規アーカイブを指定してください');
    const temp=mkdtempSync(join(dirname(target),'.site-flow-'));
    try {
      const archive=join(temp,'site.tar.gz');
      const manifest=stage==='arrangement-release'?'arranged-hosting.json':'reproduction-hosting.json';
      const record=join(root,'docs','site-workflows',site);
      const config=json(join(record,manifest));
      check(config.static?.directory==='dist'&&typeof config.project_id==='string'&&config.project_id,
        'パッケージに対応するSitesの静的ホスティング設定が必要です');
      if(stage==='arrangement-release') {
        check(config.project_id!==json(join(record,'reproduction-hosting.json')).project_id, 'アレンジには別の公開先が必要です');
      }
      mkdirSync(join(temp,'.openai'));
      writeFileSync(join(temp,'.openai','hosting.json'),JSON.stringify(config));
      execFileSync('tar',['-czf',archive,'-C',folder,'dist','-C',temp,'.openai/hosting.json'],{stdio:'inherit'});
      gate({root,site,stage,key});
      linkSync(archive,target);
    } finally {
      rmSync(temp,{recursive:true,force:true});
    }
    console.log(JSON.stringify(result,null,2));
    return;
  }
  check(args.length===3 && ['gate','statement'].includes(action),
    'Usage: site-flow.mjs gate|statement <site> <stage>');
  const result=gate({root,site,stage,key,statement:action==='statement'});
  if (action==='statement') check(result.statement,'この工程は署名対象ではありません');
  console.log(JSON.stringify(action==='statement'?result.statement:result,null,2));
}

if (process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  try { main(process.argv.slice(2)); }
  catch(error) { console.error(error.message);process.exitCode=1; }
}
