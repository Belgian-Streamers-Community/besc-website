import {Shell} from '@/components/shell';
import {AccountNav,formatDate} from '@/components/account-nav';
import {myBucks} from '@/lib/account-data';
import {ContentFailure} from '@/lib/content';
import {notFound} from 'next/navigation';
export const dynamic='force-dynamic';
export const metadata={title:'Mijn Bucks',robots:{index:false,follow:false}};
const kinds:Record<string,string>={manual:'Toegekend',correction:'Correctie',activity:'Activiteit',reserve:'Gereserveerd',spend:'Uitgegeven',release:'Vrijgegeven',fulfill:'Geleverd'};
const signed=(n:number)=>(n>0?'+':'')+n.toLocaleString('nl-BE');
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|undefined>>}){
 const q=await searchParams,raw=q.pagina??'1',page=/^[1-9]\d?$/.test(raw)?Number(raw):1;const offset=Math.min((page-1)*25,975);let b;
 try{b=await myBucks(offset);}catch(e){if(!(e instanceof ContentFailure))throw e;if(e.status===404)notFound();
  return <Shell><AccountNav current="bucks"/><section className="state"><h1>Je Bucks zijn nu niet beschikbaar</h1><p>Probeer het straks opnieuw.</p></section></Shell>;}
 return <Shell><AccountNav current="bucks"/><h1>Mijn BESC Bucks</h1>
  <p>BESC Bucks en XP verdien je door actief mee te doen in de BESC-community. Hier zie je je eigen saldo en geschiedenis.</p>
  {!b.discord_linked&&<p className="notice">Je account is niet aan Discord gekoppeld. Bucks die je op Discord verdient, verschijnen pas als je inlogt met Discord.</p>}
  <div className="entry-grid bucks-cards">
   <div className="account-card"><p className="eyebrow">Beschikbaar</p><p className="bucks-number">{b.available.toLocaleString('nl-BE')}</p><p className="muted">{b.bucks.toLocaleString('nl-BE')} in totaal{b.reserved?`, ${b.reserved.toLocaleString('nl-BE')} gereserveerd`:''}</p></div>
   <div className="account-card"><p className="eyebrow">Niveau</p><p className="bucks-number">{b.level}</p><p className="muted">{b.xp.toLocaleString('nl-BE')} XP{b.next_level_xp!==null?` · volgend niveau bij ${b.next_level_xp.toLocaleString('nl-BE')} XP`:''}</p></div>
  </div>
  <section className="creator-panel"><h2>Geschiedenis</h2>{b.ledger.length?<table className="bucks-ledger"><thead><tr><th>Datum</th><th>Wat</th><th>Bucks</th><th>XP</th></tr></thead><tbody>{b.ledger.map(l=><tr key={l.id}><td>{formatDate(l.created_at)}</td><td>{kinds[l.kind]??l.kind}: {l.reason}</td><td>{signed(l.bucks_delta)}</td><td>{signed(l.xp_delta)}</td></tr>)}</tbody></table>:<p>{page>1?'Geen oudere boekingen.':'Nog geen boekingen.'}</p>}
   <p>{page>1&&<a href={'/mijn-besc/bucks'+(page>2?'?pagina='+(page-1):'')}>← Recenter</a>}{b.ledger.length===25&&page<40&&<> <a href={'/mijn-besc/bucks?pagina='+(page+1)}>Ouder →</a></>}</p></section>
 </Shell>;
}
