import { defineConfig, envField } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';

export default defineConfig({
  site: 'https://www.tastory.nl',
  output: 'server',
  adapter: vercel({
    // Vercel maakt van de (grote) restaurantfoto's in Supabase kleine,
    // moderne versies op de maat die nodig is: zie src/lib/image.ts.
    imagesConfig: {
      // Twee maten en alleen WebP: op het Hobby-plan van Vercel geldt een
      // maandlimiet van 5.000 omzettingen (elke foto × maat telt één keer).
      // Met ~800 foto's: 640 voor alle foto's + 1280 voor de hoofdfoto ≈ 1.100.
      // Boven de limiet geeft Vercel een fout; BaseLayout valt dan terug op
      // de originele foto.
      sizes: [640, 1280],
      domains: ['vyqpdtjpocndgdqylzeo.supabase.co'],
      formats: ['image/webp'],
      minimumCacheTTL: 60 * 60 * 24 * 30,
    },
    // Pagina's één keer maken en daarna voor heel Vercel bewaren (niet per
    // regio zoals het gewone CDN): geen trage eerste bezoeker per regio meer.
    // Na 30 minuten wordt op de achtergrond een verse versie gemaakt; de
    // bezoeker krijgt intussen de bewaarde. Uitgezonderd: alles met een
    // inlog, querystring of formulier.
    isr: {
      expiration: 60 * 30,
      exclude: [
        /^\/account/,
        /^\/auth\//,
        /^\/inloggen/,
        /^\/partials\//,
        /^\/api\//,
        /^\/restaurant\/[^/]+\/review/,
        /^\/_image/,
      ],
    },
  }),
  // Links naar een volgende pagina alvast ophalen zodra je eroverheen gaat,
  // zodat de pagina direct opent als je klikt.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  // Eén URL per pagina (geen /contact én /contact/): anders ziet Google
  // dubbele pagina's.
  trailingSlash: 'never',
  // Veel crawlers (ook van AI-diensten) proberen eerst /sitemap.xml.
  redirects: {
    '/sitemap.xml': { status: 301, destination: '/sitemap-index.xml' },
  },
  integrations: [
    sitemap({
      // Restaurant- en stadspagina's komen uit de database (zie
      // src/pages/sitemap-restaurants.xml.ts) en staan zo ook in de index.
      customSitemaps: ['https://www.tastory.nl/sitemap-restaurants.xml'],
      // Doorverwijs- en hulppagina's horen niet in Google.
      filter: (page) =>
        !/\/(aanmelden\/foodie|get|join|account-verwijderen|account|inloggen|partials\/.*)\/?$/.test(
          page,
        ),
      serialize: (item) => ({ ...item, url: item.url.replace(/(.)\/$/, '$1') }),
    }),
  ],
  build: {
    assets: 'assets',
    format: 'file',
  },
  env: {
    schema: {
      // De anon key is openbaar (hij zit ook in de app) en is nodig in de
      // browser om in te loggen. Row-Level Security in Supabase bepaalt wat
      // ermee mag. Wordt tijdens de build uit de Vercel-variabele gelezen.
      SUPABASE_URL: envField.string({
        context: 'client',
        access: 'public',
        default: 'https://vyqpdtjpocndgdqylzeo.supabase.co',
      }),
      SUPABASE_ANON_KEY: envField.string({ context: 'client', access: 'public', default: '' }),
      // Resend (zelfde dienst en domein als de app) voor e-mails vanaf de
      // website, bijv. bevestiging van een restaurantaanmelding. Geheim:
      // alleen op de server. Zonder key geeft het formulier een nette fout.
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      // Google Places (New) voor de Google-score op restaurantpagina's. Geheim:
      // alleen op de server. Zonder key toont de pagina geen Google-score.
      GOOGLE_PLACES_API_KEY: envField.string({
        context: 'server',
        access: 'secret',
        optional: true,
      }),
    },
  },
});
