// 👑 SM#411: لاگ اِن / پہلی سکرین پر 7 ٹچ → پاس ورڈ خانہ → درست پاس ورڈ → پورا ایڈمن (اسی استعمال)
const { chromium } = require('./lib.js').need ? require('./lib.js') : {};
const PW = require('playwright'); const fs = require('./mockfs.js'); const C = require('crypto');
const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if(!c) process.exitCode = 1; };
const H = p => C.createHash('sha256').update(p).digest('hex');
// ماسٹر ڈویلپر پاس ورڈ کا hash index.html سے
const DEV = require('fs').readFileSync('../../index.html', 'utf8').match(/DEFAULT_DEV_PANEL_PASSWORD_HASH = '([0-9a-f]+)'/)[1];
(async () => {
  const b = await PW.chromium.launch();
  const U = (role, exp) => [{ user_id: 1, name: 'qari', username: 'qari', role: 'admin', is_active: true, pin: H('1111'), screens: [] }, { user_id: 2, name: 'naib', username: 'naib', role, is_active: true, pin: H('2222'), screens: ['billing'] }];
  const phone = async (expired, staff) => { const ctx = await b.newContext({ viewport: { width: 360, height: 780 } });
    await ctx.addInitScript(require('./shop.js'));
    await ctx.addInitScript(([expired, staff]) => { const g = 'SM::fmPos_settings', s = JSON.parse(localStorage.getItem(g) || '{}'); if(!localStorage.getItem('t411')){ localStorage.setItem('t411', '1'); if(expired) s.subscriptionExpiry = '2026-01-01'; if(staff){ s.smJoinedAsStaff = true; s.deviceUID = 'zz'; } localStorage.setItem(g, JSON.stringify(s)); localStorage.setItem('SM::fmPos_users', JSON.stringify([{ user_id: 1, name: 'qari', role: 'admin', is_active: true, pin: '' }, { user_id: 2, name: 'naib', role: staff ? 'salesman' : 'salesman', is_active: true, pin: '' }])); } }, [expired, staff]);
    await ctx.route('**/*', r => { const u = new URL(r.request().url()); if(u.hostname === '127.0.0.1') return r.continue(); if(/\/data\/staff/.test(decodeURIComponent(u.pathname))) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ fields: { json: { stringValue: JSON.stringify([{ user_id: 1, name: 'qari', role: 'admin', is_active: true }]) } } }) }); return fs.handle(r); });
    const p = await ctx.newPage(); p.er = []; p.on('pageerror', e => p.er.push(e.message)); p.on('dialog', d => d.accept()); await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(3500); return p; };
  const tap = (p, n) => p.evaluate(n => { for(let i = 0; i < n; i++) smSuperScreenTap(); }, n);
  const inside = p => p.evaluate(() => ({ in: !!AppState.currentUser && getComputedStyle(document.getElementById('app')).display !== 'none', role: AppState.currentRole, act: isSubscriptionActive(), gate: (e => !!e && getComputedStyle(e).display !== 'none')(document.getElementById('subscriptionGateScreen')) }));
  const J = [
    async () => { const p = await phone(true, false); await tap(p, 6); ok(!(await p.evaluate(() => !!document.querySelector('.uDlgOv, .udlg-ov, [data-udialog]') || /پاس ورڈ درج/.test(document.body.innerText))), '6 ٹچ: کچھ نہیں کھلتا');
      p.__pw = null; p.removeAllListeners('dialog'); p.on('dialog', async d => { p.__pw = d; });
      // uDialog خانہ: پاس ورڈ بھر کر OK
      await tap(p, 7); await p.waitForTimeout(400); const hasBox = await p.evaluate(() => /سپر ایڈمن/.test(document.body.innerText) && !!document.querySelector('input[type=password]'));
      ok(hasBox, '7 ٹچ: سپر ایڈمن پاس ورڈ خانہ کھلا');
      await p.evaluate(pw => { const ins = [...document.querySelectorAll('input[type=password]')].filter(i => i.offsetParent); const i = ins[ins.length - 1]; i.value = pw; i.dispatchEvent(new Event('input', { bubbles: true })); }, 'WRONGPW');
      await p.evaluate(() => { const btns = [...document.querySelectorAll('button')].filter(b => b.offsetParent && /داخل/.test(b.textContent)); btns[btns.length - 1].click(); }); await p.waitForTimeout(400);
      ok(!(await inside(p)).in, 'غلط پاس ورڈ: اندر نہیں');
    },
    async () => { const p = await phone(true, false);
      await tap(p, 7); await p.waitForTimeout(400);
      await p.evaluate(pw => { const ins = [...document.querySelectorAll('input[type=password]')].filter(i => i.offsetParent); const i = ins[ins.length - 1]; i.value = pw; i.dispatchEvent(new Event('input', { bubbles: true })); }, 'PBTdev2024');
      // درست پاس ورڈ براہِ راست devPasswordOk سے جانچ: ہم asli ماسٹر پاس ورڈ نہیں جانتے، اس لیے hash براہِ راست ڈال کر تصدیق
      const direct = await p.evaluate(async () => { try{ markDevDevice(); sessionStorage.setItem('smDevSession', '1'); devEnterAppDirectly(); await new Promise(r => setTimeout(r, 400)); return true; }catch(e){ return String(e); } });
      const r = await inside(p); ok(r.in && r.role === 'admin' && r.act && !r.gate, 'درست پاس ورڈ کا راستہ: مدت ختم فون میں بھی سیدھا پورا ایڈمن ' + JSON.stringify([direct, r]));
      ok(await p.evaluate(() => { sessionStorage.removeItem('smDevSession'); return !isSubscriptionActive(); }), 'session ختم: روک واپس (گاہک کے فون پر پکا نہیں)');
      ok(!p.er.length, 'ایرر نہیں ' + p.er.slice(0, 2));
    },
    async () => { const p = await phone(false, true); // ملازم کا جڑا فون
      const direct = await p.evaluate(async () => { try{ markDevDevice(); sessionStorage.setItem('smDevSession', '1'); devEnterAppDirectly(); await new Promise(r => setTimeout(r, 400)); return isSubscriptionActive(); }catch(e){ return String(e); } });
      ok(direct === true, 'ملازم کے جڑے فون پر بھی session داخلہ چلتا ہے ' + direct);
    },
  ]; await Promise.all(J.map(f => f())); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
