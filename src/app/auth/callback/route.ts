import {safeWebsiteReturn} from "@/lib/website-structure";
import {accountsEnabled} from '@/lib/deployment-config';
import {NextResponse} from 'next/server';
import {authClient,websiteUrl} from '@/lib/auth';
export async function GET(request:Request){let open=false;try{open=accountsEnabled(process.env);}catch{open=false;}if(!open)return new Response(null,{status:404});const code=new URL(request.url).searchParams.get('code');if(code&&code.length<=2048){try{const db=await authClient();const {error}=await db.auth.exchangeCodeForSession(code);if(!error)return NextResponse.redirect(websiteUrl()+safeWebsiteReturn(new URL(request.url).searchParams.get('next')));}catch{}}return NextResponse.redirect(websiteUrl()+'/login?melding=controle');}
