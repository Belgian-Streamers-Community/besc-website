import {Shell} from './shell';
import {AccountNav} from './account-nav';
import {viewerToken,viewerSession} from '@/lib/auth';
import {accountFeaturesEnabled} from '@/lib/deployment-config';
import {myTickets,myBucks} from '@/lib/account-data';
/** Mijn BESC op de publieke website (spoor 3): overzicht voor iedereen die met Discord inlogde. */
export async function PublicAccountHome(){
 await viewerToken(undefined,'/mijn-besc');
 const session=await viewerSession(),features=accountFeaturesEnabled(process.env);
 const [tickets,bucks]=features?await Promise.all([myTickets().catch(()=>null),myBucks().catch(()=>null)]):[null,null];
 const open=tickets?.tickets.filter(t=>t.status!=='closed').length??null,waiting=tickets?.tickets.filter(t=>t.status==='waiting_requester').length??0;
 return <Shell><AccountNav current="overzicht"/><p className="eyebrow">Mijn BESC</p><h1>{session?.name?`Hallo ${session.name}`:'Welkom'}</h1>
  <p>Dit is jouw plek bij BESC: volg je tickets op, bekijk je BESC Bucks en stuur ons een bericht.</p>
  <div className="entry-grid">
   {features&&<a className="entry-card" href="/mijn-besc/tickets"><h3>Mijn tickets</h3><span>{open===null?'Bekijk je tickets':open===0?'Geen lopende tickets':`${open} lopend${waiting?`, ${waiting} wacht op jou`:''}`}</span></a>}
   {features&&<a className="entry-card" href="/mijn-besc/bucks"><h3>Mijn Bucks</h3><span>{bucks?`${bucks.available.toLocaleString('nl-BE')} Bucks · niveau ${bucks.level}`:'Bekijk je saldo'}</span></a>}
   <a className="entry-card" href="/contact"><h3>Bericht sturen</h3><span>Via het contactformulier</span></a>
  </div>
 </Shell>;
}
