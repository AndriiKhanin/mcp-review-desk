'use strict';
{
  const byId = id => document.getElementById(id);
  if (location.protocol === 'file:') {
    // In a local checkout the example file is already next to this page.
    for (const example of document.querySelectorAll('a[href="price-lab.mjs"]')) {
      example.removeAttribute('download');
      if (example.classList.contains('button')) example.textContent = 'Open local price-lab.mjs ↗';
      example.target = '_blank';
      example.rel = 'noopener';
    }
  }
  const el = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  const path = byId('path');
  const stages = [...document.querySelectorAll('[data-stage]')];
  const options = [...path.options];
  const tags = ['desk', 'sdk', 'jam', 'inspector', 'vercel', 'args', 'message'];
  const replay = byId('replay');
  const pricing = (route, revision) => labRuns.pricing.find(r => r.route === route && r.revision === revision);
  const money = n => n === null ? 'Unavailable' : '€' + n / 100;
  const stack = (c, label) => { c.setAttribute('data-label', label); return c; };
  const words = {pass: 'Match', fail: 'Mismatch', unknown: 'Unverified'};
  const gate = {pass: 'Pass', fail: 'Hold', unknown: 'Unverified'};
  let stage = 'update';

  function display(revision) {
    stage = revision;
    const run = pricing(path.value, stage);
    const badText = run.capTextCents !== 2100;
    const hasData = run.capStructuredCents !== null;
    for (const button of stages) button.setAttribute('aria-pressed', String(stage === button.dataset.stage));
    byId('data-value').textContent = money(run.capStructuredCents);
    byId('data-value').classList.toggle('absent', !hasData);
    byId('text-value').textContent = money(run.capTextCents);
    byId('text-value').classList.toggle('wrong', badText);
    byId('verdict').textContent = run.verdict === 'unknown' ? 'Agreement unverified' :
      run.verdict === 'fail' ? 'Hold the update' : stage === 'retest' ? 'Fix confirmed' : 'Both prices match';
    byId('route-note').textContent = hasData ?
      badText ? 'Both prices arrived. The text used the bag’s price for the cap.' :
        stage === 'retest' ? 'Both formats now use the product ID. The cap and bag match the catalog.' :
          'The data and text agree with the catalog for both products.' :
      badText ? 'Only text reached this view. The catalog check caught the wrong price.' :
        'The text matches the catalog. Switch to ToolMessage to compare both formats.';
  }
  function select(index, revision, scroll) {
    path.selectedIndex = index;
    display(revision);
    if (scroll) {
      replay.scrollIntoView({block: 'center'});
      path.focus({preventScroll: true});
    }
  }
  stages.forEach(button => button.addEventListener('click', () => display(button.dataset.stage)));
  path.addEventListener('change', () => display(stage));
  function linkTo(index, label) {
    const link = el('a', label);
    link.href = '#' + tags[index];
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select(index, 'update', true);
    });
    return link;
  }
  byId('switch-path').addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    select(tags.indexOf('args'), 'update', true);
  });
  const priceRows = byId('paths').tBodies[0];
  const labels = ['Enterprise', 'MCP SDK', 'MCPJam SDK', 'Inspector CLI', 'Vercel AI SDK', 'LangChain · args', 'LangChain · message'];
  options.forEach(({value}, i) => {
    const r = pricing(value, 'update'), after = pricing(value, 'retest');
    const row = el('tr'), head = el('th');
    head.scope = 'row';
    head.append(linkTo(i, labels[i]));
    const price = (r.capStructuredCents === null ? '' : money(r.capStructuredCents) + ' / ') + money(r.capTextCents);
    row.append(head, stack(el('td', price), 'Update price'), stack(el('td', words[r.agreement]), 'Agreement'),
      stack(el('td', gate[r.verdict], 'problem'), 'Update'), stack(el('td', gate[after.verdict], after.verdict), 'Retest'));
    priceRows.append(row);
  });

  const explanations = {
    baseline: ['Reference run', 'All four stores match.',
      'Each path found the approved price and currency for both products. This gives us a starting point for the update.'],
    split: ['Text error', 'One view fails in two stores.',
      'Stores 02 and 04 return the wrong price in text. The plain-argument call reads that text. Five other paths use the correct structured values.'],
    shared: ['Shared error', 'All six paths miss the same two stores.',
      'A change in product order swapped two prices in both views. The apps agree with each other, but the approved list catches the error in stores 02 and 04.'],
    fixed: ['Retest', 'All 24 answers match.',
      'The server now pairs prices with product IDs. All six paths return the correct prices and currencies in every store.'],
    strict: ['Missing evidence', 'Four checks stay open.',
      'The plain-argument path returns text. Its prices are right, but this test specifically requires structured data. The ToolMessage path provides it.']
  };
  const cellLabels = {pass: ['✓','Correct'],fail: ['×','Wrong'],unknown: ['?','Unverified']};
  const filters = [...document.querySelectorAll('[data-app]')];
  const count = answers => answers.filter(a => a === 'pass').length + ' / ' + answers.length;
  function showApps({id,clients,agreement}) {
    for (const b of filters) b.setAttribute('aria-pressed', b.dataset.app === id);
    const body = byId('store-table').tBodies[0];
    body.replaceChildren();
    for (const {route,source,stores} of clients) {
      const row = el('tr');
      const name = el('th', options.find(opt => opt.value === route).textContent);
      name.scope = 'row';
      name.append(el('small', source === null ? 'No structured data' : source === 'text' ? 'Text' : 'Structured data'));
      row.append(name);
      for (const status of stores) {
        const cell = el('td');
        cell.append(el('b', cellLabels[status][0], status));
        cell.firstChild.setAttribute('aria-hidden','true');
        cell.append(el('span', cellLabels[status][1], 'sr-word'));
        row.append(cell);
      }
      body.append(row);
    }
    const [label,title,why] = explanations[id];
    byId('app-label').textContent = label;
    byId('app-title').textContent = title;
    byId('app-why').textContent = why;
    byId('app-correct').textContent = count(clients.flatMap(c => c.stores));
    byId('app-agree').textContent = count(agreement);
  }
  const scenario = id => labRuns.apps.find(run => run.id === id);
  filters.forEach(button => button.addEventListener('click', () => showApps(scenario(button.dataset.app))));
  showApps(scenario('shared'));

  const other = {invoices: 'Invoices', catalog: 'Price lists', citations: 'Citations', contacts: 'Contacts', incidents: 'Incidents'};
  for (const [kind,label] of Object.entries(other)) {
    const row = el('tr');
    const head = el('th', label);
    head.scope = 'row';
    row.append(head);
    for (const step of stages) {
      const current = labRuns.comparisons.filter(r => r.fixture === kind && r.revision === step.dataset.stage);
      if (current.length !== options.length || current.some(r => r.affected !== current[0].affected || r.samples !== current[0].samples)) {
        row.append(el('td', 'See JSON'));
      } else {
        const {affected,samples} = current[0];
        row.append(el('td', (samples - affected) + ' / ' + samples, affected ? 'problem' : ''));
      }
    }
    byId('workflows').tBodies[0].append(row);
  }
  const cap = pricing('Enterprise','update');
  const catalog = (price,other) => ({products:[{sku:'Cap',priceCents:price,currency:'EUR'},{sku:'Bag',priceCents:other,currency:'EUR'}]});
  byId('payload').textContent = JSON.stringify({
    content:[{type:'text',text:JSON.stringify(catalog(cap.capTextCents,cap.capStructuredCents))}],
    structuredContent:catalog(cap.capStructuredCents,cap.capTextCents)
  }, null, 2);
  byId('lab-date').textContent = 'Run on ' + labRuns.date + ' · Node ' + labRuns.node;
  for (const [name,version] of Object.entries({'MCP Review Desk Enterprise':labRuns.enterprise,...labRuns.versions})) {
    byId('versions').append(el('li', name + ' ' + version));
  }
  byId('download').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(labRuns, null, 2) + '\n'], {type: 'application/json'}));
    const a = el('a');
    a.download = 'mcp-lab-results.json';
    a.href = url;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  });
  const mode = byId('client-mode');
  const field = byId('client-code');
  const panel = byId('code-result');
  const status = byId('code-feedback');
  const discuss = byId('mail-code');
  const textInfo = byId('client-info').textContent;
  const localCommand = byId('client-command');
  const clearCode = () => {
    panel.hidden = discuss.hidden = true;
    discuss.removeAttribute('href');
    status.textContent = '';
    field.removeAttribute('aria-invalid');
  };
  mode.addEventListener('change', () => {
    clearCode();
    field.value = '';
    localCommand.textContent = 'node price-lab.mjs --client ' + mode.value;
    const pkg = {sdk: '@modelcontextprotocol/sdk', vercel: '@ai-sdk/mcp',
      args: '@langchain/mcp-adapters', message: '@langchain/mcp-adapters'}[mode.value];
    byId('client-info').textContent = pkg ?
      'Use a trusted test project with ' + pkg + ' already installed. We tested ' + labRuns.versions[pkg] +
        '. The example loads your local package. It does not install dependencies or connect to a remote server.' : textInfo;
  });
  const replyMark = {P: 'Correct', S: 'Swapped', X: 'Missing', U: 'Unexpected'};
  function decode(sample) {
    clearCode();
    const code = field.value.trim().toUpperCase();
    const match = /^MCP1-(LOCAL|SDK|VERCEL|ARGS|MESSAGE)-([PSXU]{6})$/.exec(code);
    if (!match) {
      field.setAttribute('aria-invalid','true');
      status.textContent = 'Paste just the code printed after “Local result code”.';
      return;
    }
    const [, name, marks] = match;
    const textOnly = marks === 'XPXSXP';
    const normal = marks === 'PPPSPP';
    const title = normal ? 'The text price changes, then recovers.' :
      textOnly ? 'The text recovers. Structured data is missing.' : 'This result needs a closer look.';
    const hint = normal ?
      'The two formats disagree in the update. The retest matches the catalog in both formats.' :
      textOnly ? 'You can check the price shown in text, but cannot confirm the two formats agree.' +
        (name === 'ARGS' ? ' Run the ToolMessage mode to check the second view.' : '') :
        marks.includes('U') ? 'At least one result has a different format or value. Check the client version and the two-product example.' :
        marks.includes('X') ? 'One or more formats are unavailable. Check which parts of the reply your SDK exposes.' :
        'This example deliberately swaps two prices in the update text. Check that you ran all three stages with the same client.';
    const table = byId('client-table');
    const chosen = Array.from(mode.options).find(opt => opt.value === name.toLowerCase());
    table.caption.textContent = (sample ? 'Sample · ' : 'Entered code · ') + chosen.textContent;
    table.tBodies[0].replaceChildren();
    for (const [index, stageName] of ['Reference','Update','Retest'].entries()) {
      const row = el('tr');
      const heading = el('th',stageName);
      heading.scope = 'row';
      row.append(heading);
      for (const mark of marks.slice(index * 2, index * 2 + 2)) {
        row.append(el('td',replyMark[mark], 'view-' + mark));
      }
      table.tBodies[0].append(row);
    }
    status.textContent = title;
    byId('code-detail').textContent = hint;
    if (!sample) {
      const body = 'My self-reported result for the public two-product fixture is ' + code +
        '.\nCan we discuss an acceptance check for a similar workflow using synthetic data?';
      discuss.href = 'mailto:contact@khanincreative.com?subject=MCP%20price%20example&body=' + encodeURIComponent(body);
      discuss.hidden = false;
    }
    panel.hidden = false;
  }
  field.addEventListener('input',clearCode);
  field.addEventListener('keydown',e => { if (e.key === 'Enter') decode(false); });
  byId('decode').addEventListener('click',() => decode(false));
  byId('try-sample').addEventListener('click',() => {
    field.value = 'MCP1-' + mode.value.toUpperCase() + '-' + (mode.value === 'args' ? 'XPXSXP' : 'PPPSPP');
    decode(true);
  });

  const follow = () => {
    const index = tags.indexOf(location.hash.slice(1));
    if (index >= 0) select(index, 'update', true);
    const selected = scenario(location.hash.slice(1));
    if (selected) {
      showApps(selected);
      byId('compare').scrollIntoView();
    }
  };
  display('update');
  follow();
  window.addEventListener('hashchange', follow);
}
