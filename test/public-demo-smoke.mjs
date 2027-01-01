import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

const {chromium} = await import(process.env.PLAYWRIGHT_MODULE
  ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href
  : 'playwright');
const url = 'https://andriikhanin.github.io/mcp-review-desk/enterprise-demo.html';
const collector = 'https://mcp-review-desk-demo-metrics.andrii-khanin.workers.dev/event';
const scenarios = [
  {label:'Reference', decision:'Ready for review', passed:4, failed:0, unknown:0, exit:0},
  {label:'Update', decision:'Release held', passed:2, failed:2, unknown:0, exit:1},
  {label:'Retest', decision:'Ready for review', passed:4, failed:0, unknown:0, exit:0},
  {label:'Missing evidence', decision:'Evidence needed', passed:3, failed:0, unknown:1, exit:2},
];

async function download(page, region, name, filename) {
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    region.getByRole('button', {name, exact:true}).click(),
  ]);
  assert.equal(file.suggestedFilename(), filename);
  assert.equal(await file.failure(), null);
  return readFile(await file.path(), 'utf8');
}

for (let attempt=1; attempt<=2; attempt++) {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  let step = 'load public demo';
  try {
    const page = await browser.newPage({acceptDownloads:true});
    page.setDefaultTimeout(10000);
    if (process.env.DEMO_ALERT_PROBE==='export') {
      await page.addInitScript(()=>{
        const create=URL.createObjectURL.bind(URL);
        URL.createObjectURL=blob=>create(blob.type==='application/json'
          ? new Blob(['invalid JSON from isolated alert probe'],{type:blob.type})
          : blob);
      });
    }
    const events=[];
    await page.route(collector,async route=>{
      events.push(JSON.parse(route.request().postData()));
      await route.fulfill({status:204,headers:{'access-control-allow-origin':new URL(url).origin}});
    });
    if (process.env.DEMO_PAGE_FILE) {
      const html=await readFile(process.env.DEMO_PAGE_FILE,'utf8');
      await page.route(url,route=>route.fulfill({contentType:'text/html; charset=utf-8',body:html}));
    }
    const response = await page.goto(url, {waitUntil:'domcontentloaded'});
    assert.equal(response?.status(), 200);
    const region = page.getByRole('region', {name:'Product catalog demo', exact:true});
    for (const [index, scenario] of scenarios.entries()) {
      const {label, decision, passed, failed, unknown, exit} = scenario;
      step = label + ' UI';
      await region.getByRole('button', {name:label, exact:true}).click();
      if (process.env.DEMO_ALERT_PROBE==='scenario' && index===0) {
        await region.getByText('CI exit 0',{exact:true}).evaluate(element=>{element.textContent='CI exit 9'});
      }
      const contents = await region.innerText();
      assert.ok(contents.includes(decision), 'Unexpected release decision');
      assert.ok(contents.includes(`${passed} / 4 stores passed`), 'Unexpected number of passing stores');
      assert.ok(contents.includes(`CI exit ${exit}`), 'Unexpected CI exit code');

      step = label + ' JSON download';
      const json = JSON.parse(await download(page, region, 'Download report · JSON', `enterprise-catalog-${index}.json`));
      assert.equal(json.scope, 'synthetic-demo');
      assert.equal(json.ciExitCode, exit);
      assert.equal(json.report.format, 'mcp-trial-verdict/1');
      assert.deepEqual(['total','passed','failed','unknown'].map(key=>json.report.stats[key]), [4,passed,failed,unknown]);
      assert.deepEqual(json.report.rows.map(row=>row.id), ['Store-01','Store-02','Store-03','Store-04']);
      if (label==='Update') assert.deepEqual(json.report.rows.filter(row=>row.status==='fail').map(row=>row.id), ['Store-02','Store-04']);

      step = label + ' JUnit XML download';
      const xml = await download(page, region, 'JUnit XML', `enterprise-catalog-${index}.xml`);
      const parsed = await page.evaluate(source=>{
        const doc=new DOMParser().parseFromString(source,'application/xml');
        const suite=doc.documentElement;
        if (suite.tagName!=='testsuite' || doc.querySelector('parsererror')) return null;
        return {
          tests:Number(suite.getAttribute('tests')),
          cases:suite.querySelectorAll('testcase').length,
          failures:suite.querySelectorAll('failure').length,
          errors:suite.querySelectorAll('error').length,
        };
      }, xml);
      assert.deepEqual(parsed, {
        tests:json.report.checks.total, cases:json.report.checks.total,
        failures:json.report.checks.failed, errors:json.report.checks.unknown,
      });
      console.log(`${label}: ${passed}/4, CI ${exit}, JSON and JUnit verified`);
    }
    step = 'optional usage metrics';
    assert.deepEqual(events,[], 'The demo sent metrics without consent');
    await region.getByText('Demo usage preferences',{exact:true}).click();
    const [consent] = await Promise.all([
      page.waitForRequest(collector),
      region.getByRole('button',{name:'Share demo usage for this visit',exact:true}).click()
    ]);
    const [activity] = await Promise.all([
      page.waitForRequest(collector),
      region.getByRole('button',{name:'Retest',exact:true}).click()
    ]);
    const view=consent.postDataJSON();
    assert.deepEqual(Object.keys(view).sort(),['event','session','source']);
    assert.equal(view.event,'view');
    assert.equal(activity.postDataJSON().event,'retest');
    assert.equal(activity.postDataJSON().session,view.session);
    await region.getByRole('button',{name:'Stop sharing demo usage',exact:true}).click();
    const revoked = page.waitForRequest(collector,{timeout:500}).then(()=>false,()=>true);
    await region.getByRole('button',{name:'Reference',exact:true}).click();
    assert.ok(await revoked,'The demo sent metrics after consent was revoked');
    console.log('Usage consent, event payloads and revocation verified with isolated requests');
    break;
  } catch (error) {
    console.error(`Attempt ${attempt}, ${step}: ${error.message}`);
    if (attempt===2) throw error;
  } finally {
    await browser.close();
  }
}
