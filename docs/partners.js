'use strict';
// A display-only replay of three fictional examples from the published report.
// Integer cents, with the original INV- prefix omitted in the line table.
const examples = {
  swap: {
    number:332, rows:[[3500,2],[3500,0],[800,1]],
    headline:'Same total. Different items.',
    text:'Line 332-1 appears twice. Line 332-2 disappears. Both are worth €35, so checking the total alone misses the error.'
  },
  twice: {
    number:327, rows:[[8900,2],[2400,1]],
    headline:'One item adds an extra €89.',
    text:'A split shipment returns line 327-1 twice. The sum rises from €113 to €202 even though both reads succeed.'
  },
  credit: {
    number:330, rows:[[6500,1],[-1250,0]],
    headline:'A €12.50 credit disappears.',
    text:'The credit has no shipment. The updated query drops it and returns €65 instead of €52.50.'
  }
};
const find = id => document.getElementById(id);
const money = new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR'});
const price = cents => money.format(cents/100);
let chosen='swap', stage=1;
function render(){
  const item=examples[chosen],changed=stage===1;
  let expected=0,actual=0;
  find('sample-code').textContent='INV-'+item.number;
  find('stage').textContent=['Reference','Update','Retest'][stage];
  find('flag').textContent=changed?'Mismatch':'Match';
  find('flag').classList.toggle('match',!changed);
  const rows=find('lines');
  rows.replaceChildren();
  item.rows.forEach(([amount,multiplier],index)=>{
    const count=changed?multiplier:1;
    const tr=document.createElement('tr');
    const line=document.createElement('th');
    line.scope='row';
    line.textContent=item.number+'-'+(index+1);
    tr.append(line);
    tr.insertCell().textContent=price(amount);
    const received=tr.insertCell();
    if(count!==1)received.className='problem';
    received.textContent=count===0?'Missing':(count>1?count+' × ':'')+price(amount);
    rows.append(tr);
    expected+=amount;
    actual+=amount*count;
  });
  find('expected').textContent=price(expected);
  find('returned').textContent=price(actual);
  find('returned').classList.toggle('problem',expected!==actual);
  find('observation').textContent=changed?item.headline:stage===0?'Every line appears once.':'The fix restores every line.';
  find('reason').textContent=changed?item.text:stage===0?
    'The reference returned the expected line IDs and amounts. All 12 sample invoices matched their summaries.':
    'The corrected query groups shipments by line and keeps unshipped items. All 12 invoices match again.';
  document.querySelectorAll('[data-stage]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.stage)===stage)));
  document.querySelectorAll('[data-example]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.example===chosen)));
}
document.querySelectorAll('[data-example]').forEach(b=>b.addEventListener('click',()=>{chosen=b.dataset.example;stage=1;render();}));
document.querySelectorAll('[data-stage]').forEach(b=>b.addEventListener('click',()=>{stage=Number(b.dataset.stage);render();}));
render();
