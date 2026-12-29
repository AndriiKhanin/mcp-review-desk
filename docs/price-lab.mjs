// MCP Review Desk • public two-product example • Node 22.18+
// node price-lab.mjs                  runs three local stdio sessions
// node price-lab.mjs --stdio update   exposes the fixed example to your own client
// node price-lab.mjs --json update    prints the synthetic MCP tool result
// node price-lab.mjs --client local  prints a shareable synthetic result code
// The built-in client uses no packages or API keys. For an optional client,
// review your local SDK dependencies first. The fixture accepts no URL.
import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const stages = ['reference', 'update', 'retest'];
const protocolVersion = '2025-11-25';
const items = ['Cap', 'Bag'];
// Imagine the price table was reordered. The row positions no longer agree.
const prices = [{sku: 'Bag', cents: 6300}, {sku: 'Cap', cents: 2100}];
const expected = new Map([['Cap', 2100], ['Bag', 6300]]);

function catalog(byPosition) {
  return {products: items.map((sku, index) => {
    const row = byPosition ? prices[index] : prices.find(item => item.sku === sku);
    return {sku, priceCents: row.cents, currency: 'EUR'};
  })};
}
function example(stage) {
  // The text formatter uses row positions only in the faulty release.
  return {
    content: [{type: 'text', text: JSON.stringify(catalog(stage === 'update'))}],
    structuredContent: catalog(false)
  };
}

const tool = {
  name: 'list_prices',
  description: 'Read the two synthetic products for Store-02',
  inputSchema: {type: 'object', properties: {sample: {type: 'string', enum: ['Store-02']}},
    required: ['sample'], additionalProperties: false},
  annotations: {readOnlyHint: true, destructiveHint: false, openWorldHint: false}
};

async function serve(stage) {
  let started = false, ready = false;
  const lines = createInterface({input: process.stdin, crlfDelay: Infinity});
  const send = (id, value) => process.stdout.write(JSON.stringify({jsonrpc: '2.0', id, ...value}) + '\n');
  for await (const line of lines) {
    if (line.length > 65536) break;
    let request;
    try { request = JSON.parse(line); }
    catch { send(null, {error: {code: -32700, message: 'Invalid JSON'}}); continue; }
    const {id, method, params} = request ?? {};
    if (id === undefined) {
      if (started && request?.jsonrpc === '2.0' && method === 'notifications/initialized') ready = true;
      continue;
    }
    const error = (code, message) => send(id, {error: {code, message}});
    if (request?.jsonrpc !== '2.0' || typeof method !== 'string') {
      error(-32600, 'Invalid request');
    } else if (method === 'initialize' && !started) {
      started = true;
      send(id, {result: {protocolVersion, capabilities: {tools: {}}, serverInfo: {name: 'price-lab', version: stage}}});
    } else if (method === 'ping') {
      send(id, {result: {}});
    } else if (!ready) {
      error(-32600, 'Initialize first');
    } else if (method === 'tools/list') {
      send(id, {result: {tools: [tool]}});
    } else if (method === 'tools/call') {
      if (params?.name === tool.name && params.arguments?.sample === 'Store-02' &&
          Object.keys(params.arguments).length === 1) send(id, {result: example(stage)});
      else error(-32602, 'Use list_prices with sample Store-02');
    } else {
      error(-32601, 'Unsupported method');
    }
  }
}

async function read(stage) {
  const child = spawn(process.execPath, [fileURLToPath(import.meta.url), '--stdio', stage], {
    windowsHide: true, shell: false, env: process.platform === 'win32' ? {SystemRoot: process.env.SystemRoot} : {},
    stdio: ['pipe', 'pipe', 'inherit'], timeout: 10000
  });
  const done = new Promise(resolve => {
    child.once('error', () => resolve(-1));
    child.once('close', resolve);
  });
  child.stdin.on('error', () => child.kill());
  const output = createInterface({input: child.stdout, crlfDelay: Infinity})[Symbol.asyncIterator]();
  const write = message => child.stdin.write(JSON.stringify({jsonrpc: '2.0', ...message}) + '\n');
  async function ask(id, method, params) {
    write({id, method, params});
    const {value} = await output.next();
    const response = JSON.parse(value);
    assert.equal(response.id, id);
    assert.equal(response.jsonrpc, '2.0');
    assert.ok(response.result && !response.error);
    return response.result;
  }
  try {
    const hello = await ask(1, 'initialize', {protocolVersion, clientInfo: {name: 'sample', version: '1'}, capabilities: {}});
    assert.equal(hello.protocolVersion, protocolVersion);
    write({method: 'notifications/initialized', params: {}});
    const list = await ask(2, 'tools/list', {});
    assert.deepEqual(list.tools, [tool]);
    const reply = await ask(3, 'tools/call', {name: tool.name, arguments: {sample: 'Store-02'}});
    child.stdin.end();
    assert.equal(await done, 0);
    return reply;
  } finally {
    if (child.exitCode === null) child.kill();
    await done;
  }
}

function matches(products) {
  return products.length === expected.size && new Set(products.map(row => row.sku)).size === expected.size &&
    products.every(row => expected.has(row.sku) && row.priceCents === expected.get(row.sku) && row.currency === 'EUR');
}
async function run() {
  const output = [];
  for (const stage of stages) {
    const result = await read(stage);
    const data = result.structuredContent.products;
    const text = JSON.parse(result.content[0].text).products;
    const cap = rows => rows.find(row => row.sku === 'Cap').priceCents / 100;
    const accepted = matches(data) && matches(text);
    assert.equal(accepted, stage !== 'update');
    output.push({stage, 'Cap in data (EUR)': cap(data), 'Cap in text (EUR)': cap(text),
      'Both SKUs': accepted ? 'Match' : 'Mismatch'});
  }
  console.table(output);
  console.log('The faulty text formatter matched prices by row position. Both formatters now match by SKU.');
}

