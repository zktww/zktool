import { collections } from './collections.mjs';

// Ordered tasks, not popularity: adjacent steps are stronger matches than distant ones.
// Slugs are shared across languages, and no browsing history is used to rank pages.
const tasks = [
  'json-formatter json-diff json-converter yaml-converter docker-compose-converter',
  'sql-formatter json-converter json-formatter text-diff regex-tester',
  'sql-formatter text-case regex-tester text-diff json-diff',
  'docker-compose-converter yaml-converter text-diff chmod-calculator',
  'docker-compose-converter chmod-calculator cron-tool timezone-planner',
  'curl-parser http-header-analyzer http-reference ua-parser device-info',
  'curl-parser url-codec base64-converter jwt-decoder timestamp-converter',
  'http-reference url-codec html-entities markdown-preview',
  'dns-lookup cert-decoder http-header-analyzer http-reference',
  'dns-lookup cidr-calculator ipv6-calculator radix-converter',
  'cron-tool timestamp-converter timezone-planner date-calculator',
  'chmod-calculator radix-converter base64-converter hash-tool',
  'keypair-generator cert-decoder hash-tool aes-tool random-generator',
  'jwt-decoder keypair-generator aes-tool base64-converter',
  'us-address-generator random-generator id-card-checker credit-code-checker',
  'credit-code-checker id-card-checker rmb-uppercase date-calculator',
  'us-address-generator timezone-planner date-calculator random-generator',
  'text-case unicode-inspector mojibake-fixer text-diff',
  'regex-tester unicode-inspector emoji-tool html-entities',
  'emoji-tool unicode-inspector mojibake-fixer base64-converter',
  'text-case markdown-preview html-entities text-diff',
  'markdown-preview mermaid-editor svg-optimizer image-compressor',
  'mermaid-editor color-tool svg-optimizer css-length-unit',
  'image-compressor exif-viewer qr-scanner url-codec',
  'qr-scanner image-compressor drag-and-drop-playground exif-viewer',
  'color-tool screen-tester device-info css-length-unit',
  'device-info sensor-viewer touch-tester screen-tester color-tool',
  'sensor-viewer device-info ua-parser touch-tester drag-and-drop-playground',
  'drag-and-drop-playground css-length-unit touch-tester screen-tester',
  'keyboard-tester mouse-tester gamepad-tester audio-tester screen-tester',
  'mouse-tester keyboard-tester touch-tester drag-and-drop-playground screen-tester',
  'audio-tester webcam-tester gamepad-tester qr-scanner',
  'morse-code unicode-inspector mojibake-fixer html-entities emoji-tool',
  'webcam-tester audio-tester gamepad-tester keyboard-tester mouse-tester',
  'word-counter text-case markdown-preview morse-code text-diff',
  'morse-code word-counter text-case markdown-preview',
  'ico-generator image-compressor svg-optimizer color-tool exif-viewer',
  'image-compressor ico-generator svg-optimizer color-tool exif-viewer',
  'stopwatch-timer timestamp-converter date-calculator timezone-planner cron-tool',
  'date-calculator stopwatch-timer timestamp-converter cron-tool',
  'chinese-converter word-counter morse-code unit-converter',
  'morse-code chinese-converter word-counter unit-converter',
  'unit-converter chinese-converter stopwatch-timer css-length-unit ico-generator',
  'stopwatch-timer unit-converter css-length-unit ico-generator',
  'reaction-tester stopwatch-timer random-picker barcode-generator mouse-tester',
  'stopwatch-timer reaction-tester random-picker barcode-generator',
  'random-picker reaction-tester random-generator barcode-generator stopwatch-timer',
  'random-generator random-picker barcode-generator stopwatch-timer',
  'barcode-generator qr-scanner random-picker ico-generator',
  'qr-scanner barcode-generator random-picker ico-generator',
  'vat-calculator rmb-uppercase credit-code-checker bank-card-validator date-calculator',
  'bank-card-validator us-address-generator id-card-checker credit-code-checker vat-calculator',
  'us-address-generator bank-card-validator credit-code-checker id-card-checker',
  'rmb-uppercase vat-calculator bank-card-validator credit-code-checker',
  'online-ruler unit-converter screen-tester css-length-unit device-info',
  'unit-converter online-ruler image-to-pdf ico-generator',
  'image-to-pdf image-compressor ico-generator online-ruler exif-viewer',
  'ico-generator image-to-pdf online-ruler image-compressor',
  'decibel-meter audio-tester webcam-tester sensor-viewer',
  'audio-tester decibel-meter webcam-tester gamepad-tester',
  'ascii-table unicode-inspector keyboard-tester html-entities morse-code',
  'keyboard-tester ascii-table mouse-tester reaction-tester',
  'morse-code ascii-table unicode-inspector html-entities',
  'list-ops text-case text-diff word-counter random-picker',
  'text-case list-ops word-counter text-diff',
  'word-counter list-ops text-case chinese-converter',
].map(row => row.split(' '));

export function buildRecommendations(tools) {
  const groups = new Map(tools.filter(t => t.type === 'tool').map(t => [t.path.split('/')[1], t.group]));
  const scores = new Map([...groups.keys()].map(slug => [slug, new Map()]));
  function connect(steps, weight) {
    for (const [i, slug] of steps.entries()) {
      const row = scores.get(slug);
      if (!row) throw new Error('Unknown recommendation slug: ' + slug);
      for (const [j, other] of steps.entries()) {
        if (slug === other) continue;
        const points = weight / Math.abs(i - j) + (j === i + 1 ? 1 : 0);
        row.set(other, (row.get(other) ?? 0) + points);
      }
    }
  }
  for (const steps of tasks) connect(steps, 12);
  for (const collection of collections) connect(collection.steps.map(s => s.slug), 6);

  const result = new Map();
  for (const [slug, row] of scores) {
    // Mixed reference/generator categories are not evidence of a shared task.
    const group = groups.get(slug);
    if (group !== 'ref' && group !== 'gen') {
      for (const [other, otherGroup] of groups) {
        if (slug !== other && group === otherGroup) row.set(other, (row.get(other) ?? 0) + 2);
      }
    }
    // A shared category can break ties but should not fill empty slots by itself.
    const ranked = [...row].filter(([, points]) => points > 2)
      .sort(([a, x], [b, y]) => y - x || a.localeCompare(b, 'en'));
    result.set(slug, ranked.slice(0, 6).map(([other]) => other));
  }
  return result;
}
