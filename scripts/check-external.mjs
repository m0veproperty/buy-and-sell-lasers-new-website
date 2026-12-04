import {editorialSources} from '../lib/editorial-articles.ts';
import {writeFileSync,mkdirSync} from 'node:fs';
const output=process.env.AUDIT_OUTPUT||'../audit';
mkdirSync(output,{recursive:true});
const entries=Object.entries(editorialSources).filter(([,s])=>s.url.startsWith('https:'));
const results=[];
for(let i=0;i<entries.length;i+=5){await Promise.all(entries.slice(i,i+5).map(async([id,source])=>{
 try{let r=await fetch(source.url,{method:'HEAD',signal:AbortSignal.timeout(15000)});if(r.status>=400)r=await fetch(source.url,{signal:AbortSignal.timeout(15000)});results.push({id,url:source.url,status:r.status,final:r.url});await r.body?.cancel();}catch(e){results.push({id,url:source.url,error:e.message});}
}));}
writeFileSync(output+'/external-sources.json',JSON.stringify(results,null,2));
console.log(JSON.stringify(results,null,2));
