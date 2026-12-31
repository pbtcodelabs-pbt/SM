// SM#413 (بلال، ثاقب رضا / متی، 30 اور 31 دسمبر 2026): پرانے بل پر ہاتھ سے لکھا بقایا ایپ کی پچھلی کم وصولی سے بڑا تھا (کھاتے کے اندر)،
// ایپ اگلے دن کم رقم بتاتی اور رپورٹ درست بل کو غلط کہتی۔ OLD=1: پرانے کوڈ پر خرابی دہرائے (صرف چھپتا ہے)
const { chromium, ok, init, phone } = require('./lib.js');
(async () => {
  const b = await chromium.launch(); init([]); const A = await phone(b, 'admin', 'مالک');
  const R = await A.evaluate(() => { let id = 1; const out = {}, day = bizCurrentDate; recoveryListData = []; paymentsData = []; advanceOrdersData = [];
    // [نام، 28 کی اصل کم وصولی جو ایپ جانتی ہے، 29 کے بل پر لکھا بقایا، 29 کا مال، پورا کھاتہ 29 کے بل سے پہلے، پھر 30 / 31 کی وصولی اور مال]
    const C = [['ثاقب', 65199, 121000, 166315, 200000, [143200, 140581], [143200, 152788]], ['متی', 43629, 84000, 110017, 130000, [63500, 61498], [58500, 73330]], ['عدنان', 20000, 20000, 60000, 20000, [18000, 10092], [12000, 7392]]];
    C.forEach((x, n) => { const c = { customer_id: n + 1, name: x[0], phone: '', wallet_balance: 0, walletHistory: [], shortAdj: [], total_receivable: 0 }; customersData = [c]; invoicesData = []; paymentsData = [];
      const bill = (d, g, disc, cash, carry, auto) => { const i = { invoice_id: id, invoice_no: 'B' + id++, customer_id: c.customer_id, customer_name: c.name, items: [], subtotal: g, discount: disc, discount_type: disc ? 'اضافی چارجز' : '', grand_total: g + disc, amount_due: g + disc, paid_now: 0, cash_received_now: cash, wallet_applied: 0, status: 'completed', created_at: d + 'T13:00:00.000Z', biz_date: d, previous_balance: c.total_receivable }; if(carry != null){ i.carry_prev = carry; i.carry_auto = auto; } c.total_receivable += g + disc - cash; i.new_balance = c.total_receivable; invoicesData.push(i); return i; };
      const got = (d, a) => { c.walletHistory.push({ type: 'receivable_collected', amount: a, date: d, via: 'cash', at: d + 'T08:00:00.000Z' }); c.total_receivable -= a; paymentsData.push({ payment_id: ++id + 9000, party_type: 'customer', party_id: c.customer_id, party_name: c.name, direction: 'in', amount: a, method: 'Cash', biz_date: d, date: d, created_at: d + 'T08:00:00.000Z' }); };
      bill('2026-12-28', x[1], 0, 0); c.total_receivable = x[4]; bill('2026-12-29', x[3], x[2], x[2]);
      const r = out[x[0]] = {}; let y = x[2] + x[3];
      [['2026-12-30', x[5]], ['2026-12-31', x[6]], ['2027-01-01', [1000, 5000]]].forEach(([d, v]) => { got(d, v[0]); bizCurrentDate = window.bizCurrentDate = () => d; const want = Math.max(0, y - v[0]), auto = fmCarryAuto(c, 0, 0); const i = bill(d, v[1], 0, 0, want, auto); y = want + v[1];
        i.carry_auto = Math.min(want, auto); const msg = smDayRep.compute(d).P.filter(p => p.inv === i.invoice_id).map(p => p.msg); 
        i.carry_auto = Math.max(1, want - 55801); const m2 = smDayRep.compute(d).P.filter(p => p.inv === i.invoice_id && /صحیح/.test(p.msg)).length; i.carry_prev = want + 3000; i.carry_auto = want; const m3 = smDayRep.compute(d).P.filter(p => p.inv === i.invoice_id && /زیادہ لکھا/.test(p.msg)).length; i.carry_prev = want; i.carry_auto = auto;
        r[d] = { want, auto, khata: i.previous_balance, msg, m2, m3 }; }); });
    bizCurrentDate = window.bizCurrentDate = day; return out; });
  if(process.env.OLD) console.log(JSON.stringify(R, null, 1));
  else for(const n in R) for(const d in R[n]){ const x = R[n][d]; if(d !== '2026-12-30') ok(x.auto === x.want && x.want <= x.khata, n + ' ' + d + ': ایپ کا حساب = کل کا پورا بل − آج کی وصولی ' + x.auto + ' / ' + x.want); ok(!x.msg.length && !x.m2, n + ' ' + d + ': درست بل پر جھوٹی خرابی نہیں ' + x.msg); if(x.want > 0) ok(x.m3 === 1, n + ' ' + d + ': واقعی زیادہ لکھا ہو تو اب بھی پکڑے'); }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
