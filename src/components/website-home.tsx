'use client';
import {homeSchema,newsLabel,type WebsiteHome,type WebsiteCard} from '@/lib/website-experience';
import {discordInvite} from '@/lib/besc-links';
import {useWebsiteResource} from './website-resource';
import {bescPartners,safePartnerLink} from '@/lib/besc-partners';
const zone={timeZone:'Europe/Brussels'} as const;
const day=(value:string)=>new Intl.DateTimeFormat('nl-BE',{day:'numeric',...zone}).format(new Date(value));
const month=(value:string)=>new Intl.DateTimeFormat('nl-BE',{month:'short',...zone}).format(new Date(value)).replace('.','');
const longDate=(value:string)=>new Intl.DateTimeFormat('nl-BE',{dateStyle:'long',...zone}).format(new Date(value));
const heroTitle='De community voor Belgische streamers en creators';
const heroIntro='Samen leren, samen streamen, samen groeien. Een veilige plek voor iedereen die online content maakt, of net wil beginnen.';
function EventRow({item}:{item:WebsiteCard}){const href='/events/'+item.slug,start=item.starts_at??item.published_at;
  return <li className="event-row"><div className="event-date"><div className="event-day">{day(start)}</div><div className="event-month">{month(start)}</div></div><div className="event-info"><h3><a href={href}>{item.title}</a></h3><p>{longDate(start)}{item.location?' · '+item.location:''}</p></div><a className="button" href={href} aria-label={`Schrijf je in: ${item.title}`}>Schrijf je in</a></li>;}
function BlogCard({item}:{item:WebsiteCard}){const href='/nieuws/'+item.slug;
  return <article className="blog-card">{item.image?<img src={'/media/'+item.image.public_media_id} alt={item.image.alt} width="640" height="380" loading="lazy"/>:<div className="image-placeholder" aria-hidden="true">BESC</div>}<p className="blog-topic">{newsLabel} · {longDate(item.published_at)}</p><h3><a href={href}>{item.title}</a></h3></article>;}
