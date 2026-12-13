/**
 * Partners en communities van BESC (blok 3, 13/12/2026).
 * Bewust een vaste lijst in de code: er zijn er weinig, ze veranderen zelden en zo werkt de lijst ook
 * op de publieke website. Een logo is een bestand in public/partners/; zonder logo toont de site de naam.
 */
export type BescPartner={name:string;href:string|null;logo:string|null;description:string};
export const bescPartners:readonly BescPartner[]=[
  {name:'BESF',href:'https://www.besf.be/',logo:null,description:'Belgian Esports Federation'},
  {name:'Trust Gaming',href:'https://www.trust.com/nl/gaming',logo:null,description:'Gamingrandapparatuur en streamingmateriaal'},
  {name:'GameGear',href:'https://www.gamegear.be/',logo:null,description:'Belgische webshop voor gaming- en streamingmateriaal'},
  {name:'AGON by AOC',href:'https://aoc.com/be-nl/gaming',logo:null,description:'Gamingmonitoren'},
];
export const bescCommunities:readonly BescPartner[]=[
  {name:'666 Gamers',href:'https://www.666-gamers.com/',logo:null,description:'Gamingcommunity'},
  {name:'De Warmste Streamers',href:null,logo:null,description:'Streamers voor het goede doel'},
  {name:'FRT',href:null,logo:null,description:'Simracingcommunity'},
];
export function safePartnerLink(href:string|null){
  if(!href)return null;try{const u=new URL(href);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&!u.search&&!u.hash?u.href:null;}catch{return null;}
}
