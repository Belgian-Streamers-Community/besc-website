import {safeWebsiteReturn} from "./website-structure";
import {websiteOrigin} from './deployment-config';
import 'server-only';
import {createServerClient} from '@supabase/ssr';
import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
export async function authClient(signal?:AbortSignal){
 const jar=await cookies();const url=process.env.BESC_AUTH_URL,key=process.env.BESC_AUTH_PUBLISHABLE_KEY;
 if(!url||!key)throw Error('auth_unavailable');
 return createServerClient(url,key,{global:{fetch:(input,init)=>fetch(input,{...init,cache:'no-store',signal:AbortSignal.any([signal??AbortSignal.timeout(5000),...(init?.signal?[init.signal]:[])])})},auth:{flowType:'pkce'},cookieOptions:{name:'besc-website-auth',httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',path:'/'},cookies:{getAll:()=>jar.getAll(),setAll(items){try{for(const {name,value,options}of items)jar.set(name,value,{...options,domain:undefined});}catch{/* Proxy persists refresh cookies before rendering. */}}}});
}
export async function viewerToken(signal?:AbortSignal,returnTo?:string){
 const loginPath=returnTo?"/login?next="+encodeURIComponent(safeWebsiteReturn(returnTo)):"/login";
 const db=await authClient(signal);const {data,error}=await db.auth.getUser();if(error||!data.user||data.user.is_anonymous)redirect(loginPath);
 const {data:session}=await db.auth.getSession();if(!session.session?.access_token)redirect(loginPath);return session.session.access_token;
}
export function websiteUrl(){return websiteOrigin(process.env);}
/** Zoals viewerToken, maar zonder doorverwijzing: geeft null als er niemand is ingelogd. */
export async function viewerSession(signal?:AbortSignal):Promise<{token:string;name:string|null}|null>{
 try{const db=await authClient(signal);const {data,error}=await db.auth.getUser();if(error||!data.user||data.user.is_anonymous)return null;
  const {data:session}=await db.auth.getSession();if(!session.session?.access_token)return null;
  const meta=data.user.user_metadata as Record<string,unknown>|undefined;const name=[meta?.full_name,meta?.name].find(v=>typeof v==='string'&&v.trim())as string|undefined;
  return {token:session.session.access_token,name:name?name.trim().slice(0,80):null};}catch{return null;}
}
