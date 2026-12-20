import {safeWebsiteReturn} from '@/lib/website-structure';
import {discordLoginEnabled} from '@/lib/deployment-config';
import {NextResponse} from 'next/server';
import {authClient,websiteUrl} from '@/lib/auth';
import {loginLimiter} from '@/lib/login-limit';
export const dynamic='force-dynamic';
/**
 * Inloggen met Discord (spoor 3). Een gewone link (GET) in plaats van een formulier, zodat de
 * doorverwijzing naar Discord niet botst met de CSP-regel form-action 'self'.
 * Nieuwe accounts zijn toegestaan; het CC maakt er een fiche "Websitebezoeker" van zonder rechten.
 */
export async function GET(request:Request){
 let open=false;try{open=discordLoginEnabled(process.env);}catch{open=false;}
 if(!open)return new Response(null,{status:404,headers:{'Cache-Control':'no-store'}});
 const url=new URL(request.url);
 const next=safeWebsiteReturn(url.searchParams.get('next'));
 const ip=request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()||'onbekend';
 if(!loginLimiter.allow('discord:'+ip,20))return NextResponse.redirect(websiteUrl()+'/login?melding=wacht');
 try{
  const db=await authClient();
  const {data,error}=await db.auth.signInWithOAuth({provider:'discord',options:{redirectTo:websiteUrl()+'/auth/callback'+(next==='/'?'':'?next='+encodeURIComponent(next)),skipBrowserRedirect:true,scopes:'identify email'}});
  if(error||!data.url)throw Error('discord_unavailable');
  const target=new URL(data.url);
  if(target.protocol!=='https:'||target.origin!==new URL(process.env.BESC_AUTH_URL!).origin)throw Error('unexpected_target');
  return NextResponse.redirect(target.toString(),{headers:{'Cache-Control':'no-store'}});
 }catch{return NextResponse.redirect(websiteUrl()+'/login?melding=discord');}
}
