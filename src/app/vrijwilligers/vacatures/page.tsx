import {permanentRedirect} from 'next/navigation';
export const dynamic='force-dynamic';
/** De vacatures staan sinds blok 3 op /vrijwilligers zelf. */
export default function Page(){permanentRedirect('/vrijwilligers');}
