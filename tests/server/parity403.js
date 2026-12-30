// 🟰 SM#403: فروٹ منڈی والے باقی فیچر — رپورٹ، چالان شیٹ، کئی طریقوں کی وصولی، بل کے رنگ، لیجر، ریکوری، آرڈر کا گاہک (نقلی ڈیٹا)
const { chromium } = require('playwright'); const fs = require('./mockfs.js'); const OUT = process.env.OUT || '/tmp';
const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if(!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 360, height: 780 }, deviceScaleFactor: 2 });
  await ctx.addInitScript(require('./shop.js')); await ctx.route('**/*', r => { const u = new URL(r.request().url()); return u.hostname === '127.0.0.1' ? r.continue() : fs.handle(r); });
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(4500);
  const E = (f, a) => p.evaluate(f, a), shot = n => p.screenshot({ path: OUT + '/p403_' + n + '.png' }), wide = async m => ok(await E(() => document.documentElement.scrollWidth <= innerWidth + 1), m + ': افقی اسکرول نہیں');
  await E(() => { setInterval(() => { const g = document.getElementById('ownerGate'); if(g) g.remove(); }, 50); window.uDialog = async () => true; window.uAlert = async (t, m) => { window.lastU = t; };
    uDialog = window.uDialog; uAlert = window.uAlert; pushInvoicesToCloud = pushProductsToCloud = pushCustomersToCloud = pushSuppliersToCloud = pushFinanceToCloud = pushAdvanceOrdersToCloud = async () => true;
    document.getElementById('loginScreen').style.display = 'none'; document.getElementById('app').style.display = 'grid'; applyRole('admin', 'ایڈمن');
    const day = new Date().toISOString(), N = [['ٹماٹر', 'ٹوکری', 26, 1100, 1200], ['ٹماٹر ٹماٹر', 'ٹوکری', 13, 1051, 1192.3], ['پالک', '', 220, 24, 26], ['کوئٹہ لہسن', 'شاپر', 11, 1801, 1845], ['گاجر فیصل آباد', '', 70, 176, 211.7], ['ادرک دیسی', 'شاپر', 9, 1401, 1394]], items = [];
    productsData = []; for(let i = 0; i < 40; i++){ const x = N[i % 6]; productsData.push({ product_id: i + 1, serial_no: i + 1, name: x[0], variants: [{ variant_id: 100 + i, label: x[1], stock: i === 3 ? 4 : 0, purchase: x[3], labor: 0, sellLabor: 5, retail: x[4], wholesale: x[4], chalans: [{ chalanNo: 1, qty: i === 3 ? 4 : 0, origQty: x[2], rate: x[3], retail: x[4], sellLabor: 5, ts: Date.now() }] }] }); if(i !== 4) items.push({ variant_id: 100 + i, name: x[0], label: x[1], qty: x[2], unitPrice: x[4], laborPerUnit: 5 }); }
    const tot = items.reduce((a, i) => a + i.qty * (i.unitPrice + 5), 0);
    customersData = [{ customer_id: 5, name: '8=waseem king', phone: '03001112223', total_receivable: 5000, wallet_balance: 0, walletHistory: [] }];
    invoicesData = [{ invoice_id: 9, invoice_no: 'Bill#9', bill_seq: 9, customer_id: 5, customer_name: '8=waseem king', items, grand_total: tot, subtotal: tot, amount_due: tot, paid_now: 0, previous_balance: 0, new_balance: tot, status: 'completed', created_at: day }]; });
  // 1 رپورٹ
  const rows = await E(() => fmSrCalc(toLocalDateStr(new Date()), toLocalDateStr(new Date())).rows.slice(0, 5));
  ok(Math.round(rows[0].unitCost) === 1100 && Math.round(rows[0].unitSale) === 1200 && rows[0].profit === 2600, 'رپورٹ: ایک نگ 1100 / 1200، منافع ' + rows[0].profit); ok(rows[4].sold === 0 && rows[4].unitCost === 176, 'جو نہیں بکا: خرید ریٹ، فروخت خالی');
  ok(await E(() => document.querySelectorAll('[onclick*="openFmSimpleReport()"]').length) === 2, 'رپورٹ کے دونوں بٹن موجود');
  for(const w of [360, 412, 1366]){ await p.setViewportSize({ width: w, height: 800 }); await E(() => openFmSimpleReport()); await p.waitForTimeout(500); await shot('rep' + w); await wide('رپورٹ ' + w); }
  await E(() => closeFmSimpleReport()); await p.setViewportSize({ width: 360, height: 780 });
  // 2 چالان شیٹ
  const ch = await E(() => { chEditAll(103, 1); const g = i => document.getElementById(i), t = (i, v) => { g(i).value = v; g(i).dispatchEvent(new Event('input')); }; const a = g('ceaTot').value; t('ceaRate', '10.5'); const b = [g('ceaTot').value, g('ceaIsb').value]; t('ceaTot', '100'); return [a, b.join('/'), g('ceaRate').value]; });
  ok(ch[0] === '19811' && ch[1] === '116/10.5' && ch[2] === '9.0909', 'چالان شیٹ: نگ × فی نگ = ٹوٹل، الٹا بھی ' + ch); await shot('chalan'); await wide('چالان شیٹ'); await E(() => document.getElementById('chEditAllModal').remove());
  // 3 وصولی کئی طریقوں سے
  const col = await E(async () => { financeDummy.cashInHand = 1000; paymentsData = []; openCollectModal(5); collectSplitRows = [{ amount: 1000, method: 'cash' }, { amount: 700, method: 'jazzcash' }]; renderCollectSplit(); syncCollectTotal(); return [document.getElementById('collectAmount').value, document.querySelectorAll('#colSplit').length, document.getElementById('collectRemainingHint').textContent]; });
  ok(col[0] === '1700' && col[1] === 0, 'وصولی: 1000 نقد + 700 جاز کیش = 1700، پرانا دوسرا خانہ نہیں'); await shot('collect'); await wide('وصولی');
  const sv = await E(async () => { await saveCollectReceivable(); await new Promise(r => setTimeout(r, 400)); const c = customersData[0], x = paymentsData[0]; return [c.total_receivable, financeDummy.cashInHand, x && x.amount, x && x.method, x && x.cash_amount]; });
  ok(sv[0] === 3300 && sv[1] === 2000 && sv[2] === 1700 && sv[4] === 1000, 'محفوظ: بقایا 5000 → 3300، کیش میں صرف نقد 1000 — ' + sv.join(' | '));
  const cash = await E(async () => { openCollectModal(5); collectSplitRows = [{ amount: 300, method: 'cash' }]; renderCollectSplit(); syncCollectTotal(); await saveCollectReceivable(); await new Promise(r => setTimeout(r, 300)); return [customersData[0].total_receivable, financeDummy.cashInHand]; }); ok(cash.join() === '3000,2300', 'صرف نقد: پہلے جیسا ' + cash);
  await E(() => { document.querySelectorAll('.modalOverlay.show').forEach(x => x.classList.remove('show')); maybeAskOpeningCash = window.maybeAskOpeningCash = () => {}; });
  // 7 بل کے رنگ
  const px = () => E(() => { const c = document.getElementById('invoiceCanvas'), d = c.getContext('2d').getImageData(Math.floor(c.width / 2), 3, 1, 1).data; return [d[0], d[1], d[2]].join(); });
  const th = async (id, thermal) => { await E(([id, t]) => { AppState.settings.smBillA4 = !t; AppState.settings.receiptColorId = id; }, [id, thermal]); await E(() => renderInvoiceToCanvas(invoicesData[0], 80, null)); };
  await E(() => { window.fmA4On = () => false; openInvoicePreview(9); }); await p.waitForTimeout(700);
  ok(await E(() => ['pscColorSwatches', 'popscThemePanel', 'rpscColorSwatches'].every(i => document.querySelectorAll('#' + i + '.billThemeBar').length === 1) && !document.getElementById('popscThemeSelect')), 'رنگ کی پٹی تینوں جگہ ایک ایک، پرانی فہرست ختم');
  await th('crispbw', 1); const w0 = await px(); await th('royalblue', 1); const w1 = await px(); await E(() => billThemeToggle('bdr')); await p.waitForTimeout(300); await shot('theme'); await wide('رنگ والا بل'); ok(w0 !== w1, 'رنگ بدلا: ' + w0 + ' → ' + w1);
  ok(await E(() => { const g = canvasToGrayscale(document.getElementById('invoiceCanvas')), d = g.getContext('2d').getImageData(3, 3, 1, 1).data; return d[0] > 240; }), 'کاغذ والا پرنٹ پھر بھی سفید پر سیاہ'); await th('crispbw', 1); await E(() => closeInvoicePreview());
  // لیجر (پہلے کا بند کوڈ)
  await E(async () => { openCustomerLedgerReport(5); }); await p.waitForTimeout(600); ok(await E(() => typeof buildCustomerLedgerTimeline(5) === 'object'), 'کسٹمر لیجر کھلتا ہے'); await shot('ledger'); await E(() => closeCustomerLedgerReport());
  // 4، 5، 6
  const m = await E(() => { _rlCloudInv.shards.x = { ut: '1', list: [{ invoice_id: 777, customer_id: 5 }, { invoice_id: 9, customer_id: 5, z: 1 }] }; const all = rlInvAll(); const n = all.filter(x => x.invoice_id === 9); delete _rlCloudInv.shards.x;
    const o = { id: 1, customerName: '=نیا گاہک', customerPhone: '03007778889', items: [] }, k = customersData.length, c = fmEnsureCustomerForOrder(o), c2 = fmEnsureCustomerForOrder(o);
    advanceOrdersData = [{ id: 3, customerName: '8=waseem king', customer_id: 5, status: 'pending', items: [{ variant_id: 103, qty: 3 }] }]; try{ _bk614 = null; }catch(e){}
    return [all.some(x => x.invoice_id === 777), n.length === 1 && !n[0].z, customersData.length - k, c === c2, fmSameCust609({ customerName: 'waseem king' }, 5, null), fmSameCust609({ customerName: 'کوئی اور' }, 5, null), fmBkWho606(103).includes('waseem')]; });
  ok(m[0] && m[1], 'ریکوری: کلاؤڈ کا بل دکھا، فون والا مقدم'); ok(m[2] === 1 && m[3], 'آرڈر کا گاہک ایک ہی بار بنا'); ok(m[4] && !m[5], 'گاہک کی پہچان سیریل والے نام سے'); ok(m[6], 'سٹاک ختم پر بتایا کس کی بکنگ');
  // 10 خالی ریٹ، ہاتھ کا ریٹ
  const fr = await E(() => { const a = { variant_id: 103, qty: 1, unitPrice: 0 }, h = { variant_id: 103, qty: 1, unitPrice: 77, priceManual: true, laborPerUnit: 5 }, q = { variant_id: 103, qty: 1, unitPrice: 66, laborPerUnit: 5 }; fillMissingSaleRates([a, h, q], true); return [a.unitPrice, a.laborPerUnit, h.unitPrice, q.unitPrice]; });
