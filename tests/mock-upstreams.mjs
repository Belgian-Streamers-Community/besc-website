// Loaded ONLY by the isolated browser test subprocess via --import.
// Never imported by application code or copied into the standalone runner.
import {readFileSync} from 'node:fs';
const original=globalThis.fetch;
// Mijn BESC (spoor 3): tickets en Bucks, alleen in dit testproces, in het geheugen.
const ticketType={revisionId:'00000000-0000-4000-8000-000000000301',typeId:'00000000-0000-4000-8000-000000000302',name:'TESTFIXTURE Vraag',description:'Algemene vraag',formTitle:'Stel je vraag',subjectQuestionId:'onderwerp',
 questions:[{id:'onderwerp',label:'Onderwerp',kind:'short',required:true,description:'',placeholder:'',minLength:null,maxLength:100,maxValues:null,options:[]},{id:'soort',label:'Soort vraag',kind:'single',required:true,description:'',placeholder:'',minLength:null,maxLength:null,maxValues:null,options:[{value:'stream',label:'Streamen'},{value:'andere',label:'Andere'}]}]};
const tickets=[];
async function accountFixture(url,init){
 const path=url.pathname.slice('/api/v1/platform/account/'.length);
 if(path==='bucks')return Response.json({xp:120,bucks:40,reserved:10,available:30,level:1,next_level_xp:250,discord_linked:true,ledger:[{id:'00000000-0000-4000-8000-000000000311',kind:'activity',xp_delta:5,bucks_delta:1,reason:'TESTFIXTURE chatactiviteit',created_at:'2026-12-20T10:00:00Z'}]});
 if(path==='tickets')return Response.json({discordLinked:true,tickets:tickets.map(({messages,intake,...t})=>t),types:[ticketType]});
 if(path==='tickets/workflow'){const body=JSON.parse(init.body);
  if(body.operation==='ticket.create'){if(!body.data.answers.onderwerp)return Response.json({error:'invalid_answers'});const id='00000000-0000-4000-8000-0000000004'+String(10+tickets.length).padStart(2,'0');
   tickets.push({id,subject:body.data.answers.onderwerp,status:'open',typeName:ticketType.name,createdAt:new Date().toISOString(),closedAt:null,lastMessageAt:null,intake:[{label:'Onderwerp',value:body.data.answers.onderwerp}],messages:body.data.message?[{id:'00000000-0000-4000-8000-000000000501',from:'requester',content:body.data.message,createdAt:new Date().toISOString()}]:[]});return Response.json({ticketId:id});}
  const t=tickets.find(x=>x.id===body.data.ticket_id);if(!t)return Response.json({error:'ticket_unavailable'});t.messages.push({id:'00000000-0000-4000-8000-0000000005'+String(10+t.messages.length).padStart(2,'0'),from:'requester',content:body.data.content,createdAt:new Date().toISOString()});return Response.json({ticketId:t.id,messageId:t.messages.at(-1).id});}
 const t=tickets.find(x=>'tickets/'+x.id===path);if(!t)return Response.json({code:'not_available'},{status:404});
 const {lastMessageAt,...detail}=t;return Response.json(detail);
}
globalThis.fetch=async(input,init)=>{
 const url=new URL(input instanceof Request?input.url:String(input));
 if(url.hostname==='auth.fixture.invalid'){
  const state=JSON.parse(readFileSync(process.env.F2_FIXTURE_STATE,'utf8'));
  if(state.authRevoked)return Response.json({message:'invalid_token'},{status:401});
  return Response.json({id:'00000000-0000-4000-8000-000000000201',aud:'authenticated',role:'authenticated',email:'testfixture@example.invalid',email_confirmed_at:'2026-01-01T00:00:00Z',is_anonymous:false,app_metadata:{},user_metadata:{},identities:[],created_at:'2026-01-01T00:00:00Z'});
 }
 if(url.origin==='https://cc-dev.belgianstreamerscommunity.be'){
  const state=JSON.parse(readFileSync(process.env.F2_FIXTURE_STATE,'utf8'));
  const headers=new Headers(init?.headers??(input instanceof Request?input.headers:undefined));
  if(headers.get('X-BESC-Publication-Key')!==process.env.BESC_PUBLICATION_KEY||!headers.get('Authorization')?.startsWith('Bearer '))return Response.json({code:'unauthenticated'},{status:401});
  if(state.denied)return Response.json({code:'forbidden'},{status:403});
  if(state.unavailable)throw Error('TESTFIXTURE upstream unavailable');
  const path=url.pathname.split('/').slice(4),type=path[0]==='events'?'event':'news';
  if(url.pathname.startsWith('/api/v1/platform/account/'))return accountFixture(url,init);
  if(path[0]==='media')return state.revoked?new Response(null,{status:404}):new Response(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64'),{headers:{'Content-Type':'image/png','Cache-Control':'private, no-store'}});
  let items=state.revoked?[]:state.items.filter(x=>x.type===type);
  if(path[1]){items=items.filter(x=>x.slug===path[1]);return items.length?Response.json(items[0]):Response.json({code:'not_found'},{status:404});}
  return Response.json({schema_version:'besc-website-publication-v1',items,next_cursor:null});
 }
 if(['127.0.0.1','localhost'].includes(url.hostname))return original(input,init);
 throw Error('TESTFIXTURE blocks external network');
};
