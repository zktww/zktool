import { setTimeout as sleep } from 'node:timers/promises';
import { ORIGIN } from '../../src/data/site.mjs';

export function revision(value) {
    if (!/^[0-9a-f]{40}$/.test(value ?? '')) throw new Error('Expected a full Git commit SHA');
    return value;
}

// Always probe the production origin; never trust a deployment/PR-supplied URL.
export async function waitForRevision(sha, { request = fetch, delay = sleep, attempts = 40 } = {}) {
    revision(sha);
    let last;
    for (let i = 0; i < attempts; i++) {
        try {
            const res = await request(ORIGIN + '/revision.json', {
                redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(8000)
            });
            if (res.ok) {
                last = revision((await res.json()).sha);
                if (last === sha) return;
            } else {
                last = 'HTTP ' + res.status;
            }
        } catch (err) {
            last = err.message;
        }
        if (i + 1 < attempts) await delay(15000);
    }
    throw new Error('Production did not match ' + sha + '; last probe: ' + last);
}
