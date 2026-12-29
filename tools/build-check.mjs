// Use public source files only. No account data, external build service or package manager.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const url=name=>new URL('../docs/'+name,import.meta.url);
const read=name=>readFileSync(url(name),'utf8').replace(/\r\n/g,'\n');
const pin=text=>"'sha256-"+createHash('sha256').update(text).digest('base64')+"'";
const engine=read('one-check.js'),view=read('check.js');
const css=read('partners.css')+'\n'+read('check.css');
assert.doesNotMatch(engine+view,/<\/script\b|\bfetch\(|\bXMLHttpRequest\b|\blocalStorage\b|sendBeacon\(/i);
assert.doesNotMatch(css,/<\/style\b|@import|url\(["']?https?:/i);
const root='https://andriikhanin.github.io/mcp-review-desk/';
const index=read('check.html');
const html=index.replace("script-src 'self'; style-src 'self'",'script-src '+pin(engine)+' '+pin(view)+'; style-src '+pin(css))
  .replace('<link rel="stylesheet" href="partners.css">',()=>'<style>'+css+'</style>')
  .replace('<link rel="stylesheet" href="check.css">','')
  .replace(/<script src="(?:one-check|check)\.js" defer><\/script>/g,'')
  .replace(/<meta (?:property="og:|name="twitter:).*$/gm,'')
  .replace('<a href="One-Check.html" download="One-Check.html">Download offline tool ↓</a>','<b>Offline edition</b>')
  .replaceAll('href="one-check.js" download','href="#keep" download')
  .replace(/href="((?:index|lab|scope|partners|routing)\.html[^"]*)"/g,(_,p)=>'href="'+root+p+'"')
  .replace('Free tool &nbsp; / &nbsp; One field','Offline tool &nbsp; / &nbsp; One field')
  .replace('</body>',()=>'<script id="inline-runner">'+engine+'</script>\n<script>'+view+'</script>\n</body>');
assert.ok(html.includes('Offline edition')&&html.includes('SIL OPEN FONT LICENSE'));
assert.doesNotMatch(html,/<script[^>]+src=|rel="stylesheet"|content="[^"]*script-src 'self'/i);
assert.ok(Buffer.byteLength(html)<150000);
if(process.argv.includes('--check'))assert.equal(read('One-Check.html')===html,true,'Rebuild the offline tool');
else writeFileSync(url('One-Check.html'),html);
console.log('Public offline tool',Buffer.byteLength(html),'bytes',createHash('sha256').update(html).digest('hex'));
