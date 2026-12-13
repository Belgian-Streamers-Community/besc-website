import {LandingPage} from '@/components/landing-page';
import {PartnerLogos} from '@/components/partner-logos';
import {bescCommunities} from '@/lib/besc-partners';
export const dynamic='force-dynamic';
export default async function Page(){return <LandingPage slug="esports-en-communities" heading="Esports & communities"><PartnerLogos id="communities" title="Esportsorganisaties en communities" items={bescCommunities}/></LandingPage>;}
