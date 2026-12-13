'use client';
import {useEffect,useState} from 'react';
import {pageListSchema,pagePublicationSchema,type PagePublication} from '@/lib/site-content-contract';
import {pageActions} from '@/lib/besc-links';
type Data={schema_version:'besc-platform-publication-v1';items:PagePublication[];next_cursor:string|null}|PagePublication;
export function SitePageView({initial,path,query='',listingPath='/'}:{initial:Data;path:string;query?:string;listingPath?:string}){
 const [data,setData]=useState<Data|null>(initial),[message,setMessage]=useState('');
 useEffect(()=>{let alive=true,busy=false;let controller:AbortController|null=null;
  const hide=()=>{document.documentElement.dataset.protected='true';setData(null);};
  const check=async()=>{if(busy)return;busy=true;controller=new AbortController();const timer=setTimeout(()=>controller?.abort(),5000);
   try{const r=await fetch('/api/platform/'+path+query,{credentials:'same-origin',cache:'no-store',redirect:'error',signal:controller.signal});if(!r.ok){if(![401,403,404,410].includes(r.status))return;throw Error();}const v=(path==='pages'?pageListSchema:pagePublicationSchema).safeParse(await r.json());if(!v.success)throw Error();if(alive&&document.visibilityState==='visible'){setData(v.data);setMessage('');delete document.documentElement.dataset.protected;}}
   catch(e){if(alive&&!(e instanceof DOMException)&&!(e instanceof TypeError)){hide();setMessage('Deze pagina is ingetrokken of niet meer toegankelijk.');}}finally{clearTimeout(timer);busy=false;}
  };
  // Blok 3: rustig herladen. Openbare pagina's blijven staan bij focus, tabwissel of een tijdelijke storing.
  const resume=()=>{void check();},visibility=()=>{if(document.visibilityState==='hidden')controller?.abort();else resume();},offline=()=>{controller?.abort();};
  const timer=setInterval(()=>{if(document.visibilityState==='visible')void check();},20000);window.addEventListener('focus',resume);window.addEventListener('pageshow',resume);window.addEventListener('offline',offline);document.addEventListener('visibilitychange',visibility);if(document.visibilityState!=='hidden')void check();
  return()=>{alive=false;controller?.abort();clearInterval(timer);window.removeEventListener('focus',resume);window.removeEventListener('pageshow',resume);window.removeEventListener('offline',offline);document.removeEventListener('visibilitychange',visibility);};
 },[path,query]);
 if(!data)return <section className="state" aria-live="polite"><h1>Even niet beschikbaar</h1><p>{message||'De actuele inhoud wordt gecontroleerd.'}</p><a href={listingPath}>Naar het overzicht</a></section>;
 if('items'in data)return <section className="protected-content"><h1>Informatie</h1>{data.items.map(p=><p key={p.public_id}><a href={'/'+p.slug+'?locale='+p.locale}>{p.title}</a></p>)}</section>;
 return <article className="article protected-content"><h1>{data.title}</h1><p>{data.summary}</p>{data.hero&&<figure><img src={'/page-media/'+data.hero.public_media_id} alt={data.hero.alt} width={640} height={360}/>{data.hero.credit&&<figcaption>{data.hero.credit}</figcaption>}</figure>}<div style={{whiteSpace:'pre-wrap'}}>{data.body.value}</div>{(pageActions[data.slug]??[]).length>0&&<p className="page-actions">{(pageActions[data.slug]??[]).map(([label,href])=><a key={href} className="button" href={href} rel="noopener noreferrer">{label}</a>)}</p>}{data.links.map(l=><p key={l.href}><a href={l.href}>{l.label}</a></p>)}</article>;
}
