// Vaste BESC-gegevens voor header en footer (aangeleverd door Linda, 11/12/2026).
export const discordInvite='https://discord.gg/DqRdCwMkWR';
export const organisation={name:'BESC vzw',kbo:'1.014.294.752',email:'info@belgianstreamerscommunity.be'} as const;
export const channels:ReadonlyArray<readonly [string,string]>=[
  ['Discord',discordInvite],
  ['Twitch','https://www.twitch.tv/belgianstreamerscommunity'],
  ['YouTube','https://www.youtube.com/@belgianstreamers'],
  ['Kick','https://kick.com/belgianstreamerscommunity'],
  ['TikTok','https://www.tiktok.com/@be_streamers'],
  ['Instagram','https://www.instagram.com/belgianstreamerscommunity'],
  ['Threads','https://www.threads.com/@belgianstreamerscommunity'],
  ['Facebook','https://www.facebook.com/gaming/belgianstreamerscommunity'],
  ['X','https://x.com/be_streamers'],
  ['LinkedIn','https://www.linkedin.com/company/105236491/'],
];

// Vaste externe knoppen per CMS-pagina. Het CMS staat bewust alleen interne links toe;
// externe bestemmingen worden hier in de code vastgelegd en dus mee nagekeken bij elke wijziging.
export const kofi='https://ko-fi.com/belgianstreamers';
export const merchShop='https://shop.belgianstreamerscommunity.be/en-eur';
export const merchJersey='https://www.manatee.gg/products/besc-jersey';
export const trooper='https://www.trooper.be/nl/trooperverenigingen/bestreamers';
export const pageActions:Readonly<Record<string,ReadonlyArray<readonly [string,string]>>>={
  'over-besc':[['Join onze Discord',discordInvite]],
  'aansluiten':[['Join onze Discord',discordInvite]],
  'streamteam':[['Join onze Discord',discordInvite]],
  'coaching':[['Join onze Discord',discordInvite]],
  'contact':[['Join onze Discord',discordInvite]],
  'vrijwilligers-en-vacatures':[['Open een ticket op Discord',discordInvite]],
  'esports-en-communities':[['Join onze Discord',discordInvite]],
  'steun-besc':[['Doneren via Ko-fi',kofi],['Steun ons via Trooper',trooper]],
  'merch':[['Naar de BESC-shop',merchShop],['BESC-jersey bij Manatee.gg',merchJersey]],
};
