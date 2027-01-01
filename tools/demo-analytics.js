(() => {
  const endpoint = 'https://mcp-review-desk-demo-metrics.andrii-khanin.workers.dev/event';
  const eventByLabel = new Map([
    ['Reference','reference'], ['Update','update'], ['Retest','retest'],
    ['Missing evidence','missing'], ['Check the update','update'], ['Run the retest','retest'],
    ['Download report · JSON','json'], ['JUnit XML','junit'], ['Print or save PDF','pdf-request']
  ]);
  const ref = document.referrer && new URL(document.referrer).hostname;
  const source = !ref ? 'direct'
    : ['github.com','andriikhanin.github.io'].includes(ref) ? 'github'
    : ref==='huggingface.co' ? 'hugging-face'
    : /^(?:www\.)?(?:google\.(?:com|fi|co\.uk)|bing\.com|duckduckgo\.com)$/.test(ref) ? 'search' : 'other';
  let session;

  function record(event) {
    if (!session) return;
    fetch(endpoint,{
      method:'POST',credentials:'omit',keepalive:true,referrerPolicy:'no-referrer',
      headers:{'content-type':'text/plain;charset=UTF-8'},
      body:JSON.stringify({session,event,source})
    }).catch(()=>{});
  }

  function addConsent() {
    const region = document.getElementById('demo');
    if (!region) return false;
    const panel = document.createElement('details');
    const summary = document.createElement('summary');
    const copy = document.createElement('p');
    const toggle = document.createElement('button');
    summary.textContent='Demo usage preferences';
    copy.textContent='Optional. Share this demo page visit, scenario runs, export clicks and the broad source of your visit. No cookies or account details. Usage records expire after 90 days.';
    toggle.type='button';
    const update = () => {
      toggle.textContent=session?'Stop sharing demo usage':'Share demo usage for this visit';
      toggle.setAttribute('aria-pressed',String(Boolean(session)));
    };
    update();
    toggle.addEventListener('click',()=>{
      if (session) session=undefined;
      else {
        session=crypto.randomUUID();
        record('view');
      }
      update();
    });
    panel.append(summary,copy,toggle);
    region.append(panel);
    return true;
  }

  if (!addConsent()) {
    const observer = new MutationObserver(()=>{ if (addConsent()) observer.disconnect(); });
    observer.observe(document.getElementById('buyer-root'),{childList:true,subtree:true});
  }
  document.addEventListener('click',event=>{
    const button = event.target.closest('#demo button');
    const action = button && eventByLabel.get(button.textContent.trim());
    if (action) record(action);
    if (event.target.closest('a[href^="mailto:contact@khanincreative.com"]')) record('contact');
  },true);
})();
