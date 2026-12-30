/* =====================================================================
   memory.js — 휴가 · 외박 · 외출 "추억"
   · 셋로그처럼 : 그 순간 사진 + 찍은 시간 + 한 줄 → 시간 순 카드
   · 연인과 함께 : 서로 연결된 연인은 같은 날 추억을 같이 보고, 같이 올려요
   · 브이로그 : 하루 사진을 시간 순으로 이어 붙인 짧은 영상 (같은 시간대 두 사람은 위아래 분할)
   · 네컷 : 사진 4장으로 만드는 네컷 사진
   · 홈 : 휴가/외박/외출 날에만 날씨 칸 왼쪽 위에 '추억 남기기'
   · 캘린더 : 뒤로 버튼 옆 '추억' → 날짜별 / 달력
   · 저장 : Supabase memories 테이블 + memories 비공개 버킷 (schema_plus43.sql)
   ===================================================================== */
(function () {
  'use strict';
  const BK = 'memories', NEED = 'schema_plus43.sql', KO = '일월화수목금토';
  const VKX = { vacation: { n: '휴가', c: '#6B7B5C' }, stay: { n: '외박', c: '#5B8A99' }, out: { n: '외출', c: '#C99A4B' } };
  const FF = 'Pretendard, -apple-system, "Apple SD Gothic Neo", "Noto Sans KR", "Noto Sans CJK KR", sans-serif';
  const M = { list: null, loading: null, url: {}, blob: {}, view: 'list', pill: null };
  const pad = n => String(n).padStart(2, '0');
  const ymdL = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const pdL = s => { const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
  const hm = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const toast = m => { try { if (typeof zpToast === 'function') zpToast(m); else if (typeof showAlert === 'function') showAlert('알림', E(m)); } catch (e) { } };
  const alertX = (t, h) => { try { if (typeof showAlert === 'function') showAlert(t, h); else alert(t); } catch (e) { } };
  const ME = () => (typeof me !== 'undefined' && me) ? me : null;
  const PT = () => (typeof partner !== 'undefined' && partner) ? partner : null;
  const notReady = e => !!e && /memories|schema cache|PGRST205|42P01|bucket not found|does not exist/i.test(`${e.message || ''} ${e.code || ''} ${e.error || ''} ${e.statusCode || ''}`);
  const needHTML = () => `추억을 저장하려면 Supabase SQL Editor에서<br><span style="font-weight:800;color:#191F28">${NEED}</span> 파일을 한 번 실행해 주세요.`;
  const errHTML = e => notReady(e) ? needHTML() : E((e && (e.message || e.error)) || e || '알 수 없는 오류');

  /* ---------- 휴가 · 외박 · 외출 ---------- */
  function sid() { try { const S = typeof S_ === 'function' ? S_() : null; if (S) return S.id; } catch (e) { } const m = ME(); return m && m.id; }
  function vacOn(day) {
    try {
      if (typeof vacs === 'undefined' || !Array.isArray(vacs)) return null; const s = sid();
      return vacs.filter(v => (!v.created_by || v.created_by === s) && v.start_date <= day && v.end_date >= day).sort((a, b) => (a.start_date < b.start_date ? 1 : -1))[0] || null;
    } catch (e) { return null; }
  }
  const kindOf = v => (v && VKX[v.kind]) ? v.kind : 'vacation';
  function vacLabel(v, day) {
    if (!v) return '그날의 추억'; const k = kindOf(v), t = (v.title || VKX[k].n).trim();
    if (k === 'out' || v.start_date === v.end_date) return t;
    return `${t} ${Math.round((pdL(day) - pdL(v.start_date)) / 864e5) + 1}일차`;
  }
  function who(uid) { const m = ME(), p = PT(); if (m && uid === m.id) return m.nickname || '나'; if (p && uid === p.id) return p.nickname || '연인'; return ''; }

  /* ---------- 데이터 ---------- */
  async function load(force) {
    if (M.list && !force) return M.list;
    if (M.loading) return M.loading;
    M.loading = (async () => {
      try {
        const { data, error } = await sb.from('memories').select('*').order('taken_at', { ascending: true }).limit(3000);
        if (error) throw error; M.list = data || []; return M.list;
      } finally { M.loading = null; }
    })();
    return M.loading;
  }
  async function urls(paths) {
    const now = Date.now(), need = [...new Set(paths.filter(p => p && !(M.url[p] && M.url[p].t > now)))];
    for (let i = 0; i < need.length; i += 80) {
      const ch = need.slice(i, i + 80);
      try { const { data, error } = await sb.storage.from(BK).createSignedUrls(ch, 3600); if (!error && data) data.forEach((r, j) => { if (r && r.signedUrl) M.url[r.path || ch[j]] = { u: r.signedUrl, t: now + 50 * 60e3 }; }); } catch (e) { }
    }
    const o = {}; paths.forEach(p => { if (p && M.url[p]) o[p] = M.url[p].u; }); return o;
  }
  async function imgOf(path) {
    if (M.blob[path]) return M.blob[path];
    const { data, error } = await sb.storage.from(BK).download(path); if (error || !data) throw error || new Error('download');
    const im = new Image(); im.src = URL.createObjectURL(data); await im.decode(); M.blob[path] = im; return im;
  }
  async function fileImg(file) { const u = URL.createObjectURL(file), im = new Image(); im.src = u; try { await im.decode(); } catch (e) { await new Promise((res, rej) => { im.onload = res; im.onerror = rej; }); } return { im, u }; }
  async function shrink(im, max, q) {
    const w0 = im.naturalWidth, h0 = im.naturalHeight, k = Math.min(1, max / Math.max(w0, h0)), w = Math.max(1, Math.round(w0 * k)), h = Math.max(1, Math.round(h0 * k));
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(im, 0, 0, w, h);
    const b = await new Promise(r => cv.toBlob(r, 'image/jpeg', q)); cv.width = cv.height = 0; if (!b) throw new Error('사진을 줄이지 못했어요'); return { b, w, h };
  }
  async function saveMem(file, caption, at) {
    const m = ME(); if (!m) throw new Error('로그인이 필요해요');
    const day = ymdL(at), id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
    const { im, u } = await fileImg(file); let big, sm; try { big = await shrink(im, 1440, .86); sm = await shrink(im, 480, .8); } finally { URL.revokeObjectURL(u); }
    const p = `${m.id}/${day}/${id}.jpg`, pt = `${m.id}/${day}/${id}_t.jpg`, st = sb.storage.from(BK);
    let r = await st.upload(p, big.b, { contentType: 'image/jpeg', upsert: false }); if (r.error) throw r.error;
    r = await st.upload(pt, sm.b, { contentType: 'image/jpeg', upsert: false }); if (r.error) { try { await st.remove([p]); } catch (e) { } throw r.error; }
    const v = vacOn(day), row = { day, taken_at: at.toISOString(), caption: String(caption || '').trim().slice(0, 40), path: p, thumb: pt, w: big.w, h: big.h, vac_id: v && v.id != null ? String(v.id) : null, kind: v ? kindOf(v) : null };
    const ins = await sb.from('memories').insert(row).select().single();
    if (ins.error) { try { await st.remove([p, pt]); } catch (e) { } throw ins.error; }
    M.list = (M.list || []).concat([ins.data]).sort((a, b) => (a.taken_at < b.taken_at ? -1 : 1));
    return ins.data;
  }
  async function delMem(x) {
    const r = await sb.from('memories').delete().eq('id', x.id); if (r.error) throw r.error;
    try { await sb.storage.from(BK).remove([x.path, x.thumb].filter(Boolean)); } catch (e) { }
    M.list = (M.list || []).filter(y => y.id !== x.id);
  }
  function freeBlobs() { if (document.querySelector('.mm-mk')) return; Object.values(M.blob).forEach(im => { try { URL.revokeObjectURL(im.src); } catch (e) { } }); M.blob = {}; }
  function byDay(L) { const g = {}; L.forEach(x => { (g[x.day] = g[x.day] || []).push(x); }); return Object.keys(g).sort().reverse().map(d => ({ day: d, items: g[d].sort((a, b) => (a.taken_at < b.taken_at ? -1 : 1)) })); }

  /* ---------- 스타일 ---------- */
  function css() {
    if (document.getElementById('mm-css')) return;
    const st = document.createElement('style'); st.id = 'mm-css'; st.textContent = `
#zp-mil-wx.mem-on{position:relative}#zp-mil-wx.mem-on .zp-wx{padding-top:25px}
#mem-pill{position:absolute;left:12px;top:-17px;z-index:7;display:inline-flex;align-items:center;gap:7px;height:34px;padding:0 13px 0 5px;border:0;border-radius:999px;background:#fff;color:#191F28;font:800 12.5px ${FF};box-shadow:0 6px 18px rgba(25,31,40,.14),0 0 0 1px rgba(25,31,40,.06);transform:rotate(-3deg);white-space:nowrap;-webkit-tap-highlight-color:transparent}
#mem-pill:active{transform:rotate(-3deg) scale(.96)}
#mem-pill .ic{width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#FF9A6B,#FF5C8A);color:#fff;flex:none}
#mem-pill .rec{width:7px;height:7px;border-radius:50%;background:#FF3B30;animation:mmRec 1.4s infinite}
#mem-pill em{font-style:normal;font-size:11px;font-weight:900;background:#191F28;color:#fff;border-radius:999px;padding:1px 7px}
#mem-row{display:flex}#mem-row #mem-pill{position:static;transform:none}
@keyframes mmRec{0%,100%{opacity:1}50%{opacity:.2}}
.mm-ov{position:fixed;inset:0;z-index:92;display:flex;flex-direction:column;background:#fff;color:#191F28;font-family:${FF};opacity:0;transform:translateY(28px);transition:opacity .25s,transform .32s cubic-bezier(.2,.8,.2,1);-webkit-tap-highlight-color:transparent}
.mm-ov.in{opacity:1;transform:none}.mm-ov.dk{background:#0B0D0B;color:#fff}.mm-ov.gy{background:#F4F5F7}
.mm-ov button{font-family:inherit;cursor:pointer}
.mm-hd{display:flex;align-items:center;gap:10px;padding:max(14px,env(safe-area-inset-top)) 16px 10px;flex:none}
.mm-bk{width:40px;height:40px;flex:none;border-radius:50%;border:1px solid #E5E8EB;background:#fff;color:#191F28;font-size:18px;font-weight:700}
.mm-ov.dk .mm-bk{background:rgba(255,255,255,.1);border-color:transparent;color:#fff}
.mm-tt{flex:1;font-size:30px;font-weight:900;letter-spacing:-.6px}
.mm-ht{flex:1;text-align:center;font-size:17px;font-weight:800}
.mm-seg{display:flex;background:#F2F3F5;border-radius:999px;padding:4px;flex:none}
.mm-seg button{border:0;background:none;padding:8px 15px;border-radius:999px;font-size:14px;font-weight:700;color:#6B7684}
.mm-seg button.on{background:#fff;color:#191F28;box-shadow:0 1px 4px rgba(0,0,0,.08)}
.mm-bd{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:2px 16px calc(30px + env(safe-area-inset-bottom))}
.mm-mo{font-size:24px;font-weight:900;margin:16px 4px 14px;letter-spacing:-.4px}
.mm-day{display:flex;gap:12px;margin-bottom:24px}
.mm-dn{width:50px;flex:none;text-align:center}.mm-dn b{display:block;font-size:30px;font-weight:800;line-height:1.05}.mm-dn span{display:block;font-size:14px;color:#8B95A1;margin-top:5px;font-weight:600}
.mm-dn.su span{color:#E5484D}.mm-dn.sa span{color:#3B82F6}
.mm-dc{flex:1;min-width:0}
.mm-col{position:relative;border-radius:24px;overflow:hidden;background:#F2F3F5;aspect-ratio:4/3;display:grid;gap:3px}
.mm-col img{width:100%;height:100%;object-fit:cover;display:block;background:#E5E8EB}
.mm-col img{min-width:0;min-height:0}.mm-col.n1{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr)}.mm-col.n2{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:minmax(0,1fr)}
.mm-col.n3{grid-template-columns:minmax(0,2fr) minmax(0,1fr);grid-template-rows:repeat(2,minmax(0,1fr))}.mm-col.n3 img:first-child{grid-row:1/3}
.mm-col.n4{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr))}
.mm-col.n0{display:flex;align-items:center;justify-content:center;flex-direction:column;gap:6px;border:2px dashed #D1D6DB;background:#FAFBFC;color:#6B7684;font-size:14px;font-weight:700}
.mm-col.n0 svg{color:#B0B8C1}
.mm-more{position:absolute;left:10px;bottom:10px;background:rgba(0,0,0,.5);color:#fff;font-size:12px;font-weight:800;border-radius:999px;padding:5px 10px;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.mm-add{position:absolute;right:10px;bottom:10px;background:rgba(255,255,255,.92);color:#191F28;font-size:13px;font-weight:800;border-radius:999px;padding:8px 13px;box-shadow:0 4px 14px rgba(0,0,0,.12)}
.mm-ti{margin:10px 4px 0;font-size:16px;font-weight:800}
.mm-su{margin:5px 4px 0;font-size:13px;color:#8B95A1;font-weight:600;display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.mm-chip{display:inline-flex;align-items:center;font-size:11px;font-weight:800;color:#fff;border-radius:999px;padding:3px 8px;background:var(--vc,#6B7B5C)}
.mm-empty{text-align:center;color:#8B95A1;font-size:14px;line-height:1.65;padding:70px 24px}
.mm-empty b{display:block;color:#191F28;font-size:18px;margin:14px 0 6px}
.mm-empty .ico{width:64px;height:64px;margin:0 auto;border-radius:22px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#FFE2D6,#FFD3E2);color:#FF5C8A}
.mm-cal{background:#fff;border:1px solid #EEF0F2;border-radius:24px;padding:8px 8px 14px;margin-top:6px}
.mm-cn{display:flex;align-items:center;justify-content:space-between;padding:4px 6px 10px}.mm-cn b{font-size:19px;font-weight:900}
.mm-cn button{width:38px;height:38px;border:0;background:none;font-size:22px;color:#4E5968}
.mm-wk,.mm-gr{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}
.mm-wk span{text-align:center;font-size:12px;font-weight:700;color:#8B95A1;padding:4px 0}.mm-wk span:first-child{color:#E5484D}.mm-wk span:last-child{color:#3B82F6}
.mm-c{position:relative;aspect-ratio:3/4;border-radius:12px;overflow:hidden;background:#F7F8F9;border:0;padding:0}
.mm-c img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.mm-c i{position:absolute;left:6px;top:5px;font-style:normal;font-size:12px;font-weight:800;color:#4E5968;z-index:1}
.mm-c.ph i{color:#fff;text-shadow:0 1px 4px rgba(0,0,0,.55)}
.mm-c em{position:absolute;right:5px;bottom:5px;font-style:normal;font-size:10px;font-weight:900;color:#fff;background:rgba(0,0,0,.45);border-radius:99px;padding:1px 6px;z-index:1}
.mm-c.vac::after{content:'';position:absolute;left:6px;right:6px;bottom:4px;height:4px;border-radius:2px;background:var(--vc)}
.mm-c.ph.vac::after{display:none}
.mm-c.td{box-shadow:inset 0 0 0 2px #191F28}.mm-c.x{visibility:hidden}
.mm-lg{display:flex;gap:12px;justify-content:center;margin:12px 0 0;font-size:12px;color:#6B7684;font-weight:700}.mm-lg span{display:inline-flex;align-items:center;gap:5px}.mm-lg i{width:9px;height:9px;border-radius:50%;background:var(--vc)}
.mm-dh{padding:6px 4px 12px}.mm-dh h2{font-size:24px;font-weight:900;margin:10px 0 4px;letter-spacing:-.4px}.mm-dh p{margin:0;font-size:14px;color:#8B95A1;font-weight:600}
.mm-acts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0 16px}
.mm-btn{height:50px;border-radius:16px;border:0;font-size:15px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:7px;padding:0 14px}
.mm-btn.p{background:#191F28;color:#fff}.mm-btn.s{background:#fff;color:#191F28;border:1px solid #E5E8EB}.mm-btn.g{background:linear-gradient(135deg,#FF8A65,#FF5C8A);color:#fff}
.mm-btn:disabled{opacity:.45}
.mm-ov.dk .mm-btn.s{background:rgba(255,255,255,.1);border-color:transparent;color:#fff}.mm-ov.dk .mm-btn.p{background:#fff;color:#111}
.mm-feed{display:flex;flex-direction:column;gap:14px}
.mm-card{position:relative;border-radius:28px;overflow:hidden;aspect-ratio:4/5;background:#1C1F1C;box-shadow:0 10px 30px rgba(0,0,0,.12)}
.mm-card img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.mm-card::before{content:'';position:absolute;inset:0;z-index:1;background:linear-gradient(180deg,rgba(0,0,0,.34),rgba(0,0,0,0) 24%,rgba(0,0,0,0) 58%,rgba(0,0,0,.34))}.mm-card::after,.mm-pv::after{content:'';position:absolute;inset:0;z-index:1;background:radial-gradient(ellipse 70% 32% at 50% 52%,rgba(0,0,0,.2),rgba(0,0,0,0))}
.mm-nm{position:absolute;left:18px;top:16px;z-index:2;color:#fff;font-size:16px;font-weight:800;text-shadow:0 1px 8px rgba(0,0,0,.35);display:flex;align-items:center;gap:7px}
.mm-nm i{width:26px;height:26px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-style:normal;font-size:12px;background:rgba(255,255,255,.26);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.mm-tm{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);z-index:2;text-align:center;color:#fff;text-shadow:0 2px 18px rgba(0,0,0,.45),0 1px 3px rgba(0,0,0,.3);pointer-events:none}
.mm-tm b{display:block;font-size:54px;font-weight:900;letter-spacing:-1px;line-height:1}
.mm-tm span{display:block;font-size:19px;font-weight:700;margin-top:10px;padding:0 26px;word-break:keep-all}
.mm-dots{position:absolute;right:14px;top:12px;z-index:3;width:36px;height:36px;border-radius:50%;border:0;background:rgba(0,0,0,.28);color:#fff;font-size:17px;font-weight:900;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.mm-cam{position:sticky;bottom:calc(10px + env(safe-area-inset-bottom));display:flex;gap:8px;margin-top:16px;z-index:5}
.mm-cam .mm-btn{flex:1;height:56px;font-size:16px;box-shadow:0 12px 30px rgba(255,92,138,.3)}
.mm-cam .mm-btn.s{flex:none;width:56px;padding:0;box-shadow:0 8px 22px rgba(0,0,0,.1)}
.mm-hint{font-size:13px;color:#8B95A1;text-align:center;margin:12px 0 0;font-weight:600}
.mm-pv{position:relative;margin:4px auto 0;width:min(100%,400px);aspect-ratio:4/5;border-radius:28px;overflow:hidden;background:#000}
.mm-pv img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.mm-pv::before{content:'';position:absolute;inset:0;z-index:1;background:linear-gradient(180deg,rgba(0,0,0,.34),rgba(0,0,0,0) 24%,rgba(0,0,0,0) 58%,rgba(0,0,0,.34))}
.mm-fm{width:min(100%,400px);margin:14px auto 0;display:flex;flex-direction:column;gap:10px}
.mm-in{width:100%;height:52px;border-radius:16px;border:0;background:rgba(255,255,255,.1);color:#fff;font:600 16px ${FF};padding:0 16px;outline:none;-webkit-appearance:none;appearance:none;box-sizing:border-box}
.mm-in::placeholder{color:rgba(255,255,255,.45)}
.mm-tr{display:flex;align-items:center;justify-content:space-between;gap:10px;background:rgba(255,255,255,.1);border-radius:16px;padding:0 8px 0 16px;height:52px;font-size:15px;font-weight:700}
.mm-tr input{width:130px;height:40px;border:0;border-radius:12px;background:rgba(255,255,255,.12);color:#fff;font:700 16px ${FF};text-align:center;-webkit-appearance:none;appearance:none}
.mm-ft{flex:none;display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:10px 16px calc(12px + env(safe-area-inset-bottom))}
.mm-stage{position:relative;margin:0 auto;height:min(64vh,560px);aspect-ratio:9/16;border-radius:24px;overflow:hidden;background:#000;box-shadow:0 20px 50px rgba(0,0,0,.4)}
.mm-stage canvas,.mm-stage video,.mm-stage img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000}
.mm-prog{width:min(70%,300px);height:5px;border-radius:3px;background:rgba(255,255,255,.14);margin:16px auto 0;overflow:hidden}.mm-prog i{display:block;height:100%;width:0;background:#fff;border-radius:3px}
.mm-msg{text-align:center;font-size:13px;color:rgba(255,255,255,.62);margin-top:10px;font-weight:600;min-height:18px}
.mm-opts{display:flex;justify-content:center;gap:8px;margin-top:14px;flex-wrap:wrap}
.mm-opts button{border:0;border-radius:999px;padding:8px 14px;font-size:13px;font-weight:800;background:rgba(255,255,255,.1);color:#fff}
.mm-opts button.on{background:#fff;color:#111}
.mm-opts .sw{width:22px;height:22px;padding:0;border-radius:50%;box-shadow:inset 0 0 0 2px rgba(255,255,255,.25)}
.mm-opts .sw.on{box-shadow:0 0 0 2px #fff}
.mm-pk{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.mm-pk button{position:relative;aspect-ratio:4/5;border:0;padding:0;border-radius:14px;overflow:hidden;background:#222}
.mm-pk img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.mm-pk b{position:absolute;right:7px;top:7px;width:26px;height:26px;border-radius:50%;border:2px solid #fff;background:rgba(0,0,0,.25);color:#fff;font-size:13px;display:flex;align-items:center;justify-content:center}
.mm-pk button.on b{background:#FF5C8A;border-color:#FF5C8A}
.mm-pk span{position:absolute;left:8px;bottom:7px;color:#fff;font-size:12px;font-weight:800;text-shadow:0 1px 6px rgba(0,0,0,.6)}
`; document.head.appendChild(st);
  }
  const IC = {
    cam: (s = 14) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.6"/></svg>`,
    pics: (s = 18) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="15" height="15" rx="3"/><path d="M7 2h11a3 3 0 0 1 3 3v11"/><path d="m3 16 4-4 4 4 3-3 4 4"/></svg>`,
    play: (s = 16) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>`,
    grid: (s = 16) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="4" y="3" width="7" height="8" rx="1.6"/><rect x="13" y="3" width="7" height="8" rx="1.6"/><rect x="4" y="13" width="7" height="8" rx="1.6"/><rect x="13" y="13" width="7" height="8" rx="1.6"/></svg>`,
    share: (s = 18) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7.5 7.5 4.5-4.5 4.5 4.5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>`,
    save: (s = 18) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>`,
  };

  /* ---------- 화면 틀 ---------- */
  function ov(cls) { css(); const o = document.createElement('div'); o.className = 'mm-ov ' + (cls || ''); document.body.appendChild(o); requestAnimationFrame(() => requestAnimationFrame(() => o.classList.add('in'))); return o; }
  function closeOv(o) { if (!o || o._closed) return; o._closed = true; o.classList.remove('in'); setTimeout(() => o.remove(), 280); if (o._onClose) try { o._onClose(); } catch (e) { } }
  function shareable(f) { try { return !!(navigator.canShare && navigator.canShare({ files: [f] })); } catch (e) { return false; } }
  const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  async function shareFile(f) {
    if (shareable(f)) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    saveFile(f, true);
  }
  function saveFile(f, fallback) {
    if (!fallback && isIOS() && shareable(f)) { navigator.share({ files: [f] }).catch(() => { }); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); toast('저장했어요');
  }

  /* ---------- 홈 : 날씨 칸 왼쪽 위 '추억 남기기' ---------- */
  function paintPill(p, v, n) {
    const k = kindOf(v);
    p.innerHTML = `<span class="ic">${IC.cam(14)}</span><span>${n ? '오늘의 추억' : `${VKX[k].n} 추억 남기기`}</span>${n ? `<em>${n}</em>` : '<span class="rec"></span>'}`;
    p.setAttribute('aria-label', n ? `오늘의 추억 ${n}장` : '추억 남기기');
  }
  window.memHome = function () {
    try {
      const m = ME(); const T = ymdL(new Date()), v = m && (m.gender === 'M' || m.gender === 'F') ? vacOn(T) : null;
      const box = document.getElementById('zp-mil-wx'); let p = M.pill;
      if (!v) { if (p) p.remove(); if (box) box.classList.remove('mem-on'); const r = document.getElementById('mem-row'); if (r) r.remove(); return; }
      css();
      if (!p) { p = M.pill = document.createElement('button'); p.id = 'mem-pill'; p.type = 'button'; p.onclick = e => { e.stopPropagation(); openMemDay(ymdL(new Date())); }; }
      paintPill(p, v, M.list ? M.list.filter(x => x.day === T).length : 0);
      if (box) {
        box.classList.add('mem-on'); if (p.parentNode !== box) box.appendChild(p); const r = document.getElementById('mem-row'); if (r) r.remove();
        if (!box._memMo) { box._memMo = new MutationObserver(() => { if (M.pill && box.classList.contains('mem-on') && M.pill.parentNode !== box) box.appendChild(M.pill); }); box._memMo.observe(box, { childList: true }); }
      } else {
        let r = document.getElementById('mem-row');
        if (!r) { const ref = document.getElementById('menu-btn-row') || document.getElementById('pager-dots') || document.getElementById('profile-container'); if (!ref || !ref.parentNode) return; r = document.createElement('div'); r.id = 'mem-row'; ref.parentNode.insertBefore(r, ref.nextSibling); }
        if (p.parentNode !== r) r.appendChild(p);
      }
      if (!M.list && !M.loadTried) { M.loadTried = true; load().then(L => paintPill(p, v, L.filter(x => x.day === T).length)).catch(() => { }); }
    } catch (e) { console.warn('memHome', e); }
  };
  const refreshHome = () => { try { window.memHome(); } catch (e) { } };

  /* ---------- 추억 모아보기 (캘린더 → 추억) ---------- */
  window.openMemories = async function () {
    const o = ov('mm-gal'); const now = new Date(), cal = { y: now.getFullYear(), m: now.getMonth() };
    o.innerHTML = `<div class="mm-hd"><button class="mm-bk" aria-label="뒤로">‹</button><div class="mm-tt">추억</div><div class="mm-seg"><button data-v="list">날짜별</button><button data-v="cal">달력</button></div></div><div class="mm-bd"><div class="mm-empty">불러오는 중…</div></div>`;
    o.querySelector('.mm-bk').onclick = () => closeOv(o);
    const bd = o.querySelector('.mm-bd'); let L = null, err = null;
    o.querySelectorAll('.mm-seg button').forEach(b => b.onclick = () => { M.view = b.dataset.v; paint(); });
    async function paint() {
      o.querySelectorAll('.mm-seg button').forEach(b => b.classList.toggle('on', b.dataset.v === M.view));
      if (err) { bd.innerHTML = `<div class="mm-empty"><div class="ico">${IC.pics(28)}</div><b>추억을 불러오지 못했어요</b>${errHTML(err)}</div>`; return; }
      if (!L) return;
      const days = byDay(L), T = ymdL(new Date()), vt = vacOn(T);
      if (M.view === 'cal') return paintCal(bd, days, cal, paint);
      if (vt && !days.some(d => d.day === T)) days.unshift({ day: T, items: [] });
      if (!days.length) { bd.innerHTML = `<div class="mm-empty"><div class="ico">${IC.pics(28)}</div><b>아직 남긴 추억이 없어요</b>휴가 · 외박 · 외출 날에는 홈 화면 날씨 위에<br><b style="display:inline;font-size:14px">추억 남기기</b>가 생겨요. 그 순간을 한 장씩 남겨보세요.</div>`; return; }
      const U = await urls(days.flatMap(d => pick4(d.items).map(x => x.thumb || x.path)));
      let h = '', mo = '';
      days.forEach(d => {
        const dt = pdL(d.day), key = `${dt.getFullYear()}-${dt.getMonth()}`, n = d.items.length, v = vacOn(d.day), k = kindOf(v);
        if (key !== mo) { mo = key; h += `<div class="mm-mo">${dt.getFullYear() !== now.getFullYear() ? dt.getFullYear() + '년 ' : ''}${dt.getMonth() + 1}월</div>`; }
        const sh = pick4(d.items), names = [...new Set(d.items.map(x => who(x.user_id)).filter(Boolean))], wd = dt.getDay();
        const col = n ? `<div class="mm-col n${sh.length}">${sh.map(x => `<img src="${E(U[x.thumb || x.path] || '')}" alt="" loading="lazy">`).join('')}${n > 4 ? `<span class="mm-more">+${n - 4}</span>` : ''}${d.day === T && v ? '<span class="mm-add">+ 사진 추가</span>' : ''}</div>`
          : `<div class="mm-col n0">${IC.cam(26)}<span>오늘의 첫 추억 남기기</span></div>`;
        h += `<div class="mm-day" data-d="${d.day}"><div class="mm-dn${wd === 0 ? ' su' : wd === 6 ? ' sa' : ''}"><b>${dt.getDate()}</b><span>${KO[wd]}</span></div><div class="mm-dc">${col}<div class="mm-ti">${E(vacLabel(v, d.day))}</div><div class="mm-su">${v ? `<span class="mm-chip" style="--vc:${VKX[k].c}">${VKX[k].n}</span>` : ''}<span>${n ? `사진 ${n}장` : '아직 사진이 없어요'}${names.length ? ' · ' + E(names.join(', ')) : ''}</span></div></div></div>`;
      });
      bd.innerHTML = h; bd.querySelectorAll('.mm-day').forEach(el => el.onclick = () => openMemDay(el.dataset.d, { onBack: refresh }));
    }
    async function refresh() { try { L = await load(true); err = null; } catch (e) { err = e; } paint(); }
    o._refresh = refresh; await refresh();
  };
  /* 하루에서 고르게 4장 · 두 사람 사진이 있으면 둘 다 들어가게 */
  function pick4(items) {
    const n = items.length; if (n <= 4) return items.slice();
    let ix = [...new Set([0, Math.round((n - 1) / 3), Math.round((n - 1) * 2 / 3), n - 1])];
    const us = [...new Set(items.map(x => x.user_id))];
    us.forEach(u => {
      if (ix.some(i => items[i].user_id === u)) return;
      const cand = items.map((x, i) => i).filter(i => items[i].user_id === u); if (!cand.length) return;
      const cnt = {}; ix.forEach(i => { cnt[items[i].user_id] = (cnt[items[i].user_id] || 0) + 1; });
      let best = null; ix.forEach((i, k) => { if (k === 0 || k === ix.length - 1 || cnt[items[i].user_id] < 2) return; cand.forEach(c => { const d = Math.abs(c - i); if (!best || d < best.d) best = { k, c, d }; }); });
      if (best) ix[best.k] = best.c;
    });
    return [...new Set(ix)].sort((a, b) => a - b).map(i => items[i]);
  }
  async function paintCal(bd, days, cal, repaint) {
    const map = {}; days.forEach(d => { map[d.day] = d; });
    const first = new Date(cal.y, cal.m, 1), lead = first.getDay(), nd = new Date(cal.y, cal.m + 1, 0).getDate(), cells = [];
    for (let i = 0; i < lead; i++) cells.push(0); for (let d = 1; d <= nd; d++) cells.push(d); while (cells.length % 7) cells.push(0);
    const key = d => `${cal.y}-${pad(cal.m + 1)}-${pad(d)}`, covers = cells.filter(Boolean).map(d => map[key(d)] && (map[key(d)].items[0].thumb || map[key(d)].items[0].path)).filter(Boolean);
    const U = await urls(covers), T = ymdL(new Date()), cnt = cells.filter(d => d && map[key(d)]).length;
    bd.innerHTML = `<div class="mm-cal"><div class="mm-cn"><button data-n="-1" aria-label="이전 달">‹</button><b>${cal.y}년 ${cal.m + 1}월</b><button data-n="1" aria-label="다음 달">›</button></div><div class="mm-wk">${[...KO].map(x => `<span>${x}</span>`).join('')}</div><div class="mm-gr">${cells.map(d => {
      if (!d) return '<span class="mm-c x"></span>'; const k = key(d), it = map[k], v = vacOn(k), c = it ? (it.items[0].thumb || it.items[0].path) : null;
      return `<button class="mm-c${c ? ' ph' : ''}${v ? ' vac' : ''}${k === T ? ' td' : ''}" data-d="${k}"${v ? ` style="--vc:${VKX[kindOf(v)].c}"` : ''}>${c && U[c] ? `<img src="${E(U[c])}" alt="">` : ''}<i>${d}</i>${it && it.items.length > 1 ? `<em>${it.items.length}</em>` : ''}</button>`;
    }).join('')}</div></div><div class="mm-lg">${Object.values(VKX).map(x => `<span style="--vc:${x.c}"><i></i>${x.n}</span>`).join('')}</div><p class="mm-hint">${cnt ? `이번 달 추억 ${cnt}일` : '이번 달에는 아직 추억이 없어요'} · 날짜를 누르면 그날로 가요</p>`;
    bd.querySelectorAll('.mm-cn button').forEach(b => b.onclick = () => { cal.m += +b.dataset.n; if (cal.m < 0) { cal.m = 11; cal.y--; } if (cal.m > 11) { cal.m = 0; cal.y++; } repaint(); });
    bd.querySelectorAll('.mm-c[data-d]').forEach(b => b.onclick = () => { const k = b.dataset.d; if (map[k] || vacOn(k)) openMemDay(k, { onBack: () => { const o = bd.closest('.mm-ov'); if (o && o._refresh) o._refresh(); } }); else toast('이날은 추억이 없어요'); });
  }

  /* ---------- 하루 보기 : 셋로그처럼 시간 카드 ---------- */
  window.openMemDay = async function (day, opt) {
    opt = opt || {}; const o = ov('gy mm-dayv'), dt = pdL(day), T = ymdL(new Date()), v = vacOn(day), k = kindOf(v), canAdd = !!v && day <= T;
    o.innerHTML = `<div class="mm-hd"><button class="mm-bk" aria-label="뒤로">‹</button><div class="mm-ht">${dt.getMonth() + 1}월 ${dt.getDate()}일 ${KO[dt.getDay()]}요일</div><span style="width:40px;flex:none"></span></div><div class="mm-bd"><div class="mm-empty">불러오는 중…</div></div>`;
    o.querySelector('.mm-bk').onclick = () => closeOv(o); o._onClose = () => { refreshHome(); if (opt.onBack) opt.onBack(); setTimeout(freeBlobs, 600); };
    const bd = o.querySelector('.mm-bd');
    async function paint(force) {
      let L; try { L = (await load(force)).filter(x => x.day === day); } catch (e) { bd.innerHTML = `<div class="mm-empty"><div class="ico">${IC.pics(28)}</div><b>추억을 불러오지 못했어요</b>${errHTML(e)}</div>${canAdd ? camBar(day === T) : ''}`; wireCam(); return; }
      const U = await urls(L.map(x => x.path)), m = ME(), names = [...new Set(L.map(x => who(x.user_id)).filter(Boolean))];
      const t0 = L[0] && hm(new Date(L[0].taken_at)), t1 = L.length && hm(new Date(L[L.length - 1].taken_at));
      let h = `<div class="mm-dh">${v ? `<span class="mm-chip" style="--vc:${VKX[k].c}">${VKX[k].n}</span>` : ''}<h2>${E(vacLabel(v, day))}</h2><p>${L.length ? `사진 ${L.length}장 · ${t0}${L.length > 1 ? ` ~ ${t1}` : ''}${names.length ? ' · ' + E(names.join(', ')) : ''}` : day === T ? '아직 오늘의 추억이 없어요' : '이날은 남긴 사진이 없어요'}</p></div>`;
      if (L.length) h += `<div class="mm-acts"><button class="mm-btn p" data-a="vlog">${IC.play(15)}브이로그 만들기</button><button class="mm-btn s" data-a="4cut">${IC.grid(16)}네컷 만들기</button></div>`;
      h += `<div class="mm-feed">${L.map(x => `<div class="mm-card" data-id="${E(x.id)}"><img src="${E(U[x.path] || '')}" alt=""><div class="mm-nm"><i>${E((who(x.user_id) || '?').slice(0, 1))}</i>${E(who(x.user_id))}</div><div class="mm-tm"><b>${hm(new Date(x.taken_at))}</b>${x.caption ? `<span>${E(x.caption)}</span>` : ''}</div>${m && x.user_id === m.id ? '<button class="mm-dots" aria-label="더보기">⋯</button>' : ''}</div>`).join('')}</div>`;
      if (!L.length && canAdd) h += `<div class="mm-empty" style="padding:40px 24px 10px"><div class="ico">${IC.cam(28)}</div><b>${day === T ? '지금 이 순간을 남겨보세요' : '그날 사진을 앨범에서 골라 남길 수 있어요'}</b>찍은 시간과 한 줄이 카드에 같이 남고,<br>하루가 끝나면 브이로그로 이어 붙일 수 있어요.</div>`;
      if (canAdd) h += camBar(day === T);
      bd.innerHTML = h;
      bd.querySelectorAll('[data-a]').forEach(b => b.onclick = () => (b.dataset.a === 'vlog' ? makeVlog : make4)(day, L));
      bd.querySelectorAll('.mm-dots').forEach(b => b.onclick = async e => {
        e.stopPropagation(); const x = L.find(y => y.id === b.closest('.mm-card').dataset.id); if (!x) return;
        const ok = typeof zConfirm === 'function' ? await zConfirm('이 추억을 지울까요?', { ok: '지우기', danger: true }) : confirm('이 추억을 지울까요?'); if (!ok) return;
        try { await delMem(x); paint(); refreshHome(); } catch (er) { alertX('지우지 못했어요', errHTML(er)); }
      });
      wireCam();
    }
    function camBar(live) {
      const hr = new Date().getHours();
      return live ? `<div class="mm-cam"><button class="mm-btn g" data-c="cam">${IC.cam(20)}${hr}시의 순간 남기기</button><button class="mm-btn s" data-c="alb" aria-label="앨범에서 고르기">${IC.pics(20)}</button></div>`
        : `<div class="mm-cam"><button class="mm-btn g" data-c="alb">${IC.pics(20)}앨범에서 사진 고르기</button></div>`;
    }
    function wireCam() { bd.querySelectorAll('[data-c]').forEach(b => b.onclick = () => pickPhoto(b.dataset.c === 'cam', f => editor(f, day, () => paint()))); }
    o._repaint = paint; await paint(false);
  };

  /* ---------- 찍기 · 고르기 ---------- */
  function pickPhoto(cam, cb) {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; if (cam) inp.setAttribute('capture', 'environment');
    inp.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0'; document.body.appendChild(inp);
    inp.onchange = () => { const f = inp.files && inp.files[0]; inp.remove(); if (f) cb(f); };
    setTimeout(() => { try { inp.remove(); } catch (e) { } }, 10 * 60e3);
    inp.click();
  }
  async function editor(file, day, onSaved) {
    const o = ov('dk mm-edv'), m = ME(), T = ymdL(new Date()), now = new Date(); let t0 = now;
    if (day !== T) { t0 = pdL(day); t0.setHours(12, 0, 0, 0); }
    if (file.lastModified) { const lm = new Date(file.lastModified); if (ymdL(lm) === day && (day !== T || now - lm > 3 * 60e3)) t0 = lm; }
    const u = URL.createObjectURL(file), nm = (m && m.nickname) || '나';
    o.innerHTML = `<div class="mm-hd"><button class="mm-bk" aria-label="닫기">✕</button><div class="mm-ht">추억 남기기</div><span style="width:40px;flex:none"></span></div>
      <div class="mm-bd"><div class="mm-pv"><img src="${u}" alt=""><div class="mm-nm"><i>${E(nm.slice(0, 1))}</i>${E(nm)}</div><div class="mm-tm"><b>${hm(t0)}</b><span></span></div></div>
      <div class="mm-fm"><input class="mm-in" maxlength="20" placeholder="지금 뭐 하고 있어요? (20자)" enterkeyhint="done"><div class="mm-tr"><span>찍은 시간</span><input type="time" value="${hm(t0)}"></div></div></div>
      <div class="mm-ft"><button class="mm-btn s" data-x="re">다시 고르기</button><button class="mm-btn p" data-x="ok">저장</button></div>`;
    const cap = o.querySelector('.mm-in'), tm = o.querySelector('input[type=time]'), ok = o.querySelector('[data-x=ok]');
    const sync = () => { o.querySelector('.mm-tm span').textContent = cap.value.trim(); o.querySelector('.mm-tm b').textContent = tm.value || hm(t0); };
    cap.oninput = sync; tm.oninput = sync; cap.onkeydown = e => { if (e.key === 'Enter') cap.blur(); };
    const done = () => { closeOv(o); setTimeout(() => URL.revokeObjectURL(u), 400); };
    o.querySelector('.mm-bk').onclick = done;
    o.querySelector('[data-x=re]').onclick = () => pickPhoto(day === T, f => { done(); editor(f, day, onSaved); });
    ok.onclick = async () => {
      const [H, Mi] = String(tm.value || hm(t0)).split(':').map(Number), at = pdL(day); at.setHours(H || 0, Mi || 0, 0, 0);
      if (at > new Date(Date.now() + 5 * 60e3)) return alertX('시간을 확인해 주세요', '아직 오지 않은 시간이에요.');
      ok.disabled = true; ok.textContent = '저장 중…';
      try { await saveMem(file, cap.value, at); toast('추억을 남겼어요'); done(); refreshHome(); if (onSaved) onSaved(); }
      catch (e) { ok.disabled = false; ok.textContent = '저장'; alertX('저장하지 못했어요', errHTML(e)); }
    };
  }

  /* ---------- 캔버스 도구 ---------- */
  function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function txt(c, s, x, y, o) {
    o = o || {}; let sz = o.size || 40; c.font = `${o.w || 800} ${sz}px ${FF}`; if (o.max) while (sz > 12 && c.measureText(s).width > o.max) { sz -= 2; c.font = `${o.w || 800} ${sz}px ${FF}`; }
    c.textAlign = o.align || 'left'; c.textBaseline = 'alphabetic';
    if (o.sh) { c.shadowColor = o.sh; c.shadowBlur = o.sb || 18; c.shadowOffsetY = o.sy || 2; }
    c.fillStyle = o.color || '#fff'; c.fillText(s, x, y); c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0; return sz;
  }
  function coverImg(c, im, x, y, w, h, s, ay) {
    if (!im) { c.fillStyle = '#222'; c.fillRect(x, y, w, h); return; }
    const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, k = Math.max(w / iw, h / ih) * (s || 1), dw = iw * k, dh = ih * k;
    c.drawImage(im, x + (w - dw) / 2, y + (h - dh) * (ay == null ? .5 : ay), dw, dh);
  }
  function blurOf(im, w, h) { const t = document.createElement('canvas'); t.width = 24; t.height = Math.round(24 * h / w); const x = t.getContext('2d'); coverImg(x, im, 0, 0, t.width, t.height); return t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : 1 - Math.pow(1 - t, 3); }

  /* ---------- 브이로그 (짧은 영상) ---------- */
  function slotsOf(L) {
    const out = [], byH = {};
    L.forEach((x, i) => { const h = new Date(x.taken_at).getHours(); (byH[h] = byH[h] || []).push(i); });
    Object.keys(byH).map(Number).sort((a, b) => a - b).forEach(h => {
      const firsts = {}, rest = []; byH[h].forEach(i => { const u = L[i].user_id; if (firsts[u] == null) firsts[u] = i; else rest.push(i); });
      const f = Object.values(firsts).sort((a, b) => a - b);
      if (f.length >= 2) { out.push([f[0], f[1]]); f.slice(2).forEach(i => out.push([i])); } else out.push([f[0]]);
      rest.forEach(i => out.push([i]));
    });
    return out.slice(0, 30);
  }
  function pickType() {
    if (!window.MediaRecorder || !MediaRecorder.isTypeSupported) return '';
    return ['video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(t => { try { return MediaRecorder.isTypeSupported(t); } catch (e) { return false; } }) || '';
  }
  async function makeVlog(day, L) {
    const cvOK = !!(HTMLCanvasElement.prototype.captureStream || HTMLCanvasElement.prototype.mozCaptureStream);
    if (!window.MediaRecorder || !cvOK) return alertX('브이로그 만들기', '이 기기 브라우저에서는 영상 만들기를 지원하지 않아요.<br>대신 <b>네컷 만들기</b>로 남겨보세요.');
    const o = ov('dk mm-mk'), v = vacOn(day), k = kindOf(v), dt = pdL(day), title = vacLabel(v, day);
    o.innerHTML = `<div class="mm-hd"><button class="mm-bk" aria-label="닫기">✕</button><div class="mm-ht">브이로그</div><span style="width:40px;flex:none"></span></div>
      <div class="mm-bd" style="display:flex;flex-direction:column;justify-content:center"><div class="mm-stage"><canvas width="720" height="1280"></canvas><video playsinline muted loop hidden></video></div><div class="mm-prog"><i></i></div><div class="mm-msg">사진을 불러오는 중…</div></div>
      <div class="mm-ft"><button class="mm-btn s" data-x="save" disabled>${IC.save(18)}저장</button><button class="mm-btn p" data-x="share" disabled>${IC.share(18)}공유하기</button></div>`;
    let stop = false; o.querySelector('.mm-bk').onclick = () => { stop = true; closeOv(o); };
    const cv = o.querySelector('canvas'), c = cv.getContext('2d'), vid = o.querySelector('video'), bar = o.querySelector('.mm-prog i'), msg = o.querySelector('.mm-msg');
    const ims = await Promise.all(L.map(x => imgOf(x.path).catch(() => null))); if (stop) return;
    const SL = slotsOf(L), WW = 720, HH = 1280, IN = 1500, SLOT = 1700, OUT = 1900, FD = 260, total = IN + SL.length * SLOT + OUT, bg = ims.find(Boolean), bgB = bg ? blurOf(bg, WW, HH) : null;
    const name = i => who(L[i].user_id), col = VKX[k].c;
    function topBars(t) {
      const n = SL.length, g = 6, w = (WW - 48 - g * (n - 1)) / n; for (let i = 0; i < n; i++) { const s = IN + i * SLOT, p = Math.max(0, Math.min(1, (t - s) / SLOT)); rr(c, 24 + i * (w + g), 26, w, 5, 2.5); c.fillStyle = 'rgba(255,255,255,.32)'; c.fill(); if (p > 0) { rr(c, 24 + i * (w + g), 26, Math.max(5, w * p), 5, 2.5); c.fillStyle = '#fff'; c.fill(); } }
    }
    function photoPane(i, x, y, w, h, p, big) {
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); coverImg(c, ims[i], x, y, w, h, 1.02 + .07 * p, .42);
      const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(0,0,0,.38)'); g.addColorStop(.25, 'rgba(0,0,0,0)'); g.addColorStop(.6, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.42)'); c.fillStyle = g; c.fillRect(x, y, w, h);
      const nm = name(i); if (nm) txt(c, nm, x + 34, y + (big ? 96 : 70), { size: big ? 30 : 26, w: 800, sh: 'rgba(0,0,0,.4)', max: w - 80 });
      const at = new Date(L[i].taken_at), cy = y + h / 2, a = ease(p * 4), rg = c.createRadialGradient(x + w / 2, cy, 10, x + w / 2, cy, w * .62); rg.addColorStop(0, 'rgba(0,0,0,.22)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = rg; c.fillRect(x, y, w, h);
      c.globalAlpha = a; txt(c, hm(at), x + w / 2, cy + (big ? 30 : 22) - (1 - a) * 18, { size: big ? 132 : 92, w: 900, align: 'center', sh: 'rgba(0,0,0,.45)', sb: 24 });
      if (L[i].caption) txt(c, L[i].caption, x + w / 2, cy + (big ? 96 : 72) - (1 - a) * 18, { size: big ? 40 : 32, w: 700, align: 'center', sh: 'rgba(0,0,0,.5)', max: w - 90 });
      c.globalAlpha = 1; c.restore();
    }
    function intro(t) {
      c.fillStyle = '#111'; c.fillRect(0, 0, WW, HH); if (bgB) { c.imageSmoothingEnabled = true; c.drawImage(bgB, 0, 0, WW, HH); } c.fillStyle = 'rgba(0,0,0,.42)'; c.fillRect(0, 0, WW, HH);
      const a = ease(t / 600), dy = (1 - a) * 30; c.globalAlpha = a;
      c.font = `800 26px ${FF}`; const cw = c.measureText(VKX[k].n).width + 36; rr(c, WW / 2 - cw / 2, 430 + dy, cw, 48, 24); c.fillStyle = col; c.fill(); txt(c, VKX[k].n, WW / 2, 463 + dy, { size: 26, align: 'center' });
      txt(c, `${pad(dt.getMonth() + 1)}.${pad(dt.getDate())}`, WW / 2, 640 + dy, { size: 168, w: 900, align: 'center', sh: 'rgba(0,0,0,.35)' });
      txt(c, `${KO[dt.getDay()]}요일`, WW / 2, 712 + dy, { size: 40, w: 700, align: 'center', color: 'rgba(255,255,255,.85)' });
      txt(c, title, WW / 2, 810 + dy, { size: 52, w: 800, align: 'center', max: 620 });
      txt(c, `오늘의 추억 · 사진 ${L.length}장`, WW / 2, 866 + dy, { size: 28, w: 600, align: 'center', color: 'rgba(255,255,255,.75)' });
      c.globalAlpha = 1; txt(c, 'ZZAMTIGER', WW / 2, HH - 80, { size: 20, w: 800, align: 'center', color: 'rgba(255,255,255,.55)' });
    }
    function outro(t) {
      c.fillStyle = '#0D0F0D'; c.fillRect(0, 0, WW, HH);
      const th = ims.filter(Boolean).slice(0, 9), n = th.length, cols = n > 4 ? 3 : 2, cw = (WW - 120 - 12 * (cols - 1)) / cols, ch = cw * 1.25, rows = Math.ceil(n / cols), gy = 300 - (rows - 2) * 40;
      c.globalAlpha = .9; th.forEach((im, i) => { const x = 60 + (i % cols) * (cw + 12), y = gy + Math.floor(i / cols) * (ch + 12); c.save(); rr(c, x, y, cw, ch, 18); c.clip(); coverImg(c, im, x, y, cw, ch, 1, .4); c.restore(); }); c.globalAlpha = 1;
      const g = c.createLinearGradient(0, HH * .45, 0, HH); g.addColorStop(0, 'rgba(13,15,13,0)'); g.addColorStop(.35, 'rgba(13,15,13,.92)'); g.addColorStop(1, '#0D0F0D'); c.fillStyle = g; c.fillRect(0, 0, WW, HH);
      const a = ease(t / 600); c.globalAlpha = a;
      txt(c, `사진 ${L.length}장의 하루`, WW / 2, HH - 330, { size: 62, w: 900, align: 'center' });
      txt(c, title, WW / 2, HH - 266, { size: 34, w: 700, align: 'center', color: 'rgba(255,255,255,.75)', max: 600 });
      txt(c, `${dt.getFullYear()}.${pad(dt.getMonth() + 1)}.${pad(dt.getDate())}`, WW / 2, HH - 220, { size: 28, w: 600, align: 'center', color: 'rgba(255,255,255,.55)' });
      c.globalAlpha = 1; txt(c, 'ZZAMTIGER · 짬타이거', WW / 2, HH - 90, { size: 22, w: 800, align: 'center', color: 'rgba(255,255,255,.5)' });
    }
    function seg(t) { if (t < IN) return { s: 'in', t }; const r = t - IN; if (r < SL.length * SLOT) return { s: Math.floor(r / SLOT), t: r % SLOT }; return { s: 'out', t: r - SL.length * SLOT }; }
    function drawSeg(q) {
      if (q.s === 'in') return intro(q.t); if (q.s === 'out') return outro(q.t);
      const ids = SL[q.s], p = q.t / SLOT;
      if (ids.length === 2) { photoPane(ids[0], 0, 0, WW, HH / 2 - 3, p, false); photoPane(ids[1], 0, HH / 2 + 3, WW, HH / 2 - 3, p, false); c.fillStyle = '#fff'; c.fillRect(0, HH / 2 - 3, WW, 6); }
      else photoPane(ids[0], 0, 0, WW, HH, p, true);
      txt(c, `${pad(dt.getMonth() + 1)}.${pad(dt.getDate())}`, WW - 34, 96, { size: 26, w: 800, align: 'right', color: 'rgba(255,255,255,.85)', sh: 'rgba(0,0,0,.4)' });
    }
    function frame(t) {
      const q = seg(t); drawSeg(q);
      const b = t < IN ? 0 : t < IN + SL.length * SLOT ? IN + Math.floor((t - IN) / SLOT) * SLOT : IN + SL.length * SLOT;
      if (t - b < FD && b > 0) { const pq = seg(b - 1); c.globalAlpha = 1 - (t - b) / FD; drawSeg(pq); c.globalAlpha = 1; }
      if (q.s !== 'in' && q.s !== 'out') topBars(t);
    }
    frame(0); msg.textContent = '영상 만드는 중… 화면을 켜 둔 채로 잠깐만 기다려 주세요';
    let rec, chunks = [], mt = pickType();
    try {
      const stream = (cv.captureStream || cv.mozCaptureStream).call(cv, 30);
      rec = new MediaRecorder(stream, mt ? { mimeType: mt, videoBitsPerSecond: 6e6 } : undefined);
      rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
      const stopped = new Promise(r => { rec.onstop = r; });
      rec.start(250); const t0 = performance.now();
      await new Promise(res => { const step = () => { if (stop) return res(); const t = performance.now() - t0; frame(Math.min(t, total)); bar.style.width = `${Math.min(100, t / total * 100)}%`; if (t >= total) return res(); requestAnimationFrame(step); }; requestAnimationFrame(step); });
      await sleep(150); rec.stop(); await stopped; stream.getTracks().forEach(tr => tr.stop());
    } catch (e) { if (!stop) { msg.textContent = '영상을 만들지 못했어요'; alertX('브이로그 만들기', `영상을 만들지 못했어요.<br>${E(e.message || e)}`); } return; }
    if (stop) return;
    const type = String((rec && rec.mimeType) || mt || 'video/webm').split(';')[0] || 'video/webm', ext = /mp4/.test(type) ? 'mp4' : 'webm';
    const blob = new Blob(chunks, { type }); if (!blob.size) { msg.textContent = '영상을 만들지 못했어요'; return; }
    const f = new File([blob], `zzamtiger_vlog_${day.replace(/-/g, '')}.${ext}`, { type });
    vid.src = URL.createObjectURL(blob); vid.hidden = false; cv.style.visibility = 'hidden'; vid.play().catch(() => { });
    bar.style.width = '100%'; msg.textContent = `완성! ${Math.round(total / 1000)}초 · 공유하기 → Instagram → 스토리에 올릴 수 있어요`;
    o._file = f; o.querySelectorAll('.mm-ft button').forEach(b => { b.disabled = false; b.onclick = () => (b.dataset.x === 'save' ? saveFile(f) : shareFile(f)); });
    o._onClose = () => { setTimeout(() => URL.revokeObjectURL(vid.src), 500); };
  }

  /* ---------- 네컷 ---------- */
  const FR = [{ k: 'black', n: '블랙', bg: '#141414', fg: '#FFFFFF', sub: 'rgba(255,255,255,.55)' }, { k: 'white', n: '화이트', bg: '#FFFFFF', fg: '#191F28', sub: '#8B95A1' }, { k: 'cream', n: '크림', bg: '#F1EADF', fg: '#3A3128', sub: '#9A8C7A' }, { k: 'pink', n: '핑크', bg: '#F8D7E0', fg: '#5A2234', sub: '#B46A82' }, { k: 'olive', n: '올리브', bg: '#5E6B4E', fg: '#FFFFFF', sub: 'rgba(255,255,255,.65)' }];
  async function make4(day, L) {
    const o = ov('dk mm-mk'), v = vacOn(day), dt = pdL(day), title = vacLabel(v, day); let fr = FR[0], sel = pick4(L).map(x => L.indexOf(x));
    o.innerHTML = `<div class="mm-hd"><button class="mm-bk" aria-label="닫기">✕</button><div class="mm-ht">네컷</div><span style="width:40px;flex:none"></span></div>
      <div class="mm-bd"><div class="mm-stage" style="height:min(58vh,520px)"><img alt=""></div><div class="mm-opts">${FR.map((x, i) => `<button class="sw${i ? '' : ' on'}" data-f="${i}" style="background:${x.bg}" aria-label="${x.n}"></button>`).join('')}</div><div class="mm-opts"><button data-x="pick">${L.length > 4 ? '사진 4장 고르기' : '사진 순서 그대로'}</button></div><div class="mm-msg"></div></div>
      <div class="mm-ft"><button class="mm-btn s" data-x="save" disabled>${IC.save(18)}저장</button><button class="mm-btn p" data-x="share" disabled>${IC.share(18)}공유하기</button></div>`;
    o.querySelector('.mm-bk').onclick = () => closeOv(o);
    const img = o.querySelector('.mm-stage img'), msg = o.querySelector('.mm-msg'); let file = null, job = 0;
    const ims = await Promise.all(L.map(x => imgOf(x.path).catch(() => null)));
    async function draw() {
      const my = ++job; o.querySelectorAll('.mm-ft button').forEach(b => b.disabled = true);
      const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
      c.fillStyle = fr.bg; c.fillRect(0, 0, W, H);
      txt(c, 'ZZAMTIGER  4CUT', W / 2, 150, { size: 30, w: 900, align: 'center', color: fr.fg });
      txt(c, title, W / 2, 232, { size: 58, w: 900, align: 'center', color: fr.fg, max: 900 });
      txt(c, `${dt.getFullYear()}.${pad(dt.getMonth() + 1)}.${pad(dt.getDate())} ${KO[dt.getDay()]}요일`, W / 2, 288, { size: 30, w: 600, align: 'center', color: fr.sub });
      const gx = 64, gap = 22, cw = (W - gx * 2 - gap) / 2, ch = cw * 4 / 3, gy = 350, pics = sel.slice(0, 4);
      for (let n = 0; n < 4; n++) {
        const x = gx + (n % 2) * (cw + gap), y = gy + Math.floor(n / 2) * (ch + gap), i = pics[n];
        c.save(); rr(c, x, y, cw, ch, 22); c.clip(); c.fillStyle = 'rgba(128,128,128,.25)'; c.fillRect(x, y, cw, ch);
        if (i != null && ims[i]) {
          coverImg(c, ims[i], x, y, cw, ch, 1, .4); const g = c.createLinearGradient(0, y + ch * .55, 0, y + ch); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = g; c.fillRect(x, y, cw, ch);
          txt(c, hm(new Date(L[i].taken_at)), x + 28, y + ch - (L[i].caption ? 70 : 32), { size: 52, w: 900, sh: 'rgba(0,0,0,.35)' });
          if (L[i].caption) txt(c, L[i].caption, x + 30, y + ch - 30, { size: 28, w: 700, max: cw - 56, sh: 'rgba(0,0,0,.4)' });
          const nm = who(L[i].user_id); if (nm) txt(c, nm, x + 26, y + 50, { size: 24, w: 800, sh: 'rgba(0,0,0,.45)', max: cw - 50 });
        }
        c.restore();
      }
      const fy = gy + ch * 2 + gap + 96; txt(c, `오늘의 추억 · 사진 ${L.length}장`, W / 2, fy, { size: 30, w: 700, align: 'center', color: fr.sub });
      txt(c, '짬타이거', W / 2, H - 90, { size: 26, w: 900, align: 'center', color: fr.fg });
      const b = await new Promise(r => cv.toBlob(r, 'image/png')); cv.width = cv.height = 0; if (my !== job || !b) return;
      file = new File([b], `zzamtiger_4cut_${day.replace(/-/g, '')}.png`, { type: 'image/png' });
      if (img.src) URL.revokeObjectURL(img.src); img.src = URL.createObjectURL(b);
      msg.textContent = L.length < 4 ? `사진이 ${L.length}장이라 빈 칸이 있어요` : '';
      o.querySelectorAll('.mm-ft button').forEach(x => { x.disabled = false; x.onclick = () => (x.dataset.x === 'save' ? saveFile(file) : shareFile(file)); });
    }
    o.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { fr = FR[+b.dataset.f]; o.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('on', x === b)); draw(); });
    o.querySelector('[data-x=pick]').onclick = () => { if (L.length > 4) chooser(L, sel, s => { sel = s; draw(); }); };
    o._onClose = () => { if (img.src) setTimeout(() => URL.revokeObjectURL(img.src), 500); };
    draw();
  }
  async function chooser(L, cur, cb) {
    const o = ov('dk mm-pick'); let s = cur.slice(0, 4); const U = await urls(L.map(x => x.thumb || x.path));
    o.innerHTML = `<div class="mm-hd"><button class="mm-bk" aria-label="닫기">✕</button><div class="mm-ht">사진 4장 고르기</div><span style="width:40px;flex:none"></span></div><div class="mm-bd"><div class="mm-pk">${L.map((x, i) => `<button data-i="${i}"><img src="${E(U[x.thumb || x.path] || '')}" alt=""><b></b><span>${hm(new Date(x.taken_at))}</span></button>`).join('')}</div></div><div class="mm-ft" style="grid-template-columns:1fr"><button class="mm-btn p" data-x="ok">이 4장으로 만들기</button></div>`;
    const paint = () => o.querySelectorAll('.mm-pk button').forEach(b => { const n = s.indexOf(+b.dataset.i); b.classList.toggle('on', n >= 0); b.querySelector('b').textContent = n >= 0 ? n + 1 : ''; o.querySelector('[data-x=ok]').disabled = !s.length; });
    o.querySelectorAll('.mm-pk button').forEach(b => b.onclick = () => { const i = +b.dataset.i, n = s.indexOf(i); if (n >= 0) s.splice(n, 1); else if (s.length < 4) s.push(i); else toast('4장까지 고를 수 있어요'); paint(); });
    o.querySelector('.mm-bk').onclick = () => closeOv(o);
    o.querySelector('[data-x=ok]').onclick = () => { closeOv(o); cb(s.slice().sort((a, b) => a - b)); };
    paint();
  }

})();
