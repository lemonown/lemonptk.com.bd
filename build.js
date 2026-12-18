// Cloudflare Pages বিল্ড: Google Sheet থেকে ডেটা নিয়ে প্রতিটি পণ্যের আলাদা পেজ, sitemap ও robots.txt বানায়
const fs = require('fs');
const API = process.env.API_URL, SITE = (process.env.SITE_URL || 'https://www.lemonptk.com.bd').replace(/\/$/, '');
if (!API) throw new Error('API_URL (Apps Script Web app লিংক) সেট করুন');
const e = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const img = (v, w) => { v = String(v || ''); const m = v.match(/(?:\/d\/|id=)([\w-]{20,})/) || v.match(/^([\w-]{25,})$/); return m ? `https://lh3.googleusercontent.com/d/${m[1]}=w${w}` : v; };
const pr = p => Number(p.offer_price) || Number(p.price), slug = p => String(p.id).replace(/[^\w-]/g, '');
const ld = x => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>`;
(async () => {
  const j = await (await fetch(API, { method: 'POST', body: JSON.stringify({ f: 'getData', a: [] }), redirect: 'follow' })).json();
  if (j.err) throw new Error(j.err);
  const { s, p: P } = j.v, name = s.shopName || 'দোকান', desc = s.about || '';
  const head = (t, d, u, im) => `<title>${e(t)}</title><meta name="description" content="${e(d)}"><link rel="canonical" href="${u}"><meta property="og:title" content="${e(t)}"><meta property="og:description" content="${e(d)}"><meta property="og:url" content="${u}">${im ? `<meta property="og:image" content="${e(im)}">` : ''}<meta name="facebook-domain-verification" content="${process.env.FB_VERIFY || '9orq8zgjnz1c7jhpfxr8d1tcfv96ye'}">${process.env.GSC ? `<meta name="google-site-verification" content="${process.env.GSC}">` : ''}`;
  fs.rmSync('dist', { recursive: true, force: true }); fs.mkdirSync('dist/p', { recursive: true });

  const store = { '@context': 'https://schema.org', '@type': 'Store', name, url: SITE + '/', telephone: s.phone, description: desc,
    address: { '@type': 'PostalAddress', streetAddress: s.address, addressLocality: 'Patuakhali', addressCountry: 'BD' } };
  const links = '<h2>সব পণ্য</h2><ul>' + P.map(p => `<li><a href="/p/${slug(p)}">${e(p.name)}</a> - ৳${pr(p)}</li>`).join('') + '</ul>';
  let t = fs.readFileSync('index.html', 'utf8');
  t = t.replace(/<title>[\s\S]*?<\/title>/, '')
    .replace('<!--HEAD-->', () => head(`${name} - পটুয়াখালী | স্টেশনারী, ফটোকপি, প্রিন্ট ও ডিজাইন`, desc, SITE + '/') + ld(store))
    .replace('<!--LINKS-->', () => links).replace('%%API%%', () => API)
    .replace('let D={s:{},p:[],o:[],pt:[],po:[]}', () => 'let D=' + JSON.stringify(j.v).replace(/</g, '\\u003c'));
  fs.writeFileSync('dist/index.html', t);

  for (const p of P) {
    const u = `${SITE}/p/${slug(p)}`, im = img(p.image, 800), d = p.desc || `${p.name} - ${name}, ${s.address || 'পটুয়াখালী'}`;
    const prod = { '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: d, category: p.category, ...(im && { image: im }),
      offers: { '@type': 'Offer', priceCurrency: 'BDT', price: pr(p), url: u, availability: p.stock === '' || p.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' } };
    fs.writeFileSync(`dist/p/${slug(p)}.html`, `<!DOCTYPE html><html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${head(`${p.name} - ${name}`, d, u, im)}${ld(prod)}<link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;600&display=swap" rel="stylesheet"><style>body{font:16px/1.6 'Hind Siliguri',sans-serif;max-width:640px;margin:auto;padding:16px;color:#2b2b33;background:#f5f7fc}img{width:100%;border:2px solid #1d2a6b;border-radius:14px}h1,a{color:#1d2a6b}.b{display:inline-block;background:#ffe14d;border:2px solid #1d2a6b;border-radius:10px;padding:8px 16px;font-weight:600;text-decoration:none;box-shadow:2px 2px 0 #1d2a6b}</style></head><body><p><a href="/">← ${e(name)}</a></p>${im ? `<img src="${e(im)}" alt="${e(p.name)}">` : ''}<h1>${e(p.name)}</h1><p><b>৳${pr(p)}</b> · ${e(p.category)}</p><p>${e(d)}</p><p><a class="b" href="/?add=${slug(p)}">কার্টে যোগ করে অর্ডার করুন</a></p></body></html>`);
  }
  fs.writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', ...P.map(p => 'p/' + slug(p))].map(x => `<url><loc>${SITE}/${x}</loc></url>`).join('')}</urlset>`);
  fs.writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
  console.log(P.length + 'টি পণ্যের পেজ তৈরি হয়েছে');
})().catch(x => { console.error(x); process.exit(1); });
