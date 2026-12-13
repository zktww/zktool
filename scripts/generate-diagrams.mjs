// Refresh only when changing the examples or bundled Mermaid. Production builds need no browser.
import { chromium } from '@playwright/test';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { mermaidTemplates } from '../src/data/mermaid-templates.mjs';
import { defaultDiagram, engine, fingerprint } from '../src/lib/diagram-preview.mjs';

const dir = 'src/generated/diagrams';
await mkdir(dir, { recursive: true });
const browser = await chromium.launch();
try {
    const page = await browser.newPage();
    await page.route('**/*', route => route.abort());
    await page.addScriptTag({ path: engine });
    for (const locale of ['zh-CN', 'en']) {
        const en = locale === 'en';
        const html = await readFile('src/' + (en ? 'locales/en/' : '') + 'tools/mermaid-editor/index.html', 'utf8');
        const examples = mermaidTemplates.map(t => [t.slug, t.diagram(en)]);
        examples.push(['editor', defaultDiagram(html)]);
        for (const [slug, code] of examples) {
            const svg = await page.evaluate(async ({ slug, code }) => {
                const editor = slug === 'editor';
                window.mermaid.initialize({
                    startOnLoad: false, securityLevel: 'strict', theme: editor ? 'default' : 'neutral',
                    deterministicIds: true, deterministicIDSeed: slug,
                    flowchart: { htmlLabels: false }, htmlLabels: false,
                    fontFamily: 'system-ui, sans-serif'
                });
                return (await window.mermaid.render('preview-' + slug, code)).svg;
            }, { slug, code });
            if (!svg.startsWith('<svg') || /<script\b|<foreignObject\b|\son\w+=/i.test(svg)) {
                throw new Error('Unexpected SVG content in ' + slug);
            }
            await writeFile(dir + '/' + slug + '-' + locale + '.svg', '<!-- ' + fingerprint(code) + ' -->\n' + svg + '\n');
        }
    }
} finally {
    await browser.close();
}
