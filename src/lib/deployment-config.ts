type Environment = Record<string, string | undefined>;

const devWebsite = 'https://website-dev.belgianstreamerscommunity.be';
const devCC = 'https://cc-dev.belgianstreamerscommunity.be';

function configuredOrigin(kind: 'website' | 'cc', env: Environment): string {
  const mode = env.BESC_DEPLOYMENT_ENV ?? 'dev';
  if (mode !== 'dev' && mode !== 'production') throw Error('invalid_deployment_environment');
  const raw = kind === 'website' ? env.BESC_WEBSITE_URL : env.BESC_CC_URL;
  const dev = kind === 'website' ? devWebsite : devCC;
  const url = new URL(raw ?? (mode === 'dev' ? dev : ''));
  if (url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw Error('invalid_configured_origin');
  }
  const local = url.hostname === 'localhost' && env.NODE_ENV !== 'production';
  if (mode === 'dev') {
    if (url.origin !== dev && !(local && ['http:', 'https:'].includes(url.protocol))) {
      throw Error('invalid_dev_origin');
    }
  } else {
    // A separate operator-configured allowlist prevents a DEV or unapproved target
    // from receiving the publication key or authentication redirects.
    const approved = kind === 'website'
      ? env.BESC_APPROVED_PRODUCTION_WEBSITE_ORIGIN
      : env.BESC_APPROVED_PRODUCTION_CC_ORIGIN;
    if (url.protocol !== 'https:' || url.port || !approved || url.origin !== approved ||
        [devWebsite, devCC].includes(url.origin) ||
        url.hostname === 'localhost' || url.hostname.endsWith('.localhost')) {
      throw Error('unapproved_production_origin');
    }
  }
  return url.origin;
}

export function websiteOrigin(env: Environment = process.env): string {
  return configuredOrigin('website', env);
}

export function commandCenterOrigin(env: Environment = process.env): string {
  return configuredOrigin('cc', env);
}

export function releasePreviewEnabled(env: Environment = process.env): boolean {
  return env.BESC_RELEASE_PREVIEW_ENABLED === 'true';
}

export function publicWebsiteEnabled(env: Environment = process.env): boolean {
  if (env.BESC_PUBLIC_WEBSITE_ENABLED !== 'true') return false;
  if (env.BESC_DEPLOYMENT_ENV !== 'production' || env.BESC_WEBSITE_STAGING_ENABLED === 'true') {
    throw Error('public_and_staging_modes_must_be_separate');
  }
  websiteOrigin(env);
  commandCenterOrigin(env);
  return true;
}

export function publicIndexingEnabled(env: Environment = process.env): boolean {
  return publicWebsiteEnabled(env) && env.BESC_PUBLIC_WEBSITE_INDEXING_ENABLED === 'true';
}

export function indexablePublicPath(path: string, env: Environment = process.env): boolean {
  if (path === '/' || ['/over-besc', '/contact', '/privacy', '/nieuws', '/events'].includes(path) ||
    /^\/(nieuws|events)\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(path)) return true;
  // Creatorprofielen alleen indexeren als de publieke creatorlijst aan staat (spoor 3, stap 4).
  return publicCreatorsEnabled(env) && (path === '/creators' || /^\/creators\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(path)) && path !== '/creators/aanmelden';
}

/**
 * Spoor 3 (Linda 20/12/2026): op de publieke website mag iedereen met Discord inloggen.
 * Alleen geldig bovenop de publieke modus, met ingestelde Auth-gegevens.
 */
export function publicAccountsEnabled(env: Environment = process.env): boolean {
  if (env.BESC_PUBLIC_ACCOUNTS_ENABLED !== 'true') return false;
  if (!publicWebsiteEnabled(env)) return false;
  if (!env.BESC_AUTH_URL || !env.BESC_AUTH_PUBLISHABLE_KEY) throw Error('public_accounts_need_auth');
  return true;
}

/** Inloggen is mogelijk: afgeschermde proef of publieke website met accounts. */
export function accountsEnabled(env: Environment = process.env): boolean {
  if (publicAccountsEnabled(env)) return true;
  return env.BESC_WEBSITE_STAGING_ENABLED === 'true' && env.BESC_PUBLIC_WEBSITE_ENABLED !== 'true';
}

/** Mijn BESC: eigen tickets en Bucks (vereist ook BESC_WEBSITE_ACCOUNT_ENABLED in het CC). */
export function accountFeaturesEnabled(env: Environment = process.env): boolean {
  return env.BESC_WEBSITE_ACCOUNT_ENABLED === 'true' && accountsEnabled(env);
}

/** Discord-knop op de inlogpagina: altijd in de publieke modus, in de proef alleen samen met Mijn BESC. */
export function discordLoginEnabled(env: Environment = process.env): boolean {
  return publicAccountsEnabled(env) || accountFeaturesEnabled(env);
}

/** Spoor 3, stap 4: publieke creatorlijst (alleen toegelaten profielen via het publieke kanaal). */
export function publicCreatorsEnabled(env: Environment = process.env): boolean {
  return env.BESC_PUBLIC_CREATORS_ENABLED === 'true' && publicWebsiteEnabled(env);
}