// Optional clients use the developer's installed packages and the same
// fixed local two-product fixture. Nothing is installed or sent by the lab.
const clients = ['local', 'sdk', 'vercel', 'args', 'message'];
async function installed(client, version) {
  const options = {command: process.execPath, args: [fileURLToPath(import.meta.url), '--stdio', version],
    env: process.platform === 'win32' ? {SystemRoot: process.env.SystemRoot} : {}, stderr: 'ignore'};
  const request = {name: tool.name, arguments: {sample: 'Store-02'}};
  const signal = AbortSignal.timeout(15000);
  if (client === 'sdk') {
    const {Client} = await import('@modelcontextprotocol/sdk/client/index.js');
    const {StdioClientTransport} = await import('@modelcontextprotocol/sdk/client/stdio.js');
    const app = new Client({name: 'public-price-lab', version: '1'});
    try {
      await app.connect(new StdioClientTransport(options), {signal});
      return await app.callTool(request, undefined, {signal});
    } finally { await app.close(); }
  }
  if (client === 'vercel') {
    const {createMCPClient} = await import('@ai-sdk/mcp');
    const {StdioMCPTransport} = await import('@ai-sdk/mcp/mcp-stdio');
    const app = await createMCPClient({transport: new StdioMCPTransport(options)});
    try { return await app.callTool({...request, options: {signal}}); }
    finally { await app.close(); }
  }
  const {MCPAdapter} = await import('@langchain/mcp-adapters');
  const app = new MCPAdapter({servers: {prices: {transport: 'stdio', ...options}}});
  try {
    const available = await app.listTools('prices');
    if (available.length !== 1) throw Error();
    const [lookup] = available;
    if (client === 'args') {
      const shown = await lookup.invoke(request.arguments, {signal});
      return {content: typeof shown === 'string' ? [{type: 'text', text: shown}] : shown};
    }
    const answer = await lookup.invoke({type: 'tool_call', id: 'public-price-lab',
      name: lookup.name, args: request.arguments}, {signal});
    if (answer.status !== 'success' || answer.tool_call_id !== 'public-price-lab') throw Error();
    const values = (answer.artifact ?? []).filter(a => a.type === 'mcp_structured_content');
    if (values.length > 1) throw Error();
    const content = typeof answer.content === 'string' ? [{type: 'text', text: answer.content}] : answer.content;
    return {content, structuredContent: values[0]?.data};
  } finally { await app.close(); }
}

// A fixed alphabet describes only the response to this public fixture.
function grade(channel) {
  if (channel === undefined) return 'X';
  try {
    const rows = channel.products;
    if (!Array.isArray(rows) || rows.length !== 2) return 'U';
    if (matches(rows)) return 'P';
    const cap = rows.find(row => row?.sku === 'Cap');
    const bag = rows.find(row => row?.sku === 'Bag');
    return cap?.priceCents === 6300 && bag?.priceCents === 2100 &&
      cap.currency === 'EUR' && bag.currency === 'EUR' ? 'S' : 'U';
  } catch { return 'U'; }
}
function asText(blocks) {
  if (blocks === undefined || Array.isArray(blocks) && blocks.length === 0) return undefined;
  if (!Array.isArray(blocks) || blocks.length !== 1 || blocks[0]?.type !== 'text') return null;
  try { return JSON.parse(blocks[0].text); } catch { return null; }
}
async function observe(client) {
  const legend = {X: 'Missing', P: 'Correct', S: 'Prices swapped', U: 'Unexpected format or values'};
  const rows = [];
  let marks = '';
  for (const stage of stages) {
    const answer = client === 'local' ? await read(stage) : await installed(client, stage);
    if (!answer || answer.isError) throw Error();
    const data = grade(answer.structuredContent), text = grade(asText(answer.content));
    marks += data + text;
    rows.push({stage, 'Structured data': legend[data], 'Text': legend[text]});
  }
  console.table(rows);
  console.log('The update deliberately swaps prices in text. A missing channel cannot confirm agreement.');
  console.log('Local result code   MCP1-' + client.toUpperCase() + '-' + marks);
  console.log('You can paste this code into the client lab. It contains only the client mode and six results.');
  if (marks.includes('U') || ![0, 2, 4].every(n => marks.slice(n, n + 2) !== 'XX')) process.exitCode = 2;
}

const [mode, stage, ...extra] = process.argv.slice(2);
if (mode === undefined) await run();
else if (mode === '--client' && clients.includes(stage) && !extra.length) {
  try { await observe(stage); }
  catch {
    console.error('Could not complete the local example. Check the installed client package and version, or run node price-lab.mjs --client local.');
    process.exitCode = 2;
  }
} else if (!stages.includes(stage) || extra.length || !['--stdio', '--json'].includes(mode)) {
  console.error('Use node price-lab.mjs [--client local|sdk|vercel|args|message] or [--stdio|--json reference|update|retest]');
  process.exitCode = 2;
} else if (mode === '--stdio') await serve(stage);
else console.log(JSON.stringify(example(stage), null, 2));
