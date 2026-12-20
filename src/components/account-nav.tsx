import {accountFeaturesEnabled,publicWebsiteEnabled} from '@/lib/deployment-config';
import {logout} from '@/app/login/actions';
/** Tabbladen van Mijn BESC (spoor 3). */
export function AccountNav({current}:{current:'overzicht'|'tickets'|'bucks'}){
 let features=false,open=false;try{features=accountFeaturesEnabled(process.env);open=publicWebsiteEnabled(process.env);}catch{features=false;}
 const tabs:[typeof current,string,string][]=[['overzicht','Overzicht','/mijn-besc'],...(features?[['tickets','Mijn tickets','/mijn-besc/tickets'],['bucks','Mijn Bucks','/mijn-besc/bucks']] as [typeof current,string,string][]:[])];
 return <nav className="account-sections account-tabs" aria-label="Mijn BESC">{tabs.map(([key,label,href])=><a key={key} href={href} aria-current={key===current?'page':undefined}>{label}</a>)}
  {open&&<form action={logout} className="account-logout"><button className="quiet">Uitloggen</button></form>}</nav>;
}
export function formatDate(value:string){const d=new Date(value);return Number.isNaN(d.getTime())?value:d.toLocaleString('nl-BE',{timeZone:'Europe/Brussels',dateStyle:'medium',timeStyle:'short'});}
