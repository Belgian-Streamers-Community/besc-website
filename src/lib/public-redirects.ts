import {z} from 'zod';
import {commandCenterOrigin,publicIndexingEnabled,publicWebsiteEnabled,websiteOrigin} from './deployment-config';
import {legacyHosts,legacyRuntimePath,safeContentTarget,safeLegacyPath,safeLegacyQuery} from './site-content-contract';
/**
 * Doorverwijzingen van de oude site en blog op de publieke website, zonder login.
 * De volledige lijst komt van het publieke kanaal van het CC en blijft tien minuten in het geheugen,
 * zodat een bezoek (of een zoekrobot) geen extra vraag aan het CC kost.
 */
type Host=(typeof legacyHosts)[number];
const main:Host='www.belgianstreamerscommunity.be',blog:Host='blog.belgianstreamerscommunity.be';
const listSchema=z.object({schema_version:z.literal('besc-public-redirects-v1'),items:z.array(z.object({host:z.enum(legacyHosts),path:z.string().refine(safeLegacyPath),query:z.string().refine(safeLegacyQuery),status:z.union([z.literal(307),z.literal(410)]),target_path:z.string().refine(safeContentTarget).nullable()}).strict().refine(x=>(x.status===410)===(x.target_path===null))).max(1000)}).strict();
type Rule={status:307|410;target_path:string|null};
const FRESH=600_000,RETRY=30_000,STALE=86_400_000;
let rules:Map<string,Rule>|null=null,loadedAt=0,nextTry=0,pending:Promise<void>|null=null;
const id=(host:string,path:string,query:string)=>host+' '+path+' '+query;
async function load(){
 const key=process.env.BESC_PUBLIC_WEBSITE_KEY;if(!key||key.length<32||key.length>256)throw Error('key');
 const response=await fetch(new URL('/api/v1/public-website/redirects',commandCenterOrigin(process.env)),{headers:{'X-BESC-Publication-Key':key},cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12_000)});
 if(!response.ok)throw Error('status');
 const text=await response.text();if(text.length>2_000_000)throw Error('large');
 const list=listSchema.parse(JSON.parse(text));
 rules=new Map(list.items.map(x=>[id(x.host,x.path,x.query),{status:x.status,target_path:x.target_path}]));loadedAt=Date.now();
}
/** Haalt de lijst op als ze ontbreekt of verouderd is; een storing in het CC laat de vorige lijst staan. */
function refresh(){
 const now=Date.now();
 if(!pending&&(!rules||now-loadedAt>FRESH)&&now>=nextTry){nextTry=now+RETRY;pending=load().catch(()=>{if(now-loadedAt>STALE)rules=null;}).finally(()=>{pending=null;});}
 return pending;
}
async function find(host:Host,path:string,query:string,wait:number){
 const busy=refresh();
 if(!rules&&busy){let timer:ReturnType<typeof setTimeout>|undefined;await Promise.race([busy,new Promise<void>(done=>{timer=setTimeout(done,wait);})]);clearTimeout(timer);}
 if(!rules)return null;
 const other=path.endsWith('/')?path.slice(0,-1):path+'/';
 // Eerst exact; daarna zonder extra's als ?m=1 (mobiele blog) of ?fbclid=… en met of zonder schuine streep op het einde.
 return (safeLegacyQuery(query)?rules.get(id(host,path,query)):undefined)??rules.get(id(host,path,''))??(other?rules.get(id(host,other,'')):undefined)??null;
}
export type PublicRedirect={status:307|308;location:string}|{status:410;location:null};
export async function publicRedirect(hostHeader:string|null,path:string,query:string):Promise<PublicRedirect|null>{
 let origin='',permanent=false;
 try{if(!publicWebsiteEnabled(process.env)||process.env.BESC_SITE_REDIRECTS_ENABLED!=='true')return null;origin=websiteOrigin(process.env);permanent=publicIndexingEnabled(process.env);}catch{return null;}
 // Tijdelijk (307) tot de site voor zoekmachines open staat; daarna definitief (308).
 const status=permanent?308 as const:307 as const,name=(hostHeader??'').toLowerCase().replace(/:\d+$/,'');
 const old=name!==new URL(origin).hostname&&(legacyHosts as readonly string[]).includes(name)?name as Host:null;
 if(!old&&!legacyRuntimePath(path))return null;
 const rule=safeLegacyPath(path)?await find(old??main,path,query,old?8000:1500):null;
 if(rule)return rule.target_path===null?{status:410,location:null}:{status,location:origin+rule.target_path};
 if(!old)return null;
 // Een oud adres zonder eigen regel: de blog naar het nieuws, het adres zonder www naar dezelfde pagina.
 if(old===blog)return {status,location:origin+'/nieuws'};
 const same=new URL(origin);same.pathname=path;same.search=query;return {status,location:same.href};
}
