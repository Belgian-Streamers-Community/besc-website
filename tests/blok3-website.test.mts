import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {websiteLoader} from './helpers/website-loader.mts';
import {bescPartners,bescCommunities,safePartnerLink} from '../src/lib/besc-partners.ts';
import {websitePagePath,websitePageSource} from '../src/lib/website-structure.ts';
const pass=({children}:{children?:React.ReactNode})=>React.createElement('main',null,children);
const page={schema_version:'besc-platform-publication-v1',type:'page',public_id:'00000000-0000-4000-8000-000000000001',revision:1,slug:'partners-en-sponsors',locale:'nl-BE',title:'TESTFIXTURE Partners',summary:'TESTFIXTURE samenvatting',body:{format:'plain_text',value:'TESTFIXTURE tekst'},navigation:true,links:[],hero:null,published_at:'2026-12-13T12:00:00Z',valid_until:null};
test('Blok 3: partnerlijst bevat de bevestigde partners en communities met veilige links',()=>{
  assert.deepEqual(bescPartners.map(p=>p.name),['Trust Gaming','GameGear','AGON by AOC','Manatee.gg','Pirate PR','Trooper','BESF']);
  assert.deepEqual(bescCommunities.map(p=>p.name),['666 Gamers','De Warmste Streamers','Pertinax Esports','FRT']);
  for(const p of [...bescPartners,...bescCommunities])if(p.logo)for(const file of [p.logo.light,p.logo.dark])assert.ok(existsSync(new URL('../public'+file,import.meta.url)),file);
  for(const p of [...bescPartners,...bescCommunities])if(p.href)assert.equal(safePartnerLink(p.href),p.href,p.name);
  for(const bad of ['http://x.be','https://user:pw@x.be','https://x.be/?ref=1','https://x.be:8443/','javascript:alert(1)'])assert.equal(safePartnerLink(bad),null,bad);
});
test('Blok 3: Partners, Esports en Vrijwilligers zijn CC-pagina\'s met een vast adres',()=>{
  for(const [route,slug] of [['/samenwerkingen','partners-en-sponsors'],['/esports','esports-en-communities'],['/vrijwilligers','vrijwilligers-en-vacatures']]){assert.equal(websitePageSource(route),slug);assert.equal(websitePagePath(slug),route);}
});
test('Blok 3: Partners-pagina toont de CC-tekst met de logo-tegels eronder, ook als de tekst ontbreekt',async()=>{
  for(const available of [true,false]){
    class ContentFailure extends Error{status=503;}
    const load=websiteLoader({'@/components/shell':{Shell:pass},'@/lib/content':{ContentFailure},'@/lib/site-content-data':{pages:async()=>{if(!available)throw new ContentFailure();return page;}},'./shell':{Shell:pass},'./site-page-view':{SitePageView:({initial}:{initial:typeof page})=>React.createElement('h1',null,initial.title)},'@/lib/site-content-data.ts':{}},{BESC_SITE_PAGES_ENABLED:'true'});
    const Page=load('src/app/samenwerkingen/page.tsx').default as ()=>Promise<React.ReactElement>;
    const el=await Page() as React.ReactElement<Record<string,unknown>>;const html=renderToStaticMarkup(await (el.type as (p:unknown)=>Promise<React.ReactElement>)(el.props));
    assert.equal(html.includes('TESTFIXTURE Partners'),available);if(!available)assert.ok(html.includes('Partners &amp; sponsors'));
    for(const name of ['BESF','GameGear','Manatee.gg','666 Gamers','Pertinax Esports','FRT'])assert.ok(html.includes(name),name);
    assert.ok(html.includes('src="/partners/trust-light.png"'));assert.ok(html.includes('src="/partners/trust-dark.png"'));assert.ok(html.includes('href="https://www.warmstestreamers.be/"'));
    assert.ok(html.includes('href="https://www.besf.be/"'));assert.ok(html.includes('rel="noopener noreferrer"'));assert.ok(html.includes('href="/samenwerkingen/samenwerken"'));
  }
});
test('Blok 3: rustig herladen houdt openbare inhoud zichtbaar bij focus en storing, maar verbergt ze bij intrekking',async()=>{
  const values:unknown[]=[],listeners=new Map<string,()=>void>(),requests:{resolve:(r:Response)=>void}[]=[];let cleanup:(()=>void)|undefined;
  const events={addEventListener:(n:string,fn:()=>void)=>listeners.set(n,fn),removeEventListener:(n:string)=>listeners.delete(n)};
  const document={...events,visibilityState:'visible',documentElement:{dataset:{} as Record<string,string>}};
  const mocks={react:{useState:()=>[null,(v:unknown)=>values.push(v)],useEffect:(effect:()=>()=>void)=>{cleanup=effect();}}};
  const schema={safeParse:(v:unknown)=>({success:true,data:v})};
  const run=websiteLoader(mocks,{},{document,window:events,navigator:{onLine:true},AbortController,setTimeout:()=>0,clearTimeout:()=>{},setInterval:()=>0,clearInterval:()=>{},fetch:()=>new Promise<Response>(resolve=>requests.push({resolve}))})('src/components/website-resource.ts').useWebsiteResource as (...a:unknown[])=>void;
  const flush=()=>new Promise(r=>setImmediate(r));
  try{
    run({v:1},'/api/website/home',schema,true,true);requests[0].resolve(Response.json({v:2}));await flush();
    listeners.get('focus')!();listeners.get('pagehide')!();assert.ok(!values.includes(null),'focus of tabwissel verbergt niets');
    listeners.get('pageshow')!();await flush();requests.at(-1)!.resolve(new Response(null,{status:503}));await flush();assert.ok(!values.includes(null),'tijdelijke storing verbergt niets');
    listeners.get('focus')!();await flush();requests.at(-1)!.resolve(new Response(null,{status:404}));await flush();assert.equal(values.at(-1),null,'intrekking verbergt');
  }finally{cleanup?.();}
});
