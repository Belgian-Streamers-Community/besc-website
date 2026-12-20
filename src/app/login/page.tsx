import {safeWebsiteReturn} from "@/lib/website-structure";
import {notFound} from 'next/navigation';
import {publicWebsiteEnabled,publicAccountsEnabled,discordLoginEnabled} from '@/lib/deployment-config';
import {login,loginLink} from './actions';
import {Theme} from '@/components/theme';
export const dynamic='force-dynamic';
const notices:Record<string,string>={
 uit:'De websiteproef staat nog niet open.',
 link:'Als er een bestaand account bij dit adres hoort, ontvang je een aanmeldlink.',
 discord:'Inloggen met Discord is niet gelukt. Probeer het opnieuw.',
 wacht:'Even geduld: er werd net veel geprobeerd in te loggen. Probeer het binnen een minuut opnieuw.',
};
function discordHref(next:string){return '/auth/discord'+(next==='/'?'':'?next='+encodeURIComponent(next));}
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|undefined>>}){
 const q=await searchParams,next=safeWebsiteReturn(q.next);
 const notice=q.melding?(notices[q.melding]??'Aanmelden kon niet worden bevestigd. Controleer je gegevens of probeer het later opnieuw.'):null;
 // Publieke website: alleen Discord, voor iedereen (bouwplan spoor 3, P1/P2).
 if(publicWebsiteEnabled(process.env)){
  if(!publicAccountsEnabled(process.env))notFound();
  return <main id="inhoud" className="login"><a href="/" aria-label="BESC home"><img src="/assets/besc-logo.png" alt="BESC" width="180" height="74"/></a>
   <p className="eyebrow">Mijn BESC</p><h1>Log in met Discord</h1>
   <p>Met je Discord-account kun je tickets indienen en opvolgen, je BESC Bucks bekijken en ons een bericht sturen. Ben je nieuw? Dan maken we meteen je account aan.</p>
   {notice&&<p className="notice" role="alert">{notice}</p>}
   <a className="button discord-login" href={discordHref(next)}>Inloggen met Discord</a>
   <Theme/><p className="muted">We gebruiken alleen je Discord-naam, je gebruikersnaam en je e-mailadres. Lees er meer over in onze <a href="/privacy">privacyverklaring</a>.</p></main>;
 }
 return <><div className="staging">Afgeschermde BESC-websiteproef</div><main id="inhoud" className="login"><a href="/" aria-label="BESC home"><img src="/assets/besc-logo.png" alt="BESC" width="180" height="74"/></a><p className="eyebrow">Voor crew en vrijwilligers</p><h1>Welkom terug.</h1><p>Meld je aan met je bestaande BESC-account. Alleen aangewezen testers krijgen toegang.</p>{notice&&<p className="notice" role="alert">{notice}</p>}
  {discordLoginEnabled(process.env)&&<p><a className="button discord-login" href={discordHref(next)}>Inloggen met Discord</a></p>}
  <form action={login}><input type="hidden" name="next" value={next}/><label>E-mailadres<input name="email" type="email" autoComplete="username" required maxLength={254}/></label><label>Wachtwoord<input name="password" type="password" autoComplete="current-password" required maxLength={1024}/></label><button className="button">Aanmelden</button></form><details><summary>Aanmelden zonder wachtwoord</summary><form action={loginLink}><input type="hidden" name="next" value={next}/><label>E-mailadres van je bestaande account<input name="email" type="email" autoComplete="email" required maxLength={254}/></label><button className="quiet">Stuur mij een aanmeldlink</button></form></details><Theme/>{!discordLoginEnabled(process.env)&&<p className="muted">Er worden hier geen nieuwe accounts aangemaakt.</p>}</main></>;
}
