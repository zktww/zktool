import test from 'node:test';
import assert from 'node:assert/strict';
import { ORIGIN, urls, urlPairs } from '../src/data/site.mjs';
import { inspectPage, inspectGraph } from '../scripts/quality/pages.mjs';
import { checkDiscovery } from '../scripts/quality/discovery.mjs';

const home = ORIGIN + '/';
const english = home + 'en/';
const fixture = `<!doctype html><html lang="zh-CN"><head>
<title>Tools</title><meta content="${'a'.repeat(105)}" name="description">
<link href="${home}" rel="canonical">
<link href="${home}" hreflang="zh-CN" rel="alternate">
<link rel="alternate" hreflang="en" href="${english}">
<link rel="alternate" hreflang="x-default" href="${home}">
<meta property="og:title" content="Tools"><meta property="og:description" content="About">
<meta property="og:image" content="/logo.png"><meta property="og:url" content="${home}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{"@type":"WebSite","url":"${home}"}</script>
</head><body><h1>Tools</h1><script>const sample = '<a href="/missing/">';</script></body></html>`;

test('HTML audit reads actual elements, not script strings or fixed attribute order', () => {
  const page = inspectPage(home, fixture);
  assert.deepEqual(page.errors, []);
  assert.equal(page.refs.some(ref => ref.anchor), false);
});

test('detects a wrong canonical, non-reciprocal language link, robots exclusion, overlong title and invalid JSON-LD', () => {
  const bad = fixture.replace('<title>Tools</title>', '<title>' + 'T'.repeat(71) + '</title>')
    .replace('href="' + home + '" rel="canonical"', 'href="' + english + '" rel="canonical"')
    .replace('href="' + english + '">', 'href="' + home + '">')
    .replace('</head>', '<meta name="googlebot" content="noindex,follow"></head>')
    .replace('{"@type"', '{invalid"@type"');
  const errors = inspectPage(home, bad).errors.join('\n');
  for (const match of [/Title longer than 70/, /canonical/, /hreflang en/, /Robots/, /Invalid JSON-LD/]) assert.match(errors, match);
});

test('404s cannot become indexable or claim a canonical URL', () => {
  const errors = inspectPage(home + '404.html', fixture, { notFound: true }).errors;
  assert.match(errors.join(' '), /404 must/);
});

test('duplicate IDs and broken labels are reported even when the page renders', () => {
  const invalid = fixture.replace('</body>', '<label for="absent">Input</label><div id="x" aria-controls="absent"></div><p id="x"></p></body>');
  const errors = inspectPage(home, invalid).errors.join('\n');
  assert.match(errors, /Duplicate id: x/);
  assert.match(errors, /for references missing id: absent/);
  assert.match(errors, /aria-controls references missing id: absent/);
});

test('link graph rejects absolute dead links, broken anchors, duplicate metadata and isolated cycles', () => {
  const first = inspectPage(home, fixture.replace('</body>', '<a href="' + home + 'gone/">x</a><a href="#gone">x</a></body>'));
  const orphan = inspectPage(home + 'tools/test/', fixture.replace('</body>', '<a href="./">self</a></body>'));
  const errors = inspectGraph([first, orphan]).errors.join('\n');
  for (const match of [/duplicate title/, /duplicate description/, /broken page link/, /broken anchor/, /unreachable/]) assert.match(errors, match);
});

test('discovery audit rejects missing URLs, incorrect alternates, malformed XML and blocking robots', () => {
  const txt = urls.join('\n') + '\n';
  assert.deepEqual(checkDiscovery('/sitemap.txt', txt), []);
  assert.ok(checkDiscovery('/sitemap.txt', txt + home + '\n').length);
  const robots = 'User-agent: *\nAllow: /\nSitemap: ' + home + 'sitemap.txt\n';
  assert.deepEqual(checkDiscovery('/robots.txt', robots), []);
  assert.ok(checkDiscovery('/robots.txt', robots + 'Disallow: /tools/').length);
  const xml = '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">' +
    urlPairs.map(([zh, en]) => [zh, en].map(url => `<url><loc>${url}</loc>
      <xhtml:link rel="alternate" hreflang="en" href="${en}"/>
      <xhtml:link rel="alternate" hreflang="zh-CN" href="${zh}"/>
      <xhtml:link rel="alternate" hreflang="x-default" href="${zh}"/></url>`).join('')).join('') + '</urlset>';
  assert.deepEqual(checkDiscovery('/sitemap.xml', xml), []);
  assert.ok(checkDiscovery('/sitemap.xml', xml.replace(english, home)).length);
  assert.ok(checkDiscovery('/sitemap.xml', xml.replace(/<url>.*?<\/url>/s, '')).length);
  assert.ok(checkDiscovery('/sitemap.xml', xml.slice(0, -1)).length);
});
