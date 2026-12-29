// MCP Review Desk · free single-field check. Node.js 22+ or a local browser.
// node one-check.js one-rule.json reply.json
// node one-check.js one-rule.json < reply.json
// node one-check.js --example update
// No packages or network access. Only the CLI reads files. The check does
// not call an MCP server, authenticate the input, or authorize a deployment.
(function(){
  'use strict';
  const limit=128*1024;
  const object=x=>typeof x==='object'&&!!x&&!Array.isArray(x);
  const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
  const valid=(ok,code='JSON')=>{if(!ok)throw new Error(code);};
  const field=s=>typeof s==='string'&&s.length>0&&s.length<=96&&!/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(s)&&
    !['*','__proto__','prototype','constructor'].includes(s);
  const scalar=x=>typeof x==='string'&&x.length<=256||typeof x==='boolean'||Number.isSafeInteger(x);
  // Parse a small JSON subset. Duplicate names, imprecise numbers and
  // malformed strings must not silently change a selected value.
  function parse(input){
    valid(typeof input==='string');
    valid(input.length<=limit&&new TextEncoder().encode(input).length<=limit,'TOO_LARGE');
    const text=input.replace(/^\ufeff/,'');
    let i=0,nodes=0;
    function space(){while(i<text.length&&' \r\t\n'.includes(text[i]))i++;}
    function string(){
      const start=i;
      valid(text[i++]==='"');
      while(i<text.length){
        const c=text[i++];
        if(c==='\\'){i++;continue;}
        if(c==='"'){
          let s;
          try{s=JSON.parse(text.slice(start,i));}catch{valid(false);}
          valid(!/[\ud800-\udfff]/u.test(s));return s;
        }
      }
      valid(false);
    }
    function read(depth){
      valid(depth<=16&&++nodes<=10000,'TOO_COMPLEX');
      space();
      const c=text[i];
      if(c==='"')return string();
      if(c==='['||c==='{'){
        const arr=c==='[',end=arr?']':'}',result=arr?[]:Object.create(null);
        i++;space();if(text[i]===end){i++;return result;}
        for(;;){
          if(arr)result.push(read(depth+1));
          else{
            space();const key=string();space();valid(text[i++]===':');
            valid(!own(result,key),'DUPLICATE');result[key]=read(depth+1);
          }
          space();if(text[i]===end){i++;return result;}valid(text[i++]===',');
        }
      }
      const start=i;
      while(i<text.length&&!',]} \t\n\r'.includes(text[i]))i++;
      const part=text.slice(start,i);
      if(part==='true')return true;
      if(part==='false')return false;
      if(part==='null')return null;
      valid(/^-?(0|[1-9][0-9]*)$/.test(part)&&Number.isSafeInteger(Number(part)),/^-?\d/.test(part)?'NUMBER':'JSON');
      return Number(part);
    }
    const result=read(0);space();valid(i===text.length);return result;
  }
  function project(raw,source){
    const reply=parse(raw);
    valid(object(reply)&&!own(reply,'jsonrpc')&&!own(reply,'error')&&Array.isArray(reply.content),'REPLY');
    valid((!own(reply,'isError')||reply.isError===false)&&(!own(reply,'resultType')||reply.resultType==='complete'),'INCOMPLETE');
    if(source==='structured'){
      valid(object(reply.structuredContent),'NO_DATA');
      return reply.structuredContent;
    }
    valid(source==='text','SOURCE');
    valid(reply.content.length===1&&reply.content[0]?.type==='text'&&typeof reply.content[0].text==='string','NO_TEXT');
    const value=parse(reply.content[0].text);
    valid(object(value),'TEXT_OBJECT');return value;
  }
  function rules(raw,source){
    const rows=[];
    function walk(node,path){
      if(path.length>8||rows.length===150)return;
      if(scalar(node)){
        rows.push({format:'mcp-one-check/1',source,path,expected:node});return;
      }
      if(node&&typeof node==='object'){
        for(const key of Object.keys(node)){
          if(rows.length===150)break;
          if(field(key))walk(node[key],[...path,Array.isArray(node)?Number(key):key]);
        }
      }
    }
    walk(project(raw,source),[]);
    valid(rows.length>0,'FIELDS');return rows;
  }
  function validate(r){
    valid(object(r)&&Object.keys(r).length===4&&['format','source','path','expected'].every(k=>own(r,k))&&
      r.format==='mcp-one-check/1'&&['structured','text'].includes(r.source)&&scalar(r.expected)&&
      Array.isArray(r.path)&&r.path.length>=1&&r.path.length<=8&&field(r.path[0])&&
      r.path.every(k=>field(k)||Number.isSafeInteger(k)&&k>=0&&k<10000),'RULE');
    return r;
  }
  function inspect(rule,raw){
    validate(rule);
    let value=project(raw,rule.source);
    for(const key of rule.path){
      if(!(typeof key==='number'?Array.isArray(value):object(value)))return {status:'fail',reason:'TYPE'};
      if(!own(value,key))return {status:'fail',reason:'MISSING'};
      value=value[key];
    }
    if(typeof value!==typeof rule.expected||!scalar(value))return {status:'fail',reason:'TYPE'};
    return value===rule.expected?{status:'pass',reason:'MATCH',value}:{status:'fail',reason:'CHANGED',value};
  }
  const known=['JSON','NUMBER','DUPLICATE','TOO_LARGE','TOO_COMPLEX','REPLY','INCOMPLETE','NO_DATA',
    'NO_TEXT','SOURCE','TEXT_OBJECT','FIELDS','RULE','FILES','USAGE','ENCODING'];
  const reason=e=>known.includes(e.message)?e.message:'FILES';
  function example(stage){
    valid(['reference','update','fixed','missing'].includes(stage),'USAGE');
    const ticket={ref:'T-742',priority:stage==='update'?'normal':'urgent',open:true};
    const data={ticket};
    return JSON.stringify({content:[{type:'text',text:JSON.stringify(data)}],...(stage==='missing'?{}:{structuredContent:data})},null,2);
  }
  if(typeof window!=='undefined'&&typeof document!=='undefined'){
    window.OneCheck=Object.freeze({limit,rules,inspect,example,reason});
    return;
  }
  async function main(){
    const {createReadStream}=await import('node:fs');
    async function read(name){
      const parts=[];let n=0;
      const stream=name===undefined?process.stdin:createReadStream(name);
      for await(const part of stream){
        n+=part.length;valid(n<=limit,'TOO_LARGE');parts.push(part);
      }
      try{return new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(parts));}
      catch{valid(false,'ENCODING');}
    }
    const args=process.argv.slice(2);
    valid(args.length===1||args.length===2,'USAGE');
    if(args[0]==='--example'){
      const rule=rules(example('reference'),'structured').find(x=>x.path[1]==='priority');
      return inspect(rule,example(args[1]));
    }
    valid(!args[0].startsWith('-'),'USAGE');
    const rule=validate(parse(await read(args[0])));
    return inspect(rule,await read(args[1]));
  }
  main().catch(e=>({status:'unknown',reason:reason(e)})).then(({status,reason})=>{
    const report={format:'mcp-one-result/1',status,reason,releaseApproved:false};
    process.stdout.write(JSON.stringify(report)+'\n');
    process.exitCode=status==='pass'?0:status==='fail'?1:2;
  });
}());
