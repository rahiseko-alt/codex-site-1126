import assert from 'node:assert/strict';
import { generateKeyPairSync, sign } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { digest, fingerprints, gate } from '../scripts/site-flow.mjs';

const skill = new URL('../.agents/skills/verify-site-motion/examples/',import.meta.url);
const read = path => JSON.parse(readFileSync(new URL(path,skill),'utf8'));
const cli = fileURLToPath(new URL('../scripts/site-flow.mjs',import.meta.url));
const site='motion-fixture';
const originalUrl='https://example.test/';
const slot='intro.copy';
const observation=read('motion-observations.json');
observation.source=originalUrl;
observation.rows.push({...observation.rows[0],kind:'material',id:slot,value:{type:'text',content:'Original'}});
const design={
  version:1,site,observationDigest:digest(observation),rowIds:observation.rows.map(r=>r.id),motionPlans:[read('motion-plan.json')],
};

function fixture(t) {
  const root=mkdtempSync(join(tmpdir(),'site-flow-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  const {publicKey,privateKey}=generateKeyPairSync('ed25519');
  const key=publicKey.export({type:'spki',format:'pem'});
  const record='docs/site-workflows/'+site;
  const audit='docs/site-audits/'+site;
  const folder='sites/'+site;
  const write=(relative,value)=>{
    const path=join(root,relative);
    mkdirSync(dirname(path),{recursive:true});
    writeFileSync(path,value);
  };
  const save=(relative,value)=>write(relative,JSON.stringify(value));
  const run=(stage,options={})=>gate({root,site,stage,key,...options});
  const approve=stage=>{
    const {statement}=run(stage,{statement:true});
    save(record+'/'+stage+'.approval.json',{statement,signature:sign(null,Buffer.from(JSON.stringify(statement)),privateKey).toString('base64')});
  };
  const build=(which=folder,heading='Original')=>write(which+'/dist/index.html',`<!doctype html><h1>${heading}</h1>`);
  const prepare=()=>{
    save(audit+'/original.json',observation);
    save(record+'/design.json',design);
    write(folder+'/index.html','<!doctype html><main>Fixture</main>');
    save(folder+'/materials.json',{[slot]:'Original'});
    build();
    save(record+'/reproduction.json',{...observation,...fingerprints(join(root,folder))});
  };
  const command=(...args)=>spawnSync(process.execPath,[cli,...args],{
    cwd:root,env:{...process.env,SITE_FLOW_APPROVER_PUBLIC_KEY:key},encoding:'utf8',
  });
  save(record+'/site.json',{version:1,site,originalUrl});
  return {root,record,audit,folder,save,write,run,approve,prepare,build,command};
}

test('スキルの署名なしで分析後の工程に進めない',t=>{
  const f=fixture(t);
  f.prepare();
  assert.throws(()=>f.run('design'),/analysis\.approval/);
  assert.throws(()=>f.run('implementation'),/analysis\.approval/);
  const {statement}=f.run('analysis',{statement:true});
  f.save(f.record+'/analysis.approval.json',{statement,signature:'unsigned'});
  assert.throws(()=>f.run('design'),/署名/);
  f.approve('analysis');
  assert.equal(f.run('design').skill,'verify-site-motion');
});

test('未確認の原版や要約した設計図は実装前に止まる',t=>{
  const f=fixture(t);
  f.approve('analysis');
  f.prepare();
  f.save(f.record+'/design.json',{...design,rowIds:design.rowIds.slice(1)});
  assert.throws(()=>f.run('implementation'),/省略/);
  f.save(f.record+'/design.json',{...design,motionPlans:[]});
  assert.throws(()=>f.run('implementation'),/実行計画/);
  const unresolved=structuredClone(observation);
  unresolved.rows[0].status='未確認';
  unresolved.rows[0].reason='途中を観測できない';
  f.save(f.audit+'/original.json',unresolved);
  assert.throws(()=>f.run('design'),/unresolved/);
});

test('検査したソースとビルドだけが梱包でき、差分があればファイルを作らない',t=>{
  const f=fixture(t);
  f.approve('analysis');
  f.prepare();
  f.save(f.record+'/reproduction-hosting.json',{project_id:'fixture',static:{directory:'dist'}});
  const out=join(f.root,'release.tgz');
  assert.equal(f.command('package',site,'reproduction-review',out).status,0);
  assert.ok(existsSync(out));
  f.build(f.folder,'Mutated');
  const refused=join(f.root,'refused.tgz');
  assert.equal(f.command('package',site,'reproduction-review',refused).status,1);
  assert.equal(existsSync(refused),false);
  f.build();
  const changed=structuredClone(observation);
  changed.rows.find(r=>r.kind==='layout').value.rectPx[0]++;
  f.save(f.record+'/reproduction.json',{...changed,...fingerprints(join(f.root,f.folder))});
  assert.throws(()=>f.run('reproduction-review'),/changed/);
});

test('再現版承認後に指定素材だけを生成し、構成や演出の書き換えを拒否する',t=>{
  const f=fixture(t);
  f.approve('analysis');
  f.prepare();
  assert.equal(f.run('reproduction-review').ok,true);
  assert.throws(()=>f.run('arrangement'),/reproduction-approval\.approval/);
  f.approve('reproduction-approval');
  f.save(f.record+'/materials.json',[slot]);
  assert.throws(()=>f.run('arrangement'),/arrangement\.approval/);
  f.approve('arrangement');
  assert.equal(f.run('arrangement').skill,'localize-recreated-site');
  assert.equal(f.command('generate-arrangement',site,'missing.json').status,1);
  const bad=join(f.root,'sites',site+'-arranged');
  assert.equal(existsSync(bad),false);
  f.save('values.json',{unapproved:'Replacement'});
  assert.equal(f.command('generate-arrangement',site,'values.json').status,1);
  assert.equal(existsSync(bad),false);
  f.save('values.json',{[slot]:'Replacement'});
  assert.equal(f.command('generate-arrangement',site,'values.json').status,0);
  const variant=f.folder+'-arranged';
  assert.equal(readFileSync(join(f.root,variant,'index.html'),'utf8'),readFileSync(join(f.root,f.folder,'index.html'),'utf8'));
  f.build(variant,'Replacement');
  const after=structuredClone(observation);
  after.rows.find(r=>r.id===slot).value.content='Replacement';
  f.save(f.record+'/arranged.json',{...after,...fingerprints(join(f.root,variant))});
  assert.equal(f.run('arrangement-review').ok,true);
  assert.throws(()=>f.run('arrangement-release'),/arrangement-release\.approval/);
  f.approve('arrangement-release');
  assert.equal(f.run('arrangement-release').ok,true);
  f.write(variant+'/index.html','<!doctype html><main>Different</main>');
  assert.throws(()=>f.run('arrangement-verification'),/素材データ以外/);
});

test('承認後の再実測に古い再現版署名を流用できない',t=>{
  const f=fixture(t);
  f.approve('analysis');
  f.prepare();
  f.approve('reproduction-approval');
  f.write(f.folder+'/index.html','changed source');
  f.save(f.record+'/reproduction.json',{...observation,...fingerprints(join(f.root,f.folder))});
  assert.throws(()=>f.run('arrangement'),/承認後に変更/);
});

test('Gitの変更検査も工程を通っていないサイトを拒否する',t=>{
  const f=fixture(t);
  const git=(...args)=>spawnSync('git',args,{cwd:f.root,encoding:'utf8'});
  assert.equal(git('init','-q').status,0);
  const commit=()=>git('-c','user.name=Fixture','-c','user.email=fixture@example.test','commit','-qm','fixture');
  assert.equal(git('add','docs').status,0);
  assert.equal(commit().status,0);
  const base=git('rev-parse','HEAD').stdout.trim();
  f.write(f.folder+'/index.html','<!doctype html><h1>Attempt to skip the flow</h1>');
  assert.equal(git('add','sites').status,0);
  const staged=f.command('staged');
  assert.equal(staged.status,1);
  assert.match(staged.stderr,/analysis\.approval/);
  assert.equal(commit().status,0);
  const ci=f.command('changed',base);
  assert.equal(ci.status,1);
  assert.match(ci.stderr,/analysis\.approval/);
});
