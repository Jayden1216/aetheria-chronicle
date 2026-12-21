// 앱 전용: 보상형 광고(AdMob), 광고 제거권(구글 플레이 결제), 뒤로 가기, 소리 멈춤.
// 게임 쪽 호출은 build-www.mjs가 끼워 넣는다. 웹 버전(soe/index.html)에는 들어가지 않는다.
import { Capacitor, registerPlugin } from '@capacitor/core';

const AdMob = registerPlugin('AdMob');
const Shop = registerPlugin('NativePurchases');
const CFG = __MON_CFG__; // {rewardId, testing, product, privacy}
const FREE_WEEKS = 3; // 이 주까지는 광고 제안을 하지 않는다
const LIMIT = { revive: 2, cont: 1 }; // 한 판 기준. shard는 한 주에 1번
const native = Capacitor.isNativePlatform();
const KEY = 'soe_noads';

let G = null, owned = false, price = null, ready = false, loading = null, canAds = false, starting = null, buying = false;
try { owned = localStorage.getItem(KEY) === '1'; } catch (e) {}
const setOwned = v => { owned = v; try { v ? localStorage.setItem(KEY, '1') : localStorage.removeItem(KEY); } catch (e) {} };
const step = (n, d) => { try { G && G.step(n, d); } catch (e) {} };
const timeout = (p, ms) => Promise.race([p, new Promise((_, j) => setTimeout(() => j(new Error('timeout')), ms))]);

// ---------- 게임 창(#mod)과 겹쳐도 되는 작은 창
let ovClose = null;
function overlay(html, buttons) {
  return new Promise(r => {
    if (ovClose) ovClose(null);
    const d = document.createElement('div');
    d.className = 'monov';
    d.innerHTML = `<div class="card">${html}${buttons.map(([k, t, hot]) => `<button data-k="${k}" class="${hot ? 'hot' : ''}">${t}</button>`).join('')}</div>`;
    const close = v => { if (ovClose !== close) return; ovClose = null; d.remove(); r(v); };
    ovClose = close;
    d.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => close(b.dataset.k); });
    document.getElementById('app').append(d);
  });
}
const say = (h, p) => overlay(`<h2>${h}</h2><p>${p}</p>`, [['x', '확인', 1]]);

// ---------- 광고
async function startAds() {
  if (!native || canAds) return canAds;
  if (starting) return starting;
  starting = (async () => {
    try {
      let c = await AdMob.requestConsentInfo();
      if (c.isConsentFormAvailable && c.status === 'REQUIRED') c = await AdMob.showConsentForm();
      MON.privacyOptions = c.privacyOptionsRequirementStatus === 'REQUIRED';
      if (!c.canRequestAds) return false;
      await AdMob.initialize({ maxAdContentRating: 'Teen' });
      canAds = true;
      load().catch(() => {});
    } catch (e) { console.warn('ads', e); }
    return canAds;
  })();
  const ok = await starting; starting = null; return ok;
}
function load() {
  if (ready) return Promise.resolve();
  if (!loading) loading = AdMob.prepareRewardVideoAd({ adId: CFG.rewardId, isTesting: CFG.testing })
    .then(() => { ready = true; }).finally(() => { loading = null; });
  return loading;
}
// 끝까지 봐서 보상을 받으면 true
async function watch() {
  const hs = [];
  const on = async (n, f) => hs.push(await AdMob.addListener(n, f));
  let got = false;
  try {
    const done = new Promise((res, rej) => {
      Promise.all([
        on('onRewardedVideoAdReward', () => { got = true; }),
        on('onRewardedVideoAdDismissed', () => setTimeout(res, 150)),
        on('onRewardedVideoAdFailedToShow', () => rej(new Error('show'))),
      ]).then(() => AdMob.showRewardVideoAd({ adId: CFG.rewardId })).catch(rej);
    });
    G.pause();
    await done;
    return got;
  } finally {
    ready = false; hs.forEach(h => h.remove());
    G.resume(); load().catch(() => {});
  }
}
async function playAd(slot) {
  let wait = null;
  if (!ready) {
    wait = overlay('<p style="text-align:center">광고를 불러오고 있어요…</p>', [['x', '그만두기']]);
    let cancelled = false; wait.then(v => { if (v === 'x') cancelled = true; });
    try { if (!(await timeout(startAds(), 15000))) throw new Error('consent'); await timeout(load(), 12000); } catch (e) {
      if (!cancelled) { step('ad_none', { slot }); await say('볼 수 있는 광고가 없어요', '인터넷 연결을 확인하고 잠시 뒤에 다시 눌러 주세요.'); }
      return false;
    }
    if (cancelled) return false;
    if (ovClose) ovClose(null);
  }
  try {
    const ok = await watch(); step(ok ? 'ad_done' : 'ad_skip', { slot });
    if (!ok) await say('보상을 받지 못했어요', '광고를 끝까지 봐야 보상을 받을 수 있어요.');
    return ok;
  } catch (e) { step('ad_fail', { slot }); await say('광고를 열지 못했어요', '잠시 뒤에 다시 눌러 주세요.'); return false; }
}

