/* 짬타이거 · 국방부 공공데이터 기능
   - PX 인기 TOP 10 (굿맨 탭 위)
   - 장병 할인 · TMO · 군병원 (혜택 탭)
   - 부대 식단표: 식단표 찾기(오늘 먹은 메뉴로 우리 부대 찾기) · 국방부 식단 자동 불러오기 */
(function () {
const D = () => window.MND || { px: {}, tmo: [], hosp: [], dc: [] };
const GD = k => (window.MND && Array.isArray(window.MND[k])) ? window.MND[k] : [];
const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const $ = id => document.getElementById(id);
const tel = t => t ? `<a href="tel:${E(t.replace(/[^0-9-]/g, ''))}" class="mnd-tel">${E(t)}</a>` : '';

/* ---------- 스타일 ---------- */
const css = `
.mnd-card{background:#fff;border-radius:24px;padding:20px;box-shadow:0 1px 2px rgba(0,0,0,.03)}
.mnd-h{font-size:17px;font-weight:800;display:flex;align-items:center;justify-content:space-between;gap:8px}
.mnd-s{font-size:11px;color:#8B95A1;margin-top:2px}
.mnd-chips{display:flex;gap:6px;overflow-x:auto;padding:12px 0 4px;scrollbar-width:none}.mnd-chips::-webkit-scrollbar{display:none}
.mnd-chip{flex-shrink:0;height:32px;padding:0 13px;border-radius:999px;background:#F2F4F6;font-size:12.5px;font-weight:700;color:#4E5968}
.mnd-chip.on{background:#191F28;color:#fff}
.mnd-seg{display:flex;background:#F2F4F6;border-radius:10px;padding:3px}.mnd-seg button{height:28px;padding:0 10px;border-radius:8px;font-size:12px;font-weight:700;color:#8B95A1}.mnd-seg button.on{background:#fff;color:#191F28;box-shadow:0 1px 3px rgba(0,0,0,.08)}
.mnd-rk{display:flex;align-items:center;gap:12px;padding:9px 2px}
.mnd-rk b.n{width:22px;text-align:center;font-size:16px;font-weight:900;color:#191F28}
.mnd-rk.t3 b.n{color:var(--mil-green,#4E5B3A)}
.mnd-rk .nm{flex:1;min-width:0;font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mnd-rk .ch{font-size:11px;font-weight:800;min-width:34px;text-align:right}
.mnd-row{padding:12px 0;border-top:1px solid #F2F3F5}.mnd-row:first-child{border-top:0}
.mnd-tel{display:inline-flex;align-items:center;white-space:nowrap;height:28px;padding:0 11px;border-radius:999px;background:#F2F4F6;font-size:12px;font-weight:700;color:#191F28}
.mnd-tabs{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}.mnd-tabs::-webkit-scrollbar{display:none}.mnd-tabs button{flex:0 0 auto;padding:0 12px;white-space:nowrap;height:34px;border-radius:10px;background:#F2F4F6;font-size:12.5px;font-weight:800;color:#8B95A1}.mnd-tabs button.on{background:#191F28;color:#fff}
.mnd-pager{display:flex;overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain;transition:height .25s;scroll-snap-type:x mandatory;scrollbar-width:none;align-items:flex-start;margin-top:6px}.mnd-pager::-webkit-scrollbar{display:none}
.mnd-page{flex:0 0 100%;min-width:0;scroll-snap-align:start;padding:12px 20px 0;box-sizing:border-box}.mnd-pager .mnd-h{font-size:15px}
.mnd-in{width:100%;height:42px;border-radius:12px;background:#F5F6F8;padding:0 14px;font-size:14px;outline:none;margin-top:10px}
.mnd-more{width:100%;height:42px;border-radius:12px;background:#F5F6F8;font-size:13px;font-weight:700;color:#4E5968;margin-top:8px}
.mf{position:fixed;inset:0;z-index:110;background:#fff;display:flex;flex-direction:column}
.mf-top{display:flex;align-items:center;justify-content:space-between;padding:max(10px,env(safe-area-inset-top)) 12px 10px}
.mf-top button{width:40px;height:40px;display:flex;align-items:center;justify-content:center}
.mf-bar{height:3px;background:#EEF0F2}.mf-bar i{display:block;height:100%;background:#3DB37D;transition:width .3s}
.mf-body{flex:1;overflow-y:auto;padding:24px 22px}
.mf-t{font-size:22px;font-weight:900;letter-spacing:-.5px;line-height:1.35}.mf-t em{font-style:normal;color:#3DB37D}
.mf-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px 14px;margin-top:22px;align-items:start}
.mf-chip{justify-self:start;max-width:100%;padding:11px 15px;border-radius:12px;background:#F2F3F5;font-size:15px;font-weight:700;color:#333D4B;text-align:left;line-height:1.3}
.mf-chip:active{background:#E5E8EB}
.mf-dots{display:flex;justify-content:center;gap:7px;padding:14px 0 max(18px,env(safe-area-inset-bottom))}.mf-dots i{width:7px;height:7px;border-radius:50%;background:#D1D6DB}.mf-dots i.on{background:#333D4B}
.mf-ok{width:100%;height:54px;border-radius:16px;background:#191F28;color:#fff;font-size:16px;font-weight:800}
.mf-sub{width:100%;height:50px;border-radius:16px;background:#F2F4F6;color:#4E5968;font-size:15px;font-weight:700;margin-top:8px}
.ml-meal{background:#F7F8FA;border-radius:16px;padding:14px 16px;margin-top:10px}
 #modal-menu{--mp:#2B3426;--mt:#EEF2E8;--ma:#E4E8DD}
.ml-thb{height:34px;padding:0 9px;border-radius:12px;background:#F2F4F6;display:flex;align-items:center}
.ml-thb i{width:13px;height:13px;border-radius:50%;border:2px solid #fff;margin-left:-4px;box-shadow:0 0 0 1px rgba(0,0,0,.06)}.ml-thb i:first-child{margin-left:0}
.ml-thov{position:fixed;inset:0;z-index:95;background:rgba(0,0,0,.3);display:flex;align-items:flex-end}
.ml-thbox{width:100%;background:#fff;border-radius:24px 24px 0 0;padding:20px 16px max(20px,env(safe-area-inset-bottom));display:grid;grid-template-columns:1fr 1fr;gap:10px}
.ml-thbox b{grid-column:1/-1;font-size:18px;font-weight:900;margin-bottom:4px}
.ml-thbox button{display:flex;align-items:center;gap:10px;height:58px;padding:0 14px;border-radius:16px;background:#F7F8FA;font-size:15px;font-weight:800;color:#191F28;border:2px solid transparent}.ml-thbox button.on{border-color:#191F28;background:#fff}
.ml-thbox i{width:22px;height:22px;border-radius:50%;border:2px solid #fff;margin-left:-6px;box-shadow:0 0 0 1px rgba(0,0,0,.06)}.ml-thbox span{display:inline-flex;padding-left:6px}
.ml-set{width:100%;background:#fff;border-radius:24px 24px 0 0;padding:20px 18px max(20px,env(safe-area-inset-bottom))}
.ml-set button{display:flex;align-items:center;gap:12px;width:100%;padding:14px 2px;border-bottom:1px solid #F2F4F6;text-align:left;background:none}
.ml-set button:last-child{border-bottom:0}
.ml-wk .ml-nav{width:36px;height:36px;border-radius:12px;background:#F2F4F6;color:#4E5968;display:flex;align-items:center;justify-content:center}
.ml-days{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-top:12px}
.ml-days button{display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 0 9px;border-radius:14px;position:relative}
.ml-days i{font-style:normal;font-size:11px;font-weight:700;color:#8B95A1}.ml-days b{font-size:16px;font-weight:800;color:#191F28}
.ml-days .we i{color:#E8788F}
.ml-days .td::after{content:'';position:absolute;bottom:3px;left:50%;width:4px;height:4px;margin-left:-2px;border-radius:50%;background:var(--mp)}
.ml-days .on{background:var(--mp)}.ml-days .on i{color:rgba(255,255,255,.6)}.ml-days .on b{color:#fff}.ml-days .on.td::after{background:var(--mt)}
.ml-pill{height:36px;padding:0 14px;border-radius:12px;background:#F2F4F6;font-size:13px;font-weight:700;color:#333D4B;display:inline-flex;align-items:center;justify-content:center;gap:6px}
.ml-card{background:#fff;border-radius:24px;padding:18px 18px 16px;border:1px solid rgba(107,123,92,.06);box-shadow:0 8px 24px rgba(107,123,92,.04),0 2px 8px rgba(0,0,0,.02)}
.ml-card.now{border-color:var(--mp);box-shadow:0 0 0 2px var(--mt),0 8px 24px rgba(0,0,0,.05)}
.ml-hd{display:flex;align-items:center;gap:11px;margin-bottom:12px}
.ml-ic{width:40px;height:40px;border-radius:13px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.ml-ic{background:var(--mt);color:var(--mp)}.ml-ic.sp{background:var(--ma);color:var(--mp)}
.ml-hd b{font-size:16px;font-weight:800;display:block;line-height:1.2}.ml-hd small{font-size:12px;color:#8B95A1;font-weight:600}
.ml-now{margin-left:auto;font-size:11px;font-weight:800;color:#fff;background:var(--mp);padding:4px 9px;border-radius:99px}
.ml-items{display:flex;flex-wrap:wrap;gap:6px}
.ml-items span{font-size:14px;font-weight:600;color:#333D4B;background:#F5F6F8;border-radius:10px;padding:7px 11px;line-height:1.25}
.ml-items span.main{background:var(--mp);color:#fff;font-weight:700}
.ml-items span.g{background:transparent;border:1px solid #E5E8EB;color:#6B7684;font-weight:500}
.ml-empty{background:#fff;border-radius:24px;padding:30px 20px;text-align:center;border:1px solid rgba(107,123,92,.06)}
.ml-empty b{display:block;font-size:16px;font-weight:800;margin-top:10px}.ml-empty p{font-size:13px;color:#8B95A1;margin-top:4px;line-height:1.5}
.ml-find{border-radius:24px;padding:20px;background:var(--mt);border:0}
.ml-find .go{margin-top:14px;width:100%;height:48px;border-radius:15px;background:var(--mp);color:#fff;font-size:15px;font-weight:800}
.ml-src{display:flex;align-items:center;gap:6px;font-size:12.5px;color:#6B7684;font-weight:600}
.ml-meal b{font-size:13px}.ml-meal div{font-size:13px;color:#4E5968;line-height:1.6;margin-top:4px}
`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

/* ================= PX 화장품 인기 → 굿맨 제품에 순위 표시 ================= */
const COS = /크림|스네일|블레미쉬|블래미쉬|닥터지|Dr\.G|메디힐|앰플|마스크|선크림|울트라선|토너|플루이드|로션|리들샷|마데카|센텔리안|라운드랩|가히|멀티밤|카라콜|자민경|위네이지|리페어|듀이트리|참존|마유|에스앤피|기프트세트|세럼|패드|클렌|선스틱/, NOTC = /보건용|KF94|케이크|케익/;
const nz = t => String(t || '').toLowerCase().replace(/dr\.?g/g, '닥터지').replace(/블래미쉬/g, '블레미쉬').replace(/^터지/, '닥터지').replace(/_?\d+m+l+.*$/i, '').replace(/[^0-9a-z가-힣]/g, '');
/* PX 월간 TOP10(판매량·판매액)에 든 화장품에 점수 (1위 10점 … 10위 1점 · 최근 2년은 3배) */
window.mndCosRank = function () {
  const P = D().px || {}, ks = Object.keys(P).sort(), from = ks.length ? ks[Math.max(0, ks.length - 24)] : '', S = {};
  ks.forEach(k => { const w = k >= from ? 3 : 1; ['q', 'a'].forEach(t => (P[k][t] || []).slice(0, 10).forEach((n, r) => { if (!COS.test(n) || NOTC.test(n)) return; const z = nz(n); S[z] = (S[z] || 0) + (10 - r) * w; })); });
  return Object.entries(S).sort((a, b) => b[1] - a[1]);
};
/* 굿맨 제품과 이름 맞추기: 브랜드가 같고 제품명 글자쌍이 70% 이상 겹치면 같은 제품 */
const bi = t => { const o = new Set(); for (let i = 0; i < t.length - 1; i++) o.add(t.slice(i, i + 2)); return o; };
window.mndPxRanks = function () {
  if (window._pxRk) return window._pxRk; const out = {}; if (typeof pxI === 'undefined') return out; let rk = 0;
  window.mndCosRank().forEach(([z]) => {
    let best = null, bs = 0; /* 70% 가까이 겹치는 것 중 가장 많이 겹치는 제품 */
    pxI.forEach(x => { const b = nz(x.b); if (!z.includes(b)) return; const n = bi(nz(x.n)); if (!n.size) return; let h = 0; n.forEach(g => { if (z.includes(g)) h++; }); if (out[x.k] || h / n.size < .65) return; if (h > bs) { bs = h; best = x; } });
    if (best) out[best.k] = ++rk;
  });
  return (window._pxRk = out);
};
/* ================= PX 인기 TOP 10 (지금은 숨김 · 순위 계산에만 사용) ================= */
const PX = { m: null, s: 'q', v: 'cos', p: 'all' };
window.mndPxRank = function () {
  const host = $('px-rank'); if (host) host.innerHTML = ''; return;
  const tabs = `<div class="mnd-tabs" style="margin:0 0 12px"><button class="${PX.v === 'cos' ? 'on' : ''}" onclick="mndPxSet(null,null,'cos')">화장품 순위</button><button class="${PX.v === 'all' ? 'on' : ''}" onclick="mndPxSet(null,null,'all')">전체 인기</button></div>`;
  if (PX.v === 'cos') { const C = (D().cos || {})[PX.p] || [], mx = Math.max(1, ...C.map(x => x[1]));
    host.innerHTML = `<div class="mnd-card" style="margin:0 0 12px">${tabs}<div class="mnd-h"><span>PX 화장품 인기 순위</span></div><div class="mnd-s">국방부 PX 인기상품 월간 TOP 10에 오른 화장품을 모아 점수로 매긴 순위예요</div><div class="mnd-chips">${[['1y', '최근 1년'], ['2y', '최근 2년'], ['all', '전체 기간']].map(([k, t]) => `<button class="mnd-chip ${PX.p === k ? 'on' : ''}" onclick="mndPxSet(null,null,null,'${k}')">${t}</button>`).join('')}</div><div>${C.slice(0, 10).map((x, r) => `<div class="mnd-rk ${r < 3 ? 't3' : ''}"><b class="n">${r + 1}</b><div class="nm" style="white-space:normal"><div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${E(x[0])}</div><div style="height:4px;border-radius:2px;background:#F2F4F6;margin-top:5px"><i style="display:block;height:100%;width:${Math.round(x[1] / mx * 100)}%;border-radius:2px;background:linear-gradient(90deg,#F2B8C6,#E86F95)"></i></div></div><span class="ch" style="color:#8B95A1;min-width:60px">TOP10 ${x[3]}회</span></div>`).join('') || '<div class="text-center text-[13px] text-[#8B95A1] py-6">이 기간엔 순위에 오른 화장품이 없어요</div>'}</div></div>`; return; }
  const P = D().px, ks = Object.keys(P).sort(); if (!ks.length) { host.innerHTML = ''; return; }
  if (!PX.m || !P[PX.m]) PX.m = ks[ks.length - 1];
  const i = ks.indexOf(PX.m), prev = i > 0 ? (P[ks[i - 1]] || {})[PX.s] || [] : null, L = (P[PX.m] || {})[PX.s] || [];
  const lbl = k => `${+k.slice(5)}월`, yy = PX.m.slice(0, 4);
  const ch = (n, r) => { if (!prev) return ''; const j = prev.indexOf(n); if (j < 0) return '<span class="ch" style="color:#F04452">NEW</span>'; const d = j - r; return d > 0 ? `<span class="ch" style="color:#F04452">▲${d}</span>` : d < 0 ? `<span class="ch" style="color:#3182F6">▼${-d}</span>` : '<span class="ch" style="color:#B0B8C1">-</span>'; };
  host.innerHTML = `<div class="mnd-card" style="margin:0 0 12px">${tabs}<div class="mnd-h"><span>PX 인기 TOP 10</span><div class="mnd-seg"><button class="${PX.s === 'q' ? 'on' : ''}" onclick="mndPxSet(null,'q')">판매량</button><button class="${PX.s === 'a' ? 'on' : ''}" onclick="mndPxSet(null,'a')">판매액</button></div></div>
   <div class="mnd-s">국방부 공공데이터 · ${yy}년 ${lbl(PX.m)} 전군 PX 기준</div>
   <div class="mnd-chips">${ks.slice(-8).reverse().map(k => `<button class="mnd-chip ${k === PX.m ? 'on' : ''}" onclick="mndPxSet('${k}')">${k.slice(2, 4)}.${lbl(k)}</button>`).join('')}</div>
   <div>${L.map((n, r) => `<div class="mnd-rk ${r < 3 ? 't3' : ''}"><b class="n">${r + 1}</b><span class="nm">${E(n)}</span>${ch(n, r)}</div>`).join('')}</div></div>`;
};
window.mndPxSet = (m, s, v, p) => { if (m) PX.m = m; if (s) PX.s = s; if (v) PX.v = v; if (p) PX.p = p; mndPxRank(); };

/* ================= 혜택: 장병 할인 · TMO · 군병원 ================= */
const MB = { rg: '전체', q: '', lim: 8, tq: '', tlim: 6, near: null };
MB.pg = 0;
const IC = (d) => `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;margin-top:2px">${d}</svg>`;
const PIN = IC('<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>'), CLK = IC('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>');
/* 군인 특별 혜택 카드 하나에서 옆으로 넘기면: 혜택 모음 → 할인 제휴처 → TMO → 국군병원 */
window.mndBenefitsHTML = (first) => { MB.first = first || ''; const T = (MB.first ? ['혜택 모음'] : []).concat(['할인 제휴처', 'TMO', '국군병원'], GK().map(g => g[1]), ['복지포털']); if (MB.pg >= T.length) MB.pg = 0;
  return `<div class="toss-card" style="padding-left:0;padding-right:0"><div class="px-5"><h2 class="text-[18px] font-extrabold mb-1">군인 특별 혜택 (2026)</h2><p class="text-[11px] text-[#8B95A1]">옆으로 넘기면 할인 제휴처 · TMO · 국군병원 · 복지시설이 나와요</p><div class="mnd-tabs" id="mnd-tabs">${T.map((t, i) => `<button class="${i === MB.pg ? 'on' : ''}" onclick="mndPg(${i})">${t}</button>`).join('')}</div></div><div id="mnd-ben" class="mnd-pager" onscroll="mndPgSync(this)">${pages()}</div></div>`; };
const pages = () => (MB.first ? `<div class="mnd-page">${MB.first}</div>` : '') + benInner();
/* 지금 보는 쪽 높이에 맞춰서 짧은 쪽 아래가 비지 않게 */
const fitH = () => { const p = $('mnd-ben'); if (!p) return; const pg = p.children[MB.pg]; if (pg) p.style.height = pg.offsetHeight + 'px'; };
window.mndPg = i => { const p = $('mnd-ben'); if (!p) return; MB.pg = i; document.querySelectorAll('#mnd-tabs button').forEach((b, k) => b.classList.toggle('on', k === i)); fitH(); tabVis(i); p.scrollTo({ left: i * p.clientWidth, behavior: 'smooth' }); };
const tabVis = () => { }; // 탭은 이제 여러 줄로 고정돼서 따로 스크롤할 필요가 없어요
window.mndPgSync = el => { const i = Math.round(el.scrollLeft / Math.max(1, el.clientWidth)); if (i === MB.pg) return; MB.pg = i; document.querySelectorAll('#mnd-tabs button').forEach((b, k) => b.classList.toggle('on', k === i)); fitH(); tabVis(i); };
window.mndFitH = () => { const p = $('mnd-ben'); if (!p) return; p.scrollLeft = MB.pg * p.clientWidth; fitH(); };
function benInner() {
  const today = new Date().toISOString().slice(0, 10);
  const all = D().dc.filter(d => !d[5] || d[5] >= today), rgs = ['전체'].concat([...new Set(all.map(d => d[0]))].sort());
  const q = MB.q.trim().replace(/\s/g, ''), L = all.filter(d => (MB.rg === '전체' || d[0] === MB.rg) && (!q || (d[1] + d[2] + d[3]).replace(/\s/g, '').includes(q)));
  const dc = `<div class="mnd-page"><div class="mnd-h"><span>장병 할인 제휴처</span><span class="text-[12px] text-[#8B95A1] font-bold">${L.length}곳</span></div><div class="mnd-s">국방부 공공데이터 · 현역 장병 · 군 가족 할인 (이용 전 조건 확인)</div>
   <input class="mnd-in" placeholder="호텔, 영화관, 렌터카…" value="${E(MB.q)}" oninput="mndBen('q',this.value)">
   <div class="mnd-chips">${rgs.map(r => `<button class="mnd-chip ${r === MB.rg ? 'on' : ''}" onclick="mndBen('rg','${E(r)}')">${E(r)}</button>`).join('')}</div>
   <div>${L.slice(0, MB.lim).map(d => `<div class="mnd-row"><div class="flex items-start justify-between gap-2"><div class="min-w-0"><div class="text-[11px] font-bold text-[#8B95A1]">${E(d[0])} · ${E(d[2])}</div><div class="text-[15px] font-extrabold leading-snug mt-0.5">${E(d[1])}</div></div>${d[5] ? `<span class="text-[10px] font-bold text-[#F04452] whitespace-nowrap">~${E(d[5].slice(2).replace(/-/g, '.'))}</span>` : ''}</div><div class="text-[13px] text-[#4E5968] mt-1 leading-relaxed">${E(d[3])}</div><div class="flex gap-1.5 mt-2">${tel(d[4])}${d[6] ? `<a class="mnd-tel" target="_blank" rel="noopener" href="${E(d[6])}">복지포털</a>` : ''}</div></div>`).join('') || '<div class="text-center text-[13px] text-[#8B95A1] py-6">조건에 맞는 곳이 없어요</div>'}</div>
   ${L.length > MB.lim ? `<button class="mnd-more" onclick="mndBen('lim',${MB.lim + 10})">더보기 (${L.length - MB.lim}곳)</button>` : ''}</div>`;
  const tq = MB.tq.trim(), T = D().tmo.filter(t => !tq || t[0].includes(tq) || t[4].includes(tq));
  const tmo = `<div class="mnd-page"><div class="mnd-h"><span>TMO 위치 · 운영시간</span><span class="text-[12px] text-[#8B95A1] font-bold">${D().tmo.length}곳</span></div><div class="mnd-s">휴가 · 출장 때 역 · 터미널의 국군 여행장병 안내소</div>
   <input class="mnd-in" placeholder="역 이름으로 찾기 (예: 서울, 동대구)" value="${E(MB.tq)}" oninput="mndBen('tq',this.value)">
   <div class="mt-1">${T.slice(0, tq ? 99 : MB.tlim).map(t => `<div class="mnd-row"><div class="flex items-center justify-between gap-2"><div class="text-[15px] font-extrabold">${E(t[0])} TMO</div>${tel(t[1])}</div><div class="text-[12.5px] text-[#4E5968] mt-1 flex gap-1.5">${PIN}<span>${E(t[4])}</span></div>${t[2] || t[3] ? `<div class="text-[12.5px] text-[#4E5968] mt-0.5 flex gap-1.5">${CLK}<span>${t[2] ? '평일 ' + E(t[2]) : ''}${t[2] && t[3] ? ' · ' : ''}${t[3] ? '주말 ' + E(t[3]) : ''}</span></div>` : ''}${t[5] ? `<div class="text-[12px] text-[#8B95A1] mt-0.5 flex gap-1.5">${t[2] || t[3] ? '<span style="width:14px;flex-shrink:0"></span>' : CLK}<span>${E(t[5])}</span></div>` : ''}</div>`).join('') || '<div class="text-center text-[13px] text-[#8B95A1] py-6">찾는 TMO가 없어요</div>'}</div>
   ${!tq && T.length > MB.tlim ? `<button class="mnd-more" onclick="mndBen('tlim',99)">전체 보기 (${T.length - MB.tlim}곳 더)</button>` : ''}</div>`;
  let H = D().hosp.map(h => ({ h, km: MB.near ? dist(MB.near, [h[3], h[4]]) : null }));
  if (MB.near) H.sort((a, b) => a.km - b.km);
  const hp = `<div class="mnd-page"><div class="mnd-h"><span>국군병원</span><button onclick="mndNear()" class="mnd-tel">${MB.near ? '가까운 순 ✓' : PIN + '<span style="margin-left:4px">가까운 순</span>'}</button></div><div class="mnd-s">국방부 공공데이터 · 대표번호로 진료 예약 · 문의</div>
   <div class="mt-2">${H.map(({ h, km }) => `<div class="mnd-row"><div class="flex items-center justify-between gap-2"><div class="text-[15px] font-extrabold">${E(h[0])}${km != null ? ` <span class="text-[12px] font-bold text-[#3DB37D]">${km < 10 ? km.toFixed(1) : Math.round(km)}km</span>` : ''}</div>${tel(h[2])}</div><div class="text-[12.5px] text-[#4E5968] mt-1 flex gap-1.5">${PIN}<span>${E(h[1])}</span></div><a class="text-[12px] font-bold text-[var(--mil-green,#4E5B3A)] mt-1 inline-block" target="_blank" rel="noopener" href="https://map.kakao.com/link/map/${encodeURIComponent(h[0])},${h[3]},${h[4]}">지도에서 보기 ›</a></div>`).join('')}</div></div>`;
  return dc + tmo + hp + GK().map(g => genPage(g)).join('') + portalPage();
}
/* ================= 복지시설 · 휴양시설 · 체력단련장 · 영외마트 · 기숙사 · 주택 (국방부 공공데이터) =================
   데이터마다 칸 이름이 달라서 이름 · 주소 · 전화 · 좌표 · 시간 칸을 이름 모양으로 찾아요 */
const GEN = [
  ['rest', '휴양시설', '군 복지 휴양시설', '호텔 · 콘도 · 컨벤션 (예약은 복지포털)', '🏨'],
  ['wfac', '복지시설', '국군복지단 복지시설', '전군 복지시설 위치 · 연락처', '🏢'],
  ['gym', '체력단련장', '체력단련장', '군 체력단련장(골프장) 위치 · 연락처', '⛳'],
  ['mart', '영외마트', '영외마트', '영업시간 · 휴무일은 방문 전 꼭 확인', '🛒'],
  ['dorm', '기숙사', '기숙사 모집공고', '국방부 기숙사 모집 공고', '🏠'],
  ['house', '군 주택', '군 특별공급 주택', '군인 특별공급 주택 공고', '🔑']];
const GK = () => GEN.filter(g => GD(g[0]).length);
const gk = (o, re, not) => Object.keys(o).find(k => re.test(k) && !(not && not.test(k)));
function gPick(o) {
  const nm = gk(o, /(fclt|fclty|mart|bldg|hotel|cndo|gym|plc|instl|hous|dorm|bsns|cmpnm|ann|ntc|pbanc|titl|sj).*(nm|name|sj|titl)$|^(nm|name|titl|title|sj)$|nm$/, /rgn|ctpv|sido|sgg|area|cntadr|telno|addr|charg|picnm|mngr/);
  const addr = gk(o, /addr|adres|rdnm|lctn|loc|lc$|plc$|address|juso/, /lat|lng|lot|ltd|lngt|tel/);
  const tel = gk(o, /tel|cntadr|phone|cnct|cntc/);
  const la = gk(o, /^(lat|ltd|la|lttd|ycrd|y)$|lat$|ltd$/), lo = gk(o, /^(lng|lngt|lon|lot|lo|xcrd|x)$|lng$|lngt$|lon$|lot$/);
  const cat = gk(o, /(se|gbn|gubun|clsf|knd|type|ctgry|div)(nm)?$/, /^(nm|name)$/);
  const rg = gk(o, /rgn|ctpv|sido|area|region/);
  const url = gk(o, /hmpg|url|link|site|homepage/);
  const used = new Set([nm, addr, tel, la, lo, cat, rg, url, 'rowno', 'rn', 'no', 'sno', 'seq'].filter(Boolean));
  const etc = Object.keys(o).filter(k => !used.has(k) && !/^(rowno|rn|no|sno|seq|num|idx)$/.test(k) && !/^\d+$/.test(o[k]));
  const lat = la ? parseFloat(o[la]) : NaN, lng = lo ? parseFloat(o[lo]) : NaN;
  return { nm: nm ? o[nm] : (o[Object.keys(o).find(k => !/^\d+$/.test(o[k]))] || ''), addr: addr ? o[addr] : '', tel: tel ? o[tel] : '', cat: cat ? o[cat] : '', rg: rg ? o[rg] : '', url: url ? o[url] : '', ll: lat > 32 && lat < 39.5 && lng > 124 && lng < 132.5 ? [lat, lng] : null, etc: etc.map(k => o[k]).filter(v => v && v.length < 160).slice(0, 4) };
}
MB.g = {};
function genPage(g) {
  const [k, tab, title, sub] = g, st = MB.g[k] || (MB.g[k] = { q: '', lim: 6 });
  const q = st.q.trim().replace(/\s/g, '');
  let L = GD(k).map(o => ({ o, p: gPick(o) })).filter(x => x.p.nm && (!q || Object.values(x.o).join('').replace(/\s/g, '').includes(q)));
  const hasLL = L.some(x => x.p.ll);
  if (MB.near && hasLL) { L.forEach(x => x.km = x.p.ll ? dist(MB.near, x.p.ll) : 1e9); L.sort((a, b) => a.km - b.km); }
  return `<div class="mnd-page"><div class="mnd-h"><span>${E(title)}</span>${hasLL ? `<button onclick="mndNear()" class="mnd-tel">${MB.near ? '가까운 순 ✓' : PIN + '<span style="margin-left:4px">가까운 순</span>'}</button>` : `<span class="text-[12px] text-[#8B95A1] font-bold">${L.length}곳</span>`}</div><div class="mnd-s">국방부 공공데이터 · ${E(sub)}</div>
   <input class="mnd-in" placeholder="이름 · 지역으로 찾기" value="${E(st.q)}" oninput="mndGen('${k}','q',this.value)">
   <div class="mt-1">${L.slice(0, q ? 60 : st.lim).map(({ p, km }) => `<div class="mnd-row"><div class="flex items-start justify-between gap-2"><div class="min-w-0">${p.cat || p.rg ? `<div class="text-[11px] font-bold text-[#8B95A1]">${E([p.rg, p.cat].filter(Boolean).join(' · '))}</div>` : ''}<div class="text-[15px] font-extrabold leading-snug">${E(p.nm)}${km != null && km < 1e8 ? ` <span class="text-[12px] font-bold text-[#3DB37D]">${km < 10 ? km.toFixed(1) : Math.round(km)}km</span>` : ''}</div></div>${tel(p.tel)}</div>${p.addr ? `<div class="text-[12.5px] text-[#4E5968] mt-1 flex gap-1.5">${PIN}<span>${E(p.addr)}</span></div>` : ''}${p.etc.map(v => `<div class="text-[12px] text-[#8B95A1] mt-0.5 leading-relaxed">${E(v)}</div>`).join('')}<div class="flex gap-3 mt-1">${p.ll || p.addr ? `<a class="text-[12px] font-bold text-[var(--mil-green,#4E5B3A)]" target="_blank" rel="noopener" href="${p.ll ? `https://map.kakao.com/link/map/${encodeURIComponent(p.nm)},${p.ll[0]},${p.ll[1]}` : `https://map.kakao.com/link/search/${encodeURIComponent(p.addr)}`}">지도에서 보기 ›</a>` : ''}${/^https?:\/\//.test(p.url) ? `<a class="text-[12px] font-bold text-[#3182F6]" target="_blank" rel="noopener" href="${E(p.url)}">홈페이지 ›</a>` : ''}</div></div>`).join('') || '<div class="text-center text-[13px] text-[#8B95A1] py-6">찾는 곳이 없어요</div>'}</div>
   ${!q && L.length > st.lim ? `<button class="mnd-more" onclick="mndGen('${k}','lim',${st.lim + 10})">더보기 (${L.length - st.lim}곳)</button>` : ''}</div>`;
}
window.mndGen = (k, f, v) => { const st = MB.g[k] || (MB.g[k] = { q: '', lim: 6 }); st[f] = v; if (f === 'q') st.lim = 6; mndBen('_', 0); };
/* 공공데이터에 없는 메뉴는 국군복지포털로 바로 */
function portalPage() {
  const W = 'https://m.welfare.mil.kr/main/index.html';
  /* 깔끔한 선 픽토그램 (이모지 대신) */
  const G = {
    hotel: '<path d="M3 21h18M5 21V5a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v16"/><path d="M9 8h1M14 8h1M9 12h1M14 12h1"/><path d="M10 21v-4h4v4"/>',
    condo: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
    golf: '<path d="M8 20V4l8 3.5L8 11"/><path d="M4 20c2-1.3 5-2 8-2s6 .7 8 2"/>',
    shop: '<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    ring: '<circle cx="12" cy="15" r="6"/><path d="M9.5 5.5L12 3l2.5 2.5L12 9z"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12"/><path d="M12 8c-1.5-3-5-3-5-1s3 1 5 1zM12 8c1.5-3 5-3 5-1s-3 1-5 1z"/>',
    bed: '<path d="M3 19V7M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="11" r="2"/>',
    plane: '<path d="M10.5 13.5L3 11l1.5-1.5 8 .5 4-4a2 2 0 0 1 3 3l-4 4 .5 8L14.5 22 12 14.5l-3 3V20l-1.5 1.5-1-3.5-3.5-1L4.5 15.5H7l3-3"/>',
    cart: '<circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/><path d="M3 4h2l2.4 11h10.8L21 8H6.3"/>',
    ticket: '<path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z"/><path d="M14 7v10" stroke-dasharray="2 2"/>',
    more: '<circle cx="6" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18" cy="12" r="1.3"/><rect x="3" y="5" width="18" height="14" rx="3"/>',
    cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c2 2 10 2 12 0v-5"/><path d="M22 9v5"/>'};
  const ic = d => `<span style="width:36px;height:36px;border-radius:11px;background:var(--mp-soft,#F2F4F6);color:var(--mp,#4E5B3A);display:inline-flex;align-items:center;justify-content:center;flex-shrink:0"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg></span>`;
  const L = [['hotel', '직영 호텔 · 콘도 예약', W], ['condo', '민영 콘도', W], ['golf', '체력단련장 · 제휴 민영 골프장', W], ['shop', '쇼핑타운', W], ['ring', '웨딩 · 연회', W], ['cap', '나라사랑포털 (청년DREAM 국군드림)', 'https://www.narasarang.or.kr']];
  /* 제휴브랜드 할인혜택 : 분류별 바로가기 */
  const B = 'https://www.welfare.mil.kr/kukinfo/board/board.do?forwardName=kukinfo.board.list', BL = [['bed', '숙박', B + '&m_code=1177&be_id=h_package&ct=3&area_cd1='], ['plane', '여행', B + '&be_id=h_package&ssv=bm_title&sm=OR&kw=&ct=5&cateCd1=5&area_cd1='], ['cart', '생활', B + '&be_id=h_package&ssv=bm_title&sm=OR&kw=&ct=1&cateCd1=1&area_cd1='], ['ticket', '여가', B + '&be_id=h_package&ssv=bm_title&sm=OR&kw=&ct=2&cateCd1=2&area_cd1='], ['more', '기타', B + '&be_id=h_package&ssv=bm_title&sm=OR&kw=&ct=4&cateCd1=4&area_cd1=']];
  const icB = d => `<span style="width:52px;height:52px;border-radius:16px;background:var(--mp-soft,#F2F4F6);color:var(--mp,#4E5B3A);display:inline-flex;align-items:center;justify-content:center;flex-shrink:0"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg></span>`;
  const BD = { '숙박': '호텔 · 리조트 · 콘도 할인', '여행': '여행사 · 렌터카 · 항공 할인', '생활': '쇼핑 · 생활용품 · 서비스 할인', '여가': '레저 · 공연 · 체험 할인', '기타': '그 밖의 제휴 할인' };
  const brand = `<div class="mt-2">${BL.map(([i, t, u]) => `<a class="mnd-row flex items-center justify-between gap-2" style="display:flex;text-decoration:none" target="_blank" rel="noopener" href="${u.replace(/&/g, '&amp;')}"><span class="flex items-center gap-3.5 min-w-0">${icB(G[i])}<span class="min-w-0"><span class="block text-[16px] font-extrabold text-[#191F28]">${t}</span><span class="block text-[12px] text-[#8B95A1] mt-0.5">${BD[t]}</span></span></span><span class="text-[#B0B8C1] font-bold">›</span></a>`).join('')}</div>`;
  return `<div class="mnd-page"><div class="mnd-h"><span>제휴브랜드 할인혜택</span></div><div class="mnd-s">국군복지포털 제휴 할인을 분류별로 바로 볼 수 있어요 (군 인증 로그인 필요)</div>${brand}</div>`;
}

function dist(a, b) { const R = 6371, r = x => x * Math.PI / 180, dl = r(b[0] - a[0]), dn = r(b[1] - a[1]); const s = Math.sin(dl / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(s)); }
window.mndBen = (k, v) => { MB[k] = v; if (k === 'rg' || k === 'q') MB.lim = 8; const box = $('mnd-ben'); if (!box) return; const sl = box.scrollLeft; const f = document.activeElement, fi = f && f.classList.contains('mnd-in') ? [...box.querySelectorAll('.mnd-in')].indexOf(f) : -1, pos = f && f.selectionStart; box.innerHTML = pages(); box.scrollLeft = sl; fitH(); if (fi >= 0) { const n = box.querySelectorAll('.mnd-in')[fi]; n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) { } } };
window.mndNear = () => {
  if (MB.near) { MB.near = null; mndBen('near', null); return; }
  const S = typeof S_ === 'function' ? S_() : null;
  if (S && S.unit_lat) { mndBen('near', [S.unit_lat, S.unit_lng]); return; }
  if (!navigator.geolocation) return;
  navigator.geolocation.getCurrentPosition(p => mndBen('near', [p.coords.latitude, p.coords.longitude]), () => { if (typeof zDialog === 'function') zDialog({ title: '위치를 쓸 수 없어요', msg: '자대를 등록하거나 위치 권한을 허용하면 가까운 순으로 보여드려요.', cancel: false }); }, { timeout: 8000 });
};

/* ================= 부대 식단 (국방부 공공데이터) ================= */
const ML = { days: {}, unit: null, units: {}, synced: false };
const GENERIC = /^(밥|쌀밥|백미밥|잡곡밥|현미밥|흑미밥|보리밥|김치|배추김치|깍두기|총각김치|열무김치|우유|흰우유|저지방우유|맛김|조미김|김|요구르트|빵|식빵|잼|딸기잼|케찹|시리얼)$/;
const mealUnit = () => { const S = typeof S_ === 'function' ? S_() : null; return (S && S.meal_unit) || (typeof me !== 'undefined' && me && me.meal_unit) || null; };
const ymdK = d => { const z = new Date(d.getTime() - d.getTimezoneOffset() * 6e4); return z.toISOString().slice(0, 10); };
async function units() { if (Object.keys(ML.units).length) return ML.units; let { data, error } = await sb.from('meal_units').select('code,name,days').eq('active', true); if (error) ({ data } = await sb.from('meal_units').select('code,name').eq('active', true)); /* 식단이 실제로 받아진 부대만 */ (data || []).filter(u => u.days == null || u.days > 0).forEach(u => ML.units[u.code] = u.name); return ML.units; }
function sync() { if (ML.synced) return; ML.synced = true; try { sb.functions.invoke('mnd-meal', { body: { action: 'sync' } }).then(r => { if (r && r.data && r.data.units) { ML.days = {}; if (q('modal-menu').classList.contains('flex')) renderMenu(); } }).catch(() => { }); } catch (e) { } }
async function loadUnit(u, d) {
  const k = u + '|' + d.slice(0, 7); if (ML.days[k]) return ML.days[k];
  const a = new Date(d + 'T00:00:00'); a.setDate(1); a.setMonth(a.getMonth() - 0); const from = ymdK(new Date(a.getFullYear(), a.getMonth(), 1)), to = ymdK(new Date(a.getFullYear(), a.getMonth() + 1, 0));
  const { data } = await sb.from('meal_days').select('d,b,l,n,sp').eq('unit', u).gte('d', from).lte('d', to); const m = {}; (data || []).forEach(r => m[r.d] = r); return (ML.days[k] = m);
}
const items = a => (a || []).map(x => `<span class="inline-block bg-[#F5F6F8] rounded-full px-3 py-1 text-[12px] m-0.5">${E(x)}</span>`).join('');
/* 식단 카드 (홈 카드와 같은 모양) · 지금 끼니는 초록 테두리 · 첫 메인 메뉴는 진하게 · 밥 · 김치 같은 기본 반찬은 옅게 */
const MI = { b: '<path d="M12 3v3M5.6 7.6l2 2M18.4 7.6l-2 2M3 14h3M18 14h3M7 14a5 5 0 0 1 10 0M2 18h20M6 21h12"/>', l: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>', n: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>', sp: '<path d="M12 3l2.4 5 5.4.6-4 3.7 1.1 5.4L12 15l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z"/>' };
const mic = k => `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${MI[k]}</svg>`;
/* 식단표 색상 테마 (길찾기와 같은 4가지) */
const mlPal = () => (window.ZT_PAL || {});
const mlTh = () => { let k = 'army'; try { k = localStorage.getItem('zt_th') || localStorage.getItem('zt_mlth') || 'army'; } catch (e) { } return mlPal()[k] || mlPal().army || { p: '#2B3426', t: '#EEF2E8', s: ['#2B3426', '#6B7B5C', '#E4E8DD'] }; };
window.mlApplyTh = function () {
  const m = document.getElementById('modal-menu'), T = mlTh(); if (!m) return;
  m.style.setProperty('--mp', T.p); m.style.setProperty('--mt', T.t); m.style.setProperty('--ma', T.s[2] || T.t);
  const b = document.getElementById('ml-thb'); if (b) b.innerHTML = T.s.map(c => `<i style="background:${c}"></i>`).join('');
};
window.mlThemePick = function () { if (window.ztThemePick) ztThemePick(); };
window.mealCards = function (r, date, hint) {
  r = r || {}; const has = ['b', 'l', 'n', 'sp'].some(k => (r[k] || []).length);
  if (!has) return `<div class="ml-empty"><span class="ml-ic l" style="margin:0 auto;width:52px;height:52px;border-radius:17px"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 3v8a2 2 0 0 0 2 2v8M7 3v5M11 3v5M17 3c-1.7 0-3 2.2-3 5s1.3 4 3 4v9"/></svg></span><b>이 날 식단이 아직 없어요</b><p>${hint ? E(hint) : '식단이 올라오면 여기에 보여요'}</p></div>`;
  const now = new Date(), h = now.getHours(), cur = date === ymdK(now) ? (h < 9 ? 'b' : h < 14 ? 'l' : h < 20 ? 'n' : '') : '';
  const one = (k, t, sub) => { const v = [...new Set((r[k] || []).map(x => String(x).trim()).filter(Boolean))]; if (!v.length) return ''; let mainDone = false;
    const chips = v.map(x => { const g = GENERIC.test(x.replace(/\s/g, '')); const c = !g && !mainDone && k !== 'sp' ? (mainDone = true, 'main') : g ? 'g' : ''; return { x, c, g }; }).sort((a, b) => a.g - b.g);
    return `<div class="ml-card${cur === k ? ' now' : ''}"><div class="ml-hd"><span class="ml-ic ${k}">${mic(k)}</span><div><b>${t}</b><small>${sub}</small></div>${cur === k ? '<span class="ml-now">지금</span>' : ''}</div><div class="ml-items">${chips.map(o => `<span class="${o.c}">${E(o.x)}</span>`).join('')}</div></div>`; };
  return one('b', '아침', '조식') + one('l', '점심', '중식') + one('n', '저녁', '석식') + one('sp', '특식', '오늘의 특별 메뉴');
};
/* 식단표 화면 위에 덧붙여요 (renderMenu 끝에서 불러요) */
window.mndMenuPatch = async function () {
  try { mlApplyTh(); } catch (e) { }
  sync(); const u = mealUnit(), cards = q('menu-cards'), ub = q('menu-unit'); if (!cards) return;
  if (!u) {
    cards.insertAdjacentHTML('afterbegin', `<div class="ml-find"><div class="flex items-center gap-3"><span class="ml-ic l" style="background:#fff"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11h18a9 9 0 0 1-18 0zM9 3c0 2 2 2 2 4M14 3c0 2 2 2 2 4"/></svg></span><div><div class="text-[16px] font-extrabold">우리 부대 식단표 찾기</div><div class="text-[12.5px] text-[#4E5968] mt-0.5">국방부 공공데이터 · 매일 자동으로 보여드려요</div></div></div><div class="text-[13px] text-[#4E5968] mt-3 leading-relaxed">오늘 먹은 메뉴 몇 개만 고르면 우리 부대를 찾아드려요.</div><button onclick="mealFind()" class="go">식단표 찾기</button></div>`);
    return;
  }
  const date = q('menu-date-input').value, m = await loadUnit(u, date), r = m[date], U = await units();
  ub.innerHTML = `<div class="ml-src">${PIN}<span class="truncate">${E(U[u] || ('제' + u + '부대'))}</span><span style="color:#B0B8C1">·</span><span>국방부 공공데이터</span><button onclick="mealSettings()" class="ml-auto font-bold whitespace-nowrap" style="color:var(--mp)">부대 설정</button></div>`;
  if (!r) { if (!cards.querySelector('.ml-card')) cards.innerHTML = mealCards({}, date, '국방부에 이 날짜 식단이 아직 안 올라왔어요'); return; }
  cards.innerHTML = mealCards(r, date);
};

/* ---------- 식단표 찾기 (오늘 먹은 메뉴로 우리 부대 찾기) ---------- */
const MF = { el: null, steps: [], si: 0, C: [], data: {}, pg: 0 };
const SL = { b: '아침', l: '점심', n: '저녁' };
function slots() {
  const now = new Date(), h = now.getHours(), out = [], seq = ['n', 'l', 'b'];
  let day = new Date(now), start = h < 9 ? 0 : h < 13 ? 2 : h < 18 ? 1 : 0; if (h < 9) day.setDate(day.getDate() - 1);
  for (let k = 0; k < 7; k++) { const i = (start + k) % 3; if (k && i === 0) day = new Date(day.getTime() - 864e5); out.push({ d: ymdK(day), m: seq[i] }); }
  return out;
}
function slotLabel(s) { const t = ymdK(new Date()), y = ymdK(new Date(Date.now() - 864e5)); return (s.d === t ? '오늘 ' : s.d === y ? '어제 ' : `${+s.d.slice(5, 7)}/${+s.d.slice(8)} `) + SL[s.m]; }
window.mealFind = async function () {
  if (!MF.el) { MF.el = document.createElement('div'); MF.el.className = 'mf'; document.body.appendChild(MF.el); }
  MF.el.style.display = 'flex'; MF.el.innerHTML = `<div class="mf-top"><button onclick="mealClose()">${CHEV}</button><b class="text-[17px]">식단표 찾기</b><button onclick="mealList()">${SRCH}</button></div><div class="mf-bar"><i style="width:8%"></i></div><div class="mf-body"><div class="text-center text-[14px] text-[#8B95A1] py-16">전군 식단을 불러오는 중…</div></div>`;
  sync(); MF.steps = slots(); MF.si = 0; MF.pg = 0;
  const ds = [...new Set(MF.steps.map(s => s.d))]; const { data } = await sb.from('meal_days').select('unit,d,b,l,n').in('d', ds); await units();
  MF.data = {}; (data || []).forEach(r => (MF.data[r.unit] ??= {})[r.d] = r);
  MF.C = Object.keys(MF.data);
  if (!MF.C.length) return mfMsg('아직 불러온 식단이 없어요', '국방부 공공데이터를 불러오는 중이에요. 잠시 뒤 다시 시도하거나, 오른쪽 위 🔍로 부대 번호를 직접 골라주세요.');
  mfStep();
};
window.mealClose = () => { if (MF.el) MF.el.style.display = 'none'; };
const CHEV = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#191F28" stroke-width="2.2" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg>', SRCH = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#191F28" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
function mfBody(h, pct) { MF.el.querySelector('.mf-body').outerHTML; MF.el.querySelector('.mf-bar i').style.width = (pct || 8) + '%'; MF.el.querySelector('.mf-body').innerHTML = h; const d = MF.el.querySelector('.mf-dots'); if (d) d.remove(); }
function mfMsg(t, s) { mfBody(`<div class="mf-t">${t}</div><p class="text-[14px] text-[#8B95A1] mt-3 leading-relaxed">${s}</p><button class="mf-ok mt-8" onclick="mealFind()">다시 찾기</button><button class="mf-sub" onclick="mealList()">부대 번호로 고르기</button>`, 100); }
function mfStep() {
  if (MF.C.length === 1) return mfFound(MF.C[0]);
  if (!MF.C.length) return mfMsg('식단표를 찾지 못했어요', '고른 메뉴가 들어간 부대가 없어요. 다시 한번 찾아보거나 부대 번호로 직접 골라주세요.');
  // 이 끼니에 정보가 있는 후보만 쓰고, 다 같거나 흔한 메뉴는 빼요
  while (MF.si < MF.steps.length) { const s = MF.steps[MF.si]; if (MF.C.some(u => ((MF.data[u] || {})[s.d] || {})[s.m] && MF.data[u][s.d][s.m].length)) break; MF.si++; }
  if (MF.si >= MF.steps.length) return mealList(MF.C);
  const s = MF.steps[MF.si], cnt = {};
  MF.C.forEach(u => { const a = ((MF.data[u] || {})[s.d] || {})[s.m] || []; new Set(a).forEach(x => { if (!GENERIC.test(x.replace(/\s/g, ''))) cnt[x] = (cnt[x] || 0) + 1; }); });
  let L = Object.keys(cnt).filter(x => cnt[x] < MF.C.length || MF.C.length === 1).sort((a, b) => cnt[b] - cnt[a] || a.localeCompare(b));
  if (!L.length) { MF.si++; return mfStep(); }
  MF.L = L; MF.pg = 0; mfPaint();
}
function mfPaint() {
  const s = MF.steps[MF.si], per = 14, pages = Math.ceil((MF.L.length + 1) / per), all = MF.L.concat(['__none']), P = all.slice(MF.pg * per, MF.pg * per + per);
  const lab = slotLabel(s).split(' ');
  mfBody(`<div class="mf-t"><em>${E(lab.join(' '))}</em>에 나온 메뉴를 찾아주세요!</div><p class="text-[15px] text-[#8B95A1] mt-3">고르신 메뉴를 기반으로 관련된 식단표를 찾아드릴게요.</p><p class="text-[14px] font-bold text-[#4E5968] mt-2">식단표 후보 수 : ${MF.C.length}개</p><div style="height:1px;background:#EEF0F2;margin:18px -22px 0"></div>
   <div class="mf-grid" id="mf-grid">${P.map(x => x === '__none' ? `<button class="mf-chip" onclick="mfPick(null)">해당 메뉴 없음</button>` : `<button class="mf-chip" data-x="${E(x)}">${E(x)}</button>`).join('')}</div>`, Math.min(92, 10 + MF.si * 14));
  MF.el.querySelectorAll('#mf-grid [data-x]').forEach(b => b.onclick = () => mfPick(b.dataset.x));
  if (pages > 1) { const d = document.createElement('div'); d.className = 'mf-dots'; d.innerHTML = Array.from({ length: pages }, (_, i) => `<i class="${i === MF.pg ? 'on' : ''}" onclick="mfPg(${i})"></i>`).join(''); MF.el.appendChild(d);
    mfSwipe(); }
  if (MF.dir) { const g = MF.el.querySelector('#mf-grid'); if (g) { g.style.transition = 'none'; g.style.transform = `translateX(${MF.dir * 40}px)`; g.style.opacity = '0'; requestAnimationFrame(() => requestAnimationFrame(() => { g.style.transition = 'transform .22s ease, opacity .22s ease'; g.style.transform = ''; g.style.opacity = '1'; })); } MF.dir = 0; }
}
/* 손가락으로 옆으로 밀어서 쪽 넘기기 (왼쪽으로 밀면 다음, 오른쪽으로 밀면 이전) */
function mfSwipe() {
  const b = MF.el.querySelector('.mf-body'); if (!b || b._sw) return; b._sw = 1; b.style.touchAction = 'pan-y';
  let x0 = null, y0 = 0, dx = 0, hz = false, moved = false;
  const pages = () => Math.ceil(((MF.L || []).length + 1) / 14), grid = () => MF.el.querySelector('#mf-grid');
  const start = (x, y) => { if (!grid() || pages() < 2) return; x0 = x; y0 = y; dx = 0; hz = false; moved = false; };
  const move = (x, y, e) => { if (x0 == null) return; dx = x - x0; const dy = y - y0;
    if (!hz && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) hz = true;
    if (hz) { moved = true; if (e && e.cancelable) e.preventDefault(); const g = grid(), edge = (MF.pg === 0 && dx > 0) || (MF.pg >= pages() - 1 && dx < 0);
      if (g) { g.style.transition = 'none'; g.style.transform = `translateX(${edge ? dx * 0.25 : dx}px)`; } } };
  const end = () => { if (x0 == null) return; const g = grid(), n = pages(); x0 = null;
    if (hz && Math.abs(dx) > 45) { const to = MF.pg + (dx < 0 ? 1 : -1); if (to >= 0 && to < n) { MF.dir = dx < 0 ? 1 : -1; mfPg(to); return; } }
    if (g) { g.style.transition = 'transform .2s ease'; g.style.transform = ''; } };
  b.addEventListener('touchstart', e => start(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  b.addEventListener('touchmove', e => move(e.touches[0].clientX, e.touches[0].clientY, e), { passive: false });
  b.addEventListener('touchend', end); b.addEventListener('touchcancel', end);
  // 컴퓨터 마우스로 끌어도 돼요
  b.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') start(e.clientX, e.clientY); });
  b.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') move(e.clientX, e.clientY, e); });
  b.addEventListener('pointerup', e => { if (e.pointerType === 'mouse') end(); });
  // 밀다가 손을 뗀 곳의 메뉴가 눌리지 않게
  b.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
}
window.mfPg = i => { if (i !== MF.pg && !MF.dir) MF.dir = i > MF.pg ? 1 : -1; MF.pg = i; mfPaint(); };
window.mfPick = x => { const s = MF.steps[MF.si]; if (x) MF.C = MF.C.filter(u => ((((MF.data[u] || {})[s.d] || {})[s.m]) || []).includes(x)); MF.si++; mfStep(); };
async function mfFound(u) {
  const t = ymdK(new Date()), r = (MF.data[u] || {})[t];
  mfBody(`<div class="text-center pt-6"><div style="font-size:54px">🍱</div><div class="mf-t mt-3"><em>${E(ML.units[u] || '제' + u + '부대')}</em><br>식단표를 찾았어요!</div><p class="text-[14px] text-[#8B95A1] mt-2">이제 식단표에서 매일 자동으로 보여드려요</p></div>
   ${r ? [['아침', r.b], ['점심', r.l], ['저녁', r.n]].map(([k, v]) => `<div class="ml-meal"><b>오늘 ${k}</b><div>${E((v || []).join(', ') || '-')}</div></div>`).join('') : ''}
   <button class="mf-ok mt-6" onclick="mealSave('${u}')">이 식단표로 할게요</button><button class="mf-sub" onclick="mealFind()">다시 찾기</button>`, 100);
}
window.mealList = async function (only) {
  await units(); const C = Array.isArray(only) ? only : Object.keys(ML.units).sort();
  if (!MF.el) { MF.el = document.createElement('div'); MF.el.className = 'mf'; document.body.appendChild(MF.el); MF.el.innerHTML = `<div class="mf-top"><button onclick="mealClose()">${CHEV}</button><b class="text-[17px]">식단표 찾기</b><span style="width:40px"></span></div><div class="mf-bar"><i></i></div><div class="mf-body"></div>`; }
  MF.el.style.display = 'flex';
  mfBody(`<div class="mf-t">${Array.isArray(only) ? '후보가 몇 개 남았어요.<br>우리 부대를 골라주세요' : '부대 번호로 고르기'}</div><p class="text-[14px] text-[#8B95A1] mt-2">국방부 공공데이터에 식단을 공개한 부대예요</p><input class="mnd-in" placeholder="부대 번호 (예: 6176)" oninput="document.querySelectorAll('.mf-u').forEach(b=>b.style.display=b.dataset.c.includes(this.value.trim())?'':'none')"><div class="mt-3">${C.map(c => `<button class="mf-u w-full flex items-center justify-between py-4 border-b border-[#F2F3F5] text-[15px] font-bold" data-c="${E(c)}" onclick="mfFound('${E(c)}')">${E(ML.units[c] || c)}<span style="color:#B0B8C1">›</span></button>`).join('') || '<div class="text-center text-[13px] text-[#8B95A1] py-10">아직 등록된 부대가 없어요</div>'}</div>`, 100);
};
window.mfFound = mfFound;
/* 식단 설정: 부대 바꾸기 · 번호로 직접 등록 · 부대 삭제 */
window.mealSettings = async function () {
  const u = mealUnit(), U = await units(), nm = u ? (U[u] || ('제' + u + '부대')) : '';
  const ov = document.createElement('div'); ov.className = 'ml-thov'; ov.onclick = e => { if (e.target === ov) ov.remove(); };
  const row = (ic, t, d, f, red) => `<button data-f="${f}" style="display:flex;align-items:center;gap:12px;width:100%;padding:14px 4px;border-bottom:1px solid #F2F4F6;text-align:left"><span style="width:38px;height:38px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:${red ? '#FFEDEB' : 'var(--mt,#EEF2E8)'};color:${red ? '#D63B2F' : 'var(--mp,#2B3426)'};flex-shrink:0">${ic}</span><span style="flex:1"><b style="display:block;font-size:15px;color:${red ? '#D63B2F' : '#191F28'}">${t}</b><span style="font-size:12.5px;color:#8B95A1">${d}</span></span><span style="color:#B0B8C1;font-size:18px">›</span></button>`;
  const sv = p => `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  ov.innerHTML = `<div class="ml-set"><b style="display:block;font-size:18px;font-weight:900;margin-bottom:4px">식단 설정</b><p style="font-size:13px;color:#8B95A1;margin-bottom:6px">${u ? `지금 연결된 부대 · <b style="color:#191F28">${E(nm)}</b>` : '아직 연결된 부대가 없어요'}</p>
    ${row(sv('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>'), u ? '부대 바꾸기' : '메뉴로 부대 찾기', '오늘 먹은 메뉴를 고르면 우리 부대를 찾아줘요', 'find')}
    ${row(sv('<path d="M4 9h16M4 15h16M10 3L8 21M16 3l-2 18"/>'), '부대 번호로 직접 등록', '부대 번호(예: 6176)를 알면 바로 연결해요', 'list')}
    ${u ? row(sv('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>'), '부대 삭제', '연결을 끊고 식단을 직접 적어서 써요', 'del', 1) : ''}</div>`;
  ov.querySelectorAll('[data-f]').forEach(b => b.onclick = async () => { const f = b.dataset.f; ov.remove();
    if (f === 'find') mealFind(); else if (f === 'list') mealList();
    else if (f === 'del') { if (!(await zConfirm(`${nm} 연결을 끊을까요?\n공공데이터 식단 대신 직접 적은 식단이 보여요.`, { ok: '부대 삭제' }))) return; await mealSave(null); } });
  document.body.appendChild(ov);
};
window.mealSave = async function (u) {
  const { error } = await sb.from('profiles').update({ meal_unit: u }).eq('id', me.id);
  if (error) return showAlert('오류', '저장하지 못했어요. 잠시 후 다시 시도해주세요.');
  const had = mealUnit(); me.meal_unit = u; const S = typeof S_ === 'function' ? S_() : null; if (S && S.id === me.id) S.meal_unit = u;
  try { mealClose(); } catch (e) { } if (typeof zpToast === 'function') zpToast(u ? '우리 부대 식단표를 연결했어요' : '부대 연결을 끊었어요'); if (q('modal-menu').classList.contains('flex')) renderMenu(); else openMenu(); try { await mealTray(); } catch (e) { }
  /* 처음 부대를 고르면 표시 방식을 애니메이션과 함께 물어봐요 */
  if (u && !had && !mvSaved()) setTimeout(() => mtViewPick(true), 450);
};

/* ---------- 관리자: 내려받은 공공데이터 식단 파일(CSV) 한꺼번에 올리기 ---------- */
window.mealAdminImport = async function (inp) {
  const files = [...inp.files]; inp.value = ''; if (!files.length) return; let ok = 0, bad = [];
  for (const f of files) {
    const m = /KIDA/i.test(f.name) ? [0, 'KIDA'] : /훈련소/.test(f.name) ? [0, 'ATC'] : (f.name.match(/(\d{3,5})\s*부대/) || f.name.match(/(\d{4})/)); if (!m) { bad.push(f.name); continue; } const code = m[1];
    const buf = await f.arrayBuffer(); let t = new TextDecoder('utf-8').decode(buf); if (t.includes('�')) { try { t = new TextDecoder('euc-kr').decode(buf); } catch (e) { } }
    let rows; t = t.replace(/^﻿/, '');
    if (/\.json$/i.test(f.name) || /^\s*[\[{]/.test(t)) { /* 공공데이터 포털에서 받은 JSON: 안에 있는 표(객체 배열)를 찾아요 */
      let J; try { J = JSON.parse(t); } catch (e) { bad.push(f.name); continue; }
      const find = v => Array.isArray(v) ? (v.length && typeof v[0] === 'object' && !Array.isArray(v[0]) ? v : null) : v && typeof v === 'object' ? Object.values(v).map(find).find(Boolean) : null;
      const A = find(J); if (!A) { bad.push(f.name); continue; } const H = Object.keys(A[0]); rows = [H].concat(A.map(o => H.map(h => o[h] == null ? '' : String(o[h]))));
    } else rows = parseCSV(t);
    if (rows.length < 2) { bad.push(f.name); continue; }
    const H = rows[0].map(x => x.trim()), ix = k => H.findIndex(h => h.includes(k) && !/열량|칼로리|kcal/i.test(h)), di = H.findIndex(h => /날짜|일자|dates/i.test(h)), ix2 = (a, b) => { const i = ix(a); return i >= 0 ? i : H.findIndex(h => h.toLowerCase() === b); }, bi = ix2('조식', 'brst'), li = ix2('중식', 'lunc'), ni = ix2('석식', 'dinr'), si = ix2('특식', 'adspcfd');
    if (di < 0) { bad.push(f.name); continue; }
    const cl = v => (v || '').replace(/\([0-9.,\s]*\)/g, '').trim(), days = {}; let cur = null;
    rows.slice(1).forEach(r => { const mm = (r[di] || '').match(/(\d{4})\D?(\d{1,2})\D?(\d{1,2})/); if (mm) cur = `${mm[1]}-${mm[2].padStart(2, '0')}-${mm[3].padStart(2, '0')}`; if (!cur) return;
      const D0 = days[cur] ??= { unit: code, d: cur, b: [], l: [], n: [], sp: [] }; [[bi, 'b'], [li, 'l'], [ni, 'n'], [si, 'sp']].forEach(([i, k]) => { if (i < 0) return; String(r[i] || '').split(/\s*[,\n\/]\s*/).map(cl).filter(Boolean).forEach(x => { if (!D0[k].includes(x)) D0[k].push(x); }); }); });
    const out = Object.values(days); if (!out.length) { bad.push(f.name); continue; }
    await sb.from('meal_units').upsert({ code, name: ({ KIDA: '국방대학교 (KIDA)', ATC: '육군훈련소' })[code] || '제' + code + '부대', active: true, days: out.length });
    for (let i = 0; i < out.length; i += 300) { const { error } = await sb.from('meal_days').upsert(out.slice(i, i + 300)); if (error) { bad.push(f.name + ' (' + error.message + ')'); break; } }
    ok++;
  }
  ML.days = {}; ML.units = {}; showAlert('식단 파일 올리기', `${ok}개 부대 식단을 올렸어요.${bad.length ? '<br><br>못 읽은 파일: ' + bad.map(E).join(', ') : ''}`);
};
/* ================= 홈 · 오늘의 급식판 (식판 칸마다 메뉴 이름) ================= */
(function () {
  const st = document.createElement('style');
  st.textContent = `#menu-btn-row{position:relative;z-index:6}#menu-btn-row.hidden{display:none}#menu-btn-row.mv-tray{height:1px;margin-top:50px!important;margin-bottom:-1px;pointer-events:none}#menu-btn-row.mv-tray #meal-tray{position:absolute;right:-8px;top:-15px;width:120px;contain:layout;cursor:pointer;pointer-events:auto;transform:rotate(40deg);transform-origin:50% 50%}#menu-btn-row.mv-tray:not(.hidden)+#zp-mil-wx{margin-top:0!important}#menu-btn-row.mv-tray:not(.hidden)+#zp-mil-wx .zp-wx{padding-right:120px}#menu-btn-row.mv-btn{display:flex;justify-content:flex-end;margin-bottom:-8px}#menu-btn-row.mv-btn.hidden{display:none}.mt-btn{font-size:12px;font-weight:700;background:#fff;border:1px solid #E5E8EB;border-radius:999px;padding:6px 14px;box-shadow:0 1px 2px rgba(0,0,0,.05)}.mt-bar{display:flex;align-items:center;gap:8px;width:100%;height:30px;padding:0 6px 0 5px;background:#fff;border:1px solid #EEF0F2;border-radius:15px;cursor:pointer;overflow:hidden;box-sizing:border-box}.mt-bar .ch{flex:none;height:20px;padding:0 8px;border-radius:10px;background:#191F28;color:#fff;font-size:11px;font-weight:800;display:flex;align-items:center}.mt-bar .ls{flex:1;min-width:0;white-space:nowrap;overflow-x:auto;scrollbar-width:none;font-size:12.5px;font-weight:700;color:#333D4B;letter-spacing:-.3px;-webkit-mask-image:linear-gradient(90deg,#000 88%,transparent);mask-image:linear-gradient(90deg,#000 88%,transparent)}.mt-bar .ls::-webkit-scrollbar{display:none}.mt-bar .ls i{font-style:normal;color:#C4CAD1;margin:0 5px}.mt-bar .ar{flex:none;color:#B0B8C1;font-size:13px;font-weight:800;padding-right:4px}.mv-pick{display:flex;flex-direction:column;gap:10px}.mv-opt{display:block;width:100%;text-align:left;border:2px solid #EEF0F2;border-radius:18px;padding:10px 12px 12px;background:#fff}.mv-opt.on{border-color:#191F28}.mv-opt b{font-size:14px;font-weight:800;color:#191F28}.mv-opt small{display:block;font-size:11.5px;color:#8B95A1;margin:1px 0 8px}.mv-fs{position:fixed;inset:0;z-index:9999;background:#fff;display:flex;flex-direction:column;transform:translateY(100%);transition:transform .26s ease}.mv-fs.in{transform:none}.mv-hd{display:flex;align-items:center;justify-content:space-between;padding:calc(env(safe-area-inset-top) + 10px) 16px 10px}.mv-hd b{font-size:17px;font-weight:800;color:#191F28}.mv-hd span{width:40px}.mv-x{width:40px;height:40px;border-radius:50%;background:#F5F6F8;border:0;font-size:22px;font-weight:700;color:#191F28}.mv-bd{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:8px 20px 16px}.mv-ft{padding:10px 20px calc(env(safe-area-inset-bottom) + 14px);border-top:1px solid #F2F3F5}.mv-ok{width:100%;height:52px;border-radius:16px;border:0;background:#191F28;color:#fff;font-size:16px;font-weight:800}.mv-intro{text-align:center;margin:-2px 0 12px}.mv-intro span{display:block;font-size:12.5px;color:#8B95A1;font-weight:700;opacity:0;animation:mvUp .45s .05s ease-out forwards}.mv-intro b{display:block;font-size:18px;font-weight:900;color:#191F28;margin-top:3px;opacity:0;animation:mvPop .55s .35s cubic-bezier(.2,1.4,.4,1) forwards}.mv-pick.anim .mv-opt{opacity:0;animation:mvUp .5s ease-out forwards}.mv-pick.anim .mv-opt:nth-child(1){animation-delay:.75s}.mv-pick.anim .mv-opt:nth-child(2){animation-delay:.95s}.mv-pick.anim .mv-opt:nth-child(3){animation-delay:1.15s}.mv-pick.anim .mv-opt:nth-child(1) .mt-tray{opacity:0;animation:mvDrop .7s 1.05s cubic-bezier(.2,1.3,.4,1) forwards}.mv-pick.anim .mv-opt:nth-child(2) .mt-bar{opacity:0;animation:mvSlide .6s 1.25s ease-out forwards}.mv-pick.anim .mv-opt:nth-child(3) .mt-btn{display:inline-block;opacity:0;animation:mvPop .5s 1.45s cubic-bezier(.2,1.6,.4,1) forwards}@keyframes mvUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}@keyframes mvPop{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}@keyframes mvDrop{from{opacity:0;transform:translate(30px,-40px) rotate(-30deg) scale(.7)}to{opacity:1;transform:none}}@keyframes mvSlide{from{opacity:0;transform:translateX(-40px)}to{opacity:1;transform:none}}.mv-pv{position:relative;background:#F5F6F8;border-radius:12px;padding:10px;overflow:hidden}.mv-wx{height:34px;border-radius:12px;background:#fff;border:1px solid #EEF0F2;display:flex;align-items:center;padding:0 10px;font-size:11px;font-weight:700;color:#8B95A1}
.mt-wrap{background:#fff;border-radius:24px;padding:14px 14px 12px;box-shadow:0 1px 3px rgba(0,0,0,.04)}
.mt-hd{display:flex;align-items:center;gap:6px;margin-bottom:8px}
.mt-hd b{font-size:15px;font-weight:800;color:#191F28}.mt-hd small{font-size:11.5px;color:#8B95A1;font-weight:600}
.mt-tabs{margin-left:auto;display:flex;gap:4px}.mt-tabs button{border:0;height:28px;padding:0 10px;border-radius:999px;font-size:12px;font-weight:800;color:#6B7684;background:#F2F4F6}
.mt-tabs button.on{background:#191F28;color:#fff}
.mt-tray{position:relative;width:100%;aspect-ratio:1920/1260;transform:translateZ(0);contain:layout paint;isolation:isolate}.mt-tray>img{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;-webkit-user-drag:none;user-select:none}
.mt-c{position:absolute;display:flex;align-items:center;justify-content:center;text-align:center;padding:0;overflow:visible}
.mt-c span{font-weight:900;font-family:inherit;color:#1A1F27;line-height:1.08;word-break:keep-all;overflow-wrap:anywhere;letter-spacing:-.6px;
  text-shadow:0 0 3px #fff,0 0 3px #fff,0 0 6px rgba(255,255,255,.9);display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}
.mt-c.dim span{color:#6B7684;font-weight:700}
.mt-ft{display:flex;align-items:center;justify-content:space-between;margin-top:6px;font-size:11.5px;color:#8B95A1;font-weight:600}
.mt-ft button{border:0;background:none;font-weight:800;color:#4E5968}`;
  document.head.appendChild(st);
})();
/* 식판 칸 위치 (사진 기준 %) : 반찬 4칸 · 작은 원(김치) · 긴 칸(후식) · 밥 · 국 */
const MT_POS = {
  s1: [8, 6.5, 17.5, 31.5], s2: [27.5, 6.5, 15.4, 30.5], s3: [44.9, 6.5, 15.4, 30.5], s4: [62, 6.5, 17.6, 31.5],
  k: [81.4, 6.8, 9.4, 12.6], d: [82, 22.5, 10.8, 71.5], r: [6.4, 42.5, 40.4, 52], g: [50.6, 45.5, 31.2, 47] };
const MT_RE = { r: /(밥|죽|볶음밥|비빔밥|덮밥|국수|면|라면|우동|짜장|짬뽕|파스타|스파게티|버거|샌드위치|토스트|빵|떡국|만두국|김밥|카레라이스|오므라이스)$/, g: /(국|탕|찌개|스프|수프|전골|국밥|미역|육개장|곰탕)$/, k: /(김치|깍두기|겉절이|단무지|피클|섞박지|무생채)$/, d: /(우유|요구르트|요거트|주스|쥬스|음료|과일|사과|배|귤|오렌지|바나나|포도|딸기|수박|참외|키위|아이스크림|케이크|빵|쿠키|떡|푸딩|젤리|에이드|두유|식혜|감|파인애플|토마토)$/ };
let mtMeal = null, mtDate = null;
const MT_DRINK = /(주스|쥬스|음료|에이드|우유|두유|요구르트|요거트|요플레|식혜|스무디|쿨피스|사이다|콜라|이온음료|두유|라떼|코코아|커피|녹차|매실차|유자차|보리차)$/;
const MT_CEREAL = /(시리얼|씨리얼|콘푸레이크|콘프레이크|콘후레이크|후레이크|플레이크|그래놀라|첵스|코코볼|오곡링|콘푸로스트|아몬드후레이크)/;
function mtPick(list) {
  const v = [...new Set((list || []).map(x => String(x).replace(/\([^)]*\)/g, '').trim()).filter(Boolean))], o = { r: [], g: [], k: [], d: [], c: [], s: [], w: [] };
  /* 시리얼은 국 대신 나오니까 국 칸에 먼저 */
  v.filter(x => MT_CEREAL.test(x.replace(/\s/g, ''))).forEach(x => o.g.length ? o.s.push(x) : o.g.push(x));
  v.filter(x => !MT_CEREAL.test(x.replace(/\s/g, ''))).forEach(x => { const t = x.replace(/\s/g, '');
    if (!o.r.length && MT_RE.r.test(t) && !/빵$/.test(t)) o.r.push(x); else if (!o.g.length && MT_RE.g.test(t)) o.g.push(x);
    else if (MT_RE.k.test(t)) o.k.push(x); else if (/(소스|케찹|케첩|잼|드레싱|초장|쌈장|양념장|간장|마요네즈)$/.test(t)) o.c.push(x);
    else if (MT_DRINK.test(t)) o.w.push(x); else if (MT_RE.d.test(t)) o.d.push(x); else o.s.push(x); });
  if (!o.r.length && o.d.some(x => /빵|떡$/.test(x))) o.r.push(o.d.splice(o.d.findIndex(x => /빵|떡$/.test(x)), 1)[0]);
  /* 반찬 4칸 → 남는 칸에 김치 → 주스·우유 같은 음료 · 작은 원은 소스(없으면 남은 김치) · 긴 칸은 후식(+남은 음료) */
  const side = o.s.slice(); while (side.length < 4 && o.k.length) side.push(o.k.shift()); while (side.length < 4 && o.w.length) side.push(o.w.shift());
  if (side.length > 4) side.splice(3, side.length, side.slice(3).join(' · '));
  const circ = o.c.concat(o.k), dz = o.d.concat(o.w);
  return { r: o.r[0] || '', g: o.g[0] || '', k: circ.join(' · '), d: dz.join(' · '), s1: side[0] || '', s2: side[1] || '', s3: side[2] || '', s4: side[3] || '' };
}
/* 칸 크기에 맞춰 글자 크기 · 줄 수를 골라요 (가장 크게 보이는 쪽) */
function mtFit(txt, W, H, max, vert, maxL = 3) {
  const n = Math.max(1, [...txt.replace(/\s/g, '')].length); let best = { fs: 0, L: 1 };
  if (vert) [W, H] = [H, W];
  for (let L = 1; L <= maxL; L++) { const per = Math.ceil(n / L), last = n - per * (L - 1); if (L > 1 && (last < 2 || last < per - 1)) continue;
    const fs = Math.min(max, (W * 1.04) / per, (H * 0.98) / (L * 1.08)); if (L === 1 || fs > best.fs * 1.15) best = { fs, L }; }
  return best;
}
function mtCell(key, txt, TW, fix) {
  const p = MT_POS[key], W = TW * p[2] / 100, H = TW * (1260 / 1920) * p[3] / 100, big = key === 'r' || key === 'g', vert = key === 'd' && [...txt].length <= 9;
  let f = mtFit(txt || '', W, H, big ? 22 : 15, vert);
  if (fix) { const n = Math.max(1, [...(txt || '').replace(/\s/g, '')].length); let L = 1; while (L < 3 && Math.ceil(n / L) * fix > W * 1.4 * 1.04) L++; f = { fs: fix, L }; }
  /* 띄어쓰기 없는 긴 이름은 줄마다 글자 수를 고르게 나눠요 (계란후라/이 → 계란후/라이) */
  let html = E(txt); if (txt && f.L > 1 && !/·/.test(txt)) { const c = [...txt.replace(/\s/g, '')], per = Math.ceil(c.length / f.L), out = []; for (let i = 0; i < c.length; i += per) out.push(E(c.slice(i, i + per).join(''))); html = out.join('<br>'); }
  return `<div class="mt-c${txt ? '' : ' dim'}" style="left:${p[0]}%;top:${p[1]}%;width:${p[2]}%;height:${p[3]}%"><span style="font-size:${f.fs.toFixed(1)}px;${/·/.test(txt || '') ? '-webkit-line-clamp:' + f.L : 'display:block;white-space:nowrap'}${vert ? ';writing-mode:vertical-rl;letter-spacing:1px' : ''}">${html}</span></div>`;
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) try { mealTray(); } catch (e) { } });
window.mtSet = (m) => { mtMeal = m; mealTray(); };
/* ----- 홈 식단 표시 방식 : 식판(tray) · 한 줄 식단표(bar) · 식단표 버튼(btn) ----- */
const MV_KEY = 'zt_meal_view', MV_NAME = { tray: '급식판', bar: '한 줄 식단표', btn: '식단표 버튼' };
/* 고른 적 없으면 : 부대 식단표를 연결했으면 급식판, 아직이면 식단표 버튼만 */
const mvSaved = () => { try { const v = localStorage.getItem(MV_KEY); return MV_NAME[v] ? v : ''; } catch (e) { return ''; } };
const mvGet = () => mvSaved() || (mealUnit() ? 'tray' : 'btn');
window.mtViewName = () => MV_NAME[mvGet()];
let mtLast = { P: null, has: 0, m: 'l', u: '' };
const MT_ML = { b: '아침', l: '점심', n: '저녁' };
function mtTrayHTML(P, has, TW, noUnit) {
  let cells;
  if (noUnit) cells = mtCell('r', '부대 고르기', TW);
  else if (!has) cells = mtCell('r', '식단 없음', TW);
  else {
    /* 반찬 4칸은 글자 크기를 똑같이 맞춰요 */
    const sk = ['s1', 's2', 's3', 's4'], SW = (k) => TW * MT_POS[k][2] / 100 * 1.4, SH = (k) => TW * (1260 / 1920) * MT_POS[k][3] / 100 * 1.25;
    const fx = Math.max(7.5, Math.min(14, ...sk.filter(k => P[k]).map(k => mtFit(P[k], SW(k), SH(k), 14, false, 3).fs)));
    cells = sk.map(k => mtCell(k, P[k], TW, fx)).join('') + ['k', 'd', 'r', 'g'].map(k => mtCell(k, P[k], TW)).join('');
  }
  return `<div class="mt-tray"><img src="meal_tray.webp?v=2" alt="" decoding="async">${cells}</div>`;
}
function mtBarHTML(list, m, noUnit) {
  const items = (list || []).map(x => String(x).replace(/\([^)]*\)/g, '').trim()).filter(Boolean);
  const txt = noUnit ? '<span style="color:#8B95A1">부대를 고르면 오늘 메뉴가 여기에 떠요</span>' : items.length ? items.map(E).join('<i>·</i>') : '<span style="color:#8B95A1">아직 식단이 없어요</span>';
  return `<div class="mt-bar"><span class="ch">${MT_ML[m]}</span><span class="ls">${txt}</span><span class="ar">›</span></div>`;
}
function mtPlace(row, mode) {
  const wx = document.getElementById('zp-mil-wx');
  row.classList.toggle('mv-tray', mode === 'tray'); row.classList.toggle('mv-bar', mode === 'bar'); row.classList.toggle('mv-btn', mode === 'btn');
  if (!wx || wx.parentNode !== row.parentNode) return;
  if (row.nextElementSibling !== wx) wx.before(row);
}
window.mealTray = async function () {
  const box = document.getElementById('meal-tray'), row = document.getElementById('menu-btn-row'); if (!box || !row) return;
  const mode = mvGet(); mtPlace(row, mode);
  if (!row._mo && row.parentNode) { row._mo = new MutationObserver(() => mtPlace(row, mvGet())); row._mo.observe(row.parentNode, { childList: true }); }
  const now = new Date(), h = now.getHours(); let date = ymdK(now), auto = h < 9 ? 'b' : h < 14 ? 'l' : h < 20 ? 'n' : 'b';
  if (h >= 20) { const t = new Date(now); t.setDate(t.getDate() + 1); date = ymdK(t); }
  const m = mtMeal || auto, u = mealUnit();
  box.onclick = () => openMenu();
  /* 내용이 같으면 다시 그리지 않아요 (깜빡임 방지) */
  const draw = (html) => { if (box._sig === html) return; box._sig = html; box.innerHTML = html; };
  if (mode === 'btn') return draw('<button class="mt-btn">🍚 식단표</button>');
  let list = [];
  if (u) { try { await units(); } catch (e) { } try { const M = await loadUnit(u, date); list = (M[date] || {})[m] || []; } catch (e) { } }
  const P = mtPick(list), has = list.length; mtLast = { P, has, m, u, list };
  if (mode === 'bar') return draw(mtBarHTML(list, m, !u));
  const TW = box.offsetWidth || 120;
  draw(mtTrayHTML(P, has, TW, !u));
};
/* 설정 › 식단표 표시 : 미리보기를 보고 골라요 */
window.mtViewPick = async function (intro) {
  let v = mvGet(); const L = mtLast, P = L.P || mtPick([]), noU = !L.u;
  const pv = {
    tray: `<div class="mv-pv" style="height:112px"><div class="mv-wx" style="position:absolute;left:10px;right:10px;top:52px">☀ 1° 자대 · 맑음</div><div style="position:absolute;right:4px;top:22px;width:110px;transform:rotate(40deg)">${mtTrayHTML(P, L.has, 110, noU)}</div></div>`,
    bar: `<div class="mv-pv">${mtBarHTML(L.list, L.m || 'l', noU)}<div class="mv-wx" style="margin-top:8px">☀ 1° 자대 · 맑음</div></div>`,
    btn: `<div class="mv-pv"><div style="display:flex;justify-content:flex-end;margin-bottom:8px"><span class="mt-btn">🍚 식단표</span></div><div class="mv-wx">☀ 1° 자대 · 맑음</div></div>` };
  const D = { tray: '식판 칸마다 오늘 메뉴가 들어가요', bar: '날씨 칸 위에 메뉴를 가로 한 줄로 보여줘요', btn: '날씨 칸 오른쪽 위에 버튼만 두고 눌러서 봐요' };
  const html = (intro ? `<div class="mv-intro"><span>우리 부대 식단표를 연결했어요 🍚</span><b>식단표는 어떻게 표시할까요?</b></div>` : '') + `<div class="mv-pick${intro ? ' anim' : ''}">${['tray', 'bar', 'btn'].map(k => `<button type="button" data-k="${k}" class="mv-opt ${v === k ? 'on' : ''}"><b>${MV_NAME[k]}</b><small>${D[k]}</small>${pv[k]}</button>`).join('')}</div>`;
  /* 전체 화면으로 열어요 */
  const fs = document.createElement('div'); fs.className = 'mv-fs';
  fs.innerHTML = `<div class="mv-hd"><button type="button" class="mv-x" aria-label="닫기">‹</button><b>${intro ? '거의 다 됐어요' : '식단표 표시'}</b><span></span></div><div class="mv-bd">${html}</div><div class="mv-ft"><button type="button" class="mv-ok">${intro ? '이걸로 할게요' : '저장'}</button></div>`;
  document.body.appendChild(fs); requestAnimationFrame(() => fs.classList.add('in'));
  fs.querySelectorAll('.mv-opt').forEach(b => b.onclick = () => { v = b.dataset.k; fs.querySelectorAll('.mv-opt').forEach(x => x.classList.toggle('on', x === b)); });
  const p = new Promise(res => { fs.querySelector('.mv-x').onclick = () => res(false); fs.querySelector('.mv-ok').onclick = () => res(true); });
  p.then(() => { fs.classList.remove('in'); setTimeout(() => fs.remove(), 260); });
  const ok = await p; if (!ok && !intro) return;
  try { localStorage.setItem(MV_KEY, v); } catch (e) { }
  if (intro && typeof zpToast === 'function') zpToast(MV_NAME[v] + '(으)로 보여줄게요');
  const box = document.getElementById('meal-tray'); if (box) box._sig = '';
  await mealTray(); if (typeof renderSetRows === 'function') renderSetRows();
};

})();

/* ================= 국방부 공공데이터 자동 최신화 ================= */
(function () {
  const go = async () => {
    if (typeof sb === 'undefined' || !sb || typeof me === 'undefined' || !me || !me.id) return setTimeout(go, 1500);
    try {
      const { data } = await sb.from('mnd_cache').select('kind,data,at');
      let ch = false; (data || []).forEach(r => { if (r.data && (Array.isArray(r.data) ? r.data.length : Object.keys(r.data).length)) { window.MND[r.kind] = r.data; ch = true; } });
      if (ch) { window._pxRk = null; try { if (typeof renderPX === 'function' && !document.getElementById('tab-goodman').classList.contains('hidden')) renderPX(); } catch (e) { } try { mndBen('lim', 8); } catch (e) { } }
      sb.functions.invoke('mnd-meal', { body: { action: 'data' } }).catch(() => { });
    } catch (e) { }
  };
  setTimeout(go, 2500);
})();
/* 관리자: 공공데이터 서비스 이름 적기 */
window.mndAdminSrc = async function () {
  const { data } = await sb.from('mnd_sources').select('kind,svc,label').order('kind');
  const L = data || [];
  const html = `<div class="text-left text-[12px] text-[#4E5968] leading-relaxed mb-2">국방부 공공데이터 포털에서 각 데이터의 <b>Open API 서비스 이름</b>(예: DS_TB_…)을 적어 주세요. 하루 한 번 자동으로 최신 자료로 바뀌어요.</div>${L.map(r => `<label class="block text-left text-[12px] font-bold mt-2">${E(r.label || r.kind)}</label><input data-k="${r.kind}" class="inp mt-1 mnd-src" placeholder="서비스 이름" value="${E(r.svc || '')}" autocapitalize="characters">`).join('')}`;
  if (!(await zDialog({ title: '공공데이터 자동 최신화', html, ok: '저장하고 지금 불러오기' }))) return;
  for (const i of document.querySelectorAll('.mnd-src')) { const v = i.value.trim(); await sb.from('mnd_sources').update({ svc: v || null }).eq('kind', i.dataset.k); }
  const r = await sb.functions.invoke('mnd-meal', { body: { action: 'data', force: true } });
  const d = r && r.data && r.data.data; showAlert('불러오기 결과', d ? Object.entries(d).map(([k, v]) => `${E(k)} : ${E(String(v))}`).join('<br>') || '서비스 이름을 먼저 적어주세요' : '함수를 부르지 못했어요. mnd-meal 함수를 다시 배포했는지 확인해주세요.');
};

