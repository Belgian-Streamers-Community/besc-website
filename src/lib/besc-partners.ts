/**
 * Partners en communities van BESC (blok 3, 13/12/2026).
 * Bewust een vaste lijst in de code: er zijn er weinig, ze veranderen zelden en zo werkt de lijst ook
 * op de publieke website. Logo's staan in public/partners/ (een versie voor het lichte en het donkere thema);
 * zonder logo toont de site de naam.
 */
export type PartnerLogo={light:string;dark:string};
export type BescPartner={name:string;href:string|null;logo:PartnerLogo|null;description:string};
const logo=(name:string):PartnerLogo=>({light:`/partners/${name}-light.png`,dark:`/partners/${name}-dark.png`});
const single=(name:string):PartnerLogo=>({light:`/partners/${name}.png`,dark:`/partners/${name}.png`});
export const bescPartners:readonly BescPartner[]=[
  {name:'Trust Gaming',href:'https://www.trust.com/nl/gaming',logo:logo('trust'),description:'Gamingrandapparatuur en streamingmateriaal'},
  {name:'GameGear',href:'https://www.gamegear.be/',logo:logo('gamegear'),description:'Belgische webshop voor gaming- en streamingmateriaal'},
  {name:'AGON by AOC',href:'https://aoc.com/be-nl/gaming',logo:logo('agon'),description:'Gamingmonitoren'},
  {name:'Manatee.gg',href:'https://www.manatee.gg/',logo:logo('manatee'),description:'Esportsjerseys, waaronder de BESC-jersey'},
  {name:'Pirate PR',href:null,logo:logo('piratepr'),description:'Marketing & PR'},
  {name:'Trooper',href:'https://www.trooper.be/bestreamers',logo:single('trooper'),description:'Steun BESC gratis bij je online aankopen'},
  {name:'BESF',href:'https://www.besf.be/',logo:null,description:'Belgian Esports Federation'},
];
export const bescCommunities:readonly BescPartner[]=[
  {name:'666 Gamers',href:'https://www.666-gamers.com/',logo:null,description:'Gamingcommunity'},
  {name:'De Warmste Streamers',href:'https://www.warmstestreamers.be/',logo:null,description:'Streamers voor het goede doel'},
  {name:'Pertinax Esports',href:null,logo:null,description:'Esportsorganisatie'},
  {name:'FRT',href:null,logo:null,description:'Simracingcommunity'},
];
export function safePartnerLink(href:string|null){
  if(!href)return null;try{const u=new URL(href);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&!u.search&&!u.hash?u.href:null;}catch{return null;}
}
