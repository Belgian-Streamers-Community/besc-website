'use server';
import {headers} from 'next/headers';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
import {websiteUrl} from '@/lib/auth';
import {myTickets,ticketWorkflow,answersFromForm,ticketErrors} from '@/lib/account-data';
import {ContentFailure} from '@/lib/content';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const code=(value:unknown)=>typeof value==='string'&&Object.hasOwn(ticketErrors,value)?value:'upstream_unavailable';
async function sameOrigin(){return (await headers()).get('origin')===websiteUrl();}
export async function createTicket(form:FormData){
 const revision=String(form.get('revision')??''),request=String(form.get('request')??'');
 if(!await sameOrigin()||!uuid.test(revision)||!uuid.test(request))redirect('/mijn-besc/tickets?fout=upstream_unavailable');
 let id:string|null=null,error:string|null=null;
 try{
  const type=(await myTickets()).types.find(t=>t.revisionId===revision);
  if(!type)error='type_unavailable';
  else{const r=await ticketWorkflow({operation:'ticket.create',data:{revision_id:revision,answers:answersFromForm(type,form),message:String(form.get('message')??'').slice(0,4000)},request_id:request});
   if('ticketId'in r)id=r.ticketId;else error=code(r.error);}
 }catch(e){if(!(e instanceof ContentFailure))throw e;error=e.status===429?'rate_limited':'upstream_unavailable';}
 if(!id)redirect(`/mijn-besc/tickets/nieuw?type=${revision}&fout=${error??'upstream_unavailable'}`);
 revalidatePath('/mijn-besc/tickets');redirect(`/mijn-besc/tickets/${id}?ingediend=1`);
}
export async function replyTicket(form:FormData){
 const id=String(form.get('ticket_id')??''),request=String(form.get('request')??''),content=String(form.get('content')??'').trim();
 if(!uuid.test(id))redirect('/mijn-besc/tickets');
 if(!await sameOrigin()||!uuid.test(request))redirect(`/mijn-besc/tickets/${id}?fout=upstream_unavailable`);
 if(!content||content.length>4000)redirect(`/mijn-besc/tickets/${id}?fout=invalid_content`);
 let error:string|null=null;
 try{const r=await ticketWorkflow({operation:'ticket.reply',data:{ticket_id:id,content},request_id:request});if('error'in r)error=code(r.error);}
 catch(e){if(!(e instanceof ContentFailure))throw e;error=e.status===429?'rate_limited':'upstream_unavailable';}
 revalidatePath(`/mijn-besc/tickets/${id}`);
 redirect(`/mijn-besc/tickets/${id}?${error?'fout='+error:'verstuurd=1'}`);
}
