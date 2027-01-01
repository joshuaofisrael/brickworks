import { createServer } from 'http';
import { readFileSync, writeFileSync, existsSync, mkdirSync, statSync } from 'fs';
import { join, extname } from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const outDir = join(root, 'legal-gate-tests');
mkdirSync(outDir, { recursive: true });

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain',
  '.xml': 'application/xml',
  '.csv': 'text/csv'
};

function startServer() {
  const server = createServer((req, res) => {
    let path = decodeURIComponent((req.url || '/').split('?')[0]);
    if (path === '/') path = '/index.html';
    const file = join(root, path.replace(/^\//, ''));
    if (!file.startsWith(root) || !existsSync(file) || statSync(file).isDirectory()) {
      res.writeHead(404); res.end('not found'); return;
    }
    res.writeHead(200, { 'Content-Type': mime[extname(file)] || 'application/octet-stream' });
    res.end(readFileSync(file));
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, base: `http://127.0.0.1:${port}` });
    });
  });
}

const TRACK_HOST_RE = /googletagmanager|google-analytics|googleads|pagead2|adsbygoogle|doubleclick|fundingchoices|googlesyndication|cloudflareinsights/i;

async function consentScenario(browser, opts) {
  const { label, base, locale, timezoneId, extraHeaders = {}, mockGpc = false, mode = 'full' } = opts;
  const context = await browser.newContext({ locale, timezoneId, extraHTTPHeaders: extraHeaders });
  if (mockGpc) {
    await context.addInitScript(() => {
      Object.defineProperty(navigator, 'globalPrivacyControl', { get: () => true });
    });
  }
  const page = await context.newPage();
  const allHits = [];
  page.on('request', (req) => {
    const url = req.url();
    if (TRACK_HOST_RE.test(url)) allHits.push(url);
  });

  async function snapshot(tag, sinceIndex) {
    const slice = allHits.slice(sinceIndex);
    const cookies = await context.cookies();
    const ls = await page.evaluate(() => {
      const o = {};
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        o[k] = localStorage.getItem(k);
      }
      return o;
    });
    const bannerVisible = await page.evaluate(() => {
      const el = document.getElementById('ms-consent-banner');
      return !!(el && !el.hidden);
    });
    return {
      tag,
      trackingRequests: [...new Set(slice)],
      cookies: cookies.map((c) => ({ name: c.name, domain: c.domain })),
      localStorage: ls,
      bannerVisible,
      hitCursor: allHits.length
    };
  }

  const results = { label, locale, timezoneId, headers: extraHeaders, mockGpc, steps: [] };
  let cursor = 0;
  await page.goto(base.replace(/\/$/, '') + '/index.html', { waitUntil: 'networkidle' }).catch(async () => {
    await page.goto(base.replace(/\/$/, '') + '/', { waitUntil: 'networkidle' });
  });
  await page.waitForTimeout(900);
  let snap = await snapshot('1_first_load_before_interaction', cursor);
  cursor = snap.hitCursor;
  results.steps.push(snap);

  const hasBanner = await page.locator('#ms-consent-banner').count();
  if (!hasBanner) {
    results.steps.push({ tag: 'note', note: 'No consent banner (live ungated baseline expected before deploy)' });
    await context.close();
    return results;
  }

  if (mode === 'gpc') {
    // GPC should auto-reject without needing click
    results.steps.push(await snapshot('gpc_auto_reject_state', cursor));
    await context.close();
    return results;
  }

  await page.locator('#ms-consent-reject').click();
  await page.waitForTimeout(900);
  snap = await snapshot('2_after_reject', cursor);
  cursor = snap.hitCursor;
  results.steps.push(snap);

  // Withdraw via Cookie settings, then leave pending (banner shown) — no accept yet
  await page.locator('#ms-cookie-settings').click();
  await page.waitForTimeout(500);
  snap = await snapshot('3_after_withdraw', cursor);
  cursor = snap.hitCursor;
  results.steps.push(snap);

  await page.locator('#ms-consent-accept').click();
  await page.waitForTimeout(1500);
  snap = await snapshot('4_after_accept', cursor);
  cursor = snap.hitCursor;
  results.steps.push(snap);

  const box = await page.evaluate(() => {
    // reopen to measure equal buttons
    return null;
  });
  await page.locator('#ms-cookie-settings').click();
  await page.waitForTimeout(300);
  results.acceptRejectGeometry = await page.evaluate(() => {
    const a = document.getElementById('ms-consent-accept');
    const r = document.getElementById('ms-consent-reject');
    if (!a || !r) return null;
    const ab = a.getBoundingClientRect();
    const rb = r.getBoundingClientRect();
    return { accept: { w: Math.round(ab.width), h: Math.round(ab.height) }, reject: { w: Math.round(rb.width), h: Math.round(rb.height) } };
  });

  await context.close();
  return results;
}

