import {Shell} from '@/components/shell';
import {AccountNav,formatDate} from '@/components/account-nav';
import {myTickets,ticketStatus,ticketErrors} from '@/lib/account-data';
import {ContentFailure} from '@/lib/content';
import {notFound} from 'next/navigation';
export const dynamic='force-dynamic';
export const metadata={title:'Mijn tickets',robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|undefined>>}){
 const q=await searchParams;let data;
 try{data=await myTickets();}catch(e){if(!(e instanceof ContentFailure))throw e;if(e.status===404)notFound();
  return <Shell><AccountNav current="tickets"/><section className="state"><h1>Je tickets zijn nu niet beschikbaar</h1><p>Probeer het straks opnieuw.</p></section></Shell>;}
 const open=data.tickets.filter(t=>t.status!=='closed'),closed=data.tickets.filter(t=>t.status==='closed');
 const row=(t:typeof data.tickets[number])=><article key={t.id}><h3><a href={'/mijn-besc/tickets/'+t.id}>{t.subject}</a></h3><p>{ticketStatus[t.status]??t.status}{t.typeName?' · '+t.typeName:''}</p><p className="muted">Ingediend op {formatDate(t.createdAt)}{t.lastMessageAt?' · laatste bericht '+formatDate(t.lastMessageAt):''}</p></article>;
 return <Shell><AccountNav current="tickets"/><h1>Mijn tickets</h1>
  <p>Stel een vraag, meld een probleem of vraag hulp aan het BESC-team. Antwoorden zie je hier en je krijgt een bericht via Discord.</p>
  {q.fout&&<p className="notice" role="alert">{ticketErrors[q.fout]??ticketErrors.upstream_unavailable}</p>}
  {!data.discordLinked&&<p className="notice">Je account is nog niet aan Discord gekoppeld. Log uit en opnieuw in met Discord om tickets te kunnen indienen.</p>}
  <section className="creator-panel"><h2>Nieuw ticket</h2>{data.types.length?<ul className="ticket-types">{data.types.map(t=><li key={t.revisionId}><a className="button" href={'/mijn-besc/tickets/nieuw?type='+t.revisionId}>{t.name}</a>{t.description&&<p className="muted">{t.description}</p>}</li>)}</ul>:<p>Er zijn momenteel geen tickettypes beschikbaar.</p>}</section>
  <section className="creator-panel"><h2>Lopende tickets</h2>{open.length?open.map(row):<p>Je hebt geen lopende tickets.</p>}</section>
  {closed.length>0&&<section className="creator-panel"><h2>Afgesloten tickets</h2>{closed.map(row)}</section>}
 </Shell>;
}
