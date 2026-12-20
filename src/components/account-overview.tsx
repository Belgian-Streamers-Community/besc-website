import {Shell} from './shell';
import {readAccountOverview} from '@/lib/account-overview-data';
import {AccountOverviewView} from './account-overview-view';
import {AccountNav} from './account-nav';
import {accountFeaturesEnabled} from '@/lib/deployment-config';
export async function AccountOverview(){const initial=await readAccountOverview();let tabs=false;try{tabs=accountFeaturesEnabled(process.env);}catch{tabs=false;}return <Shell>{tabs&&<AccountNav current="overzicht"/>}<AccountOverviewView initial={initial}/></Shell>;}
