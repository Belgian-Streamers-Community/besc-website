import {Shell} from './shell';
import {SitePageView} from './site-page-view';
import {pages} from '@/lib/site-content-data';
import {ContentFailure} from '@/lib/content';
/** Een vaste rubriek (Partners, Esports, Vrijwilligers): tekst uit het CC, eventueel met een vast blok eronder. */
export async function LandingPage({slug,heading,children}:{slug:string;heading:string;children?:React.ReactNode}){
  let page=null;
  if(process.env.BESC_SITE_PAGES_ENABLED==='true'){try{page=await pages('pages/'+slug,'?locale=nl-BE');}catch(e){if(!(e instanceof ContentFailure))throw e;}}
  if(page&&'items'in page)page=null;
  return <Shell>{page?<SitePageView initial={page} path={'pages/'+slug} query="?locale=nl-BE"/>:<h1>{heading}</h1>}{children}</Shell>;
}
