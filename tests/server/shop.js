// ہر نقلی فون پر رجسٹر، آن لائن پیکج والی دکان (سبزی منڈی کا خانہ SM:: اور راستہ shops/<موبائل>-<کوڈ>/data/)
module.exports = `(function(){ try{ if(location.hostname !== '127.0.0.1') return; var g = Storage.prototype.getItem, s = Storage.prototype.setItem, k = 'SM::fmPos_settings';
  if(!g.call(localStorage, k)) s.call(localStorage, k, JSON.stringify({ smRegistered: true, businessPhone: window.__shopMob || '03001234567', businessName: 'ٹیسٹ دکان', smShopCode: 'TESTCODE', smPlan: 'P1+3', subscriptionExpiry: '2099-01-01', isOnFreeTrial: false, fbAuth: { owner: true, refreshToken: 'r', idToken: 't', expiresAt: Date.now() + 1e9 } }));
  if(!window.__noWait) s.call(localStorage, 'SM::smSrv397_t', '1');
  if(!g.call(localStorage, 'SM::smIdV1')) s.call(localStorage, 'SM::smIdV1', JSON.stringify({ id: window.__shopId || 'SM78680', r0: Date.now(), at: Date.now() }));
}catch(e){} })();`;
