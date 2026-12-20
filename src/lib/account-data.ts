import 'server-only';
import {z} from 'zod';
import {commandCenterOrigin,accountFeaturesEnabled} from './deployment-config';
import {viewerToken} from './auth';
import {ContentFailure} from './content';

/**
 * Mijn BESC: eigen tickets en eigen Bucks via de CC-API /api/v1/platform/account/…
 * (spoor 3, stap 3). Werkt in de afgeschermde proef én op de publieke website met accounts.
 * Altijd met de sessie van de bezoeker; zonder sessie volgt de inlogpagina.
 */
const uuid=z.string().uuid(),stamp=z.string().min(1).max(64),text=(max:number)=>z.string().max(max);
export const ticketQuestionSchema=z.object({id:z.string().max(100),label:z.string().max(300),kind:z.enum(['short','paragraph','single','multi']),required:z.boolean(),description:z.string().max(1000),placeholder:z.string().max(300),
 minLength:z.number().int().nullable(),maxLength:z.number().int().nullable(),maxValues:z.number().int().nullable(),options:z.array(z.object({value:z.string().max(100),label:z.string().max(200)}).strict()).max(25)}).strict();
export const ticketTypeSchema=z.object({revisionId:uuid,typeId:uuid,name:text(120),description:text(1000),formTitle:text(200),subjectQuestionId:text(100).nullable(),questions:z.array(ticketQuestionSchema).max(25)}).strict();
export const ticketSummarySchema=z.object({id:uuid,subject:text(200),status:text(40),typeName:text(120).nullable(),createdAt:stamp,closedAt:stamp.nullable(),lastMessageAt:stamp.nullable()}).strict();
export const ticketOverviewSchema=z.object({discordLinked:z.boolean(),tickets:z.array(ticketSummarySchema).max(500),types:z.array(ticketTypeSchema).max(50)}).strict();
export const ticketDetailSchema=z.object({id:uuid,subject:text(200),status:text(40),createdAt:stamp,closedAt:stamp.nullable(),typeName:text(120).nullable(),
 intake:z.array(z.object({label:text(300).nullable(),value:text(4000).nullable()}).strict()).max(25),
 messages:z.array(z.object({id:uuid,from:z.enum(['requester','team']),content:text(4000),createdAt:stamp}).strict()).max(1000)}).strict();
export const bucksSchema=z.object({xp:z.number().int().min(0),bucks:z.number().int().min(0),reserved:z.number().int().min(0),available:z.number().int(),level:z.number().int().min(0),next_level_xp:z.number().int().nullable(),discord_linked:z.boolean(),
 ledger:z.array(z.object({id:uuid,kind:z.enum(['manual','correction','activity','reserve','spend','release','fulfill']),xp_delta:z.number().int(),bucks_delta:z.number().int(),reason:text(1000),created_at:stamp}).strict()).max(25)}).strict();
export type TicketType=z.infer<typeof ticketTypeSchema>;
export type TicketDetail=z.infer<typeof ticketDetailSchema>;
export type Bucks=z.infer<typeof bucksSchema>;

export const ticketStatus:Record<string,string>={open:'Ontvangen',in_progress:'In behandeling',waiting_requester:'Wacht op jouw antwoord',closed:'Afgesloten'};
export const ticketErrors:Record<string,string>={
 discord_required:'Koppel eerst je Discord-account. Zo kunnen we je een bericht sturen als we je antwoord nodig hebben of als je ticket afgesloten is.',
 type_unavailable:'Dit tickettype is niet meer beschikbaar. Kies een ander type.',
 invalid_answers:'Niet alle verplichte vragen zijn (correct) ingevuld.',
 invalid_content:'Je bericht is leeg of te lang (maximaal 4000 tekens).',
 too_many_open:'Je hebt al 5 open tickets. Wacht tot er één afgesloten is, of reageer in een bestaand ticket.',
 rate_limited:'Even geduld: je hebt de voorbije tijd veel tickets of berichten verstuurd. Probeer het later opnieuw.',
 ticket_unavailable:'Dit ticket bestaat niet of is niet van jou.',
 ticket_closed:'Dit ticket is afgesloten. Dien een nieuw ticket in als je nog een vraag hebt.',
 upstream_unavailable:'Er ging iets mis. Probeer het opnieuw.',
};

async function accountRequest(path:string,returnTo:string,body?:unknown):Promise<unknown>{
 let enabled=false;try{enabled=accountFeaturesEnabled(process.env);}catch{throw new ContentFailure(503);}
 if(!enabled)throw new ContentFailure(404);
 if(!/^(tickets(\/[0-9a-f-]{36}|\/workflow)?|bucks(\?offset=\d{1,3})?)$/.test(path))throw new ContentFailure(400);
 let origin:URL;try{origin=new URL(commandCenterOrigin(process.env));}catch{throw new ContentFailure(503);}
 const key=process.env.BESC_PUBLICATION_KEY;if(!key||key.length<32)throw new ContentFailure(503);
 const signal=AbortSignal.timeout(5000),token=await viewerToken(signal,returnTo);let response:Response;
 try{response=await fetch(new URL('/api/v1/platform/account/'+path,origin),{method:body===undefined?'GET':'POST',headers:{Authorization:'Bearer '+token,'X-BESC-Publication-Key':key,...(body===undefined?{}:{'Content-Type':'application/json'})},body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',redirect:'error',signal});}catch{throw new ContentFailure(503);}
 if(!response.ok)throw new ContentFailure([400,401,403,404,409,413,429].includes(response.status)?response.status:503);
 const raw=await response.text();if(raw.length>1000000)throw new ContentFailure(503);
 try{return JSON.parse(raw) as unknown;}catch{throw new ContentFailure(503);}
}
export async function myTickets(){const v=ticketOverviewSchema.safeParse(await accountRequest('tickets','/mijn-besc/tickets'));if(!v.success)throw new ContentFailure(503);return v.data;}
export async function myTicket(id:string){if(!uuid.safeParse(id).success)throw new ContentFailure(404);const v=ticketDetailSchema.safeParse(await accountRequest('tickets/'+id,'/mijn-besc/tickets/'+id));if(!v.success||v.data.id!==id)throw new ContentFailure(503);return v.data;}
export async function myBucks(offset=0){if(!Number.isInteger(offset)||offset<0||offset>975||offset%25)throw new ContentFailure(400);const v=bucksSchema.safeParse(await accountRequest('bucks'+(offset?'?offset='+offset:''),'/mijn-besc/bucks'));if(!v.success)throw new ContentFailure(503);return v.data;}
export async function ticketWorkflow(body:{operation:'ticket.create';data:{revision_id:string;answers:Record<string,string|string[]>;message:string};request_id:string}|{operation:'ticket.reply';data:{ticket_id:string;content:string};request_id:string}){
 const v=z.union([z.object({ticketId:uuid,messageId:uuid.optional()}).strict(),z.object({error:z.string().max(60)}).strict()]).safeParse(await accountRequest('tickets/workflow','/mijn-besc/tickets',body));
 if(!v.success)throw new ContentFailure(503);return v.data;
}
/** Zet formuliervelden (q_<vraag-id>) om naar het antwoordformaat van de tickettypes. */
export function answersFromForm(type:TicketType,form:Pick<FormData,'get'|'getAll'>):Record<string,string|string[]>{
 const answers:Record<string,string|string[]>={};
 for(const q of type.questions)answers[q.id]=q.kind==='short'||q.kind==='paragraph'?String(form.get('q_'+q.id)??'').trim().slice(0,4000):form.getAll('q_'+q.id).map(String).filter(Boolean).slice(0,25);
 return answers;
}