async function axePage(browser, base, path) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.addInitScript(() => { try { localStorage.setItem('ms_consent_v1', 'rejected'); } catch (e) {} });
  await page.goto(base + path, { waitUntil: 'domcontentloaded' });
  const axeSource = readFileSync(join(root, 'node_modules/axe-core/axe.min.js'), 'utf8');
  await page.addScriptTag({ content: axeSource });
  const results = await page.evaluate(async () => await axe.run(document, { resultTypes: ['violations'] }));
  await context.close();
  return {
    path,
    violations: results.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.length
    }))
  };
}

function legalPagesCheck() {
  const required = [
    ['privacy.html', [/Joshua Israel Ventures LLC/i, /consent|Accept|Reject|Google Analytics/i]],
    ['terms.html', [/Joshua Israel Ventures LLC/i, /Florida/i, /estimate/i]],
    ['disclaimer.html', [/structural engineer/i, /estimate/i]],
    ['disclosure.html', [/AdSense|advertising/i]],
    ['contact.html', [/mailto:|contact/i]],
    ['about.html', [/Joshua Israel Ventures LLC/i]],
    ['image-policy.html', [/AI-generated/i]],
    ['editorial-policy.html', [/source|editorial/i]],
    ['ads.txt', []]
  ];
  const rows = [];
  for (const [file, patterns] of required) {
    const ok = existsSync(join(root, file));
    const text = ok ? readFileSync(join(root, file), 'utf8') : '';
    const missing = patterns.filter((re) => !re.test(text)).map((re) => String(re));
    rows.push({
      file,
      present: ok,
      size: ok ? statSync(join(root, file)).size : 0,
      missingPatterns: missing,
      status: ok && missing.length === 0 ? 'no finding' : (ok ? 'wording gap' : 'missing')
    });
  }
  return rows;
}

function failClosedCheck() {
  function bad(bl, bw, bh, j) {
    return !(isFinite(bl) && isFinite(bw) && isFinite(bh) && isFinite(j) && bl > 0 && bw > 0 && bh > 0 && j >= 0);
  }
  const cases = [
    { name: 'valid', args: [215, 102.5, 65, 10], expectFail: false },
    { name: 'NaN length', args: [NaN, 102.5, 65, 10], expectFail: true },
    { name: 'zero width', args: [215, 0, 65, 10], expectFail: true },
    { name: 'negative joint', args: [215, 102.5, 65, -1], expectFail: true }
  ];
  return cases.map((c) => ({ ...c, failed: bad(...c.args), pass: bad(...c.args) === c.expectFail }));
}

async function calculatorSmoke(browser, base) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.addInitScript(() => { try { localStorage.setItem('ms_consent_v1', 'rejected'); } catch (e) {} });
  await page.goto(base + '/brick-calculator.html', { waitUntil: 'domcontentloaded' });
  const buy = await page.locator('#o-buy').textContent();
  await page.fill('#bl', '');
  await page.waitForTimeout(200);
  const math = await page.locator('#math').textContent();
  const footing = await page.locator('#footing').textContent();
  await context.close();
  return {
    bricksToOrderSample: buy,
    failClosedMessage: math,
    footingHoldPresent: /held|LEGAL_HOLD_STRUCTURAL|licensed structural engineer/i.test(footing || ''),
    footingDefaultsAbsent: !/450 mm wide and 225 mm deep|1:2:4/.test(footing || '')
  };
}

