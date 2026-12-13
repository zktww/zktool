import { test } from 'node:test';
import assert from 'node:assert/strict';
import { waitForRevision, revision } from '../scripts/quality/deployment.mjs';
import { ORIGIN } from '../src/data/site.mjs';

const sha = 'a'.repeat(40);
test('production audit waits through an outage, a missing marker and the previous deployment', async () => {
    const replies = [null, new Response('', { status: 404 }), Response.json({ sha: 'b'.repeat(40) }), Response.json({ sha })];
    await waitForRevision(sha, {
        attempts: replies.length,
        delay: async () => {},
        request: async (url, options) => {
            assert.equal(url, ORIGIN + '/revision.json');
            assert.equal(options.redirect, 'error');
            assert.equal(options.cache, 'no-store');
            const reply = replies.shift();
            if (!reply) throw new Error('unavailable');
            return reply;
        }
    });
    assert.equal(replies.length, 0);
});

test('missing, malformed and stale revisions cannot pass the deployment gate', async () => {
    assert.throws(() => revision('main'));
    assert.throws(() => revision(undefined));
    for (const body of [{}, { sha: 'f'.repeat(40) }]) {
        await assert.rejects(waitForRevision(sha, { attempts: 1, request: async () => Response.json(body) }), /did not match/);
    }
});
