// Public site checks run without the private product, a browser or a network.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';

const file=name=>new URL('../docs/'+name,import.meta.url);
const read=name=>readFileSync(file(name));
const page=read('routing.html').toString('utf8');
test('the six public downloads match the dated recording set',()=>{
  const expected=['routing-brief.pdf','routing-client.zip','routing-review.pdf','routing-transcript.txt','routing.mp4','routing.vtt'];
  const manifest=read('routing-SHA256SUMS.txt').toString('utf8').trim().split(/\r?\n/);
  assert.deepEqual(manifest.map(line=>line.slice(66)),expected);
  for(const [i,name] of expected.entries()){
    const data=read(name);
    assert.ok(data.length>100);
    assert.equal(manifest[i],createHash('sha256').update(data).digest('hex')+'  '+name);
    if(name.endsWith('.pdf'))assert.equal(data.subarray(0,5).toString(),'%PDF-');
  }
  assert.equal(read('routing.mp4').subarray(4,8).toString(),'ftyp');
  assert.match(read('routing.vtt').toString(),/^WEBVTT/);
  assert.equal(read('routing-client.zip').subarray(0,2).toString(),'PK');
});
test('all ticket rows reflect the same two swapped assignments and their correction',()=>{
  const rows=[...page.matchAll(/<tr data-reference="([^"]+)" data-retest="([^"]+)"[^>]*><th scope="row">([^<]+)<\/th><td>([^<]+)<\/td><td>([^<]+)<\/td><td>([^<]+)<\/td><\/tr>/g)];
  const failures=[],expected=[],actual=[];
  assert.equal(rows.length,6);
  for(const [i,[,before,after,id,team,search,detail]] of rows.entries()){
    assert.equal(id,'SR-'+(101+i));
    assert.deepEqual(before.split(' '),[team,team]);
    assert.deepEqual(after.split(' '),[team,team]);
    assert.equal(search,detail);
    expected.push(team);actual.push(search);
    if(search!==team)failures.push([id,team,search]);
  }
  assert.deepEqual(expected.sort(),actual.sort());
  assert.deepEqual(failures,[['SR-102','Delivery','Refunds'],['SR-104','Refunds','Delivery']]);
  assert.match(page,/zero restricted calls/);
  assert.match(page,/synthetic/i);
});
test('the demonstration is self-contained and keeps each offer on the ticket workflow',()=>{
  assert.match(page,/connect-src 'none'/);
  assert.deepEqual([...page.matchAll(/data-time="([^"]+)"/g)].map(m=>Number(m[1])),[0,12.1,23.3,40.9,53.35,60]);
  for(const [,value] of page.matchAll(/(?:src|href|poster)="([^"]+)"/g)){
    if(value.startsWith('#')){assert.ok(page.includes('id="'+value.slice(1)+'"'));continue;}
    if(/^(?:https:|mailto:)/.test(value))continue;
    const name=value.split('#')[0];
    assert.match(name,/^[a-zA-Z0-9.-]+$/);
    assert.ok(statSync(file(name)).isFile());
  }
  for(const href of ['scope.html#routing','scope.html#routing-ci','scope.html#routing-partner','check.html#routing']){
    assert.ok(page.includes('href="'+href+'"'));
  }
  for(const name of ['index.html','partners.html','lab.html','check.html']){
    assert.match(read(name).toString(),/href="routing\.html(?:#[^"]+)?"/);
  }
  assert.doesNotMatch(page,/C:[\\\/]|127\.0\.0\.1|file:|private\/|review-set\.json|evidence\.json|trial-kit\.zip/i);
});
