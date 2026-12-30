/* 짬타이거 · 문의하기 / 관리자 문의함 (schema_plus26 필요) */
(function () {
  const st = document.createElement('style');
  st.textContent = `.ak-ov{position:fixed;inset:0;z-index:95;background:var(--bg-main,#F5F6F8);display:flex;flex-direction:column;animation:akIn .22s ease}
@keyframes akIn{from{transform:translateY(24px);opacity:.3}to{transform:none;opacity:1}}
.ak-hd{display:flex;align-items:center;justify-content:space-between;padding:max(14px,env(safe-area-inset-top)) 16px 10px}
.ak-hd button{width:40px;height:40px;border-radius:999px;background:#fff;border:1px solid #E5E8EB;font-weight:700;font-size:18px}
.ak-bd{flex:1;overflow-y:auto;padding:4px 16px max(28px,env(safe-area-inset-bottom))}
.ak-card{background:#fff;border-radius:20px;padding:18px;margin-top:12px}
.ak-cats{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:10px}
.ak-cat{display:flex;align-items:center;gap:8px;padding:12px;border-radius:14px;border:1.5px solid #E5E8EB;background:#fff;text-align:left;font-size:13.5px;font-weight:800;color:#333D4B}
.ak-cat.on{border-color:#191F28;background:#F9FAFB}.ak-cat svg{flex-shrink:0;color:#6B7684}.ak-cat.on svg{color:#191F28}
.ak-ta{width:100%;min-height:140px;border-radius:14px;background:#F5F6F8;padding:14px;font-size:14.5px;line-height:1.55;outline:none;resize:vertical;margin-top:10px}
.ak-sel{width:100%;height:44px;border-radius:12px;background:#F5F6F8;padding:0 12px;font-size:14px;margin-top:8px}
.ak-btn{width:100%;height:52px;border-radius:16px;background:#191F28;color:#fff;font-size:15.5px;font-weight:800;margin-top:14px}.ak-btn:disabled{opacity:.4}
.ak-tag{display:inline-block;font-size:11px;font-weight:800;border-radius:6px;padding:2px 7px}
.ak-open{background:#FFF4E0;color:#B25E00}.ak-done{background:#E8F7EE;color:#1E8E4F}
.ak-item{padding:14px 0;border-bottom:1px solid #F2F4F6}.ak-item:last-child{border-bottom:0}
.ak-rep{margin-top:8px;background:#F5F6F8;border-radius:12px;padding:10px 12px;font-size:13px;line-height:1.5;color:#333D4B}
.ak-chips{display:flex;gap:6px;flex-wrap:wrap}.ak-chips button{height:34px;padding:0 12px;border-radius:999px;background:#fff;border:1px solid #E5E8EB;font-size:12.5px;font-weight:800;color:#4E5968}
.ak-chips button.on{background:#191F28;border-color:#191F28;color:#fff}.ak-chips b{margin-left:4px;color:#F04452}.ak-chips button.on b{color:#FFB4BB}
.ak-sm{height:34px;padding:0 12px;border-radius:10px;font-size:12.5px;font-weight:800}`;
  document.head.appendChild(st);
})();
const AK_IC = {
  bug: '<path d="M8 2l1.5 1.5M16 2l-1.5 1.5"/><rect x="7" y="6" width="10" height="14" rx="5"/><path d="M3 13h4M17 13h4M4 7l3 2M20 7l-3 2M4 19l3-2M20 19l-3-2M12 10v6"/>',
  refund: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v10M9.5 9.5c0-1 1.1-1.7 2.5-1.7s2.5.7 2.5 1.7-1 1.5-2.5 1.8-2.5.8-2.5 1.8 1.1 1.7 2.5 1.7 2.5-.7 2.5-1.7"/>',
  pay: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
  account: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  idea: '<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z"/>',
  data: '<path d="M4 4h16v16H4z"/><path d="M4 9h16M9 9v11"/>',
  report: '<path d="M4 22V4"/><path d="M4 4h12l-2 4 2 4H4"/>',
  etc: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>' };
const AK_CAT = [
  ['bug', '오류 · 버그', '화면이 이상하거나 안 돼요'],
  ['refund', '환불 요청', '무궁화 충전 환불'],
  ['pay', '결제 · 무궁화', '충전했는데 안 들어왔어요 등'],
  ['account', '계정 · 로그인', '로그인 · 커플 연동 · 탈퇴'],
  ['data', '정보 오류', '식단 · 혜택 · TMO · 길찾기 정보가 틀려요'],
  ['report', '신고', '부적절한 글 · 사용자'],
  ['idea', '개선 제안', '이런 기능이 있으면 좋겠어요'],
  ['etc', '기타', '그 밖의 문의']];
const AK_N = Object.fromEntries(AK_CAT.map(c => [c[0], c[1]]));
const akIc = (k, s) => `<svg viewBox="0 0 24 24" width="${s || 18}" height="${s || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${AK_IC[k] || AK_IC.etc}</svg>`;
const akE = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const akT = d => new Date(d).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const AK = { cat: '', orders: null, mine: null, adCat: '', adSt: 'open', ad: null, cnt: null };
function akShell(title, id) {
  let ov = document.getElementById(id); if (ov) ov.remove();
  ov = document.createElement('div'); ov.id = id; ov.className = 'ak-ov';
  ov.innerHTML = `<div class="ak-hd"><button onclick="document.getElementById('${id}').remove()" aria-label="닫기">‹</button><div class="font-extrabold text-[17px]">${title}</div><div style="width:40px"></div></div><div class="ak-bd"></div>`;
  document.body.appendChild(ov); return ov.querySelector('.ak-bd');
}

/* ---------- 사용자: 문의하기 ---------- */
async function askOpen(cat) {
  if (typeof me === 'undefined' || !me) return;
  if (typeof closeModal === 'function') try { closeModal('modal-settings'); } catch (e) { }
  AK.cat = cat || ''; akShell('문의하기', 'ak-user'); akPaint();
  const [m, o] = await Promise.all([sb.rpc('ask_mine'), sb.rpc('my_coin_orders')]);
  AK.mine = m.error ? null : (m.data || []); AK.orders = o.error ? [] : (o.data || []).filter(x => x.status === 'done');
  AK.err = m.error ? '문의 기능을 준비하고 있어요 (schema_plus26)' : ''; akPaint();
}
function akPaint() {
  const bd = document.querySelector('#ak-user .ak-bd'); if (!bd) return;
  const draft = (document.getElementById('ak-ta') || {}).value || '';
  const L = AK.mine || [];
  bd.innerHTML = `<div class="ak-card"><div class="text-[16px] font-extrabold">어떤 문의인가요?</div>
    <div class="ak-cats">${AK_CAT.map(([k, n]) => `<button class="ak-cat ${AK.cat === k ? 'on' : ''}" onclick="AK.cat='${k}';akPaint()">${akIc(k)}<span>${n}</span></button>`).join('')}</div>
    ${AK.cat ? `<p class="text-[12px] text-[#8B95A1] mt-3">${akE(AK_CAT.find(c => c[0] === AK.cat)[2])}</p>` : ''}
    ${(AK.cat === 'refund' || AK.cat === 'pay') ? `<select id="ak-oid" class="ak-sel"><option value="">어떤 충전인가요? (선택)</option>${(AK.orders || []).map(o => `<option value="${akE(o.order_id)}">${akT(o.created_at)} · 무궁화 ${Number(o.qty).toLocaleString()}개 · ${Number(o.amount).toLocaleString()}원</option>`).join('')}</select>${AK.cat === 'refund' ? '<p class="text-[11.5px] text-[#8B95A1] mt-2 leading-relaxed">결제 후 7일 이내, 쓰지 않은 무궁화를 환불해 드려요. 요청을 받은 날부터 3영업일 안에 결제한 수단으로 취소해요. <a href="terms.html#pay" target="_blank" rel="noopener" style="text-decoration:underline">환불 약관 보기</a></p>' : ''}` : ''}
    <textarea id="ak-ta" class="ak-ta" maxlength="2000" placeholder="${AK.cat === 'bug' ? '어느 화면에서 무엇을 눌렀을 때 어떻게 됐는지 적어 주세요' : '내용을 자세히 적어 주세요'}" oninput="document.getElementById('ak-go').disabled=!AK.cat||this.value.trim().length<2">${akE(draft)}</textarea>
    <button id="ak-go" class="ak-btn" ${AK.cat && draft.trim().length >= 2 ? '' : 'disabled'} onclick="askSend()">문의 보내기</button>
    <p class="text-[11.5px] text-[#8B95A1] mt-2">답변은 여기 '내 문의'에서 확인할 수 있어요.</p></div>
   <div class="ak-card"><div class="text-[16px] font-extrabold">내 문의</div>
    ${AK.err ? `<p class="text-[13px] text-[#8B95A1] mt-3">${AK.err}</p>` : AK.mine === null ? '<p class="text-[13px] text-[#8B95A1] mt-3">불러오는 중…</p>' : !L.length ? '<p class="text-[13px] text-[#8B95A1] mt-3">아직 남긴 문의가 없어요</p>' :
      L.map(i => `<div class="ak-item"><div class="flex items-center gap-2"><span class="ak-tag ${i.status === 'done' ? 'ak-done' : 'ak-open'}">${i.status === 'done' ? '답변 완료' : '확인 중'}</span><span class="text-[12.5px] font-extrabold text-[#4E5968]">${akE(AK_N[i.category] || i.category)}</span><span class="ml-auto text-[11.5px] text-[#8B95A1]">${akT(i.created_at)}</span></div>
        <div class="text-[13.5px] mt-1.5 leading-relaxed whitespace-pre-wrap break-words">${akE(i.body)}</div>${i.reply ? `<div class="ak-rep"><b>관리자 답변</b><br>${akE(i.reply).replace(/\n/g, '<br>')}</div>` : ''}</div>`).join('')}</div>`;
}
async function askSend() {
  const ta = document.getElementById('ak-ta'), msg = ta.value.trim(); if (!AK.cat || msg.length < 2) return;
  const btn = document.getElementById('ak-go'); btn.disabled = true; btn.textContent = '보내는 중…';
  const oid = (document.getElementById('ak-oid') || {}).value || '';
  const dev = (navigator.userAgent.match(/iPhone OS [\d_]+|Android [\d.]+|Mac OS X [\d_]+|Windows NT [\d.]+/) || [''])[0] + (matchMedia('(display-mode: standalone)').matches ? ' · 앱' : ' · 브라우저');
  const { error } = await sb.rpc('ask_send', { cat: AK.cat, msg, oid, dev });
  if (error) { btn.disabled = false; btn.textContent = '문의 보내기'; return showAlert('보내지 못했어요', /too many/.test(error.message) ? '오늘은 문의를 너무 많이 보냈어요. 내일 다시 보내 주세요.' : '잠시 후 다시 시도해 주세요'); }
  ta.value = ''; AK.cat = ''; const m = await sb.rpc('ask_mine'); AK.mine = m.data || []; akPaint();
  if (typeof zpToast === 'function') zpToast('문의를 보냈어요. 확인 후 답변드릴게요');
}

/* ---------- 관리자: 문의함 ---------- */
async function askAdmin() {
  if (!me || !me.is_admin) return;
  if (typeof closeModal === 'function') try { closeModal('modal-settings'); } catch (e) { }
  akShell('문의함', 'ak-admin'); akAdLoad();
}
async function akAdLoad() {
  const [l, c] = await Promise.all([sb.rpc('ask_admin_list', { cat: AK.adCat, st: AK.adSt }), sb.rpc('ask_admin_counts')]);
  AK.ad = l.error ? null : (l.data || []); AK.cnt = c.error ? [] : (c.data || []); AK.adErr = l.error ? l.error.message : ''; akAdPaint();
}
function akAdPaint() {
  const bd = document.querySelector('#ak-admin .ak-bd'); if (!bd) return;
  const C = Object.fromEntries((AK.cnt || []).map(r => [r.category, r])), openAll = (AK.cnt || []).reduce((s, r) => s + Number(r.open_n), 0);
  const L = AK.ad || [];
  bd.innerHTML = `<div class="ak-card"><div class="ak-chips">${[['open', '미처리', openAll], ['done', '조치완료'], ['', '전체']].map(([k, n, b]) => `<button class="${AK.adSt === k ? 'on' : ''}" onclick="AK.adSt='${k}';akAdLoad()">${n}${b ? `<b>${b}</b>` : ''}</button>`).join('')}</div>
    <div class="ak-chips mt-2"><button class="${AK.adCat === '' ? 'on' : ''}" onclick="AK.adCat='';akAdLoad()">모든 카테고리</button>${AK_CAT.map(([k, n]) => `<button class="${AK.adCat === k ? 'on' : ''}" onclick="AK.adCat='${k}';akAdLoad()">${n}${C[k] && Number(C[k].open_n) ? `<b>${C[k].open_n}</b>` : ''}</button>`).join('')}</div></div>
   <div class="ak-card">${AK.adErr ? `<p class="text-[13px] text-[#F04452]">불러오지 못했어요: ${akE(AK.adErr)}<br>schema_plus26 을 실행했는지 확인해 주세요.</p>` : AK.ad === null ? '<p class="text-[13px] text-[#8B95A1]">불러오는 중…</p>' : !L.length ? '<p class="text-[13px] text-[#8B95A1] py-4 text-center">해당하는 문의가 없어요</p>' :
    L.map(i => `<div class="ak-item"><div class="flex items-center gap-2 flex-wrap"><span class="ak-tag ${i.status === 'done' ? 'ak-done' : 'ak-open'}">${i.status === 'done' ? '조치완료' : '미처리'}</span><span class="inline-flex items-center gap-1 text-[12.5px] font-extrabold text-[#4E5968]">${akIc(i.category, 14)}${akE(AK_N[i.category] || i.category)}</span><span class="ml-auto text-[11.5px] text-[#8B95A1]">${akT(i.created_at)}</span></div>
      <div class="text-[12px] text-[#8B95A1] mt-1">${akE(i.nickname || '(닉네임 없음)')}${i.device ? ' · ' + akE(i.device) : ''}${i.order_id ? ` · 주문 <span class="font-mono">${akE(i.order_id)}</span>` : ''}</div>
      <div class="text-[13.5px] mt-1.5 leading-relaxed whitespace-pre-wrap break-words">${akE(i.body)}</div>
      <textarea id="ak-r${i.id}" class="ak-ta" style="min-height:64px;font-size:13px" placeholder="답변 / 조치 메모 (사용자에게 보여요)">${akE(i.reply || '')}</textarea>
      <div class="flex gap-2 mt-2">${i.status === 'done'
        ? `<button class="ak-sm bg-[#F2F4F6] text-[#4E5968]" onclick="akAdSet(${i.id},'open')">미처리로 되돌리기</button><button class="ak-sm bg-[#F2F4F6] text-[#191F28]" onclick="akAdSet(${i.id},'done')">답변만 수정</button>`
        : `<button class="ak-sm bg-[#191F28] text-white" onclick="akAdSet(${i.id},'done')">조치완료로 변경</button><button class="ak-sm bg-[#F2F4F6] text-[#4E5968]" onclick="akAdSet(${i.id},'open')">메모만 저장</button>`}</div></div>`).join('')}</div>`;
}
async function akAdSet(id, st) {
  const rep = (document.getElementById('ak-r' + id) || {}).value || '';
  const { error } = await sb.rpc('ask_admin_set', { iid: id, st, rep });
  if (error) return showAlert('저장하지 못했어요', akE(error.message));
  if (typeof zpToast === 'function') zpToast(st === 'done' ? '조치완료로 바꿨어요' : '저장했어요');
  akAdLoad(); askBadge();
}
/* 설정 화면에 미처리 개수 표시용 */
async function askBadge() {
  if (!me || !me.is_admin) return; const { data } = await sb.rpc('ask_admin_counts');
  window.AK_OPEN = (data || []).reduce((s, r) => s + Number(r.open_n), 0);
  const e = document.getElementById('ak-badge'); if (e) e.textContent = window.AK_OPEN ? `미처리 ${window.AK_OPEN}건` : '새 문의 없음';
}
window.askOpen = askOpen; window.askSend = askSend; window.askAdmin = askAdmin; window.akAdSet = akAdSet; window.akAdLoad = akAdLoad; window.akPaint = akPaint; window.askBadge = askBadge; window.AK = AK;
window.addEventListener('load', () => setTimeout(() => { try { askBadge(); } catch (e) { } }, 4000));
