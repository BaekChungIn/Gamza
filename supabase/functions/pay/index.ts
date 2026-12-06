// 짬타이거 · pay (무궁화 충전 · 토스페이먼츠)
// Supabase > Edge Functions > Secrets 에 넣어야 하는 값 (앱 코드 · 깃허브 · 채팅에는 절대 넣지 마세요)
//   TOSS_CLIENT_KEY : 토스페이먼츠 "API 개별 연동 키" 의 클라이언트 키 (test_ck_… → 테스트, live_ck_… → 실제 결제)
//   TOSS_SECRET_KEY : 같은 곳의 시크릿 키 (test_sk_… / live_sk_…)
// 가격은 여기(서버)에만 있어요. 앱에서 금액을 바꿔 보내도 서버가 다시 확인해서 막아요.
import { createClient } from 'npm:@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const CK = Deno.env.get('TOSS_CLIENT_KEY') ?? '';
const SK = Deno.env.get('TOSS_SECRET_KEY') ?? '';
function serverKey(): string {
  const k = Deno.env.get('SB_SERVICE_KEY') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (k) return k;
  try { const j = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}'); return j.default ?? Object.values(j)[0] ?? ''; } catch { return ''; }
}
const admin = createClient(Deno.env.get('SUPABASE_URL')!, serverKey());
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, 'Content-Type': 'application/json' } });

// ── 무궁화 묶음 (바꾸고 싶으면 여기만 고치면 돼요) ──
const PKG: Record<string, { qty: number; amount: number; tag?: string }> = {
  p100: { qty: 100, amount: 1000 },
  p500: { qty: 500, amount: 4000, tag: '20% 할인' },
  p1000: { qty: 1000, amount: 9000, tag: '10% 할인' },
};
const test = () => CK.startsWith('test_') || SK.startsWith('test_');
const auth = () => 'Basic ' + btoa(SK + ':');

