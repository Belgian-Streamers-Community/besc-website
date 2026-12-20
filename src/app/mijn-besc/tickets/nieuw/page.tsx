import {randomUUID} from 'node:crypto';
import {Shell} from '@/components/shell';
import {AccountNav} from '@/components/account-nav';
import {myTickets,ticketErrors,type TicketType} from '@/lib/account-data';
import {ContentFailure} from '@/lib/content';
import {notFound} from 'next/navigation';
import {createTicket} from '../actions';
export const dynamic='force-dynamic';
export const metadata={title:'Nieuw ticket',robots:{index:false,follow:false}};
function Question({q}:{q:TicketType['questions'][number]}){
 const name='q_'+q.id,hint=q.description?<span className="muted">{q.description}</span>:null;
 if(q.kind==='short')return <label>{q.label}{q.required?' *':''}{hint}<input name={name} required={q.required} minLength={q.minLength??undefined} maxLength={q.maxLength??4000} placeholder={q.placeholder||undefined}/></label>;
 if(q.kind==='paragraph')return <label>{q.label}{q.required?' *':''}{hint}<textarea name={name} required={q.required} minLength={q.minLength??undefined} maxLength={q.maxLength??4000} placeholder={q.placeholder||undefined}/></label>;
 if(q.kind==='single')return <label>{q.label}{q.required?' *':''}{hint}<select name={name} required={q.required} defaultValue=""><option value="" disabled>Kies…</option>{q.options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select></label>;
 return <fieldset><legend>{q.label}{q.required?' *':''}</legend>{hint}{q.options.map(o=><label key={o.value} className="creator-check"><input type="checkbox" name={name} value={o.value}/><span>{o.label}</span></label>)}</fieldset>;
}
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|undefined>>}){
 const q=await searchParams;let data;
 try{data=await myTickets();}catch(e){if(!(e instanceof ContentFailure))throw e;if(e.status===404)notFound();
  return <Shell><AccountNav current="tickets"/><section className="state"><h1>Nieuw ticket is nu niet mogelijk</h1><p>Probeer het straks opnieuw.</p><a href="/mijn-besc/tickets">Terug naar mijn tickets</a></section></Shell>;}
 const type=data.types.find(t=>t.revisionId===q.type);
 if(!type)return <Shell><AccountNav current="tickets"/><section className="state"><h1>Kies een tickettype</h1><p>{ticketErrors.type_unavailable}</p><a href="/mijn-besc/tickets">Terug naar mijn tickets</a></section></Shell>;
 return <Shell><AccountNav current="tickets"/><a className="back" href="/mijn-besc/tickets">← Mijn tickets</a><h1>{type.formTitle||type.name}</h1>{type.description&&<p>{type.description}</p>}
  {q.fout&&<p className="notice" role="alert">{ticketErrors[q.fout]??ticketErrors.upstream_unavailable}</p>}
  {!data.discordLinked?<p className="notice">{ticketErrors.discord_required}</p>:
  <form action={createTicket} className="creator-form creator-panel"><input type="hidden" name="revision" value={type.revisionId}/><input type="hidden" name="request" value={randomUUID()}/>
   {type.questions.map(item=><Question key={item.id} q={item}/>)}
   <label>Extra uitleg (optioneel)<textarea name="message" maxLength={4000}/></label>
   <button className="button">Ticket indienen</button></form>}
 </Shell>;
}
