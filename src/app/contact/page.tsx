import {publicMetadata} from '@/lib/seo';
import {releasePreviewEnabled,publicWebsiteEnabled} from '@/lib/deployment-config';
import {notFound} from 'next/navigation';
import {Shell} from '@/components/shell';
import {ContactForm} from '@/components/contact-form';
import {SitePageView} from '@/components/site-page-view';
import {pages} from '@/lib/site-content-data';
import {ContentFailure} from '@/lib/content';
export const dynamic='force-dynamic';
export default async function Page({searchParams}:{searchParams:Promise<{locale?:string}>}){
 const {locale='nl-BE'}=await searchParams,query='?locale='+encodeURIComponent(locale);
 const form=!releasePreviewEnabled(process.env)&&!publicWebsiteEnabled(process.env)&&process.env.BESC_GENERAL_CONTACT_ENABLED==='true';
 if(process.env.BESC_SITE_PAGES_ENABLED!=='true'){if(form)return <Shell><ContactForm/></Shell>;notFound();}
 let data;try{data=await pages('pages/contact',query);}catch(e){if(!(e instanceof ContentFailure))throw e;if(form)return <Shell><ContactForm/></Shell>;if(e.status===404)notFound();return <Shell><meta name="robots" content="noindex, nofollow"/><h1>Contact is momenteel niet beschikbaar</h1></Shell>;}
 // Blok 3: de contacttekst (e-mail, postadres, Discord) staat er altijd; wie is ingelogd krijgt er het formulier bij.
 return <Shell><SitePageView initial={data} path="pages/contact" query={query}/>{form&&<div className="contact-form-block"><ContactForm embedded/></div>}</Shell>;
}

export async function generateMetadata({searchParams}:{searchParams:Promise<{locale?:string}>}){return publicMetadata('/contact',await searchParams);}
