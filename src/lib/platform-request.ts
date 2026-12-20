import {commandCenterOrigin,publicWebsiteEnabled,publicAccountsEnabled,publicCreatorsEnabled} from './deployment-config';
import {publicRequest,PublicReadFailure} from './public-request';
import 'server-only';
import {viewerToken} from './auth';
import {ContentFailure} from './content';
export async function platformRequest(path:string,body?:unknown,feature:'creator'|'intake'|'partner'|'vacancy'|'delegation'|'page'|'redirect'='creator'){
 let open=false,accounts=false;try{open=publicWebsiteEnabled(process.env);accounts=open&&publicAccountsEnabled(process.env);}catch{throw new ContentFailure(503);}
 // Publieke website met accounts (spoor 3): eigen berichten via het contactformulier gaan met de sessie van de bezoeker.
 if(open&&!(accounts&&feature==='intake')){
  // Publieke creatorlijst (spoor 3, stap 4): alleen lezen, alleen toegelaten profielen, geen filters.
  if(feature==='creator'&&body===undefined&&publicCreatorsEnabled(process.env)){
   const list=/^publications\/creators(?:\/([a-z0-9]+(?:-[a-z0-9]+)*))?(\?[^#]*)?$/.exec(path),avatar=/^publications\/media\/([a-f0-9-]{36})$/.exec(path);
   if(!list&&!avatar)throw new ContentFailure(404);
   try{return await publicRequest(avatar?'media/'+avatar[1]:'creators'+(list![1]?'/'+list![1]:''),avatar?'':list![2]??'');}catch(e){throw new ContentFailure(e instanceof PublicReadFailure?e.status:503);}
  }
  if(body!==undefined||feature!=='page'||process.env.BESC_SITE_PAGES_ENABLED!=='true')throw new ContentFailure(404);
  const match=/^publications\/pages(?:\/([a-z0-9]+(?:-[a-z0-9]+)*))?(\?[^#]*)?$/.exec(path);
  const media=/^publications\/pages\/media\/([a-f0-9-]{36})$/.exec(path);
  if(!match&&!media)throw new ContentFailure(404);
  try{return await publicRequest(media?'media/'+media[1]:'pages'+(match![1]?'/'+match![1]:''),media?'':match![2]??'');}catch(e){throw new ContentFailure(e instanceof PublicReadFailure?e.status:503);}
 }
 if((feature==='page'?process.env.BESC_SITE_PAGES_ENABLED:feature==='redirect'?process.env.BESC_SITE_REDIRECTS_ENABLED:feature==='delegation'?process.env.BESC_PARTNER_DELEGATION_ENABLED:feature==='vacancy'?process.env.BESC_VACANCY_PLATFORM_ENABLED:feature==='creator'?process.env.BESC_CREATOR_PLATFORM_ENABLED:feature==='partner'?process.env.BESC_PARTNER_PLATFORM_ENABLED:process.env.BESC_PLATFORM_INTAKE_ENABLED)!=='true'||(process.env.BESC_WEBSITE_STAGING_ENABLED!=='true'&&!accounts))throw new ContentFailure(503);
 let origin:URL;try{origin=new URL(commandCenterOrigin(process.env));}catch{throw new ContentFailure(503);}
 const key=process.env.BESC_PUBLICATION_KEY;if(!key||key.length<32)throw new ContentFailure(503);
 const signal=AbortSignal.timeout(5000),token=await viewerToken(signal);let response:Response;
 try{response=await fetch(new URL('/api/v1/platform/'+path,origin),{method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,'X-BESC-Publication-Key':key,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,cache:'no-store',redirect:'error',signal});}catch{throw new ContentFailure(503);}
 if(!response.ok)throw new ContentFailure([400,401,403,404,409,413,429].includes(response.status)?response.status:503);
 const reader=response.body?.getReader();if(!reader)throw new ContentFailure(503);const chunks:Uint8Array[]=[];let size=0;
 try{while(true){const x=await reader.read();if(x.done)break;size+=x.value.length;if(size>2097152){await reader.cancel();throw new ContentFailure(503);}chunks.push(x.value);}}catch{throw new ContentFailure(503);}
 const bytes=Buffer.concat(chunks);if((path.startsWith('publications/media/')||path.startsWith('publications/partners/media/')||path.startsWith('publications/pages/media/')))return {bytes:new Uint8Array(bytes),mime:response.headers.get('content-type')};
 try{return JSON.parse(bytes.toString('utf8')) as unknown;}catch{throw new ContentFailure(503);}
}
