import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';

const page = new URL('../docs/enterprise-demo.html',import.meta.url);
const analytics = readFileSync(new URL('./demo-analytics.js',import.meta.url),'utf8').replace(/\r\n?/g,'\n');
const collector = 'https://mcp-review-desk-demo-metrics.andrii-khanin.workers.dev';
const marker = '<!-- public demo usage -->';
const hash = createHash('sha256').update(analytics).digest('base64');
const base = readFileSync(page,'utf8').replace(/\r\n?/g,'\n')
  .replace(/\n*<!-- public demo usage -->\s*<script>[\s\S]*?<\/script>\s*/,'')
  .replace(/(script-src 'sha256-[^']+')(?: 'sha256-[^']+')+;/,'$1;')
  .replace('connect-src '+collector+';',"connect-src 'none';");
assert.match(base,/script-src 'sha256-[^']+';/);
assert.match(base,/connect-src 'none';/);
assert.ok(base.includes('</body>'));
writeFileSync(page,base
  .replace(/(script-src 'sha256-[^']+');/,"$1 'sha256-"+hash+"';")
  .replace("connect-src 'none';",'connect-src '+collector+';')
  .replace('</body>','\n'+marker+'\n<script>'+analytics+'</script></body>'));
