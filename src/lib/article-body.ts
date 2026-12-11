import type {F2Publication} from './contract';
type Media=F2Publication['media'][number];
export type ArticlePart={kind:'html';html:string}|{kind:'media';media:Media;number:number};
const marker=/<p>\s*\[\[beeld:(\d{1,2})\]\]\s*<\/p>/gi;
/**
 * Splitst een (al gevalideerde) artikeltekst op de markeringen [[beeld:N]].
 * N verwijst naar het N-de goedgekeurde beeld van de publicatie (1 = eerste).
 * Beelden die niet in de tekst staan, blijven bovenaan het artikel staan.
 * Links (enkel https) openen in een nieuw tabblad zonder toegang tot deze pagina.
 * Tabellen krijgen een scrollbare, toetsenbordbereikbare omhulling voor smalle schermen.
 */
export function articleParts(html:string,media:Media[]):{lead:Media[];parts:ArticlePart[]}{
 const wrap=(value:string)=>value.replace(/\[\[beeld:\d{1,2}\]\]/gi,'').replaceAll('<table>','<div class="table-scroll" role="region" aria-label="Tabel" tabindex="0"><table>').replaceAll('</table>','</table></div>').replace(/<a href="(https:\/\/[^"]+)">/g,'<a href="$1" target="_blank" rel="noopener noreferrer">');
 const parts:ArticlePart[]=[],used=new Set<number>();let last=0;
 for(const match of html.matchAll(marker)){
  const number=Number(match[1]),item=media[number-1];
  if(match.index>last)parts.push({kind:'html',html:wrap(html.slice(last,match.index))});
  if(item&&!used.has(number)){parts.push({kind:'media',media:item,number});used.add(number);}
  last=match.index+match[0].length;
 }
 if(last<html.length)parts.push({kind:'html',html:wrap(html.slice(last))});
 return {lead:media.filter((_,i)=>!used.has(i+1)),parts:parts.filter(p=>p.kind==='media'||p.html.replace(/<p>\s*<\/p>/g,'').trim()!=='')};
}
