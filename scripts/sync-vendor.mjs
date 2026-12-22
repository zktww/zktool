// Syncs browser-side vendor bundles in public/assets/vendor/ from node_modules
// so GitHub Dependabot and pnpm audit monitor every library executed in users' browsers.
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import esbuild from "esbuild";

const ROOT = resolve(process.cwd());
const VENDOR_DIR = resolve(ROOT, "public/assets/vendor");
const checkOnly = process.argv.includes("--check");
const force = process.argv.includes("--force");

async function pkgVersion(name) {
    const raw = await readFile(resolve(ROOT, "node_modules", name, "package.json"), "utf8");
    return JSON.parse(raw).version;
}

async function readFirstExisting(relPaths) {
    for (const rel of relPaths) {
        try { return await readFile(resolve(ROOT, rel), "utf8"); } catch { /* try next */ }
    }
    throw new Error(`None of the expected vendor entry files exist: ${relPaths.join(", ")}`);
}

const SPECS = [
    {
        file: "purify.min.js",
        pkg: "dompurify",
        build: () => readFile(resolve(ROOT, "node_modules/dompurify/dist/purify.min.js"), "utf8")
    },
    {
        file: "exifr.min.js",
        pkg: "exifr",
        build: () => readFile(resolve(ROOT, "node_modules/exifr/dist/mini.umd.js"), "utf8")
    },
    {
        file: "js-yaml.min.js",
        pkg: "js-yaml",
        build: () => readFile(resolve(ROOT, "node_modules/js-yaml/dist/browser/js-yaml.umd.min.js"), "utf8")
    },
    {
        file: "jsQR.min.js",
        pkg: "jsqr",
        build: () => readFile(resolve(ROOT, "node_modules/jsqr/dist/jsQR.js"), "utf8")
    },
    {
        file: "sql-formatter.min.js",
        pkg: "sql-formatter",
        build: () => readFile(resolve(ROOT, "node_modules/sql-formatter/dist/sql-formatter.min.js"), "utf8")
    },
    {
        file: "marked.min.js",
        pkg: "marked",
        build: async () => {
            const src = await readFile(resolve(ROOT, "node_modules/marked/lib/marked.umd.js"), "utf8");
            const res = await esbuild.transform(src, { minify: true, target: "es2020", legalComments: "inline" });
            return res.code;
        }
    },
    {
        file: "qrcode.min.js",
        pkg: "qrcode-generator",
        build: async () => {
            const src = await readFirstExisting([
                "node_modules/qrcode-generator/dist/qrcode.js",
                "node_modules/qrcode-generator/qrcode.js"
            ]);
            // Keep top-level `var qrcode` visible on window/globalThis when loaded via <script>.
            const res = await esbuild.transform(src, { minifyWhitespace: true, minifySyntax: true, target: "es2020" });
            return res.code;
        }
    },
    {
        file: "mermaid.min.js",
        pkg: "mermaid",
        build: async () => {
            const res = await esbuild.build({
                stdin: {
                    contents: 'import mermaid from "mermaid"; globalThis.mermaid = mermaid;',
                    resolveDir: ROOT,
                    loader: "js"
                },
                bundle: true,
                minify: true,
                format: "iife",
                platform: "browser",
                target: "es2020",
                write: false
            });
            return res.outputFiles[0].text;
        }
    }
];

await mkdir(VENDOR_DIR, { recursive: true });

// Guard against untracked hand-dropped vendor scripts escaping CVE scanning.
const expectedFiles = new Set(SPECS.map((s) => s.file));
const existingFiles = (await readdir(VENDOR_DIR)).filter((f) => f.endsWith(".js"));
const untracked = existingFiles.filter((f) => !expectedFiles.has(f));
if (untracked.length) {
    console.error(`Untracked vendor bundle(s) in public/assets/vendor/: ${untracked.join(", ")}`);
    process.exit(1);
}

const pkgJson = JSON.parse(await readFile(resolve(ROOT, "package.json"), "utf8"));
const declaredDeps = { ...pkgJson.dependencies, ...pkgJson.devDependencies };
const stale = [];
let updated = 0;

for (const spec of SPECS) {
    if (!declaredDeps[spec.pkg]) {
        console.error(`Vendor package "${spec.pkg}" (${spec.file}) must be declared in package.json`);
        process.exit(1);
    }
    const version = await pkgVersion(spec.pkg);
    const header = `/* zktool-vendor: ${spec.pkg}@${version} */\n`;
    const target = resolve(VENDOR_DIR, spec.file);
    let current = "";
    try { current = await readFile(target, "utf8"); } catch { /* missing */ }

    // Version headers alone cannot detect stale bundled transitive dependencies.
    const expected = header + await spec.build();
    if (!force && current === expected) continue;

    if (checkOnly) {
        stale.push(`${spec.file} (expected ${spec.pkg}@${version})`);
        continue;
    }

    await writeFile(target, expected, "utf8");
    updated++;
}

if (stale.length) {
    const hint = stale.some((s) => s.startsWith("mermaid.min.js"))
        ? 'Run "pnpm sync:vendor && pnpm generate:diagrams" and commit the updated assets.'
        : 'Run "pnpm sync:vendor" and commit the updated public/assets/vendor/ bundle(s).';
    console.error(`Stale vendor bundles:\n  - ${stale.join("\n  - ")}\n${hint}`);
    process.exit(1);
}

if (updated > 0) {
    console.log(`Synced ${updated} vendor bundle(s) in public/assets/vendor/.`);
}