// ---------- 광고 제거권. 구글 플레이의 구매 기록이 기준이고, 기기에는 오프라인용으로만 적어 둔다
const paid = t => t && t.productIdentifier === CFG.product && String(t.purchaseState) === '1';
async function checkOwned() {
  const { purchases } = await Shop.getPurchases({ productType: 'inapp' });
  setOwned(purchases.some(paid)); return owned;
}
async function initShop() {
  if (!native) return;
  try { await Shop.addListener('transactionUpdated', t => { if (paid(t)) setOwned(true); }); } catch (e) {}
  try { await checkOwned(); } catch (e) { console.warn('purchases', e); }
  try { const { product } = await Shop.getProduct({ productIdentifier: CFG.product, productType: 'inapp' }); price = product && product.priceString || null; } catch (e) { price = null; }
}
async function buy(from) {
  if (buying || owned) return owned;
  buying = true; step('buy_open', { from });
  try {
    const t = await Shop.purchaseProduct({ productIdentifier: CFG.product, productType: 'inapp', quantity: 1 });
    if (paid(t)) { setOwned(true); step('buy_done', { from }); await say('광고를 없앴어요', '이제 광고를 보지 않고 바로 보상을 받아요.'); return true; }
    await say('결제를 확인하고 있어요', '결제가 끝나면 광고 제거가 자동으로 적용돼요.');
  } catch (e) {
    const code = e && e.code;
    if (code === 'ITEM_ALREADY_OWNED') { try { if (await checkOwned()) return true; } catch (x) {} }
    if (code === 'PURCHASE_PENDING') await say('결제를 확인하고 있어요', '결제가 끝나면 광고 제거가 자동으로 적용돼요.');
    else if (code !== 'USER_CANCELED') await say('결제하지 못했어요', '잠시 뒤에 다시 시도해 주세요.');
    step('buy_stop', { from, code: String(code || '') });
  } finally { buying = false; }
  return false;
}

// ---------- 게임이 쓰는 함수
const adOf = run => (run.ad = run.ad || { revive: 0, cont: 0, shard: 0 });
let snap = null;
const MON = window.MON = {
  privacyOptions: false,
  init(g) {
    G = g;
    const hid = () => { if (document.visibilityState === 'hidden') G.pause(); else G.resume(); };
    document.addEventListener('visibilitychange', hid);
    initShop().finally(() => { if (!owned) startAds(); });
  },
  // 이 자리에서 제안할 수 있는지
  can(slot, run) {
    if (!native || !run || run.day <= FREE_WEEKS) return false;
    const a = adOf(run);
    return slot === 'shard' ? a.shard !== run.day : a[slot] < LIMIT[slot];
  },
  btns(slot, run, text) {
    if (!MON.can(slot, run)) return '';
    const left = slot === 'revive' ? ` (${LIMIT.revive - adOf(run).revive}번 남음)` : '';
    if (owned) return `<button class="hot" data-r="ad">${text}${left}</button>`;
    return `<button class="hot" data-r="ad">광고 보고 ${text}${left}</button>` + (price && slot !== 'shard' ? `<button data-r="buy">광고 없이 ${text} (광고 제거 ${price})</button>` : '');
  },
  // 버튼 값(ad·buy)을 받아 처리하고, 보상을 줘야 하면 true
  async take(k, slot, run) {
    if ((k !== 'ad' && k !== 'buy') || !MON.can(slot, run)) return false;
    if (k === 'buy' && !(await buy(slot))) return false;
    if (!owned && !(await playAd(slot))) return false;
    const a = adOf(run);
    if (slot === 'shard') a.shard = run.day; else a[slot]++;
    step('ad_reward', { slot, owned }); return true;
  },
  status: () => ({ native, owned, price, canAds, ready }),
  snap(run) { snap = JSON.stringify(run); },
  // 이번 주를 시작한 때로 되돌린 판. 쓴 횟수는 그대로 이어진다
  rewind(run) { const r = JSON.parse(snap); r.ad = { ...adOf(run) }; return r; },
  carry(from, to) { if (from && to) to.ad = { ...adOf(from) }; return to; },
  settingsHTML() {
    if (!native) return '';
    return (owned ? '<p class="dim">광고 제거를 구매했어요. 고마워요.</p>'
      : (price ? `<button data-r="buy">광고 제거 (${price})</button>` : '') + '<button data-r="restore">구매 복원</button>')
      + (MON.privacyOptions ? '<button data-r="consent">광고 개인정보 설정</button>' : '')
      + '<button data-r="priv">개인정보처리방침</button>';
  },
  async settings(k) {
    if (k === 'buy') return void await buy('settings');
    if (k === 'restore') {
      try { (await checkOwned()) ? await say('구매를 복원했어요', '이제 광고를 보지 않고 바로 보상을 받아요.') : await say('구매 내역이 없어요', '구매할 때 쓴 구글 계정으로 플레이 스토어에 로그인했는지 확인해 주세요.'); }
      catch (e) { await say('구매 내역을 확인하지 못했어요', '인터넷 연결을 확인하고 다시 눌러 주세요.'); }
    }
    if (k === 'consent') try { await AdMob.showPrivacyOptionsForm(); } catch (e) {}
    if (k === 'priv') window.open(CFG.privacy, '_blank');
  },
};

// 안드로이드 뒤로 가기: MainActivity가 부른다. 창이 떠 있으면 닫고, 아니면 나갈지 묻는다
window.SOE_BACK = () => {
  if (ovClose) { ovClose('x'); return; }
  overlay('<h2>게임을 나갈까요?</h2><p>다음에 켜면 이번 주 처음부터 이어서 할 수 있어요.</p>', [['stay', '계속하기', 1], ['exit', '나가기']])
    .then(k => { if (k === 'exit' && window.SoeApp) window.SoeApp.exit(); });
};
