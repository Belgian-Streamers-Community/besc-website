const zone='Europe/Brussels';
const parts=(value:string)=>Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(value)).map(p=>[p.type,p.value]));
const longDate=(value:string)=>new Intl.DateTimeFormat('nl-BE',{dateStyle:'long',timeZone:zone}).format(new Date(value));
const dayNumber=(value:string)=>new Intl.DateTimeFormat('nl-BE',{day:'numeric',timeZone:zone}).format(new Date(value));
const monthYear=(value:string)=>new Intl.DateTimeFormat('nl-BE',{month:'long',year:'numeric',timeZone:zone}).format(new Date(value));
const time=(value:string)=>new Intl.DateTimeFormat('nl-BE',{timeStyle:'short',timeZone:zone}).format(new Date(value));
const dateTime=(value:string)=>new Intl.DateTimeFormat('nl-BE',{dateStyle:'long',timeStyle:'short',timeZone:zone}).format(new Date(value));

/** Een event zonder vaste uren: begint om 00:00 en eindigt om 23:59 (Belgische tijd). */
export function isAllDay(start:string,end:string){const a=parts(start),b=parts(end);return a.hour==='00'&&a.minute==='00'&&b.hour==='23'&&b.minute==='59';}

/** Korte datum voor een eventkaart. */
export function eventStart(start:string,end:string){return isAllDay(start,end)?longDate(start):dateTime(start);}

/** Volledige periode voor de eventpagina. */
export function eventWhen(start:string,end:string){
  const a=parts(start),b=parts(end),sameDay=a.year===b.year&&a.month===b.month&&a.day===b.day,sameMonth=a.year===b.year&&a.month===b.month;
  if(isAllDay(start,end)){
    if(sameDay)return longDate(start);
    if(sameMonth)return `${dayNumber(start)}–${dayNumber(end)} ${monthYear(start)}`;
    return `${longDate(start)} – ${longDate(end)}`;
  }
  if(sameDay)return `${longDate(start)}, ${time(start)} – ${time(end)}`;
  return `${dateTime(start)} – ${dateTime(end)}`;
}

/** Voorbije events: nieuwste eerst. Komende events: eerstvolgende eerst. */
export function eventOrder(period?:string){return (a:object,b:object)=>{const x=Date.parse('starts_at'in a?String(a.starts_at):''),y=Date.parse('starts_at'in b?String(b.starts_at):'');if(Number.isNaN(x)||Number.isNaN(y))return 0;return period==='archive'?y-x:x-y;};}
