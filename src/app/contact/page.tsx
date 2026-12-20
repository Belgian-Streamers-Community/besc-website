import {publicMetadata} from '@/lib/seo';
import {releasePreviewEnabled,publicWebsiteEnabled,publicAccountsEnabled} from '@/lib/deployment-config';
import {viewerSession} from '@/lib/auth';
import {notFound} from 'next/navigation';
import {Shell} from '@/components/shell';
import {ContactForm} from '@/components/contact-form';
import {SitePageView} from '@/components/site-page-view';
import {pages} from '@/lib/site-content-data';
import {ContentFailure} from '@/lib/content';
export const dynamic='force-dynamic';
export default async function Page({searchParams}:{searchParams:Promise<{locale?:string}>}){
 const {locale='nl-BE'}=await searchParams,query='?locale='+encodeURIComponent(locale);
 const contact=process.env.BESC_GENERAL_CONTACT_ENABLED==='true';
 // Publieke website met accounts (spoor 3): tekst voor iedereen, formulier na inloggen met Discord.
 const publicAccounts=publicAccountsEnabled(process.env)&&contact&&process.env.BESC_PLATFORM_INTAKE_ENABLED==='true';
 const loggedIn=publicAccounts?Boolean(await viewerSession()):false;
 const form=(!releasePreviewEnabled(process.env)&&!publicWebsiteEnabled(process.env)&&contact)||(publicAccounts&&loggedIn);
 const loginPrompt=publicAccounts&&!loggedIn?<div className="contact-form-block"><section className="state"><h2>Stuur ons een bericht</h2><p>Log in met Discord om ons via het formulier een bericht te sturen. Zo kunnen we je ook antwoorden.</p><a className="button" href="/auth/discord?next=%2Fcontact">Inloggen met Discord</a></section></div>:null;
 if(process.env.BESC_SITE_PAGES_ENABLED!=='true'){if(form)return <Shell><ContactForm/></Shell>;notFound();}
 let data;try{data=await pages('pages/contact',query);}catch(e){if(!(e instanceof ContentFailure))throw e;if(form)return <Shell><ContactForm/></Shell>;if(e.status===404)notFound();return <Shell><meta name="robots" content="noindex, nofollow"/><h1>Contact is momenteel niet beschikbaar</h1></Shell>;}
 // Blok 3: de contacttekst (e-mail, postadres, Discord) staat er altijd; wie is ingelogd krijgt er het formulier bij.
 return <Shell><SitePageView initial={data} path="pages/contact" query={query}/>{form&&<div className="contact-form-block"><ContactForm embedded/></div>}{loginPrompt}</Shell>;
}

export async function generateMetadata({searchParams}:{searchParams:Promise<{locale?:string}>}){return publicMetadata('/contact',await searchParams);}