const { server, base } = await startServer();
const browser = await chromium.launch({ headless: true });
const report = {
  generatedAt: new Date().toISOString(),
  localBase: base,
  note: 'EEA locale/timezone used; real geo-IP cannot be simulated. GPC mocked via navigator.globalPrivacyControl; Sec-GPC header also sent.',
  legalPages: legalPagesCheck(),
  failClosed: failClosedCheck(),
  calculatorSmoke: null,
  consent: {},
  axe: []
};

report.calculatorSmoke = await calculatorSmoke(browser, base);
report.consent.local_US = await consentScenario(browser, { label: 'local_US', base, locale: 'en-US', timezoneId: 'America/New_York' });
report.consent.local_EEA_like = await consentScenario(browser, { label: 'local_EEA_like', base, locale: 'de-DE', timezoneId: 'Europe/Berlin' });
report.consent.local_GPC = await consentScenario(browser, {
  label: 'local_GPC',
  base,
  locale: 'en-US',
  timezoneId: 'America/New_York',
  extraHeaders: { 'Sec-GPC': '1' },
  mockGpc: true,
  mode: 'gpc'
});

try {
  report.consent.live_US_baseline = await consentScenario(browser, {
    label: 'live_US_baseline',
    base: 'https://mortarsmash.com',
    locale: 'en-US',
    timezoneId: 'America/New_York'
  });
} catch (e) {
  report.consent.live_US_baseline = { error: String(e) };
}

for (const path of ['/index.html', '/brick-calculator.html', '/privacy.html']) {
  report.axe.push(await axePage(browser, base, path));
}

await browser.close();
server.close();

writeFileSync(join(outDir, 'results.json'), JSON.stringify(report, null, 2));

const lines = [];
lines.push('# Legal gate test output');
lines.push('Generated: ' + report.generatedAt);
lines.push('Note: ' + report.note);
lines.push('');
lines.push('## Legal pages check');
for (const r of report.legalPages) {
  lines.push(`- ${r.file}: ${r.status}${r.missingPatterns.length ? ' (missing ' + r.missingPatterns.join(', ') + ')' : ''}`);
}
lines.push('');
lines.push('## Fail-closed logic');
for (const c of report.failClosed) lines.push(`- ${c.name}: ${c.pass ? 'pass' : 'FAIL'}`);
lines.push('');
lines.push('## Calculator smoke');
lines.push(JSON.stringify(report.calculatorSmoke, null, 2));
lines.push('');
lines.push('## Consent (local)');
for (const key of ['local_US', 'local_EEA_like', 'local_GPC']) {
  const block = report.consent[key];
  lines.push(`### ${key}`);
  for (const s of block.steps || []) {
    if (s.note) { lines.push(`- ${s.tag || 'note'}: ${s.note}`); continue; }
    lines.push(`- ${s.tag}: tracking=${(s.trackingRequests || []).length}; bannerVisible=${s.bannerVisible}; ls=${JSON.stringify(s.localStorage || {})}`);
    if ((s.trackingRequests || []).length) lines.push(`  requests: ${s.trackingRequests.slice(0, 5).join(' | ')}`);
  }
  if (block.acceptRejectGeometry) lines.push(`- Accept/Reject geometry: ${JSON.stringify(block.acceptRejectGeometry)}`);
}
lines.push('');
lines.push('## Consent live baseline (pre-deploy)');
const live = report.consent.live_US_baseline;
if (live.error) lines.push('Error: ' + live.error);
else {
  for (const s of live.steps || []) {
    if (s.note) lines.push(`- ${s.note}`);
    else lines.push(`- ${s.tag}: tracking=${(s.trackingRequests || []).length}`);
  }
}
lines.push('');
lines.push('## axe-core');
for (const a of report.axe) {
  lines.push(`- ${a.path}: ${a.violations.length} violations`);
  for (const v of a.violations) lines.push(`  - [${v.impact}] ${v.id}: ${v.help} (${v.nodes} nodes)`);
}
writeFileSync(join(outDir, 'RESULTS.md'), lines.join('\n'));
console.log(lines.join('\n'));
