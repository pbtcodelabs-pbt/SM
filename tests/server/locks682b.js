// 🔒 FM#682 حصہ دوم: کمزور / بند نیٹ، گم جواب، ایپ بند ہونا، ادھورا تالا، جائز دوسری ترمیم (نقلی فائربیس، اصلی کبھی نہیں)
const { chromium, fs, ok, init, phone } = require('./lib.js');
const put = (id, a, f) => fs.store.set(id, { fields: Object.assign({ json: { stringValue: JSON.stringify(a) } }, f), updateTime: '2026-12-20T00:00:00.00000' + id.length + 'Z' });
const sv = k => { const L = JSON.parse(fs.store.get('customers').fields.json.stringValue), x = L.find(y => y.customer_id === parseInt(k.slice(1))); return x.total_receivable; }, stk = () => fs.num(fs.store.get('stockLive').fields.s.mapValue.fields.v11), holds = () => { const d = fs.store.get('lkHold'); return d ? Object.keys(JSON.parse(d.fields.json.stringValue)).length : 0; };
(async () => {
  const b = await chromium.launch(); init([]);
  put('customers', [1, 2, 3, 4, 5, 6, 7, 8].map(i => ({ customer_id: i, name: 'گاہک' + i, phone: '', area: '', total_receivable: 10000, wallet_balance: 0, walletHistory: [], shortAdj: [] })), { nextCustomerId: { integerValue: '20' } });
  put('suppliers', [{ supplier_id: 71, name: 'بیوپاری', phone: '', total_payable: 50000, wallet_balance: 0, ledgerHistory: [], purchaseHistory: [] }], { nextSupplierId: { integerValue: '80' } });
  const [A, B] = await Promise.all([phone(b, 'admin', 'ایڈمن'), phone(b, 'admin', 'ایڈمن دو')]);
  for(const p of [A, B]){ p.mode = ''; await p.ctx.unroute('**/*'); await p.ctx.route('**/*', async r => { const u = new URL(r.request().url()); if(u.hostname === '127.0.0.1') return r.continue(); if(p.mode === 'drop') return r.abort('internetdisconnected').catch(() => 0); if(p.mode === 'hang'){ (p.held = p.held || []).push(r); return; } if(p.mode === 'slow') await new Promise(y => setTimeout(y, 350)); return fs.handle(r).catch(() => 0); }); }
  const both = (f, a) => Promise.all([A.evaluate(f, a), B.evaluate(f, a)]), wait = ms => A.waitForTimeout(ms);
  await both(async () => {
    window.ownerGateShow = () => {}; { const st = document.createElement('style'); st.textContent = '#ownerGate,#loginScreen,#uDialogOverlay{display:none!important}'; document.head.appendChild(st); }
    window.said = []; window.alert = m => { said.push(String(m)); }; uAlert = window.uAlert = async (t, m) => { said.push(t + ' ' + m); }; window.dlg = []; uDialog = window.uDialog = async o => { dlg.push(o.title); return true; }; _askAdminPinForSerialMaster = async () => true; window.confirm = () => true; window.tick = []; window.PBTHelp = Object.assign(window.PBTHelp || {}, { crash: e => tick.push(e.message) });
    openInvoicePreview = () => {}; openRecoveryPosterModal = () => {}; AppState.settings.trackInventory = true; saveToStorage('fmRecDay', bizDateKey()); const v = findVariantByVariantId(11); [v.purchase = 1, v.sellLabor = 1, v.retail = 1]; fmBillRecoveryGate = () => true;
    window.bill = (cid, q) => { Billing.counterSale = false; Billing.saleMode = 'retail'; Billing.sourceAdvanceOrderId = null; const s = document.getElementById('customerSelect'); s.innerHTML = '<option value=""></option><option value="' + cid + '">x</option>'; s.value = String(cid); Billing.cart = [{ variant_id: 11, name: 'آلو', label: 'بوری', qty: q, unitPrice: 100, laborPerUnit: 0, laborManual: true, priceManual: true, chalanAlloc: { 1: q } }]; const n = invoicesData.length; finalizeInvoice(); return invoicesData.length - n; };
    window.till = async (f, ms) => { const t = performance.now(); while(performance.now() - t < ms){ if(f()) return Math.round(performance.now() - t); await new Promise(r => setTimeout(r, 30)); } return -1; };
    await fetchCustomersFromCloud(true); await fetchSuppliersFromCloud(true); });
  await A.evaluate(async () => { await smStk.seed(); await smAoSrv.seed('t'); }); await B.evaluate(async () => { await smStk.pull(); });
  const syncP = p => p.evaluate(async () => { const t = async f => { try{ await f(); }catch(e){} }; await t(() => pushRecoveryListToCloud()); await t(() => invSyncAll()); await t(() => paySyncAll()); await t(() => pushCustomersToCloud()); await t(() => fetchCustomersFromCloud(true)); await t(() => fetchSuppliersFromCloud(true)); await t(() => smStk.flush(true)); await t(() => smStk.pull()); });
  const sync = async () => { for(let i = 0; i < 2; i++){ await syncP(A); await syncP(B); } await syncP(A); }; await sync();
  let r;
  // 1) عام نیٹ: وقت اور روک صاف
  r = await A.evaluate(async () => { const n = invoicesData.length; bill(1, 2); return await till(() => invoicesData.length > n, 4000); }); ok(r >= 0 && r < 1500, 'عام نیٹ پر بل ' + r + ' ملی سیکنڈ میں'); await wait(3000); ok(holds() === 0, 'بل کے بعد مال کی عارضی روک ختم ' + holds());
  A.mode = 'slow'; r = await A.evaluate(async () => { const n = invoicesData.length; bill(1, 3); return await till(() => invoicesData.length > n, 6000); }); ok(r >= 0 && r <= 3000, 'سست نیٹ (ہر جواب 350 ملی سیکنڈ): بل ' + r + ' ملی سیکنڈ میں');
  // 2) نیٹ لٹکا ہوا / بند: بل نہیں رکتا
  await A.waitForTimeout(3000); A.mode = 'hang'; r = await A.evaluate(async () => { const n = invoicesData.length; bill(1, 4); const a = await till(() => invoicesData.length > n, 6000), m = invoicesData.length; return [a, bill(1, 5), invoicesData.length - m]; }); ok(r[0] >= 0 && r[0] <= 1500 && r[1] === 1, 'نیٹ لٹکا ہوا: پہلا بل ' + r[0] + ' میں، اگلا فوراً ' + r);
  await A.evaluate(() => smStk.pull()).constructor; A.mode = 'drop'; r = await A.evaluate(() => bill(1, 6)); ok(r === 1, 'نیٹ بند: بل فوراً ' + r);
  // 3) نیٹ بند: مٹانا بھی نہیں رکتا، نیٹ آنے پر ایک ہی بار پہنچتا ہے
  r = await A.evaluate(async () => { const i = invoicesData[0]; const t = performance.now(); _adminVoidBillDo(i.invoice_id); return [i.status, Math.round(performance.now() - t), smLk397.report().q]; }); ok(r[0] === 'voided' && r[1] < 1500 && r[2] >= 1, 'نیٹ بند: بل فوراً مٹا، نہیں رکا ' + r);
  A.mode = ''; await wait(500); await A.evaluate(() => window.dispatchEvent(new Event('online'))); await wait(5000); await sync(); ok(sv('c1t') === 11400 && stk() === 9000 - 14, 'نیٹ آیا: 5 بل اور ایک مٹانا پہنچا، بقایا اور سٹاک درست ' + sv('c1t') + ' ' + stk());
  // آف لائن / کمزور نیٹ: منشی کی بکنگ
  A.mode = 'hang'; r = await A.evaluate(async () => { window._bkFreshOk379 = 0; window._pdFresh623 = 0; window._pdFailAt = 0; const o = []; for(const c of [6, 7, 8]){ const t = performance.now(); const x = await pdApplyQty(c, 5, 11, 1); o.push([x.ok, Math.round(performance.now() - t)]); } return [o, pdBooked(11).all]; }); ok(r[0].every(x => x[0]) && r[0][0][1] < 4200 && r[0][1][1] < 1000 && r[0][2][1] < 1000 && r[1] === 15, 'لٹکا ہوا نیٹ: منشی کی 3 بکنگ ہوئیں، باقی مال فوراً کم (15 بک) ' + JSON.stringify(r)); A.mode = ''; await wait(500);
  // 9) نیٹ ایک بار لٹکا پھر ٹھیک: تالا 2 منٹ نہیں، چند سیکنڈ میں واپس (FM#684)
  await sync(); A.mode = B.mode = 'hang'; await both(() => { window.dispatchEvent(new Event('online')); bill(8, 1); }); await wait(2000); ok((await both(() => smLk397.report().weak)).every(x => x), 'لٹکا نیٹ پہچانا گیا'); A.mode = B.mode = ''; for(const p of [A, B]) (p.held || []).forEach(r => r.abort('timedout').catch(() => 0)); await wait(6500); ok((await both(() => smLk397.report().weak)).every(x => !x), 'نیٹ ٹھیک ہوتے ہی تالا پھر چالو');
  // 8) ایک ہی فون پر تیز دو بار دبانا
  r = await A.evaluate(async () => { const n = invoicesData.length; bill(6, 2); const c = Billing.cart; finalizeInvoice(); finalizeInvoice(); await new Promise(r => setTimeout(r, 2500)); return invoicesData.length - n; }); ok(r === 1, 'ایک بل پر تین بار دبایا: ایک ہی بل ' + r);
  ok([...fs.store.keys()].filter(k => /^lk_/.test(k)).length > 0, 'تالے سرور پر'); await wait(2500); ok(holds() === 0, 'کوئی عارضی روک باقی نہیں');
  const er = A.errs.concat(B.errs); ok(!er.length, 'کوئی ایرر نہیں ' + er.slice(0, 3).join('|')); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
