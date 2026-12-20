import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {runInNewContext} from 'node:vm';
import ts from 'typescript';
import * as deployment from '../src/lib/deployment-config.ts';
import {websiteLoader} from './helpers/website-loader.mts';
const {websiteFeatures,buildWebsiteNavigation}=websiteLoader()('src/lib/website-experience.ts') as typeof import('../src/lib/website-experience');
const native=createRequire(import.meta.url);
function load(file:string,mocks:Record<string,unknown>,env:Record<string,string>,extra:Record<string,unknown>={}){
 const module={exports:{} as Record<string,CallableFunction>};const code=ts.transpileModule(readFileSync(new URL(file,import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 runInNewContext(code,{URL,URLSearchParams,AbortSignal,Response,Buffer,module,exports:module.exports,process:{env},require:(key:string)=>key in mocks?mocks[key]:native(key),...extra});return module.exports;
}
const publicEnv={NODE_ENV:'production',BESC_DEPLOYMENT_ENV:'production',BESC_PUBLIC_WEBSITE_ENABLED:'true',BESC_SITE_PAGES_ENABLED:'true',BESC_WEBSITE_URL:'https://site.example.test',BESC_CC_URL:'https://cc.example.test',BESC_APPROVED_PRODUCTION_WEBSITE_ORIGIN:'https://site.example.test',BESC_APPROVED_PRODUCTION_CC_ORIGIN:'https://cc.example.test',BESC_PUBLIC_WEBSITE_KEY:'TESTFIXTURE-public-server-key-not-live'};
const accountsEnv={...publicEnv,BESC_PUBLIC_ACCOUNTS_ENABLED:'true',BESC_AUTH_URL:'https://auth.example.test',BESC_AUTH_PUBLISHABLE_KEY:'sb_publishable_TESTFIXTURE',BESC_PUBLICATION_KEY:'TESTFIXTURE-publication-key-at-least-32-chars',BESC_WEBSITE_ACCOUNT_ENABLED:'true'};
class ContentFailure extends Error{status:number;constructor(status:number){super('x');this.status=status;}}

test('inloggen op de publieke website staat standaard uit en vraagt Auth-gegevens',()=>{
 assert.equal(deployment.publicAccountsEnabled({}),false);
 assert.equal(deployment.publicAccountsEnabled(publicEnv),false);
 assert.equal(deployment.publicAccountsEnabled(accountsEnv),true);
 assert.throws(()=>deployment.publicAccountsEnabled({...accountsEnv,BESC_AUTH_URL:''}));
 assert.equal(deployment.publicAccountsEnabled({...accountsEnv,BESC_PUBLIC_WEBSITE_ENABLED:'false'}),false,'nooit zonder publieke modus');
 assert.equal(deployment.accountsEnabled({BESC_WEBSITE_STAGING_ENABLED:'true'}),true,'proef blijft werken');
 assert.equal(deployment.accountFeaturesEnabled({...accountsEnv,BESC_WEBSITE_ACCOUNT_ENABLED:'false'}),false);
 assert.equal(deployment.discordLoginEnabled({BESC_WEBSITE_STAGING_ENABLED:'true'}),false,'proef zonder Mijn BESC: geen Discord-knop');
 assert.equal(deployment.discordLoginEnabled({BESC_WEBSITE_STAGING_ENABLED:'true',BESC_WEBSITE_ACCOUNT_ENABLED:'true'}),true);
});

test('menu: Mijn BESC en contact verschijnen pas met accounts',()=>{
 const without=buildWebsiteNavigation([],websiteFeatures({...publicEnv,BESC_GENERAL_CONTACT_ENABLED:'true'}));
 const withAccounts=buildWebsiteNavigation([],websiteFeatures({...accountsEnv,BESC_GENERAL_CONTACT_ENABLED:'true'}));
 assert.equal(without.account,false);assert.equal(withAccounts.account,true);
});

test('publieke modus: alleen eigen berichten (intake) gaan met de sessie; de rest blijft publiek of dicht',async()=>{
 let viewer=0,fetched:string[]=[];
 const mod=(env:Record<string,string>)=>load('../src/lib/platform-request.ts',{'server-only':{},'./deployment-config':deployment,'./auth':{viewerToken:async()=>{viewer++;return 'fixture.token';}},'./content':{ContentFailure},'./public-request':{PublicReadFailure:ContentFailure,publicRequest:async()=>({})}},env,
  {fetch:async(url:URL)=>{fetched.push(url.pathname);return new Response('{}',{status:200});}});
 const intakeEnv={...accountsEnv,BESC_PLATFORM_INTAKE_ENABLED:'true'};
 await mod(intakeEnv).platformRequest('intake',undefined,'intake');assert.equal(viewer,1);assert.deepEqual(fetched,['/api/v1/platform/intake']);
 for(const [path,feature] of [['me','creator'],['representation','delegation'],['publications/vacancies','vacancy']] as const)await assert.rejects(mod(intakeEnv).platformRequest(path,undefined,feature));
 assert.equal(viewer,1,'geen sessie gevraagd voor andere functies');
 await assert.rejects(mod(publicEnv).platformRequest('intake',undefined,'intake'));assert.equal(viewer,1,'zonder accounts geen intake');
});

test('Mijn BESC-gegevens: vaste paden naar de CC, sleutel + sessie, strikte antwoorden',async()=>{
 const calls:{path:string;method:string;headers:Headers}[]=[];let answer:unknown={xp:1,bucks:2,reserved:0,available:2,level:0,next_level_xp:null,discord_linked:true,ledger:[]};
 const m=load('../src/lib/account-data.ts',{'server-only':{},zod:native('zod'),'./deployment-config':deployment,'./auth':{viewerToken:async()=>'fixture.token'},'./content':{ContentFailure}},accountsEnv,
  {fetch:async(url:URL,init:RequestInit)=>{calls.push({path:url.origin+url.pathname+url.search,method:String(init.method),headers:new Headers(init.headers)});return new Response(JSON.stringify(answer),{status:200});}});
 const b=await m.myBucks(25) as {available:number};assert.equal(b.available,2);
 assert.equal(calls[0].path,'https://cc.example.test/api/v1/platform/account/bucks?offset=25');assert.equal(calls[0].headers.get('authorization'),'Bearer fixture.token');assert.equal(calls[0].headers.get('x-besc-publication-key'),accountsEnv.BESC_PUBLICATION_KEY);
 await assert.rejects(m.myBucks(7));await assert.rejects(m.myTicket('../../admin'));
 answer={xp:1,bucks:2,reserved:0,available:2,level:0,next_level_xp:null,discord_linked:true,ledger:[],other_user:'x'};await assert.rejects(m.myBucks(0),'onbekende velden worden geweigerd');
 const off=load('../src/lib/account-data.ts',{'server-only':{},zod:native('zod'),'./deployment-config':deployment,'./auth':{viewerToken:async()=>{throw Error('no');}},'./content':{ContentFailure}},{...accountsEnv,BESC_WEBSITE_ACCOUNT_ENABLED:'false'},{fetch:async()=>{throw Error('no fetch');}});
 await assert.rejects(off.myTickets(),(e:ContentFailure)=>e.status===404);
});

test('Discord-login: gewone link, alleen toegelaten doelen, nooit open zonder schakelaar',()=>{
 const route=readFileSync(new URL('../src/app/auth/discord/route.ts',import.meta.url),'utf8');
 assert.match(route,/discordLoginEnabled\(process\.env\)/);assert.match(route,/safeWebsiteReturn/);assert.match(route,/target\.origin!==new URL\(process\.env\.BESC_AUTH_URL!\)\.origin/);
 const login=readFileSync(new URL('../src/app/login/page.tsx',import.meta.url),'utf8');
 assert.match(login,/Inloggen met Discord/);assert.match(login,/if\(!publicAccountsEnabled\(process\.env\)\)notFound\(\)/);
 const callback=readFileSync(new URL('../src/app/auth/callback/route.ts',import.meta.url),'utf8');assert.match(callback,/accountsEnabled\(process\.env\)/);
 const contact=readFileSync(new URL('../src/app/contact/page.tsx',import.meta.url),'utf8');assert.match(contact,/Log in met Discord om ons via het formulier een bericht te sturen/);
});

test('publieke creatorlijst: alleen lezen via het publieke kanaal, geen filters, geen aanmelden',async()=>{
 assert.equal(deployment.publicCreatorsEnabled(publicEnv),false);
 const env={...publicEnv,BESC_PUBLIC_CREATORS_ENABLED:'true'};assert.equal(deployment.publicCreatorsEnabled(env),true);
 const publicCalls:[string,string][]=[];let viewer=0;
 const mod=(e:Record<string,string>)=>load('../src/lib/platform-request.ts',{'server-only':{},'./deployment-config':deployment,'./auth':{viewerToken:async()=>{viewer++;return 't';}},'./content':{ContentFailure},'./public-request':{PublicReadFailure:ContentFailure,publicRequest:async(path:string,query:string)=>{publicCalls.push([path,query]);if(query.includes('platform'))throw new ContentFailure(400);return {};}}},e,{fetch:async()=>{throw Error('geen sessiefetch');}});
 await mod(env).platformRequest('publications/creators?cursor=abc',undefined,'creator');
 await mod(env).platformRequest('publications/creators/test-creator',undefined,'creator');
 await mod(env).platformRequest('publications/media/00000000-0000-4000-8000-000000000001',undefined,'creator');
 assert.deepEqual(publicCalls,[['creators','?cursor=abc'],['creators/test-creator',''],['media/00000000-0000-4000-8000-000000000001','']]);
 await assert.rejects(mod(env).platformRequest('publications/creators?platform=twitch',undefined,'creator'),(e:ContentFailure)=>e.status===400);
 for(const path of ['me','workflow'])await assert.rejects(mod(env).platformRequest(path,undefined,'creator'),(e:ContentFailure)=>e.status===404);
 await assert.rejects(mod(env).platformRequest('workflow',{x:1},'creator'));
 await assert.rejects(mod(publicEnv).platformRequest('publications/creators',undefined,'creator'),(e:ContentFailure)=>e.status===404,'zonder schakelaar dicht');
 assert.equal(viewer,0,'nooit een sessie nodig');
 const nav=buildWebsiteNavigation([],websiteFeatures(env)),links=JSON.stringify(nav);
 assert.match(links,/"\/creators"/);assert.doesNotMatch(links,/creators\/aanmelden/);
 assert.equal(deployment.indexablePublicPath('/creators/test-creator',env),true);assert.equal(deployment.indexablePublicPath('/creators/aanmelden',env),false);assert.equal(deployment.indexablePublicPath('/creators',publicEnv),false);
});
