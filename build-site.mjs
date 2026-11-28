import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { copy } from './site-copy.mjs';
import { legal } from './legal-copy.mjs';

const dist = new URL('./dist/', import.meta.url);
const origin = 'https://earthity.org';
const locales = Object.keys(copy);
const email = 'deathfurybk@gmail.com';
const mail = `<a href="mailto:${email}"><bdi>${email}</bdi></a>`;
const owner = 'Bohdan Kodlubovskyi';
const address = '<bdi>Humboldtring 100</bdi><br><bdi>14473 Potsdam</bdi>';
const pages = { notice: 'impressum.html', privacy: 'datenschutz.html', notFound: '404.html' };
const latinFonts = 'DM+Sans:wght@400;500;650;750&family=Fraunces:wght@500';
const arabicFonts = 'Noto+Naskh+Arabic:wght@400;500;700&family=Noto+Sans+Arabic:wght@400;500;700';
const cyrillicFonts = 'Noto+Sans:wght@400;500;650;750&family=Noto+Serif:wght@500';
const fonts = { en: latinFonts, de: latinFonts, ar: arabicFonts, ru: cyrillicFonts, uk: cyrillicFonts };

function html(value) {
  return value.replace(/[&<>\"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]);
}

function href(lang, page) {
  if (page === 'home') return lang === 'en' ? '/' : `/${lang}/`;
  if (page === 'notFound' && lang === 'en') return '/404.html';
  if (lang === 'de' && page !== 'notFound') return `/${pages[page]}`;
  return `/${lang}/${pages[page]}`;
}

function header(lang, page) {
  const text = copy[lang];
  const options = locales.map((locale) => {
    const current = locale === lang ? ' aria-current="page"' : '';
    return `<a href="${href(locale, page)}" lang="${locale}" hreflang="${locale}" dir="auto"${current}>${html(copy[locale].name)}</a>`;
  });
  return `
  <a class="skip" href="#main">${html(text.skip)}</a>
  <header class="wrap topbar">
    <a class="brand" href="${href(lang, 'home')}"><span class="brand-mark" aria-hidden="true"></span>Earthity</a>
    <nav class="language" aria-label="${html(text.language)}">
      <details class="language-picker">
        <summary aria-label="${html(`${text.language} (${text.name})`)}"><bdi>${html(text.name)}</bdi> <span aria-hidden="true">⌄</span></summary>
        <div class="language-menu">
          ${options.join('\n          ')}
          <a class="language-contact" href="${page === 'home' ? '' : href(lang, 'home')}#community" dir="auto"><span aria-hidden="true">✉</span> ${html(text.anyLanguage)}</a>
        </div>
      </details>
    </nav>
  </header>`;
}

function footer(lang, page) {
  const text = copy[lang];
  const link = (kind) => `<a href="${href(lang, kind)}"${kind === page ? ' aria-current="page"' : ''}>${html(text[kind])}</a>`;
  return `
  <footer class="wrap footer">
    <span>© 2026 Earthity</span>
    <nav aria-label="${html(text.legal)}">${link('notice')} ${link('privacy')}</nav>
  </footer>`;
}

function document(lang, page, body) {
  const text = copy[lang];
  const indexable = page !== 'notFound';
  const title = page === 'home' ? text.title : `${text[page]} · Earthity`;
  const alternates = indexable ? `
  <link rel="canonical" href="${origin}${href(lang, page)}">
  ${locales.map((locale) => `<link rel="alternate" hreflang="${locale}" href="${origin}${href(locale, page)}">`).join('\n  ')}
  <link rel="alternate" hreflang="x-default" href="${origin}${href('en', page)}">` : '<meta name="robots" content="noindex">';
  return `<!doctype html>
<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f2e2ca">
  <title>${html(title)}</title>
  ${page === 'home' ? `<meta name="description" content="${html(text.description)}">` : ''}${alternates}
  <link rel="icon" href="/assets/E_Icon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="${html(`https://fonts.googleapis.com/css2?family=${fonts[lang]}&display=swap`)}">
  <link rel="stylesheet" href="/launcher.css">
  <script src="/launcher.js" defer></script>
</head>
<body class="${page === 'home' ? 'launcher-page' : 'document-page'}">${header(lang, page)}${body}${footer(lang, page)}
</body>
</html>
`;
}

function launcher(lang) {
  const text = copy[lang];
  const t = (key) => html(text[key]);
  return `
  <main id="main">
    <section class="atlas" aria-labelledby="atlas-title">
      <div class="atlas-copy">
        <h1 id="atlas-title">${text.heading.map(html).join('<br>')}</h1>
        <p>${t('intro')}</p>
      </div>
      <div class="atlas-map">
        <picture class="atlas-art" aria-hidden="true">
          <source media="(max-width: 53rem)" srcset="/assets/ceramic-atlas-864.webp">
          <img src="/assets/ceramic-atlas.webp" width="1536" height="1024" alt="" fetchpriority="high">
        </picture>
        <nav id="explore" class="atlas-nav" aria-label="${t('explore')}">
          <a class="map-link map-link-app" href="#app">${t('app')} <span class="link-arrow" aria-hidden="true">↓</span></a>
          <a class="map-link map-link-canon" href="#canon">${t('canon')} <span class="link-arrow" aria-hidden="true">↓</span></a>
          <a class="map-link map-link-contact" href="#community">${t('contact')} <span class="link-arrow" aria-hidden="true">↓</span></a>
        </nav>
      </div>
      <p class="atlas-note"><strong>${t('ahimsa')}</strong> ${t('note')}</p>
    </section>
    <div class="wrap details">
      <section id="app" class="panel" aria-labelledby="app-title">
        <h2 id="app-title">${t('app')}</h2>
        <p>${t('appText')}</p>
        <details class="updates">
          <summary>${t('updates')}</summary>
          <form class="updates-form" action="/.netlify/functions/submit-email" method="post"
            data-success="${t('success')}" data-duplicate="${t('duplicate')}" data-error="${t('error')}"
            data-preview="${t('preview')}" data-invalid-email="${t('invalidEmail')}" data-missing-consent="${t('missingConsent')}">
            <label for="email">${t('email')}</label>
            <div class="form-row">
              <input id="email" type="email" name="email" dir="ltr" autocomplete="email" maxlength="254" required>
              <button type="submit" disabled>${t('signup')}</button>
            </div>
            <label class="consent"><input type="checkbox" name="consent" required> <span>${t('consent')} <a href="${href(lang, 'privacy')}">${t('privacy')}</a></span></label>
            <p class="form-status" role="status" aria-live="polite"></p>
            <noscript><p>${t('noScript')}</p></noscript>
          </form>
        </details>
      </section>
      <section id="canon" class="panel canon" aria-labelledby="canon-title">
        <h2 id="canon-title">${t('canon')}</h2>
        <p><strong>${t('ahimsa')}</strong> ${t('canonText')}</p>
      </section>
      <section id="community" class="panel community" aria-labelledby="community-title" tabindex="-1">
        <h2 id="community-title">${t('contact')}</h2>
        <p>${t('community')}</p>
        <p class="community-email">${mail}</p>
      </section>
    </div>
  </main>`;
}

function section(title, body) {
  return `<section class="legal-block"><h2>${html(title)}</h2>${body}</section>`;
}

function translatedNotice(text, tr) {
  const siteLinks = ['https://earthity.org', 'https://earthity.de'].map((url) => `<li><a href="${url}"><bdi>${url}</bdi></a></li>`).join('');
  return `<h1>${html(text.notice)}</h1><p class="legal-lead">${html(tr.noticeLead)}</p>
    ${section(tr.provider, `<p><strong><bdi>${owner}</bdi></strong><br>${address}</p>`)}
    ${section(tr.contact, `<p>${html(text.email)}: ${mail}</p>`)}
    ${section(tr.responsible, `<p><bdi>${owner}</bdi><br>${address}</p>`)}
    <p>${html(tr.sites)}</p><ul>${siteLinks}</ul>`;
}

function translatedPrivacy(text, tr) {
  const embeds = {
    email: mail,
    netlify: '<a href="https://www.netlify.com/privacy/"><bdi>netlify.com/privacy</bdi></a>',
    supabase: '<a href="https://supabase.com/privacy"><bdi>supabase.com/privacy</bdi></a>',
  };
  const paragraphs = (strings) => strings.map((entry) => `<p>${html(entry).replace(/\{(email|netlify|supabase)\}/g, (_, key) => embeds[key])}</p>`).join('');
  return `<h1>${html(text.privacy)}</h1><p class="legal-lead">${html(tr.date)}</p>
    ${section(tr.controller, `<p>${html(tr.controllerLead)}</p><p><strong><bdi>${owner}</bdi></strong><br>${html(tr.occupation)}<br>${address}<br>${html(tr.country)}<br>${html(text.email)}: ${mail}<br>${html(tr.phone)}: <bdi>+49 176 36096720</bdi></p>`)}
    ${tr.sections.map(([title, ...body]) => section(title, paragraphs(body))).join('\n    ')}`;
}

const germanOriginal = Object.fromEntries(await Promise.all(['notice', 'privacy'].map(async (page) => {
  const source = await readFile(new URL(`./${pages[page]}`, import.meta.url), 'utf8');
  const main = source.match(/<main>([\s\S]*?)<\/main>/i)?.[1];
  if (!main) throw new Error(`Missing German document body: ${pages[page]}`);
  return [page, main];
})));

function article(lang, page) {
  const text = copy[lang];
  let body;
  if (page === 'notFound') {
    body = `<h1>${html(text.notFound)}</h1><p class="legal-lead">404</p><p>${html(text.missingPage)}</p><p>${mail}</p>`;
  } else if (lang === 'de') {
    body = germanOriginal[page];
  } else {
    body = page === 'notice' ? translatedNotice(text, legal[lang]) : translatedPrivacy(text, legal[lang]);
    body = `<p class="document-original"><a href="${href('de', page)}" hreflang="de">${html(text.original)}</a></p>${body}`;
  }
  return `
  <main id="main" class="wrap article">
    <p class="document-back"><a href="${href(lang, 'home')}">${html(text.home)}</a></p>
    ${body}
  </main>`;
}

await mkdir(dist, { recursive: true });
await Promise.all(['assets', 'launcher.css', 'launcher.js'].map((asset) => cp(new URL(`./${asset}`, import.meta.url), new URL(asset, dist), { recursive: true })));

for (const lang of locales) {
  for (const page of ['home', 'notice', 'privacy', 'notFound']) {
    const route = href(lang, page);
    const destination = new URL(`.${route}${route.endsWith('/') ? 'index.html' : ''}`, dist);
    await mkdir(new URL('./', destination), { recursive: true });
    await writeFile(destination, document(lang, page, page === 'home' ? launcher(lang) : article(lang, page)));
  }
}

await writeFile(new URL('_redirects', dist), `${locales.map((lang) => `/${lang}/* ${href(lang, 'notFound')} 404`).join('\n')}\n`);