export function WebsiteHomeView({initial}:{initial:WebsiteHome}){
  const data=useWebsiteResource(initial,'/api/website/home',homeSchema,true,true);
  if(!data)return <section className="state" role="status"><h1>Even niet beschikbaar</h1><p>De actuele inhoud wordt gecontroleerd. Vernieuw de pagina om opnieuw te proberen.</p><a href="/">Opnieuw laden</a></section>;
  const links=data.navigation.groups.flatMap(g=>g.children),has=(href:string)=>links.some(l=>l.href===href);
  const teamHref=has('/community/streamteam')?'/community/streamteam':'/creators';const staging=data.navigation.account;
  const tiles=[
    {title:'Groeien als creator',text:'Streamteam, tips en workshops. Je staat er nooit alleen voor.',href:has('/community/streamteam')?'/community/streamteam':has('/creators')?'/creators':null,link:'Naar het streamteam',tone:'a',icon:'icon-yellow'},
    {title:'Samen op event',text:"LAN-party's, meetups en charitystreams, in heel België en online.",href:'/events?weergave=kalender',link:'Naar de kalender',tone:'b',icon:'icon-orange'},
    {title:'Samenwerken',text:'Bereik Belgische creators op een manier die bij de community past.',href:has('/samenwerkingen/samenwerken')?'/samenwerkingen/samenwerken':has('/samenwerkingen')?'/samenwerkingen':null,link:'Over partnerschappen',tone:'c',icon:'icon-accent'},
  ];
  return <div className="protected-content home-a">
    <section className="home-hero" aria-labelledby="home-title">
      <div className="home-hero-text"><p className="eyebrow">Welkom bij BESC vzw</p><h1 id="home-title">{heroTitle}</h1><p className="lead">{data.page?.summary||heroIntro}</p>
        <div className="hero-actions"><a className="button" href={discordInvite} rel="noopener noreferrer">Join onze Discord</a><a className="button secondary" href="#wat-kan-je-doen">Ontdek wat we doen</a></div></div>
      {data.creators.length>0&&<aside className="team-card" aria-labelledby="home-team"><div className="team-card-head"><h2 id="home-team">Uit het streamteam</h2></div>
        <ul className="team-list">{data.creators.slice(0,3).map(p=><li key={p.public_id}>{p.avatar?<img className="avatar" src={'/creator-media/'+p.avatar.public_media_id} alt="" width="44" height="44" loading="lazy"/>:<span className="avatar" aria-hidden="true"/>}<div><h3><a href={'/creators/'+p.slug}>{p.display_name}</a></h3>{p.platform_links&&p.platform_links.length>0&&<p>{p.platform_links.map(l=>l.platform).join(' · ')}</p>}</div></li>)}</ul>
        <a className="text-link" href={teamHref}>Bekijk het hele streamteam</a></aside>}
    </section>
    {data.pageState==='unavailable'&&<p className="notice" role="status">De introductie is tijdelijk niet beschikbaar. Hieronder staan de onderdelen die wel gecontroleerd zijn.</p>}
    {data.creatorsState==='unavailable'&&<p className="notice" role="status">De creatorselectie is tijdelijk niet beschikbaar.</p>}
    {staging&&<section aria-labelledby="home-stats"><h2 id="home-stats" className="support-title">BESC in cijfers <span className="placeholder">(voorbeeld, nog in te vullen)</span></h2><div className="stat-grid">{['Discordleden','Streamteamleden','Georganiseerde events'].map(label=><div className="stat-card" key={label}><div className="stat-value">[aantal]</div><div className="stat-label">{label}</div></div>)}</div></section>}
    <section id="wat-kan-je-doen" aria-labelledby="home-do"><div className="section-heading"><h2 id="home-do">Wat kan je bij BESC doen?</h2></div><div className="do-grid">{tiles.map(t=><div className={`do-tile tile-${t.tone}`} key={t.title}><span className={`icon-block ${t.icon}`} aria-hidden="true"/><h3>{t.title}</h3><p>{t.text}</p>{t.href&&<a href={t.href}>{t.link} <span aria-hidden="true">→</span></a>}</div>)}</div></section>
    <section aria-labelledby="home-events"><div className="section-heading"><h2 id="home-events">Binnenkort</h2><a href="/events">Alle events <span aria-hidden="true">→</span></a></div>{data.eventsState==='unavailable'?<p className="notice" role="status">De events zijn tijdelijk niet beschikbaar.</p>:data.events.length?<ul className="event-rows">{data.events.map(item=><EventRow key={item.public_id} item={item}/>)}</ul>:<p>In het geladen overzicht staan geen komende events. <a href="/events">Bekijk het eventoverzicht</a>.</p>}</section>
    {data.newsState==='unavailable'?<p className="notice" role="status">{newsLabel} is tijdelijk niet beschikbaar.</p>:data.news.length>0&&<section aria-labelledby="home-news"><div className="section-heading"><h2 id="home-news">Van de blog</h2><a href="/nieuws">Alle posts <span aria-hidden="true">→</span></a></div><div className="blog-grid">{data.news.slice(0,3).map(item=><BlogCard key={item.public_id} item={item}/>)}</div></section>}
    {data.partners.length===0&&<section aria-labelledby="home-support"><h2 id="home-support" className="support-title">Met steun van</h2><ul className="logo-grid">{bescPartners.slice(0,4).map(p=>{const href=safePartnerLink(p.href);return <li key={p.name}>{href?<a className="logo-tile" href={href} rel="noopener noreferrer">{p.logo?<img src={p.logo} alt={p.name} width="180" height="56" loading="lazy"/>:<span className="logo-name">{p.name}</span>}</a>:<span className="logo-tile"><span className="logo-name">{p.name}</span></span>}</li>;})}</ul><p><a href="/samenwerkingen">Alle partners en communities</a></p></section>}
    {data.partners.length>0&&<section aria-labelledby="home-support"><h2 id="home-support" className="support-title">Met steun van</h2><ul className="logo-grid">{data.partners.slice(0,4).map(p=><li key={p.public_id}><a className="logo-tile" href={'/samenwerkingen/'+p.slug}>{p.logo?<img src={'/partner-media/'+p.logo.public_media_id} alt={p.name} width="180" height="56" loading="lazy"/>:p.name}</a></li>)}</ul></section>}
  </div>;
}
