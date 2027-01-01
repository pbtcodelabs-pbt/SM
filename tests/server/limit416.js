// 👥 SM#416: پیکج میں کل بندے (ایڈمن + ملازم، چالو + بند) — نقلی فائربیس
const L = require('./lib.js'), C = require('crypto'), H = p => C.createHash('sha256').update(p).digest('hex'), ok = L.ok;
(async () => {
  const b = await L.chromium.launch(); L.init([]); const p = await L.phone(b, 'admin', 'saddam'); p.dl = []; p.on('dialog', d => p.dl.push(d.message()));
  const set = (plan, roles) => p.evaluate(async ([plan, roles, pins]) => { AppState.settings.smPlan = plan; AppState.settings.isOnFreeTrial = false; AppState.settings.subscriptionExpiry = '2099-01-01';
    usersData.length = 0; roles.forEach((r, i) => usersData.push({ user_id: i + 1, name: i ? 'بندہ' + i : 'saddam', role: r.replace('-', ''), is_active: !r.endsWith('-'), pin: pins[i], screens: ['billing'] })); nextUserId = 50; window.smPkgOpen = () => { window.__pk = 1; }; await pushUsersToCloud(); }, [plan, roles, roles.map((_, i) => H('77' + i + i))]);
  const add = async role => { p.dl.length = 0; return p.evaluate(async role => { const n = usersData.length; openNewUserModal(); const s = (i, v) => { document.getElementById(i).value = v; }; s('nuName', 'نیا'); s('nuUsername', 'نیا'); s('nuPin', '4821'); s('nuRole', role); toggleNewUserScreensBox(); const c = document.querySelector('#nuScreensCheckboxes input'); if(c) c.checked = true; await saveNewUser(); closeNewUserModal(); return usersData.length - n; }, role); };
  const js = async () => { p.dl.length = 0; return p.evaluate(async () => { const f = window.fetch; window.fetch = async (u, o) => /op.{0,5}get/.test(String((o || {}).body || '') + u) ? new Response(JSON.stringify({ ok: true, kind: 'JS', st: 'new', data: '{"name":"کوڈ والا","mobile":"03001112222"}' }), { status: 200 }) : f(u, o); let i = document.getElementById('smJsOwnerIn'); if(!i){ i = document.createElement('input'); i.id = 'smJsOwnerIn'; document.body.appendChild(i); } i.value = '123456'; try{ await smJsOwnerGo(); }finally{ window.fetch = f; } const m = document.getElementById('newUserModal').classList.contains('show'); closeNewUserModal(); return m; }); };
  for(const [plan, roles, can, t] of [
    ['P1+2', ['admin', 'salesman'], 1, '1+2 میں 2 نام: تیسرا لگتا ہے'],
    ['P1+2', ['admin', 'salesman', 'salesman'], 0, '3 نام (1 ایڈمن، 2 ملازم): چوتھا نہیں'],
    ['P1+2', ['admin', 'admin', 'salesman'], 0, '2 ایڈمن، 1 ملازم: چوتھا نہیں'],
    ['P1+2', ['admin', 'admin', 'admin'], 0, 'تینوں ایڈمن: چوتھا نہیں'],
    ['P1+2', ['admin', 'salesman', 'salesman-'], 0, 'ایک بند پڑا ہو: تب بھی چوتھا نہیں'],
    ['P1+2', ['admin', 'salesman', 'customer', 'customer'], 1, 'گاہک کا کھاتہ نہیں گنا جاتا'],
    ['P1', ['admin'], 0, 'صرف مالک والا پیکج: دوسرا نہیں'], ['P1+3', ['admin', 'salesman', 'salesman'], 1, '1+3 میں چوتھا لگتا ہے']]){
    await set(plan, roles); const j = await js(), jm = p.dl.slice(); await set(plan, roles); const s = await add('salesman'), m = p.dl.slice(); await set(plan, roles); const a = await add('admin');
    ok(s === can && a === can && j === !!can && (can || (m.length && jm.length)), t + ' ' + JSON.stringify({ s, a, j }) + (process.env.V ? m : '')); }
  await set('P1+2', ['admin', 'salesman', 'salesman-']); await p.evaluate(() => { usersData = usersData.filter(u => u.user_id !== 3); return pushUsersToCloud(); }); ok(await add('salesman') === 1, 'بند والا ڈیلیٹ کیا: نیا لگ گیا');
  await set('P1+2', ['admin', 'salesman', 'salesman', 'salesman-']); ok(await p.evaluate(() => { toggleUserActive(4); return usersData[3].is_active === false && usersData.length === 4; }), 'پہلے سے 4 نام: کوئی نہیں ہٹا، مگر بند والا چوتھا چالو نہیں ہوتا');
  ok(await p.evaluate(() => { toggleUserActive(3); toggleUserActive(4); return usersData[3].is_active === true; }), 'ایک بند کیا تو دوسرا چالو ہو گیا');
  ok(!p.errs.length, 'ایرر نہیں ' + p.errs.slice(0, 2)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
