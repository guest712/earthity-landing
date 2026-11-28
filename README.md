# Earthity launcher

Run `node build-site.mjs` with Node.js 22 to generate `dist/`. Netlify uses the
same command. A local static server can serve `dist/` to preview the site.

The launcher copy is in `site-copy.mjs`. The German `impressum.html` and
`datenschutz.html` source files supply the original document bodies. Other
languages use the translations in `legal-copy.mjs`.
