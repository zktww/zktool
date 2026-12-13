import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const engine = resolve('public/assets/vendor/mermaid.min.js');
let engineHash;
export function fingerprint(code) {
    engineHash ??= createHash('sha256').update(readFileSync(engine)).digest('hex');
    return createHash('sha256').update(engineHash).update(code).digest('hex');
}

export function defaultDiagram(html) {
    const literal = html.match(/^\s*flowchart: (".*"),$/m)?.[1];
    if (!literal) throw new Error('Missing default Mermaid example');
    return JSON.parse(literal);
}

// Only checked-in examples are inlined, never a URL fragment or saved user input.
export function preview(slug, locale, code) {
    const svg = readFileSync(resolve('src/generated/diagrams', slug + '-' + locale + '.svg'), 'utf8');
    if (!svg.startsWith('<!-- ' + fingerprint(code) + ' -->')) {
        throw new Error('Stale diagram: ' + slug + '. Run pnpm generate:diagrams.');
    }
    return svg.slice(svg.indexOf('<svg')).trim();
}
