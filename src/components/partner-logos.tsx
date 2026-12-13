import {safePartnerLink,type BescPartner} from '@/lib/besc-partners';
/** Het logo in de versie die bij het thema past; zonder logo de naam. */
export function PartnerMark({partner}:{partner:BescPartner}){
  if(!partner.logo)return <span className="logo-name">{partner.name}</span>;
  if(partner.logo.light===partner.logo.dark)return <img src={partner.logo.light} alt={partner.name} loading="lazy"/>;
  return <><img className="logo-on-light" src={partner.logo.light} alt={partner.name} loading="lazy"/><img className="logo-on-dark" src={partner.logo.dark} alt="" aria-hidden="true" loading="lazy"/></>;
}
export function PartnerTile({partner}:{partner:BescPartner}){
  const href=safePartnerLink(partner.href),title=partner.name+' · '+partner.description;
  return href?<a className="logo-tile" href={href} rel="noopener noreferrer" title={title}><PartnerMark partner={partner}/></a>:<span className="logo-tile" title={title}><PartnerMark partner={partner}/></span>;
}
export function PartnerLogos({items,title,id}:{items:readonly BescPartner[];title:string;id:string}){
  if(items.length===0)return null;
  return <section aria-labelledby={id} className="partner-logos"><h2 id={id}>{title}</h2><ul className="logo-grid">{items.map(p=><li key={p.name}><PartnerTile partner={p}/><p className="logo-caption">{p.description}</p></li>)}</ul></section>;
}
