import test from 'node:test';
import assert from 'node:assert/strict';
import { items, localTools, urls, ORIGIN } from '../src/data/site.mjs';
import { infoPages, releases } from '../src/data/info.mjs';
import { buildRecommendations } from '../src/data/related.mjs';

test('related tools are stable across registry order, distinct, local and connected', () => {
  const ranked = buildRecommendations(items);
  const reverse = buildRecommendations([...items].reverse());
  const incoming = new Map(localTools.map(tool => [tool.path.split('/')[1], 0]));
  for (const slug of incoming.keys()) {
    const related = ranked.get(slug);
    assert.deepEqual(related, reverse.get(slug), slug);
    assert.ok(related.length >= 3 && related.length <= 6, slug);
    assert.equal(new Set(related).size, related.length, slug);
    assert.ok(!related.includes(slug), slug);
    for (const target of related) {
      assert.ok(incoming.has(target), target);
      incoming.set(target, incoming.get(target) + 1);
    }
  }
  for (const [slug, count] of incoming) assert.ok(count >= 3, 'Too few recommendations for ' + slug);
  assert.equal(ranked.get('docker-compose-converter')[0], 'yaml-converter');
  assert.equal(ranked.get('cidr-calculator')[0], 'ipv6-calculator');
  assert.ok(ranked.get('dns-lookup').includes('cert-decoder'));
  assert.ok(!ranked.get('rmb-uppercase').includes('base64-converter'));
});

test('information pages have paired canonical routes and changelog anchors are stable', () => {
  const validTools = new Set(localTools.map(tool => tool.path));
  for (const page of infoPages) {
    for (const prefix of ['/', '/en/']) assert.ok(urls.includes(ORIGIN + prefix + page.slug + '/'));
  }
  const dates = releases.map(r => r.date);
  assert.deepEqual(dates, [...new Set(dates)].sort().reverse());
  for (const release of releases) {
    assert.equal(new Date(release.date).toISOString().slice(0, 10), release.date);
    assert.match(release.commit, /^[a-f0-9]{7,40}$/);
    for (const slug of release.tools) assert.ok(validTools.has('tools/' + slug + '/'), slug);
    for (const lang of ['zh-CN', 'en']) {
      assert.ok(release[lang][0].trim() && release[lang][1].trim());
    }
  }
});
