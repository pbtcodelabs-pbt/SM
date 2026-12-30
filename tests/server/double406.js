// 🧮 SM#406: لکھائی سرور پر لگ گئی مگر جواب گم / غلط آیا — وہی بل سٹاک سے دو بار نہ کٹے (پرانا طریقہ اور سرور والا، دونوں دکانیں؛ نقلی فائربیس)
const { chromium } = require('playwright'); const fs = require('./mockfs.js'); const PAGE = process.env.PAGE || 'index.html';
const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if(!c) process.exitCode = 1; };
const P0 = () => [{ product_id: 1, name: 'پالک', serial_no: 1, variants: [{ variant_id: 11, label: 'گڈا', stock: 215, purchase: 30, retail: 32, wholesale: 32, chalans: [{ chalanNo: 1, qty: 215, origQty: 215, rate: 30, ts: 1 }], nextChalanNo: 2 }] }];
const isProd = u => /\/data\/products$/.test(decodeURIComponent(new URL(u).pathname));
(async () => {
  const b = await chromium.launch();
  const run = async (mode, srv) => {
    fs.store.clear(); fs.store.set('products', { fields: { json: { stringValue: JSON.stringify(P0()) }, nextProductId: { integerValue: '2' }, nextVariantId: { integerValue: '12' } }, updateTime: 'u0' });
    let arm = '', late = null; const ctx = await b.newContext({ viewport: { width: 412, height: 860 } });
    await ctx.addInitScript(s => { window.__shopId = s ? 'SM78680' : 'SM11111'; localStorage.setItem('smStk_auto', 'go397'); }, srv); await ctx.addInitScript(require('./shop.js'));
    await ctx.route('**/*', async r => { const q = r.request(), u = new URL(q.url()); if(u.hostname === '127.0.0.1') return r.continue();
      const req = { url: () => q.url(), method: () => q.method(), postData: () => q.postData() }, fake = f => ({ request: () => req, fulfill: f });
      if(isProd(q.url()) && q.method() === 'PATCH' && arm){ const m = arm; arm = ''; if(m === 'late'){ late = req; return r.abort(); } let st = 0; await fs.handle(fake(async x => { st = x.status; })); return m === 'lost' ? r.abort() : r.fulfill({ status: 400, contentType: 'application/json', body: '{"error":{"status":"FAILED_PRECONDITION"}}' }); }
      if(isProd(q.url()) && q.method() === 'GET' && late){ const l = late; late = null; await fs.handle(r); await fs.handle({ request: () => l, fulfill: async () => {} }); return; }
      return fs.handle(r); });
    const p = await ctx.newPage(); p.on('dialog', d => d.accept()); await p.goto('http://127.0.0.1:8765/' + PAGE); await p.waitForTimeout(3500);
    await p.evaluate(async () => { AppState.settings.fbAuth = { owner: true, refreshToken: 'r', idToken: 't', expiresAt: Date.now() + 1e9 }; AppState.currentRole = 'admin'; AppState.currentUser = { name: 'ایڈمن' }; productsSyncBase = null; productsData = []; await fetchProductsFromCloud(true); await pushProductsToCloud(); if(window.smStk){ try{ await smStk.pull(); }catch(e){} } });
    if(srv) await p.evaluate(() => smStk.seed());
    const on = await p.evaluate(() => !!(window.smStk && smStk.on())); arm = mode;
    const st = await p.evaluate(async () => { const v = findVariantByVariantId(11); v.stock -= 5; v.chalans[0].qty -= 5; await pushProductsToCloud(); await new Promise(r => setTimeout(r, 300)); await pushProductsToCloud(); await fetchProductsFromCloud(true); await pushProductsToCloud(); if(smStk.on()){ await smStk.flush(true); await smStk.pull(); } const w = findVariantByVariantId(11); return [w.stock, w.chalans.reduce((a, c) => a + c.qty, 0)]; });
    const cl = JSON.parse(fs.store.get('products').fields.json.stringValue)[0].variants[0].stock; await ctx.close(); return [st[0], st[1], cl, on];
  };
  const N = { '': 'عام', lost: 'جواب گم', resend: 'لگ گئی مگر جواب «400»', late: 'دیر سے پہنچی' };
  for(const srv of [0, 1]) for(const m of ['', 'lost', 'resend', 'late']){ const r = await run(m, srv); ok(r[0] === 210 && r[1] === 210 && r[2] === 210 && r[3] === !!srv, (srv ? 'سرور والی دکان' : 'پرانے طریقے والی دکان') + '، ' + N[m] + ': 215 − 5 = ' + r.join(' / ')); } await b.close();
})().catch(e => { console.error(e); process.exit(1); });
