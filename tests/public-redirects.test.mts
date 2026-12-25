import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {runInNewContext} from 'node:vm';
import ts from 'typescript';
import * as deployment from '../src/lib/deployment-config.ts';
import * as contract from '../src/lib/site-content-contract.ts';
const native=createRequire(import.meta.url),www='https://www.belgianstreamerscommunity.be';
const env={NODE_ENV:'production',BESC_DEPLOYMENT_ENV:'production',BESC_PUBLIC_WEBSITE_ENABLED:'true',BESC_SITE_REDIRECTS_ENABLED:'true',BESC_WEBSITE_URL:www,BESC_CC_URL:'https://cc.example.test',BESC_APPROVED_PRODUCTION_WEBSITE_ORIGIN:www,BESC_APPROVED_PRODUCTION_CC_ORIGIN:'https://cc.example.test',BESC_PUBLIC_WEBSITE_KEY:'TESTFIXTURE-publieke-sleutel-nooit-live-01'};
const item=(host:string,path:string,target_path:string|null)=>({host:host+'belgianstreamerscommunity.be',path,query:'',status:target_path?307:410,target_path});
const list={schema_version:'besc-public-redirects-v1',items:[item('www.','/het-team','/team'),item('www.','/weg',null),item('blog.','/2024/07/','/nieuws'),item('blog.','/2024/07/krita.html','/nieuws/krita')]};
type Moved={status:number;location:string|null}|null;
function site(changes:Record<string,string>={},reply:()=>unknown=()=>list,clock={now:1_000_000}){
 let calls=0;const module={exports:{} as {publicRedirect:(host:string|null,path:string,query:string)=>Promise<Moved>}};
 const code=ts.transpileModule(readFileSync(new URL('../src/lib/public-redirects.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 class Clock extends Date{static now(){return clock.now;}}
 runInNewContext(code,{URL,Date:Clock,AbortSignal,setTimeout,clearTimeout,module,exports:module.exports,process:{env:{...env,...changes}},fetch:async(url:URL,init:RequestInit)=>{calls++;assert.equal(String(url),'https://cc.example.test/api/v1/public-website/redirects');assert.equal(new Headers(init.headers).get('X-BESC-Publication-Key'),env.BESC_PUBLIC_WEBSITE_KEY);const body=reply();if(body instanceof Error)throw body;return new Response(JSON.stringify(body));},require:(key:string)=>key==='./deployment-config'?deployment:key==='./site-content-contract'?contract:native(key)});
 return {go:async(url:string)=>{const u=new URL(url);const r=await module.exports.publicRedirect(u.host,u.pathname,u.search.slice(1));return r&&[r.status,r.location];},calls:()=>calls,clock};
}
test('Oude pagina’s en blogartikels gaan zonder login naar de juiste plek, met één vraag aan het CC',async()=>{
 const s=site(),blog='https://blog.belgianstreamerscommunity.be';
 assert.deepEqual(await s.go(www+'/het-team'),[307,www+'/team']);
 for(const extra of ['?fbclid=abc','?utm_source=x&m=1','/'])assert.deepEqual(await s.go(www+'/het-team'+extra),[307,www+'/team'],extra);
 for(const extra of ['','?m=1','?m=0&x=y'])assert.deepEqual(await s.go(blog+'/2024/07/krita.html'+extra),[307,www+'/nieuws/krita'],extra);
 assert.deepEqual(await s.go(blog+'/2024/07'),[307,www+'/nieuws']);
 assert.deepEqual(await s.go(www+'/weg'),[410,null]);
 assert.equal(s.calls(),1);
});
test('Onbekende adressen: blog naar nieuws, zonder www naar dezelfde pagina, op de site zelf niets',async()=>{
 const s=site();
 assert.deepEqual(await s.go('https://blog.belgianstreamerscommunity.be/feeds/posts/default?alt=rss'),[307,www+'/nieuws']);
 assert.deepEqual(await s.go('https://blog.belgianstreamerscommunity.be/'),[307,www+'/nieuws']);
 assert.deepEqual(await s.go('https://belgianstreamerscommunity.be/over-besc?locale=nl-BE'),[307,www+'/over-besc?locale=nl-BE']);
 assert.deepEqual(await s.go('https://belgianstreamerscommunity.be//elders.example/x'),[307,www+'//elders.example/x'],'blijft op het eigen adres');
 for(const path of ['/over-besc','/bestaat-niet'])assert.equal(await s.go(www+path),null);
 const before=s.calls();for(const path of ['/','/nieuws/krita','/events','/mijn-besc','/api/health','/login'])assert.equal(await s.go(www+path),null);assert.equal(s.calls(),before);
});
test('Zelfde regels op een testadres; definitief (308) zodra zoekmachines welkom zijn',async()=>{
 const test='https://prod-www.belgianstreamerscommunity.be',proef=site({BESC_WEBSITE_URL:test,BESC_APPROVED_PRODUCTION_WEBSITE_ORIGIN:test});
 assert.deepEqual(await proef.go(test+'/het-team'),[307,test+'/team']);
 assert.deepEqual(await site({BESC_PUBLIC_WEBSITE_INDEXING_ENABLED:'true'}).go(www+'/het-team'),[308,www+'/team']);
});
test('Uitgeschakeld of niet publiek: geen vraag en geen doorverwijzing',async()=>{
 const changes:Record<string,string>[]=[{BESC_SITE_REDIRECTS_ENABLED:'false'},{BESC_PUBLIC_WEBSITE_ENABLED:'false'},{BESC_WEBSITE_STAGING_ENABLED:'true'}];
 for(const change of changes){const s=site(change);assert.equal(await s.go(www+'/het-team'),null);assert.equal(s.calls(),0);}
});
test('Storing of onveilig antwoord: de site blijft werken en de vorige lijst blijft gelden',async()=>{
 for(const bad of [new Error('offline'),{...list,items:[{...list.items[0],target_path:'https://elders.example'}]},{...list,items:[{...list.items[0],host:'elders.example'}]}]){const s=site({},()=>bad);assert.equal(await s.go(www+'/het-team'),null);assert.equal(await s.go(www+'/het-team'),null);assert.equal(s.calls(),1,'niet bij elk bezoek opnieuw proberen');}
 let reply:unknown=list;const s=site({},()=>reply);assert.deepEqual(await s.go(www+'/het-team'),[307,www+'/team']);
 reply=new Error('offline');s.clock.now+=700_000;assert.deepEqual(await s.go(www+'/het-team'),[307,www+'/team']);await new Promise(r=>setTimeout(r,5));assert.deepEqual(await s.go(www+'/het-team'),[307,www+'/team']);assert.equal(s.calls(),2);
 reply={...list,items:[]};s.clock.now+=40_000;await s.go(www+'/het-team');await new Promise(r=>setTimeout(r,5));assert.equal(await s.go(www+'/het-team'),null);assert.equal(s.calls(),3);
});
