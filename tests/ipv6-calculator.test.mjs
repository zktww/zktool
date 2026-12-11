import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

async function loadIPv6Engine() {
  const html = await readFile(new URL('../src/tools/ipv6-calculator/index.html', import.meta.url), 'utf8');
  const match = html.match(/<script>([\s\S]*?)<\/script>\s*<\/body>/i);
  assert.ok(match, 'expected inline script in ipv6-calculator');
  const sandbox = { BigInt };
  vm.runInNewContext(match[1], sandbox);
  assert.ok(sandbox.IPv6Engine, 'expected IPv6Engine on sandbox');
  return sandbox.IPv6Engine;
}

test('RFC 5952 compression shortens longest multi-zero run, keeps single zero group, and breaks ties leftmost', async () => {
  const engine = await loadIPv6Engine();
  // Single 0 group MUST NOT become :: (RFC 5952 Section 4.2.2)
  const singleZero = engine.parseIPv6('2001:0db8:0000:1111:2222:3333:4444:5555');
  assert.equal(engine.formatCompressed(singleZero), '2001:db8:0:1111:2222:3333:4444:5555');

  // Equal 2-group zero runs: leftmost run wins (RFC 5952 Section 4.2.3)
  const tieAddr = engine.parseIPv6('2001:db8:0:0:1:0:0:1');
  assert.equal(engine.formatCompressed(tieAddr), '2001:db8::1:0:0:1');

  // Longest run wins over earlier shorter run
  const longerRight = engine.parseIPv6('2001:0:0:1:0:0:0:1');
  assert.equal(engine.formatCompressed(longerRight), '2001:0:0:1::1');
  assert.equal(engine.formatExpanded(longerRight), '2001:0000:0000:0001:0000:0000:0000:0001');
});

test('IPv6 CIDR calculation, ip6.arpa PTR, IPv4-mapped addresses, and Chinese ISP classification', async () => {
  const engine = await loadIPv6Engine();
  const info = engine.analyze('240e:390:801:2300::1/56');
  assert.equal(info.networkCompressed, '240e:390:801:2300::/56');
  assert.equal(info.startCompressed, '240e:390:801:2300::');
  assert.equal(info.endCompressed, '240e:390:801:23ff:ffff:ffff:ffff:ffff');
  assert.match(info.slash64Count, /^256 /);
  assert.match(info.typeLabel, /中国电信/);

  const ptr = engine.formatPtr(engine.parseIPv6('2001:db8::567:89ab'));
  assert.equal(ptr, 'b.a.9.8.7.6.5.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.8.b.d.0.1.0.0.2.ip6.arpa');

  const mapped = engine.analyze('[::ffff:192.168.1.10]');
  assert.equal(mapped.mappedV4, '::ffff:192.168.1.10');
  assert.equal(mapped.prefix, 128);

  const splits = engine.splitSubnets(info.netStart, 56, 60, 32);
  assert.equal(splits.list.length, 16);
  assert.equal(splits.list[0].cidr, '240e:390:801:2300::/60');
  assert.equal(splits.list[15].cidr, '240e:390:801:23f0::/60');
});