async function toss(path: string, body?: unknown, idem?: string) {
  const r = await fetch('https://api.tosspayments.com/v1/' + path, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: auth(), 'Content-Type': 'application/json', ...(idem ? { 'Idempotency-Key': idem } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  return { ok: r.ok, j: j as any };
}
const METHOD: Record<string, string> = { '카드': '카드', '간편결제': '간편결제', '계좌이체': '계좌이체', '휴대폰': '휴대폰' };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  let body: any = {}; try { body = await req.json(); } catch { /* */ }
  const act = String(body.action || '');

  if (act === 'products') return json({ ok: true, test: test(), ready: !!(CK && SK), pkgs: Object.entries(PKG).map(([id, p]) => ({ id, ...p })) });

  // 로그인 확인
  const tok = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  const { data: u } = tok ? await admin.auth.getUser(tok) : { data: null } as any;
  const uid = u && u.user && u.user.id;
  // 결제 승인은 로그인 없이도 돼요: 아이폰 홈화면 앱에서 카드앱을 거치면 사파리로 돌아오는 경우가 있어서
  // (주문은 이미 그 사람 것으로 저장돼 있고, paymentKey 는 토스가 다시 확인해 줘서 안전해요)
  if (!uid && act !== 'confirm') return json({ ok: false, msg: '로그인이 필요해요' }, 401);
  if (!CK || !SK) return json({ ok: false, msg: '결제 키가 아직 등록되지 않았어요 (TOSS_CLIENT_KEY · TOSS_SECRET_KEY)' });

  // 1) 주문 만들기
  if (act === 'ready') {
    const p = PKG[String(body.pkg)]; if (!p) return json({ ok: false, msg: '없는 상품이에요' });
    // 너무 많이 눌러서 만든 미결제 주문 정리 (30분 지난 것)
    await admin.from('coin_orders').update({ status: 'fail', fail_msg: 'timeout' }).eq('user_id', uid).eq('status', 'ready').lt('created_at', new Date(Date.now() - 30 * 60e3).toISOString());
    const orderId = 'ZT' + Date.now().toString(36).toUpperCase() + crypto.randomUUID().replace(/-/g, '').slice(0, 12).toUpperCase();
    const { error } = await admin.from('coin_orders').insert({ order_id: orderId, user_id: uid, pkg: body.pkg, qty: p.qty, amount: p.amount, test: test() });
    if (error) return json({ ok: false, msg: '주문을 만들지 못했어요 (schema_plus25 를 실행했는지 확인해 주세요)' });
    return json({ ok: true, orderId, amount: p.amount, qty: p.qty, orderName: `무궁화 ${p.qty.toLocaleString('ko-KR')}개`, clientKey: CK, customerKey: 'zt_' + uid.replace(/-/g, ''), test: test() });
  }

  // 2) 결제 승인 + 무궁화 지급
  if (act === 'confirm') {
    const { paymentKey, orderId } = body; const amount = Number(body.amount);
    if (!paymentKey || !orderId) return json({ ok: false, msg: '결제 정보가 없어요' });
    const { data: o } = await admin.from('coin_orders').select('*').eq('order_id', orderId).maybeSingle();
    if (!o || (uid && o.user_id !== uid)) return json({ ok: false, msg: '주문을 찾지 못했어요' });
    if (o.status === 'done') { const { data: w } = await admin.from('coin_wallet').select('balance').eq('user_id', o.user_id).maybeSingle(); return json({ ok: true, already: true, qty: o.qty, balance: w ? w.balance : null }); }
    if (o.status !== 'ready') return json({ ok: false, msg: '이미 끝난 주문이에요' });
    if (amount !== o.amount) { await admin.from('coin_orders').update({ status: 'fail', fail_msg: 'amount mismatch' }).eq('order_id', orderId); return json({ ok: false, msg: '결제 금액이 주문과 달라요' }); }
    let { ok, j } = await toss('payments/confirm', { paymentKey, orderId, amount }, orderId);
    // 이미 승인된 결제면 상태만 다시 확인
    if (!ok && j && j.code === 'ALREADY_PROCESSED_PAYMENT') { const r = await toss('payments/' + encodeURIComponent(paymentKey)); ok = r.ok && r.j.status === 'DONE' && r.j.orderId === orderId && r.j.totalAmount === o.amount; j = r.j; }
    if (!ok || j.status !== 'DONE' || j.totalAmount !== o.amount) {
      await admin.from('coin_orders').update({ status: 'fail', fail_msg: String((j && (j.message || j.code)) || 'confirm failed').slice(0, 300) }).eq('order_id', orderId);
      return json({ ok: false, msg: (j && j.message) || '결제 승인에 실패했어요' });
    }
    const raw = { method: j.method, approvedAt: j.approvedAt, easyPay: j.easyPay && j.easyPay.provider, card: j.card && j.card.issuerCode, receipt: j.receipt && j.receipt.url };
    const { data: bal, error } = await admin.rpc('coin_order_done', { oid: orderId, pkey: paymentKey, mth: METHOD[j.method] || j.method || '', rawj: raw });
    if (error) return json({ ok: false, msg: '결제는 됐지만 지급 중 문제가 생겼어요. 관리자에게 문의해 주세요 (주문번호 ' + orderId + ')' });
    return json({ ok: true, qty: o.qty, balance: bal, receipt: raw.receipt, test: o.test });
  }

  // 3) 결제창에서 실패 · 취소하고 돌아온 경우
  if (act === 'fail') {
    if (body.orderId) await admin.from('coin_orders').update({ status: 'fail', fail_msg: String(body.message || body.code || '').slice(0, 300) }).eq('order_id', body.orderId).eq('user_id', uid).eq('status', 'ready');
    return json({ ok: true });
  }

  // 4) 환불 (관리자만) · 토스 결제 취소 + 무궁화 회수
  if (act === 'cancel') {
    const { data: p } = await admin.from('profiles').select('is_admin').eq('id', uid).maybeSingle();
    if (!p || !p.is_admin) return json({ ok: false, msg: '관리자만 할 수 있어요' }, 403);
    const { data: o } = await admin.from('coin_orders').select('*').eq('order_id', body.orderId).maybeSingle();
    if (!o || o.status !== 'done') return json({ ok: false, msg: '환불할 수 있는 주문이 아니에요' });
    const r = await toss('payments/' + encodeURIComponent(o.payment_key) + '/cancel', { cancelReason: String(body.reason || '관리자 환불').slice(0, 200) }, 'cancel_' + o.order_id);
    if (!r.ok) return json({ ok: false, msg: r.j.message || '토스 결제 취소 실패' });
    const { data: nb } = await admin.rpc('coin_order_cancel', { oid: o.order_id, why: String(body.reason || '관리자 환불') });
    return json({ ok: true, balance: nb });
  }
  return json({ ok: false, msg: 'unknown action' }, 400);
});