ok(fr[0] === 1845 && fr[1] === 5 && fr[2] === 77 && fr[3] === 1845, 'خالی ریٹ خود، ہاتھ والا نہیں بدلا، خودکار والا تازہ ' + fr);
  const od = await E(() => { const mk = (d, x) => ({ createdAt: d, items: [Object.assign({ variant_id: 103, qty: 1, unitPrice: 66, chalanAlloc: { 1: 1 } }, x)] }), go = o => { smKeepOldRates(o); fillMissingSaleRates(o.items, true); return o.items[0].unitPrice; }; return [go(mk('2026-12-30T05:00:00Z')), go(mk('2026-12-30T05:00:00Z', { autoRate: true })), go(mk('2027-02-01T05:00:00Z'))]; });
  ok(od.join() === '66,1845,1845', 'پرانے آرڈر پر لکھا ریٹ نہیں بدلا ' + od);
  const ad = await E(() => { suppliersData = [{ supplier_id: 1, name: 'بیوپاری', total_payable: 20811, purchaseHistory: [], ledgerHistory: [] }]; const v = findVariantByVariantId(103), c = v.chalans[0]; Object.assign(c, { accounted: true, isCash: false, supplierId: 1, supplierName: 'بیوپاری', bookedSupplierId: 1, bookedAmount: 19811, rate: 1801 }); isChalanAdmin = window.isChalanAdmin = () => true;
    const K = '103_1', bx = document.createElement('div'); bx.innerHTML = `<input id="chRate_${K}" value="9.0909"><input id="chLab_${K}" value="5"><input id="chIsb_${K}" value="12"><button id="chSrc_${K}" data-value="cash"></button>`; document.body.appendChild(bx); saveChalanAccounting(103, 1); bx.remove(); const S = suppliersData[0], c2 = findVariantByVariantId(103).chalans[0]; return [S.total_payable, S.ledgerHistory.length, S.ledgerHistory[0].amount, c2.isCash, c2.rate, c2.bookedSupplierId]; });
  ok(JSON.stringify(ad) === '[1000,1,-19811,true,9.0909,null]', 'ادھار سے نقد: بیوپاری کا بقایا ایک ہی بار کم، کھاتے میں لائن ' + JSON.stringify(ad));
  // 8 بلیک باکس
  ok(await E(() => { const t = PBT_BBOX_BAD(); return typeof t === 'string' && t.includes('📼'); }), 'بلیک باکس: گڑبڑ والی لائنوں کا خلاصہ');
  // ہوم، بلنگ
  for(const w of [360, 1366]){ await p.setViewportSize({ width: w, height: 800 }); await E(() => goTo('billing')); await p.waitForTimeout(700); await shot('bill' + w); await wide('بل بنائیں ' + w); await E(() => goTo('home')); await E(() => document.querySelectorAll('.modalOverlay.show').forEach(x => x.classList.remove('show'))); await p.waitForTimeout(500); await shot('home' + w); await wide('ہوم ' + w); }
  ok(!errs.length, 'کوئی ایرر نہیں ' + errs.slice(0, 3)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
