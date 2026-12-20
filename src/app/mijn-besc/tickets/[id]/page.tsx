import {randomUUID} from 'node:crypto';
import {Shell} from '@/components/shell';
import {AccountNav,formatDate} from '@/components/account-nav';
import {myTicket,ticketStatus,ticketErrors} from '@/lib/account-data';
import {ContentFailure} from '@/lib/content';
import {notFound} from 'next/navigation';
import {replyTicket} from '../actions';
export const dynamic='force-dynamic';
export const metadata={title:'Ticket',robots:{index:false,follow:false}};
export default async function Page({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<Record<string,string|undefined>>}){
 const {id}=await params,q=await searchParams;let t;
 try{t=await myTicket(id);}catch(e){if(!(e instanceof ContentFailure))throw e;if(e.status===404)notFound();
  return <Shell><AccountNav current="tickets"/><section className="state"><h1>Dit ticket is nu niet beschikbaar</h1><a href="/mijn-besc/tickets">Terug naar mijn tickets</a></section></Shell>;}
 return <Shell><AccountNav current="tickets"/><a className="back" href="/mijn-besc/tickets">← Mijn tickets</a>
  <h1>{t.subject}</h1><p>{ticketStatus[t.status]??t.status}{t.typeName?' · '+t.typeName:''} · ingediend op {formatDate(t.createdAt)}</p>
  {q.ingediend&&<p className="notice" role="status">Je ticket is ingediend. Het BESC-team bekijkt het zo snel mogelijk.</p>}
  {q.verstuurd&&<p className="notice" role="status">Je bericht is verstuurd.</p>}
  {q.fout&&<p className="notice" role="alert">{ticketErrors[q.fout]??ticketErrors.upstream_unavailable}</p>}
  {t.intake.length>0&&<section className="creator-panel"><h2>Je aanvraag</h2><dl>{t.intake.map((item,i)=><div key={i}><dt>{item.label}</dt><dd className="plain-text">{item.value||'—'}</dd></div>)}</dl></section>}
  <section className="creator-panel"><h2>Gesprek</h2>{t.messages.length?t.messages.map(m=><article key={m.id} className={'ticket-message '+m.from}><p className="muted">{m.from==='team'?'BESC-team':'Jij'} · {formatDate(m.createdAt)}</p><p className="plain-text">{m.content}</p></article>):<p>Nog geen berichten.</p>}</section>
  {t.status==='closed'?<p className="notice">{ticketErrors.ticket_closed} <a href="/mijn-besc/tickets">Nieuw ticket</a></p>:
  <form action={replyTicket} className="creator-form creator-panel"><input type="hidden" name="ticket_id" value={t.id}/><input type="hidden" name="request" value={randomUUID()}/>
   <label>Je antwoord<textarea name="content" required maxLength={4000}/></label><button className="button">Versturen</button></form>}
 </Shell>;
}
