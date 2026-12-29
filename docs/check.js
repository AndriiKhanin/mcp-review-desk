/* Local view. No storage, telemetry or network requests. */
(function(){
  'use strict';
  const by=id=>document.getElementById(id);
  const api=window.OneCheck;
  const message={
    JSON:'Use a complete JSON tool result, with double quotes and no trailing commas.',
    NUMBER:'Use safe whole numbers in both inputs. Use cents or quoted text for decimal amounts.',
    DUPLICATE:'An object has a repeated key. Supply one unambiguous value per field.',
    TOO_LARGE:'Choose a smaller result. Each input must fit in 128 KiB.',
    TOO_COMPLEX:'Use at most 16 nested levels and 10,000 values.',
    REPLY:'Use the tool result object with a content array. Remove any JSON-RPC envelope.',
    INCOMPLETE:'This tool reported an error or did not finish. Collect a complete result.',
    NO_DATA:'This result has no structured data object. Try the text channel or capture the missing data.',
    NO_TEXT:'Choose a result with exactly one text block containing JSON.',
    TEXT_OBJECT:'The text must contain a JSON object.',
    FIELDS:'No supported field was found. Use short strings, booleans or whole numbers within eight levels.',
    RULE:'Choose a different field and check the original result.',
    MISSING:'This field is absent from the new result. Check the response map and confirm whether the field is still required.',
    TYPE:'The value or one of its parent fields changed type. Check how the client reads and converts the reply.',
    CHANGED:'The selected value changed. Compare the source record with the mapping in the new build.',
    MATCH:'The selected field has the expected value and type. Other fields and channels were not evaluated.'
  };
  let custom=false,rules=[],active=null;
  const quoted=s=>JSON.stringify(s).replace(/[\u202a-\u202e\u2066-\u2069]/gu,c=>'\\u'+c.charCodeAt(0).toString(16));
  const path=keys=>keys.map((k,i)=>typeof k==='number'?'['+k+']':
    /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k)?(i?'.':'')+k:'['+quoted(k)+']').join('');
  // This is a reduced, fixed illustration of a single SR-102 result.
  // Never read a caller's reply, path, value or endpoint from the URL.
  let routing=location.hash==='#routing';
  const routeField='entities[0].observations[0]';
  const initial=()=>routing?routeField:'ticket.priority';
  function example(stage){
    if(!routing)return api.example(stage);
    const team=stage==='fixed'||stage==='reference'?'Delivery':'Refunds';
    const data={entities:[{name:'SR-102',observations:[team]}]};
    return JSON.stringify({content:[{type:'text',text:JSON.stringify(data)}],
      ...(stage==='missing'?{}:{structuredContent:data})},null,2);
  }
  function showExample(){
    by('sample-code').textContent=routing?'Fictional ticket SR-102':'Fictional ticket T-742';
    by('switch-case').textContent=routing?'Try priority':'Try routing';
    const plan=by('plan-handover');
    plan.setAttribute('href',plan.getAttribute('href').split('#')[0]+(routing?'#routing-ci':'#ci'));
  }
  const reference=()=>custom?by('base').value:example('reference');
  const current=()=>custom?by('change').value:example(by('stage').value);
  function showValue(id,value){
    const text=value===undefined?'—':custom?quoted(value):String(value);
    const el=by(id);
    el.textContent=text;el.classList.toggle('long',text.length>9);
  }
  function files(){
    by('protect').hidden=!custom;
    by('save-reply').hidden=custom;
    by('download').disabled=!active||custom&&!by('ack').checked;
    by('download-note').textContent=custom?'Use a new sanitized result from your own test for reply.json. The downloaded rule omits the rest of the original.':
      'Both JSON files use the fictional ticket. The starter rule checks the field you selected.';
    by('cli-hint').textContent=custom?'Use a trusted local capture step to produce reply.json. Keep both files private.':
      active?'With the selected example and rule, expect exit code '+by('exit-code').textContent.slice(-1)+'. Select a different stage above to compare the same field again.':
      'Choose a supported original field to save the rule.';
  }
  function paint(status,reason,title,detail,received){
    const n={pass:0,fail:1,unknown:2}[status];
    by('result').dataset.tone=status;
    by('label').textContent=custom?'Your local check':'Fictional example';
    by('verdict').textContent=['Match','Mismatch','Unverified'][n];
    by('story').textContent=title;
    by('context').textContent=detail||message[reason]||'Choose a complete tool result.';
    by('values').hidden=!active;
    by('after-label').textContent=custom?'New result':by('stage').value==='fixed'?'Retest':'Update';
    showValue('original',active?.expected);showValue('received',received);
    by('exit-code').textContent='Exit '+n;
    by('exit-label').textContent=['Field matches','Field check failed','Evidence incomplete'][n];
    files();
  }
  function compare(){
    if(!active)return;
    const input=current();
    if(!input.trim())return paint('unknown','','Add the new result.','Paste a second tool result to compare the selected field.');
    try{
      const answer=api.inspect(active,input);
      const {status,reason,value}=answer;
      const assignment=!custom&&routing&&path(active.path)===routeField;
      const ticket=!custom&&!routing&&active.path[1]==='priority';
      if(assignment&&reason==='CHANGED'){
        paint(status,reason,'The ticket went to the wrong team.','SR-102 belongs in Delivery. This simplified example shows one queue field. The full review also checks identity and search results.',value);
      }else if(assignment&&reason==='MATCH'){
        paint(status,reason,'The queue matches again.','The selected field now says Delivery. Check the ticket ID and other records separately.',value);
      }else if(ticket&&reason==='CHANGED'){
        paint(status,reason,'The ticket lost its priority.','The same urgent request now appears as normal. A queue sorted by priority could leave it waiting.',value);
      }else if(ticket&&reason==='MATCH'){
        paint(status,reason,'The ticket is urgent again.','The selected channel now carries the original priority. Run the same check after the next update.',value);
      }else{
        const label={MATCH:'This field matches.',MISSING:'This field is missing.',TYPE:'The data type changed.',CHANGED:'The value changed.'}[reason];
        paint(status,reason,label,null,value);
      }
    }catch(e){paint('unknown',api.reason(e),'Check the new result.');}
  }
  function refresh(keep=false){
    const previous=active?path(active.path):'';
    const picker=by('field');
    rules=[];active=null;by('ack').checked=false;
    picker.disabled=true;picker.replaceChildren(new Option('Choose a field',''));
    by('field-note').textContent='Exact value and type. Fields are relative to the selected data.';
    const input=reference();
    if(!input.trim())return paint('unknown','','Start with a known result.','Paste the original reply and choose one field whose value you trust.');
    try{rules=api.rules(input,by('source').value);}
    catch(e){paint('unknown',api.reason(e),'Check the original result.');return;}
    picker.replaceChildren(...rules.map((r,i)=>new Option(path(r.path),String(i))));
    picker.disabled=false;
    const key=keep?previous:custom?'':initial();
    const index=Math.max(0,rules.findIndex(r=>path(r.path)===key));
    picker.selectedIndex=index;choose();
  }
  function choose(){
    by('ack').checked=false;
    active=rules[by('field').selectedIndex];
    if(active){
      by('field-note').textContent=active.path.some(Number.isInteger)?
        'This rule tracks an array position. Use a fixed order and confirm the record identity separately.':
        'Exact value and type. Fields are relative to the selected data.';
      compare();
    }
  }
  function mode(value){
    if(custom===value)return;
    custom=value;
    by('sample').setAttribute('aria-pressed',String(!value));
    by('custom').setAttribute('aria-pressed',String(value));
    by('ticket').hidden=custom;by('private').hidden=!custom;
    by('source').value='structured';by('stage').value='update';
    refresh();
  }
  function clear(){
    by('base').value='';by('change').value='';by('ack').checked=false;refresh();
  }
  function save(name,text){
    const a=document.createElement('a');
    const url=URL.createObjectURL(new Blob([text+'\n'],{type:'application/json'}));
    a.download=name;a.href=url;document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  by('sample').onclick=()=>mode(false);
  by('custom').onclick=()=>mode(true);
  by('switch-case').onclick=()=>{
    routing=!routing;
    showExample();by('stage').value='update';by('source').value='structured';refresh();
  };
  by('stage').onchange=compare;
  by('source').onchange=()=>refresh(true);
  by('field').onchange=choose;
  by('base').oninput=()=>refresh(true);
  by('change').oninput=compare;
  by('reset').onclick=clear;
  by('fill').onclick=()=>{
    if((by('base').value||by('change').value)&&!window.confirm('Replace both local replies with fictional data?'))return;
    by('base').value=example('reference');by('change').value=example('update');
    refresh();by('field').selectedIndex=rules.findIndex(x=>path(x.path)===initial());choose();
  };
  by('ack').onchange=files;
  by('download').onclick=()=>{
    if(active&&(!custom||by('ack').checked))save('one-rule.json',JSON.stringify(active,null,2));
  };
  by('save-reply').onclick=()=>{if(!custom)save('reply.json',current());};
  const engine=by('inline-runner');
  const link=document.querySelector('a[download="one-check.js"]');
  if(engine){
    link.onclick=event=>{
      event.preventDefault();
      save('one-check.js',engine.textContent.trimEnd());
    };
  }else if(location.protocol==='file:'){
    link.target='_blank';link.rel='noopener';link.removeAttribute('download');
    link.childNodes[1].textContent='Open runner source ';
  }
  window.addEventListener('pagehide',clear);
  showExample();
  by('source').value='structured';by('stage').value='update';clear();
}());
