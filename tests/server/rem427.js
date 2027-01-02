// SM#427: نئے پیکج کی یاد دہانی — خود، ہیلپ ڈیسک سے، ختم ہونے کے بعد، ملازم پر نہیں؛ درخواست پرانے راستے سے (سب نقلی)
const { chromium, init, phone, ok } = require('./lib.js'); const OUT = process.env.OUT;
(async () => { const b = await chromium.launch(); init([]);
  const mk = async (vp) => { const p = await phone(b, 'salesman', 'x', vp); const S = { rem: 0, log: [] };
    await p.ctx.route('https://aio-pos-verify.pbtcodelabs.workers.dev/**', r => { const u = new URL(r.request().url()).pathname, d = JSON.parse(r.request().postData() || '{}'); S.log.push([u, d]); let j = { ok: true };
      if(u === '/entclaim') j = Object.assign({ ok: false, reason: 'none' }, S.rem ? { rem: { at: S.rem } } : {}, S.paidAt ? { paidAt: S.paidAt } : {});
      else if(d.op === 'want') j = { ok: true, want: { pkg: d.pkg, amt: d.amt, at: 5 }, pay: { co: 'ایزی پیسہ', no: '0300', nm: 'X' } };
      else if(d.op === 'wantst') j = { ok: true, want: null };
      r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(j) }); });
    return [p, S]; };
  const set = (p, n, o) => p.evaluate(([n, o]) => { document.querySelectorAll('#smRem,#smPlansOv,#smWel').forEach(e => e.remove());  document.querySelectorAll('.modalOverlay.show').forEach(e => e.classList.remove('show')); document.getElementById('loginScreen').style.display = 'none'; document.getElementById('app').style.display = 'grid'; const s = AppState.settings, d = new Date(); d.setDate(d.getDate() + n); s.subscriptionExpiry = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    Object.assign(s, { ownerName: 'بلال احمد', businessName: 'بلال سبزی شاپ', isOnFreeTrial: false, smJoinedAsStaff: false, paidReminderShownOn: '', paidReminder7For: '' }, o || {}); AppState.currentRole = (o && o.role) || 'admin'; goTo('home'); }, [n, o]);
  const see = async (p, ms = 4500) => { await p.waitForTimeout(ms); return p.evaluate(() => { const e = document.getElementById('smRem'); return e ? e.innerText : ''; }); };
  const partA = async () => {
  const [p, S] = await mk();
  for(const [n, w] of [[0, 'آج ختم'], [1, 'کل ختم'], [2, '2 دن میں'], [3, '3 دن میں'], [5, '5 دن میں']]){ await set(p, n); const t = await see(p); ok(t.replace(/\s+/g, ' ').includes(w), n + ' دن: «' + w + '»'); ok(n === 0 ? !t.includes('ضائع') : t.includes('ضائع نہیں'), n + ' دن: بچے دنوں کی بات ' + (n ? 'ہے' : 'نہیں')); if(n === 2 && OUT) await p.screenshot({ path: OUT + '/412.png' }); }
  ok(!(await (async () => { await p.click('#smRemX'); return see(p); })()), '«بعد میں» کے بعد دوبارہ نہیں (5 دن: پیکج میں ایک بار)');
  await set(p, 2); await see(p); await p.click('#smRemX'); ok(!(await see(p)), 'اسی دن دوبارہ نہیں');
  await set(p, 8); ok(!(await see(p)), '8 دن پر نہیں'); await set(p, 7); ok((await see(p)).includes('7 دن'), '7 دن پر ہاں'); await set(p, 2, { role: 'salesman' }); ok(!(await see(p)), 'ملازم کے رول پر نہیں'); await set(p, 2, { smJoinedAsStaff: true }); ok(!(await see(p)), 'ملازم کے فون پر نہیں'); await set(p, 2, { isOnFreeTrial: true }); ok(!(await see(p)), 'ٹرائل پر خود نہیں');
  await set(p, 2); await see(p); const tiles = await p.$$eval('#smRem [data-wp]', a => a.map(e => e.innerText.replace(/\s+/g, ' '))); ok(tiles.length === 4 && tiles.every(t => /Rs [\d,]+/.test(t) && /موبائل/.test(t)), 'چار پیکج، ہر ایک پر رقم اور موبائل: ' + tiles.join(' | '));
  const one = await p.$eval('#smRem [data-wp="P1+1"] bdi', e => +e.innerText.replace(/\D/g, '')); await p.click('#smRem [data-wm="1y"]'); const yr = await p.$eval('#smRem [data-wp="P1+1"] bdi', e => +e.innerText.replace(/\D/g, '')); ok(yr === one * 10, 'سال = 10 مہینوں کی رقم'); await p.click('#smRem [data-wp="P1+1"]'); if(OUT) await p.screenshot({ path: OUT + '/412y.png' });
  await p.click('#smWantGo'); await p.waitForTimeout(900); const w = S.log.filter(x => x[1].op === 'want'); ok(w.length === 1 && w[0][1].pkg === 'sm-p1p1-1y' && +w[0][1].amt === yr, 'درخواست پرانے راستے سے: ' + JSON.stringify(w.map(x => [x[1].pkg, x[1].amt]))); if(OUT) await p.screenshot({ path: OUT + '/412w.png' });
  // ہیلپ ڈیسک سے
  await p.evaluate(() => { const m = JSON.parse(localStorage.getItem('smIdV1')); delete m.want; localStorage.setItem('smIdV1', JSON.stringify(m)); }); await set(p, 25); S.rem = 111; await p.evaluate(() => window.smIdCheck ? smIdCheck(true) : 0); let t = await see(p, 6000);
  if(!t){ await p.evaluate(() => { const m = JSON.parse(localStorage.getItem('smIdV1')); m.rem = 111; localStorage.setItem('smIdV1', JSON.stringify(m)); }); t = await see(p); console.log('— check() باہر سے نہیں بلایا جا سکا'); } ok(t.includes('25 دن'), 'ہیلپ ڈیسک کی یاد دہانی 25 دن پر بھی'); await p.waitForTimeout(500); ok(S.log.some(x => x[1].op === 'remseen' && x[1].at === 111), '«دیکھ لی» سرور کو گئی');
  await p.click('#smRemX'); ok(!(await see(p)), 'ایک ہی بار');
  ok(!p.errs.length, 'کوئی ایرر نہیں ' + p.errs.join('|'));
  for(const [n, vp] of [['360', { width: 360, height: 700 }], ['1366', { width: 1366, height: 768 }]]){ const [q] = await mk(vp); await set(q, 1); await see(q); ok(await q.evaluate(() => { const c = document.querySelector('#smRem>div'); return !!c && c.scrollWidth <= c.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1; }), n + ': افقی اسکرول نہیں'); if(OUT) await q.screenshot({ path: OUT + '/' + n + '.png' }); }
  };
  const partB = async () => { const [p] = await mk();
  // SM#428: آخری دن کی پکی لال پٹی
  const bar = async () => { await p.waitForTimeout(3600); return p.evaluate(() => { const r = document.getElementById('smRem'); if(r) r.remove(); return document.getElementById('smLastDay').innerText; }); };
  await set(p, 1); ok(!(await bar()), '1 دن پر لال پٹی نہیں'); await set(p, 0); let L = await bar(); ok(L.includes('آخری دن') && L.includes('محفوظ'), 'آخری دن لال پٹی'); ok(!!(await bar()), 'پٹی قائم رہتی ہے'); if(OUT) await p.screenshot({ path: OUT + '/last412.png' });
  await p.click('#smLastDay button'); await p.waitForTimeout(500); ok(await p.evaluate(() => !!document.getElementById('smPlansOv')), 'پٹی کے بٹن سے پیکج');
  await set(p, 0, { role: 'salesman' }); ok(!(await bar()), 'ملازم کو پٹی نہیں'); await set(p, 30); ok(!(await bar()), 'نیا پیکج لگتے ہی پٹی غائب');
  };
  await Promise.all([partA(), partB()]); await b.close(); })();
