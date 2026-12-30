// SM#397: پائلٹ دکان پر سٹاک، بکنگ، بقایا خود چالو اور پورا کام؛ دوسری دکان پر کچھ نہ بدلے (نقلی فائربیس، اصلی کبھی نہیں)
const { chromium } = require('playwright'); const fs = require('./mockfs.js');
const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if(!c) process.exitCode = 1; };
const P0 = [{ product_id: 1, name: 'ٹماٹر', serial_no: 1, variants: [{ variant_id: 28, label: 'ٹوکری', stock: 32, purchase: 50, sellLabor: 0, retail: 100, wholesale: 100, chalans: [{ chalanNo: 1, qty: 32, origQty: 32, rate: 50, ts: 1 }], nextChalanNo: 2 }] }];
const C0 = [1, 2, 3].map(i => ({ customer_id: i, name: 'گاہک' + i, phone: '', total_receivable: 1000, wallet_balance: 0, walletHistory: [], shortAdj: [] }));
const seed = pre => { const p = (k, a, f) => fs.store.set(pre + k, { fields: Object.assign({ json: { stringValue: JSON.stringify(a) } }, f), updateTime: 'u' + k }); p('products', P0, { nextProductId: { integerValue: '2' }, nextVariantId: { integerValue: '29' } }); p('customers', C0, { nextCustomerId: { integerValue: '4' } }); p('suppliers', [], { nextSupplierId: { integerValue: '1' } }); };
seed(''); seed('shops/03111111111-TESTCODE/data/');
async function phone(b, role, name, id, mob){
  const ctx = await b.newContext({ viewport: { width: 360, height: 780 } }); await ctx.addInitScript(([id, mob]) => { window.__shopId = id; window.__shopMob = mob; }, [id, mob]); await ctx.addInitScript(require('./shop.js'));
  await ctx.route('**/*', r => { const u = new URL(r.request().url()); return u.hostname === '127.0.0.1' ? r.continue() : fs.handle(r); });
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('dialog', d => d.accept()); await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForFunction(() => window.smBal && typeof AppState !== 'undefined', null, { timeout: 30000 }); await p.waitForTimeout(3500);
  await p.evaluate(async ([role, name]) => { AppState.currentRole = role; AppState.currentUser = { name }; window.said = []; window.alert = m => said.push(String(m)); uAlert = window.uAlert = async (t, m) => { said.push(t + ' ' + m); }; openInvoicePreview = () => {}; fmBillRecoveryGate = () => true; productsSyncBase = customersSyncBase = null; productsData = []; customersData = []; await fetchProductsFromCloud(true); await fetchCustomersFromCloud(true); await fetchAdvanceOrdersFromCloud(true); persistAllData(); }, [role, name]);
  return p;
}
const D = k => fs.store.get(k), n = (d, k) => fs.num(d.fields.s.mapValue.fields[k]);
(async () => {
  const b = await chromium.launch(), [A, M, X] = await Promise.all([phone(b, 'admin', 'مالک', 'SM78680', '03001234567'), phone(b, 'munshi', 'منشی', 'SM78680', '03001234567'), phone(b, 'admin', 'دوسرا', 'SM55555', '03111111111')]);
  const before = JSON.stringify([...fs.store].filter(x => /^shops/.test(x[0])).map(x => x[0]).sort());
  await A.waitForTimeout(42000);
  ok(D('stockLive') && n(D('stockLive'), 'v28') === 32 && D('aoLive') && D('aoLive').fields.on.booleanValue && D('balLive') && n(D('balLive'), 'c1t') === 1000, 'پائلٹ دکان: سٹاک، بکنگ، بقایا تینوں خود چالو');
  ok(await A.evaluate(() => { const k = 'smSrv397_t', o = localStorage.getItem(k); localStorage.removeItem(k); const r = [smSrvPilot()]; localStorage.setItem(k, String(Date.now() - 599000)); r.push(smSrvPilot()); localStorage.setItem(k, String(Date.now() - 601000)); r.push(smSrvPilot()); localStorage.setItem(k, o); return r.join(); }) === 'false,false,true', 'نئے ورژن کے پہلے 10 منٹ چالو نہیں ہوتا، پھر ہوتا ہے');
  const xs = [...fs.store.keys()].filter(k => /^shops/.test(k)); ok(!xs.some(k => /stockLive|aoLive|balLive|ao_|lk_|fmDelAll/.test(k)) && await X.evaluate(() => !smStk.on() && !smAoSrv.on() && !smBal.on() && !smSrvOn()), 'دوسری دکان: کچھ چالو نہیں، نیا کوئی خانہ نہیں');
  ok(await X.evaluate(() => { const v = findVariantByVariantId(28); return fmBkRoom(28) === Infinity && fmLk('x', {}, () => {}) === true && pdMergeDrafts() === false && fmChLow682(v, v.chalans[0], -30) === ''; }), 'دوسری دکان: نئی حدیں اور تالے بے اثر');
  // منشی 3 گاہکوں کو 10 + 19 + 4 بانٹے (سٹاک 32): آخری ایک زیادہ ہے، نہ لگے
  await M.evaluate(async () => { await smStk.pull(); await fetchAdvanceOrdersFromCloud(true); await smBal.pull(); });
  const r = await M.evaluate(async () => { const o = []; for(const [c, q] of [[1, 10], [2, 19], [3, 4], [3, 3]]) o.push((await pdApplyQty(c, q, 28, 1)).ok); await new Promise(r => setTimeout(r, 1500)); await pushAdvanceOrdersToCloud(); return o; }); ok(r.join() === 'true,true,false,true', 'سٹاک 32 پر 33 کی بکنگ نہیں ہوتی، 32 کی ہوتی ہے ' + r);
  await A.evaluate(() => fetchAdvanceOrdersFromCloud(true));
  const bl = await A.evaluate(async () => { const out = []; for(const c of [1, 2, 3]){ const o = advanceOrdersData.find(x => x.customer_id === c && x.status === 'pending'); o.isDraft = false; o.items.forEach(i => { i.unitPrice = 100; }); const k = invoicesData.length; fulfillAdvanceOrder(o.id); finalizeInvoice(); for(let t = 0; t < 40 && invoicesData.length === k; t++) await new Promise(r => setTimeout(r, 100)); out.push(invoicesData.length - k); } await smStk.flush(true); await smBal.flush(true); return out; });
  await A.waitForTimeout(1500); await M.evaluate(async () => { await smStk.pull(); await smBal.pull(); await fetchAdvanceOrdersFromCloud(true); });
  const m = await M.evaluate(() => [findVariantByVariantId(28).stock, customersData.map(c => c.total_receivable).join()]);
  ok(bl.join() === '1,1,1' && n(D('stockLive'), 'v28') === 0 && m[0] === 0 && m[1] === '2000,2900,1300' && n(D('balLive'), 'c2t') === 2900, 'تینوں بل بنے، سٹاک 0، منشی کے فون پر بھی بقایا درست ' + bl + ' ' + JSON.stringify(m));
  // دوسری دکان کا عام بل پرانے طریقے پر
  const x = await X.evaluate(async () => { Billing.counterSale = false; Billing.sourceAdvanceOrderId = null; const s = document.getElementById('customerSelect'); s.innerHTML = '<option value="1">x</option>'; s.value = '1'; Billing.cart = [{ variant_id: 28, name: 'ٹماٹر', label: 'ٹوکری', qty: 5, unitPrice: 100, laborPerUnit: 0, laborManual: true, priceManual: true, chalanAlloc: { 1: 5 } }]; const k = invoicesData.length; finalizeInvoice(); await new Promise(r => setTimeout(r, 1500)); return [invoicesData.length - k, findVariantByVariantId(28).stock, customersData[0].total_receivable]; });
  ok(x.join() === '1,27,1500' && n(D('stockLive'), 'v28') === 0, 'دوسری دکان: بل فوراً، پرانا حساب، پہلی دکان نہیں چھوئی ' + x);
  const e = A.errs.concat(M.errs, X.errs); ok(!e.length, 'کوئی ایرر نہیں ' + e.slice(0, 3)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
