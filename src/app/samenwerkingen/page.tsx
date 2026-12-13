import {LandingPage} from '@/components/landing-page';
import {PartnerLogos} from '@/components/partner-logos';
import {bescPartners,bescCommunities} from '@/lib/besc-partners';
export const dynamic='force-dynamic';
export default async function Page(){return <LandingPage slug="partners-en-sponsors" heading="Partners & sponsors"><PartnerLogos id="partners" title="Onze partners" items={bescPartners}/><PartnerLogos id="communities" title="Esports en communities" items={bescCommunities}/><p className="page-actions"><a className="button" href="/samenwerkingen/samenwerken">Samenwerken met BESC</a></p></LandingPage>;}
