// Run from the repository root with node --test test/one-check.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {tmpdir} from 'node:os';

const runner=fileURLToPath(new URL('../docs/one-check.js',import.meta.url));
const json=JSON.stringify,pass='MATCH';
const fixture=x=>json({content:[],structuredContent:x});
const sample=fixture({employee:[{team:'private-01'}]});
const rule={format:'mcp-one-check/1',source:'structured',path:['employee',0,'team'],expected:'private-01'};
function cli(args,input,code,reason){
  const r=spawnSync(process.execPath,[runner,...args],{input,encoding:'utf8',windowsHide:true,timeout:13000});
  assert.equal(r.status,code,r.stderr||r.stdout);
  assert.equal(r.stderr,'');
  assert.deepEqual(JSON.parse(r.stdout),{format:'mcp-one-result/1',status:['pass','fail','unknown'][code],reason,releaseApproved:false});
  assert.doesNotMatch(r.stdout,/employee|private-|team|\.json/);
}
function cases(t){
  const dir=mkdtempSync(join(tmpdir(),'one-field-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const plan=join(dir,'rule.json');
  return (input,code,reason,r=rule)=>{
    writeFileSync(plan,typeof r==='string'?r:json(r));
    cli([plan],input,code,reason);
  };
}
test('example is reproducible and never authorizes release',()=>{
  cli(['--example','reference'],'',0,pass);
  cli(['--example','update'],'',1,'CHANGED');
  cli(['--example','missing'],'',2,'NO_DATA');
  cli(['--example','fixed'],'',0,pass);
  cli([],'',2,'USAGE');
});
test('one path is type-sensitive including object keys and array positions',t=>{
  const check=cases(t);
  check(sample,0,pass);
  check('\ufeff'+sample,0,pass);
  check(fixture({employee:[]}),1,'MISSING');
  check(fixture({employee:{0:{team:'private-01'}}}),1,'TYPE');
  check(fixture({employee:[{team:1}]}),1,'TYPE');
  check(fixture({employee:[{team:'PRIVATE-01'}]}),1,'CHANGED');
  check(fixture({employee:[{team:'private-01',internal:'private-answer'}]}),0,pass);
  check(fixture({open:false}),0,pass,{...rule,path:['open'],expected:false});
  check(fixture({total:325}),0,pass,{...rule,path:['total'],expected:325});
  check(fixture({total:'325'}),1,'TYPE',{...rule,path:['total'],expected:325});
});
test('uncertain, invalid and incomplete observations stay unverified',t=>{
  const check=cases(t);
  for(const [input,reason] of [
    ['{}','REPLY'],['null','REPLY'],['[broken','JSON'],['{"content":[],"extra":12.5}','NUMBER'],
    ['{"content":[],"extra":9007199254740993}','NUMBER'],
    ['{"content":[],"extra":3e0}','NUMBER'],
    ['{"content":[],"extra":"\\ud800"}','JSON'],
    ['{"content":[],"extra":true,}','JSON'],[sample+'{}','JSON'],
    ['{"content":[],"content":[]}','DUPLICATE'],
    ['{"content":[],"con\\u0074ent":[]}','DUPLICATE'],
    [json({content:[],isError:true}),'INCOMPLETE'],[json({content:[],resultType:'pending'}),'INCOMPLETE'],
    [json({content:[],jsonrpc:'2.0'}),'REPLY'],[json({content:[]}),'NO_DATA'],
    [' '.repeat(131073),'TOO_LARGE'],['['.repeat(17)+'0'+']'.repeat(17),'TOO_COMPLEX'],
    [Buffer.from([255,254,123]),'ENCODING']
  ])check(input,2,reason);
  for(const step of [{extra:1},{expected:[]},{path:[]},{path:['__proto__']},{path:[0]},{path:['bad','*']},{source:'auto'}])
    check(sample,2,'RULE',{...rule,...step});
});
test('text and structured projections cannot silently substitute for one another',t=>{
  const check=cases(t);
  const a=JSON.parse(sample);
  const text={type:'text',text:json({employee:[{team:'private-02'}]})};
  const textRule={...rule,source:'text'};
  const dual=json({...a,content:[text]});
  check(dual,0,pass);
  check(dual,1,'CHANGED',textRule);
  check(sample,2,'NO_TEXT',textRule);
  check(json({content:[text,text]}),2,'NO_TEXT',textRule);
  check(json({content:[{type:'text',text:'{"team":0,"team":1}'}]}),2,'DUPLICATE',textRule);
  check(json({content:[{type:'text',text:'[]'}]}),2,'TEXT_OBJECT',textRule);
});
