import {experienceEnabled} from '@/lib/website-experience';
import OwnCreatorPage from '@/components/own-creator-page';
import {AccountOverview} from '@/components/account-overview';
import {PublicAccountHome} from '@/components/public-account-home';
import {notFound} from 'next/navigation';
import {publicWebsiteEnabled,publicAccountsEnabled} from '@/lib/deployment-config';
export const dynamic='force-dynamic';
export const metadata={title:'Mijn BESC',robots:{index:false,follow:false}};
export default async function Page(props:{searchParams:Promise<Record<string,string|undefined>>}){
 if(publicWebsiteEnabled(process.env)){if(!publicAccountsEnabled(process.env))notFound();return <PublicAccountHome/>;}
 return experienceEnabled()?<AccountOverview/>:<OwnCreatorPage {...props}/>;
}
