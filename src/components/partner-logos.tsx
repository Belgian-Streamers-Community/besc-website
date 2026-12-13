import {safePartnerLink,type BescPartner} from '@/lib/besc-partners';
export function PartnerLogos({items,title,id}:{items:readonly BescPartner[];title:string;id:string}){
  if(items.length===0)return null;
  return <section aria-labelledby={id} className="partner-logos"><h2 id={id}>{title}</h2><ul className="logo-grid">{items.map(p=>{const href=safePartnerLink(p.href);const inner=p.logo?<img src={p.logo} alt={p.name} width="180" height="56" loading="lazy"/>:<span className="logo-name">{p.name}</span>;
    return <li key={p.name}>{href?<a className="logo-tile" href={href} rel="noopener noreferrer" title={p.name+' · '+p.description}>{inner}</a>:<span className="logo-tile" title={p.name+' · '+p.description}>{inner}</span>}<p className="logo-caption">{p.description}</p></li>;})}</ul></section>;
}
