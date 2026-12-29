'use strict';
{
  const node = id => document.getElementById(id);
  const selected = name => document.querySelector('input[name="'+name+'"]:checked');
  const label = id => node(id).selectedOptions[0].textContent;
  const workflows = {
    invoices: ['Invoice totals', 'Every expected item appears once. Line amounts and credits add up to the invoice total in the right currency.'],
    prices: ['Product prices', 'Each price belongs to the right product. When the client expects two JSON formats, the text and data agree.'],
    citations: ['Source citations', 'Each selected passage points to the exact source URL and section the reviewer approved.'],
    contacts: ['CRM contacts', 'The expected contacts belong to the right account. A duplicate cannot hide a missing record.'],
    incidents: ['Incident routing', 'The latest assignment and priority agree with the approved incident record after an escalation.'],
    routing: ['Support tickets', 'Search and ticket details must agree with the approved team for each ticket ID, even when the import order changes.'],
    custom: ['Custom workflow', 'We agree on an expected result, one example that should fail and the condition for a successful retest.']
  };
  const evidence = {
    unsure: 'We’ll confirm whether a policy decision is available before including a restriction.',
    provided: 'Compare one restriction with an approved policy decision. The restricted operation is never called.',
    unavailable: 'Review read results only. Internal permissions will remain unverified.'
  };
  const terms = 'Before applicable taxes. We confirm dates, billing and final scope separately.';
  let brief, plain, fee;
  function budget() {
    const s = node('rate').value.trim().replace(',','.');
    const ok = /^[0-9]{1,6}(?:\.[0-9]{1,2})?$/.test(s);
    const cents = ok ? Number(s.split('.')[0])*100 + Number((s.split('.')[1]||'').padEnd(2,'0')) : 0;
    node('rate').setAttribute('aria-invalid', String(Boolean(s) && !cents));
    if (!cents) {
      node('hours').textContent = s ? 'Enter a positive rate with up to two decimals.' : 'Enter a rate to calculate.';
      return;
    }
    const value = Math.ceil(fee * 1000 / cents) / 10;
    node('hours').textContent = '€' + fee + ' equals ' + value.toLocaleString('en-IE',{maximumFractionDigits:1}) +
      (value === 1 ? ' hour' : ' hours') + ' at that rate.';
  }
  function show() {
    const workflow = selected('workflow').value;
    const delivery = selected('delivery').value;
    const pilot = delivery === 'pilot';
    const audience = node('audience').value;
    const policy = node('policy').value;
    const [title, promise] = workflows[workflow];
    node('pipeline').hidden = !pilot;
    node('platform').disabled = !pilot;
    const platform = pilot ? node('platform').value : 'none';
    const service = pilot ? 'CI setup and handover' : 'Release review';
    const items = ['One approved MCP server, one workflow and up to two read-only examples on synthetic data.',
      'A report with expected and observed results, impact and next steps.',
      'One retest of the agreed cases within 30 days.'];
    if (pilot) {
      items.push('One CI pipeline (' + label('platform') + '), reusable tests and a walkthrough.',
        '30 days of Enterprise from workspace creation. No automatic renewal. Annual licensing and ongoing support are separate.');
    }
    fee = pilot ? 590 : 190;
    brief = {requestVersion:2, projectCount:1, workflow, audience, delivery, policy, platform};
    node('for').textContent = label('audience');
    node('brief-title').textContent = title;
    node('promise').textContent = promise;
    node('evidence').textContent = evidence[policy];
    node('price').textContent = '€'+fee;
    node('package').textContent = service;
    node('terms').textContent = terms;
    node('items').replaceChildren(...items.map(text => {
      const row = document.createElement('li');
      row.textContent = text;
      return row;
    }));
    const heading = (audience === 'partner' ? 'Joint example' : service) + ' · ' + title;
    plain = [label('audience') + ' · ' + title, promise, evidence[policy], '', service + ' · €' + fee + ' once',
      ...items.map(s => '• ' + s), '', terms, 'This brief grants no permission to connect or run checks.'].join('\n');
    const body = 'Hello,\n\nI’d like to discuss this scope.\n\n' + plain + '\n\nWhat would be a good next step?';
    node('email').href = 'mailto:contact@khanincreative.com?subject=' + encodeURIComponent('MCP Review Desk · ' + heading) +
      '&body=' + encodeURIComponent(body);
    node('status').textContent = '';
    budget();
  }

  for (const id of ['audience','policy','platform','workflow','delivery']) node(id).addEventListener('change',show);
  node('rate').addEventListener('input',budget);
  node('print').addEventListener('click',() => window.print());
  node('save').addEventListener('click',() => {
    const data = new Blob([JSON.stringify(brief,null,2)+'\n'],{type:'application/json'});
    const url = URL.createObjectURL(data);
    const link = document.createElement('a');
    link.download = 'mcp-review-request.json';
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url),30000);
    node('status').textContent = 'The JSON brief contains only your choices. You can attach it to the draft.';
  });
  node('copy').addEventListener('click',async() => {
    const copy = plain;
    try {
      await navigator.clipboard.writeText(copy);
      if (plain === copy) node('status').textContent = 'Brief copied.';
    } catch {
      node('status').textContent = 'Select the brief above to copy, or save a PDF.';
    }
  });
  const start = () => {
    // Only the predefined links below affect the selected options.
    const tag = location.hash.slice(1);
    if (Object.hasOwn(workflows,tag)) document.querySelector('input[value="'+tag+'"]').checked = true;
    if (tag === 'ci') document.querySelector('input[value="pilot"]').checked = true;
    if (['routing','routing-ci','routing-partner'].includes(tag)) {
      node('audience').value = tag==='routing-partner'?'partner':'team';
      document.querySelector('input[value="routing"]').checked = true;
      document.querySelector('input[value="'+(tag==='routing-ci'?'pilot':'review')+'"]').checked = true;
    }
    if (tag === 'partner') node('audience').value = 'partner';
    show();
  };
  start();
  window.addEventListener('hashchange',start);
}
