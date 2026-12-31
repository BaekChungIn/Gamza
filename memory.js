/* =====================================================================
   memory.js — 추억 (휴가 · 외박 · 외출) + 일상 공유가 같이 쓰는 카메라 · 저장 · 보기
   · 움짤 : 앱 안 카메라로 2.5초 찍기 → 앞으로 + 뒤로 이어지는 약 5초 무음 반복 영상(초당 15장)
   · 용량 : 서버에는 "앞으로 가는 절반"만 작게 저장하고(약 0.25MB), 거꾸로 가는 절반은 보는 폰에서 만들어요
   · 한 번 본 사진 · 움짤은 폰에 저장해 두고 다시 내려받지 않아요 (파일 이름 기준 캐시)
   · 글 : 사진 없이 배경을 골라 글만 올릴 수 있어요
   · 브이로그 · 네컷 · 움짤 저장/공유, 추억 모아보기 (날짜별 / 달력 / 휴가별)
   · 추억이 보이는 곳 : 캘린더 날짜 칸 · 등록한 일정 · 홈 캘린더 카드 · Q&A(그날의 추억, 지난 질문 달력)
   · 휴가 · 외박 · 외출 날에는 선물 상자처럼 프로필 위에 카메라가 떠요
   · 저장 : memories 테이블 + memories 비공개 버킷 (schema_plus43 · 44 · 45.sql)
   · 일상 공유(홈 프로필 · 전체화면 · 설정)는 daily.js 에 있어요
   ===================================================================== */
(function () {
  'use strict';
  const BK = 'memories', KO = '일월화수목금토';
  const FPS = 15, SHOT = 2.5, NF = 38, CW = 576, CH = 720;   // 2.5초 × 초당 15장 = 38장 → 앞 + 뒤 74장 = 약 5초
  const UP_BPS = 8e5, LOOP_BPS = 1.5e6;                      // 서버에 올리는 절반 / 이 폰에서만 쓰는 반복본
  const VKX = { vacation: { n: '휴가', c: '#6B7B5C' }, stay: { n: '외박', c: '#5B8A99' }, out: { n: '외출', c: '#C99A4B' } };
  const FF = 'Pretendard, -apple-system, "Apple SD Gothic Neo", "Noto Sans KR", "Noto Sans CJK KR", sans-serif';
  const M = { list: null, loading: null, url: {}, blob: {}, view: 'list', pill: null, mode: 'clip' };
  const DY = () => window.ZTD || null;   // 일상 공유(daily.js)
  const pad = n => String(n).padStart(2, '0');
  const ymdL = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const pdL = s => { const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
  const hm = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const raf = () => new Promise(r => requestAnimationFrame(r));
  const toast = m => { try { if (typeof zpToast === 'function') zpToast(m); else if (typeof showAlert === 'function') showAlert('알림', E(m)); } catch (e) { } };
  const alertX = (t, h) => { try { if (typeof showAlert === 'function') showAlert(t, h); else alert(t); } catch (e) { } };
  const ME = () => (typeof me !== 'undefined' && me) ? me : null;
  const PT = () => (typeof partner !== 'undefined' && partner) ? partner : null;
  const etext = e => `${(e && e.message) || ''} ${(e && e.code) || ''} ${(e && e.error) || ''} ${(e && e.statusCode) || ''}`;
  function needSQL(e) {
    const s = etext(e);
    if (/to_couple|to_friends|'txt' column|'bg' column|daily_|save_media_consent/i.test(s)) return ['일상 공유를 쓰려면', 'schema_plus45.sql'];
    if (/'clip' column|mime type|invalid_mime|maximum allowed size|payload too large|entity too large/i.test(s)) return ['움짤을 저장하려면', 'schema_plus45.sql'];
    if (/memories|schema cache|PGRST205|42P01|bucket not found|does not exist/i.test(s)) return ['추억을 저장하려면', 'schema_plus43.sql'];
    return null;
  }
  const errHTML = e => { const n = needSQL(e); return n ? `${n[0]} Supabase SQL Editor에서<br><span style="font-weight:800;color:#191F28">${n[1]}</span> 파일을 한 번 실행해 주세요.` : E((e && (e.message || e.error)) || e || '알 수 없는 오류'); };

  /* ---------- 앱 색 (군별 테마를 그대로 따라가요) ---------- */
  const cssv = (n, d) => { try { return getComputedStyle(document.documentElement).getPropertyValue(n).trim() || d; } catch (e) { return d; } };
  const TH = () => ({ g: cssv('--mil-green', '#6B7B5C'), d: cssv('--mil-dark', '#283224'), d3: cssv('--mil-dark3', '#485642'), t0: cssv('--mil-t0', '#E8ECE5'), t1: cssv('--mil-t1', '#9CAEA4') });
  const rgba = (h, a) => { const s = String(h).replace('#', ''), n = parseInt(s.length === 3 ? s.replace(/./g, '$&$&') : s, 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
  const CREAM = '#F4EFDF', GOLD = '#E9B949';

  /* ---------- 휴가 · 외박 · 외출 ---------- */
  function sid() { try { const S = typeof S_ === 'function' ? S_() : null; if (S) return S.id; } catch (e) { } const m = ME(); return m && m.id; }
  function vacOn(day) {
    if (typeof leaveOn === 'function') return leaveOn(day);   // index.html 의 휴가 날 질문과 같은 일정을 봐요
    try {
      if (typeof vacs === 'undefined' || !Array.isArray(vacs)) return null; const s = sid();
      return vacs.filter(v => (!v.created_by || v.created_by === s) && v.start_date <= day && v.end_date >= day).sort((a, b) => (a.start_date < b.start_date ? 1 : -1))[0] || null;
    } catch (e) { return null; }
  }
  const kindOf = v => (v && VKX[v.kind]) ? v.kind : 'vacation';
  function vacLabel(v, day) {
    if (!v) return '일상'; const k = kindOf(v), t = (v.title || VKX[k].n).trim();
    if (k === 'out' || v.start_date === v.end_date) return t;
    return `${t} ${Math.round((pdL(day) - pdL(v.start_date)) / 864e5) + 1}일차`;
  }
  function who(uid) { const m = ME(), p = PT(); if (m && uid === m.id) return m.nickname || '나'; if (p && uid === p.id) return p.nickname || '연인'; const f = frOf(uid); return f ? f.nickname || '친구' : ''; }
  function frOf(uid) { try { return (typeof friends !== 'undefined' && Array.isArray(friends) && friends.find(x => x.uid === uid)) || null; } catch (e) { return null; } }
  const chipOf = v => v ? VKX[kindOf(v)] : { n: '일상', c: '#8A9A80' };
  /* 군인은 휴가 · 외박 · 외출이 아닌 날엔 부대 안이라 사진 대신 글만 올려요 (부대 안 촬영 금지) */
  function onBase(day) {
    const m = ME(); if (!m || m.gender !== 'M' || !m.enlist_date) return false; const d = day || ymdL(new Date());
    try { const r = rankOf(m, pdL(d)).r; if (r === '전역') return false; } catch (e) { }
    if (d < String(m.enlist_date).slice(0, 10) || (m.discharge_date && d > String(m.discharge_date).slice(0, 10))) return false; return !vacOn(d);
  }
  /* 그날 계급에 맞는 캐릭터 */
  function charSrc(day) {
    const m = ME();
    try {
      if (m && m.gender === 'F') return m.gf_theme === 'cat' ? 'gf_cat.png' : 'gf_bear.png';
      const S = S_(), r = S && S.enlist_date ? rankOf(S, day ? pdL(day) : new Date()).r : '이병'; return rankFile(r, S && S.bf_theme);
    } catch (e) { return 'tiger_ilb.png'; }
  }
  function cntText(L) { const c = L.filter(x => x.clip).length, t = L.filter(x => !x.path && x.txt).length, p = L.length - c - t; return [c ? `움짤 ${c}개` : '', p ? `사진 ${p}장` : '', t ? `글 ${t}개` : ''].filter(Boolean).join(' · ') || '사진 0장'; }

  /* ---------- 데이터 ---------- */
  async function load(force) {
    if (M.list && !force) return M.list;
    if (M.loading) return M.loading;
    M.loading = (async () => {
      try {
        const m = ME(), p = PT(), ids = [m && m.id, p && p.id].filter(Boolean); if (!ids.length) return (M.list = []);
        const { data, error } = await sb.from('memories').select('*').in('user_id', ids).order('taken_at', { ascending: false }).limit(3000);
        if (error) throw error; const was = M.list && M.list.length; M.list = (data || []).reverse(); M.at = performance.now(); if (M.list.length < 3000) sweep(ids, M.list); if (was !== M.list.length) touch(); return M.list;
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
  async function dl(path) { const { data, error } = await sb.storage.from(BK).download(path); if (error || !data) throw error || new Error('download'); return data; }

  /* ---------- 폰에 저장해 두기 : 한 번 받은 파일은 다시 받지 않아요 ----------
     비공개 파일은 볼 때마다 주소(토큰)가 바뀌어서 주소로 저장하면 매번 새로 받게 돼요. 그래서 파일 이름으로 저장해요. */
  const CN = 'zz-media-1', ck = p => `${location.origin}/__mem/${encodeURI(p)}`, cp = u => { try { return decodeURI(new URL(u).pathname).replace(/^\/__mem\//, ''); } catch (e) { return ''; } };
  let cacheP = null; const cache = () => { try { return window.caches && !M.out ? (cacheP = cacheP || caches.open(CN).catch(() => null)) : Promise.resolve(null); } catch (e) { return Promise.resolve(null); } };
  async function cGet(p) { try { const c = await cache(), r = c && await c.match(ck(p)); return r ? await r.blob() : null; } catch (e) { return null; } }
  async function cPut(p, b) { try { const c = await cache(); if (c && b && b.size) await c.put(ck(p), new Response(b, { headers: { 'Content-Type': b.type || 'application/octet-stream' } })); } catch (e) { } }
  async function cEach(fn) { try { const c = await cache(); if (!c) return; for (const r of await c.keys()) if (fn(cp(r.url))) await c.delete(r); } catch (e) { } }
  const cDel = ps => { const S = new Set(ps.filter(Boolean)); return cEach(p => S.has(bare(p))); };
  /* 지워졌거나 더 이상 공개되지 않은 것은 이 폰에 남은 사본도 지워요 */
  const filesOf = L => new Set(L.flatMap(x => [x.path, x.thumb, x.clip]).filter(Boolean)), bare = p => p.replace(/\.loop$/, '');
  let swept = 0; function sweep(owners, rows) {
    if (Date.now() - swept < 3 * 60e3) return; swept = Date.now();
    setTimeout(async () => {
      try {
        const D = DY(), ok = filesOf(M.list || rows), fr = D && D.ok ? new Set(D.from || []) : null, F = [];
        await cEach(p => { const o = p.split('/')[0]; if (owners.includes(o)) return !ok.has(bare(p)); if (!fr) return false; if (!fr.has(o)) return true; F.push(p); return false; }); if (!F.length) return;
        const { data, error } = await sb.from('memories').select('path,thumb,clip').in('user_id', [...new Set(F.map(p => p.split('/')[0]))]).in('day', [...new Set(F.map(p => p.split('/')[1]))]).limit(5000);
        if (!error && data) { const ok2 = filesOf(data), S = new Set(F); cEach(p => S.has(p) && !ok2.has(bare(p))); }
      } catch (e) { }
    }, 4000);
  }
  async function trim() { try { const c = await cache(); if (!c) return; const K = await c.keys(), L = K.filter(r => /\.loop$/.test(r.url)), F = K.filter(r => !/\.loop$/.test(r.url)); for (const r of L.slice(0, Math.max(0, L.length - 60))) await c.delete(r); for (const r of F.slice(0, Math.max(0, F.length - 600))) await c.delete(r); } catch (e) { } }
  setTimeout(async () => { await trim(); try { const c = await cache(); if (c && ME() && !M.list && (await c.keys()).length) await load(); } catch (e) { } }, 15000);
  let sq = [], st = 0;
  function signed(p) { const c = M.url[p]; if (c && c.t > Date.now()) return Promise.resolve(c.u); return new Promise(r => { sq.push([p, r]); if (!st) st = setTimeout(async () => { const L = sq; sq = []; st = 0; const U = await urls(L.map(x => x[0])); L.forEach(([k, f]) => f(U[k] || null)); }, 12); }); }
  const INF = {};
  function fileOf(p) {   // 사진 · 움짤 파일 하나 (폰에 있으면 그대로, 없으면 한 번만 받아요)
    return INF[p] || (INF[p] = (async () => {
      const c = await cGet(p); if (c) return c; let b = null; const u = await signed(p); if (u) try { const r = await fetch(u); if (r.ok) b = await r.blob(); } catch (e) { }
      if (!b) b = await dl(p); await cPut(p, b); return b;
    })().finally(() => { delete INF[p]; }));
  }
  const isHalf = p => /_h\.(mp4|webm)$/.test(p || ''), LP = {}; let lq = Promise.resolve();
  function loopOf(p) {   // 반복 재생용 움짤 : 뒤로 가는 절반을 이 폰에서 만들어 저장해 둬요
    if (!isHalf(p)) return fileOf(p);
    return LP[p] || (LP[p] = (async () => {
      const k = p + '.loop', c = await cGet(k); if (c) return c; const raw = await fileOf(p);
      const run = lq.then(async () => { const fr = await clipFrames(raw, 0, 0, true); try { if (!fr || fr.length < 2) throw new Error('frames'); const b = await encodeLoop(fr); if (!b) throw new Error('loop'); await cPut(k, b); return b; } finally { drop(fr); } });
      lq = run.catch(() => { }); try { return await run; } catch (e) { console.warn('loop', e); return raw; }
    })().finally(() => { delete LP[p]; }));
  }
  /* 화면 하나가 쓰는 임시 주소 묶음 (닫을 때 한꺼번에 비워요) */
  function bag() { let U = [], off = false; const add = b => { const u = URL.createObjectURL(b); if (off) { URL.revokeObjectURL(u); return ''; } U.push(u); return u; }; return { add, src: async p => add(await fileOf(p)), loop: async p => add(await loopOf(p)), free: () => { off = true; U.forEach(u => URL.revokeObjectURL(u)); U = []; } }; }
  /* 화면 근처에 온 사진만 불러와요 : <img data-p="파일"> */
  function lazy(root, B, sc) {
    const put = async i => {
      if (i._on) return; i._on = 1; try { const u = await B.src(i.dataset.p); if (u) { i.onload = () => i.classList.add('ok'); i.src = u; } }
      catch (e) { i._on = 0; i._n = (i._n || 0) + 1; if (!i.isConnected) return; if (i._n < 3) setTimeout(() => put(i), 3000); else if (!i.nextElementSibling || !i.nextElementSibling.matches('.mm-er')) i.insertAdjacentHTML('afterend', '<span class="mm-er">불러오지 못했어요</span>'); }
    }, L = root.querySelectorAll('img[data-p]');
    if (!window.IntersectionObserver) { L.forEach(put); return null; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); put(e.target); } }), { root: sc || null, rootMargin: '400px 200px' }); L.forEach(i => io.observe(i)); return io;
  }
  async function imgOf(path) {
    if (M.blob[path]) return M.blob[path];
    const im = new Image(); im.src = URL.createObjectURL(await fileOf(path)); await im.decode(); M.blob[path] = im; return im;
  }
  const stillOf = x => x.path ? imgOf(x.path) : Promise.resolve(M.blob['t:' + x.id] = M.blob['t:' + x.id] || textCv(x, 810, 1012));   // 네컷 · 브이로그에 넣을 그림 (글은 그려서)
  function freeBlobs() { if (document.querySelector('.mm-mk')) return; Object.values(M.blob).forEach(im => { try { if (im.src) URL.revokeObjectURL(im.src); else drop([im]); } catch (e) { } }); M.blob = {}; }
  async function fileImg(file) { const u = URL.createObjectURL(file), im = new Image(); im.src = u; try { await im.decode(); } catch (e) { await new Promise((res, rej) => { im.onload = res; im.onerror = rej; }); } return { im, u }; }

  /* ---------- 캔버스 도구 ---------- */
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const drop = L => new Set(L || []).forEach(c => { try { c.width = c.height = 0; } catch (e) { } });
  const dimOf = im => im.videoWidth ? [im.videoWidth, im.videoHeight] : [im.naturalWidth || im.width, im.naturalHeight || im.height];
  function coverImg(c, im, x, y, w, h, s, ay) {
    const d = im ? dimOf(im) : [0, 0]; if (!d[0]) { c.fillStyle = '#222'; c.fillRect(x, y, w, h); return; }
    const k = Math.max(w / d[0], h / d[1]) * (s || 1), dw = d[0] * k, dh = d[1] * k;
    c.drawImage(im, x + (w - dw) / 2, y + (h - dh) * (ay == null ? .5 : ay), dw, dh);
  }
  /* 안드로이드 · 크롬은 WebP, 아이폰은 WebP 로 저장을 못 해서 JPEG 로 (위치 · 기기 정보는 이때 다 빠져요) */
  let WP = null; const toB = (cv, t, q) => new Promise(r => cv.toBlob(r, t, q));
  async function imgBlob(cv, q) {
    if (WP === null) { const t = mk(2, 2); t.getContext('2d').fillRect(0, 0, 2, 2); const b = await toB(t, 'image/webp', .8); WP = !!(b && b.type === 'image/webp'); }
    if (WP) { const b = await toB(cv, 'image/webp', q); if (b && b.type === 'image/webp') return b; } return toB(cv, 'image/jpeg', q);
  }
  async function shrink(im, max, q, cap) {
    const [w0, h0] = dimOf(im), k = Math.min(1, max / Math.max(w0, h0)), cv = mk(w0 * k, h0 * k), c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(im, 0, 0, cv.width, cv.height);
    const w = cv.width, h = cv.height; let b = await imgBlob(cv, q); for (let i = 0; cap && b && b.size > cap && i < 3; i++) b = await imgBlob(cv, q -= .12); drop([cv]); if (!b) throw new Error('사진을 줄이지 못했어요'); return { b, w, h };
  }
  function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function txt(c, s, x, y, o) {
    o = o || {}; let sz = o.size || 40; c.font = `${o.w || 800} ${sz}px ${FF}`; if (o.max) while (sz > 12 && c.measureText(s).width > o.max) { sz -= 2; c.font = `${o.w || 800} ${sz}px ${FF}`; }
    c.textAlign = o.align || 'left'; c.textBaseline = 'alphabetic';
    if (o.sh) { c.shadowColor = o.sh; c.shadowBlur = o.sb || 18; c.shadowOffsetY = o.sy || 2; }
    c.fillStyle = o.color || '#fff'; c.fillText(s, x, y); c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0; return sz;
  }
  function blurOf(im, w, h) { const t = mk(24, 24 * h / w); coverImg(t.getContext('2d'), im, 0, 0, t.width, t.height); return t; }
  const ease = t => t < 0 ? 0 : t > 1 ? 1 : 1 - Math.pow(1 - t, 3);
  async function fontsFor(s) { try { if (document.fonts && document.fonts.load) await Promise.race([Promise.all([600, 700, 800, 900].map(w => document.fonts.load(`${w} 40px Pretendard`, s + '0123456789:.·일차오늘의순간요'))), sleep(1500)]); } catch (e) { } }

  /* ================= 글 : 빈 화면이나 배경에 글자만 ================= */
  const BGS = [
    { k: 'white', n: '흰 화면', fg: '#191F28', c: ['#FFFFFF'] }, { k: 'black', n: '검은 화면', fg: '#FFFFFF', c: ['#14171C'] }, { k: 'cream', n: '크림', fg: '#3A3626', c: ['#F6F0E0'] },
    { k: 'olive', n: '올리브', fg: '#FFFFFF', c: ['#7C8C6B', '#465339'] }, { k: 'camo', n: '위장', fg: '#FFFFFF', c: ['#5C6A4B'], p: 'camo' }, { k: 'pink', n: '핑크', fg: '#6B3547', c: ['#F3D0D8'] },
    { k: 'heart', n: '하트', fg: '#D2456F', c: ['#FFF3F6'], p: 'heart' }, { k: 'sky', n: '하늘', fg: '#2C4A62', c: ['#C8DDED'] }, { k: 'sunset', n: '노을', fg: '#FFFFFF', c: ['#FFB27A', '#E8697F', '#6D4C93'] },
    { k: 'night', n: '밤하늘', fg: '#FFFFFF', c: ['#111733', '#34406F'], p: 'star' }, { k: 'paper', n: '편지지', fg: '#4A4030', c: ['#FFFBF0'], p: 'line' }, { k: 'grid', n: '모눈', fg: '#2C3A4B', c: ['#FFFFFF'], p: 'grid' },
  ];
  const bgOf = k => BGS.find(x => x.k === k) || BGS[0], rnd = n => { let a = n; return () => { a = (a * 16807) % 2147483647; return (a - 1) / 2147483646; }; };
  function paintBg(c, k, x, y, w, h) {
    const b = bgOf(k), u = w / 100; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    if (b.c.length > 1) { const g = c.createLinearGradient(x, y, x + w * .35, y + h); b.c.forEach((v, i) => g.addColorStop(i / (b.c.length - 1), v)); c.fillStyle = g; } else c.fillStyle = b.c[0]; c.fillRect(x, y, w, h);
    if (b.p === 'camo') { const R = rnd(77), q = 4.2 * u; ['#465339', '#7F8B63', '#35402B'].forEach(v => { c.fillStyle = v; for (let i = 0; i < 15; i++) { let px = Math.floor(R() * 25) * q, py = Math.floor(R() * (h / q)) * q; for (let j = 0; j < 13; j++) { c.fillRect(x + px, y + py, q * (1 + Math.floor(R() * 3)) + .5, q + .5); px += (Math.floor(R() * 3) - 1) * q; py += (Math.floor(R() * 3) - 1) * q; } } }); c.fillStyle = 'rgba(30,38,24,.28)'; c.fillRect(x, y, w, h); }
    if (b.p === 'star') { const R = rnd(31); for (let i = 0; i < 70; i++) { c.globalAlpha = .25 + R() * .7; c.fillStyle = i % 9 ? '#fff' : '#FFE9A8'; c.beginPath(); c.arc(x + R() * w, y + R() * h, (.15 + R() * .42) * u, 0, 7); c.fill(); } c.globalAlpha = 1; c.fillStyle = '#FFF1C4'; c.beginPath(); c.arc(x + 82 * u, y + 15 * u, 6 * u, 0, 7); c.fill(); c.fillStyle = '#1B2346'; c.beginPath(); c.arc(x + 79 * u, y + 13.4 * u, 5.4 * u, 0, 7); c.fill(); }
    if (b.p === 'line') { c.fillStyle = 'rgba(150,126,82,.24)'; for (let v = 13 * u; v < h; v += 9.5 * u) c.fillRect(x + 7 * u, y + v, w - 14 * u, Math.max(1, .3 * u)); }
    if (b.p === 'grid') { c.fillStyle = 'rgba(90,130,170,.16)'; for (let v = 6 * u; v < h; v += 6.25 * u) c.fillRect(x, y + v, w, Math.max(1, .22 * u)); for (let v = 6.25 * u; v < w; v += 6.25 * u) c.fillRect(x + v, y, Math.max(1, .22 * u), h); }
    if (b.p === 'heart') { c.fillStyle = 'rgba(242,140,170,.3)'; for (let r = 0; r * 17 * u < h + 17 * u; r++) for (let i = 0; i < 7; i++) { const s = 2.1 * u, hx = x + (i * 17 + (r % 2 ? 8.5 : 0)) * u, hy = y + (r * 17 + 6) * u; c.beginPath(); c.moveTo(hx, hy + s); c.bezierCurveTo(hx - s * 2, hy - s * .4, hx - s, hy - s * 1.5, hx, hy - s * .5); c.bezierCurveTo(hx + s, hy - s * 1.5, hx + s * 2, hy - s * .4, hx, hy + s); c.fill(); } }
    c.restore();
  }
  const BGU = {}; function bgURL(k) { k = bgOf(k).k; if (!BGU[k]) { const cv = mk(400, 500); paintBg(cv.getContext('2d'), k, 0, 0, 400, 500); BGU[k] = cv.toDataURL('image/jpeg', .9); drop([cv]); } return BGU[k]; }
  /* 글자 수에 맞는 글자 크기 (칸 너비 = 1 기준) */
  function fitK(t, ratio) {
    const U = String(t || '').split('\n').map(l => [...l].reduce((v, ch) => v + (/[\x20-\x7e]/.test(ch) ? .56 : 1), 0)), H = (ratio || 1.25) * .74, KS = [.15, .13, .112, .097, .084, .073, .063, .055, .048], per = k => .84 / (k * .93);
    if (U.length > 1) for (const k of KS.slice(0, 5)) if (U.every(u => u <= per(k)) && U.length * k * 1.42 <= H) return k;   // 직접 줄을 나눴으면 그 줄 그대로
    for (const k of KS) { const n = Math.max(1, Math.floor(per(k))); if (U.reduce((a, u) => a + Math.max(1, Math.ceil(u / n)), 0) * k * 1.42 <= H) return k; } return .042;
  }
  function wrap(c, t, max) {
    const out = []; String(t || '').split('\n').forEach(l => { let cur = ''; l.split(/(\s+)/).forEach(w => { if (c.measureText(cur + w).width <= max) { cur += w; return; } if (cur.trim()) out.push(cur.trimEnd()); cur = ''; if (c.measureText(w).width <= max) { cur = w.trimStart(); return; } for (const ch of w) { if (c.measureText(cur + ch).width > max) { out.push(cur); cur = ''; } cur += ch; } }); out.push(cur.trimEnd()); }); return out;
  }
  function paintText(c, x, X, Y, W, H) {
    const b = bgOf(x.bg), u = Math.min(W, H / 1.25); paintBg(c, x.bg, X, Y, W, H); let k = fitK(x.txt), L = []; for (; k > .02; k -= .004) { c.font = `800 ${k * u}px ${FF}`; L = wrap(c, x.txt, W * .84); if (L.length * k * u * 1.42 <= H * .78) break; }
    const lh = k * u * 1.42; c.fillStyle = b.fg; c.textAlign = 'center'; c.textBaseline = 'middle'; L.forEach((l, i) => c.fillText(l, X + W / 2, Y + H / 2 + (i - (L.length - 1) / 2) * lh)); c.textBaseline = 'alphabetic';
  }
  function textCv(x, w, h) { const cv = mk(w, h); paintText(cv.getContext('2d'), x, 0, 0, w, h); return cv; }
  const txHTML = x => `<div class="mm-tx" style="background-image:url(${bgURL(x.bg)});color:${bgOf(x.bg).fg};--k:${fitK(x.txt)}"><p>${E(x.txt)}</p></div>`;

  /* ================= 움짤 : 프레임 뽑기 → 앞뒤로 잇기 → MP4 ================= */
  /* 재생 중인 영상(카메라 · 파일)에서 정해진 시간 동안 초당 15장씩 뽑아요 */
  function grab(v, o) {
    return new Promise(res => {
      const gap = 1000 / FPS, t0 = performance.now(), clock = o.clock || (() => performance.now() - t0), got = []; let next = 0, ended = false;
      const onEnd = () => { ended = true; }; v.addEventListener('ended', onEnd);
      const fin = last => {
        v.removeEventListener('ended', onEnd); if (!got.length) return res(null);
        const n = Math.max(2, Math.min(o.n, Math.round(Math.min(o.ms, last) / 1000 * FPS))), out = []; let j = 0;
        for (let i = 0; i < n; i++) { const t = i * gap; while (j < got.length - 1 && Math.abs(got[j + 1].t - t) <= Math.abs(got[j].t - t)) j++; out.push(got[j].cv); }
        const keep = new Set(out); drop(got.map(g => g.cv).filter(c => !keep.has(c))); res(out);
      };
      const step = () => {
        if (o.stop && o.stop()) { v.removeEventListener('ended', onEnd); drop(got.map(g => g.cv)); return res(null); }
        const t = clock();
        if (t >= next - 5 && v.videoWidth) {
          const cv = mk(o.w, o.h), c = cv.getContext('2d'); if (o.mirror) { c.translate(o.w, 0); c.scale(-1, 1); }
          coverImg(c, v, 0, 0, o.w, o.h); got.push({ t: Math.max(0, t), cv }); next = Math.max(next + gap, t + gap * .5);
        }
        if (o.onp) o.onp(Math.min(1, t / o.ms));
        if (t >= o.ms || ended || performance.now() - t0 > o.ms * 3 + 4000) return fin(Math.max(t, gap));
        requestAnimationFrame(step);
      };
      step();
    });
  }
  const loopLen = n => Math.max(1, 2 * n - 2), loopAt = (i, n) => { const L = loopLen(n), k = i % L; return k < n ? k : L - k; };
  function playLoop(cv, frames, bar) {
    const c = cv.getContext('2d'), n = frames.length, t0 = performance.now(); let on = true, last = -1;
    const step = () => { if (!on) return; const k = loopAt(Math.floor((performance.now() - t0) / 1000 * FPS), n); if (k !== last) { last = k; try { c.drawImage(frames[k], 0, 0, cv.width, cv.height); } catch (e) { } if (bar) bar.style.transform = `scaleX(${n > 1 ? k / (n - 1) : 1})`; } requestAnimationFrame(step); };
    step(); return () => { on = false; };
  }

  /* ---- MP4 상자 만들기 (H.264 한 트랙, 소리 없음, 바로 재생되는 구조) ---- */
  const cat = a => { let l = 0; a.forEach(x => { l += x.length; }); const u = new Uint8Array(l); let p = 0; a.forEach(x => { u.set(x, p); p += x.length; }); return u; };
  const u32 = (...v) => { const u = new Uint8Array(v.length * 4), d = new DataView(u.buffer); v.forEach((x, i) => d.setUint32(i * 4, x >>> 0)); return u; };
  const u16 = (...v) => { const u = new Uint8Array(v.length * 2), d = new DataView(u.buffer); v.forEach((x, i) => d.setUint16(i * 2, x & 65535)); return u; };
  const str = s => Uint8Array.from(s, c => c.charCodeAt(0));
  const box = (t, ...p) => { const b = cat(p); return cat([u32(b.length + 8), str(t), b]); };
  function muxMp4(S, o) {
    const n = S.length, ts = o.fps * 100, dur = n * 100, now = Math.floor(Date.now() / 1000) + 2082844800, MTX = u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000), keys = [];
    S.forEach((s, i) => { if (s.key) keys.push(i + 1); });
    const P = { bt709: 1, bt470bg: 5, smpte170m: 6 }, X = { bt709: 1, smpte170m: 6, 'iec61966-2-1': 13 }, Y = { rgb: 0, bt709: 1, bt470bg: 5, smpte170m: 6 }, cs = o.color || {};
    const colr = P[cs.primaries] && X[cs.transfer] && Y[cs.matrix] != null ? [box('colr', str('nclx'), u16(P[cs.primaries], X[cs.transfer], Y[cs.matrix]), new Uint8Array([cs.fullRange ? 128 : 0]))] : [];
    const moov = off => box('moov',
      box('mvhd', u32(0, now, now, ts, dur, 0x10000), u16(0x100, 0), u32(0, 0), MTX, u32(0, 0, 0, 0, 0, 0, 2)),
      box('trak',
        box('tkhd', u32(7, now, now, 1, 0, dur, 0, 0), u16(0, 0, 0, 0), MTX, u32(o.w * 65536, o.h * 65536)),
        box('mdia',
          box('mdhd', u32(0, now, now, ts, dur), u16(0x55C4, 0)),
          box('hdlr', u32(0, 0), str('vide'), u32(0, 0, 0), str('VideoHandler\0')),
          box('minf', box('vmhd', u32(1), u16(0, 0, 0, 0)), box('dinf', box('dref', u32(0, 1), box('url ', u32(1)))),
            box('stbl',
              box('stsd', u32(0, 1), box('avc1', u32(0), u16(0, 1), u32(0, 0, 0, 0), u16(o.w, o.h), u32(0x480000, 0x480000, 0), u16(1), new Uint8Array(32), u16(24, 65535), box('avcC', o.desc), ...colr, box('pasp', u32(1, 1)))),
              box('stts', u32(0, 1, n, 100)), box('stss', u32(0, keys.length, ...keys)), box('stsc', u32(0, 1, 1, n, 1)),
              box('stsz', u32(0, 0, n, ...S.map(s => s.d.length))), box('stco', u32(0, 1, off)))))));
    const ft = box('ftyp', str('isom'), u32(512), str('isomiso2avc1mp41')), size = S.reduce((a, s) => a + s.d.length, 0), mv = moov(ft.length + moov(0).length + 8);
    return new Blob([ft, mv, u32(size + 8), str('mdat'), ...S.map(s => s.d)], { type: 'video/mp4' });
  }
  /* 우리가 만든 MP4 를 다시 프레임으로 (브이로그 · 공유용) */
  function demux(u8) {
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), find = (name, s, e) => { while (s + 8 <= e) { const l = dv.getUint32(s), t = String.fromCharCode(u8[s + 4], u8[s + 5], u8[s + 6], u8[s + 7]); if (l < 8) return null; if (t === name) return [s + 8, Math.min(e, s + l)]; s += l; } return null; };
    let r = [0, u8.length]; for (const n of ['moov', 'trak', 'mdia', 'minf', 'stbl']) { r = find(n, r[0], r[1]); if (!r) return null; }
    const g = n => find(n, r[0], r[1]), sd = g('stsd'), sz = g('stsz'), co = g('stco'), ss = g('stss'); if (!sd || !sz || !co || dv.getUint32(co[0] + 4) !== 1 || dv.getUint32(sz[0] + 4) !== 0) return null;
    const a = find('avc1', sd[0] + 8, sd[1]); if (!a) return null; const cc = find('avcC', a[0] + 78, a[1]); if (!cc) return null;
    const desc = u8.slice(cc[0], cc[1]), n = dv.getUint32(sz[0] + 8), S = [], K = new Set(); if (ss) for (let i = 0; i < dv.getUint32(ss[0] + 4); i++) K.add(dv.getUint32(ss[0] + 8 + i * 4));
    let p = dv.getUint32(co[0] + 8); for (let i = 0; i < n; i++) { const l = dv.getUint32(sz[0] + 12 + i * 4); if (p + l > u8.length) return null; S.push({ d: u8.subarray(p, p + l), key: K.has(i + 1) }); p += l; }
    return { S, desc, w: dv.getUint16(a[0] + 24), h: dv.getUint16(a[0] + 26), codec: 'avc1.' + [1, 2, 3].map(i => desc[i].toString(16).padStart(2, '0')).join('') };
  }
  async function clipFrames(blob, w, h, half) {   // 앞으로 가는 절반만 뽑아요 (half : 파일이 이미 앞 절반만 있는 경우)
    if (window.VideoDecoder && window.EncodedVideoChunk) {
      try {
        const D = demux(new Uint8Array(await blob.arrayBuffer()));
        if (D && D.S.length && D.S[0].key) {
          if (!w) { w = D.w; h = D.h; } const n = half ? D.S.length : Math.floor((D.S.length + 2) / 2), out = []; let err = null;
          const dec = new VideoDecoder({ output: f => { try { const cv = mk(w, h), fw = f.displayWidth, fh = f.displayHeight, k = Math.max(w / fw, h / fh); cv.getContext('2d').drawImage(f, (w - fw * k) / 2, (h - fh * k) / 2, fw * k, fh * k); out.push(cv); } catch (e) { err = e; } f.close(); }, error: e => { err = e; } });
          dec.configure({ codec: D.codec, codedWidth: D.w, codedHeight: D.h, description: D.desc });
          for (let i = 0; i < n; i++) dec.decode(new EncodedVideoChunk({ type: D.S[i].key ? 'key' : 'delta', timestamp: i * 66667, data: D.S[i].d }));
          await Promise.race([dec.flush(), sleep(8000).then(() => { throw new Error('decode timeout'); })]); try { dec.close(); } catch (e) { }
          if (!err && out.length >= Math.min(n, 2)) return out; drop(out);
        }
      } catch (e) { console.warn('decode', e); }
    }
    const v = await openVid(blob); try { const len = (isFinite(v.duration) && v.duration > .4 ? v.duration : half ? SHOT : SHOT * 2) / (half ? 1 : 2); if (!w) { w = v.videoWidth || CW; h = v.videoHeight || CH; } await v.play(); return await grab(v, { ms: len * 1000, n: NF, w, h, clock: () => v.currentTime * 1000 }) || []; } finally { shutVid(v); }
  }
  function openVid(blob) {
    return new Promise((res, rej) => {
      const v = document.createElement('video'); v.muted = true; v.defaultMuted = true; v.playsInline = true; ['muted', 'playsinline', 'webkit-playsinline'].forEach(a => v.setAttribute(a, '')); v.preload = 'auto';
      v.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none;z-index:-1'; document.body.appendChild(v);
      const bad = () => { shutVid(v); rej(new Error('이 영상은 열 수 없어요')); }, tm = setTimeout(bad, 12000);
      let ok = false; const good = () => { if (ok) return; ok = true; clearTimeout(tm); v.onerror = null; res(v); }; v.onloadeddata = good; v.onerror = () => { clearTimeout(tm); if (!ok) bad(); };
      /* 아이폰은 재생 전에 loadeddata 가 안 올 때가 있어서, 길이만 알게 되면 잠깐 뒤에 진행해요 */
      v.onloadedmetadata = () => { if (v.readyState < 2) try { v.currentTime = .001; } catch (e) { } setTimeout(good, 900); };
      v.src = URL.createObjectURL(blob); v.load();
    });
  }
  function shutVid(v) { try { v.pause(); const u = v.src; v.removeAttribute('src'); v.load(); v.remove(); URL.revokeObjectURL(u); } catch (e) { } }

  /* ---- 영상 굽기 : 빠른 방식(WebCodecs) → 안 되면 실시간 녹화(MediaRecorder) ---- */
  function pickType() {
    if (!window.MediaRecorder || !MediaRecorder.isTypeSupported) return '';
    return ['video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(t => { try { return MediaRecorder.isTypeSupported(t); } catch (e) { return false; } }) || '';
  }
  /* 같은 용량이면 High 프로필이 더 깨끗해요. 안 되는 폰은 차례로 낮춰서 시도해요 */
  async function encWC(o) {
    if (!window.VideoEncoder || !window.VideoFrame) return null; let last = null;
    for (const codec of [...new Set([M.codec, 'avc1.640028', 'avc1.4D4028', 'avc1.42E028', 'avc1.42E01F'].filter(Boolean))]) {
      const cf = { codec, width: o.w, height: o.h, bitrate: o.bitrate, framerate: o.fps, avc: { format: 'avc' } };
      try { const s = await VideoEncoder.isConfigSupported(cf); if (!s || !s.supported) continue; } catch (e) { continue; }
      try { const b = await encOne(o, cf); if (b) M.codec = codec; return b; } catch (e) { last = e; console.warn(codec, e); if (o.cancel && o.cancel()) return null; }
    }
    if (last) throw last; return null;
  }
  async function encOne(o, cf) {
    const cv = o.cv || mk(o.w, o.h), c = cv.getContext('2d'), out = []; let err = null, desc = null, color = null;
    const enc = new VideoEncoder({ output: (ch, m) => { const d = new Uint8Array(ch.byteLength); ch.copyTo(d); out.push({ d, key: ch.type === 'key', t: ch.timestamp }); const dc = m && m.decoderConfig; if (dc && dc.description) { const q = dc.description; desc = new Uint8Array(q instanceof ArrayBuffer ? q.slice(0) : q.buffer.slice(q.byteOffset, q.byteOffset + q.byteLength)); color = dc.colorSpace || null; } }, error: e => { err = e; } });
    try {
      enc.configure(cf);
      for (let i = 0; i < o.n; i++) {
        if (err) throw err; if (o.cancel && o.cancel()) return null;
        await o.draw(i, c, false);
        const f = new VideoFrame(cv, { timestamp: Math.round(i * 1e6 / o.fps), duration: Math.round(1e6 / o.fps) }); enc.encode(f, { keyFrame: i % (o.gop || o.fps * 2) === 0 }); f.close();
        let g = 0; while (enc.encodeQueueSize > 6 && g++ < 2000 && !err) await sleep(4);
        if (i % 3 === 0) { if (o.onp) o.onp(i / o.n); await sleep(0); }
      }
      await Promise.race([enc.flush(), sleep(20000).then(() => { throw new Error('encode timeout'); })]);
    } finally { try { if (enc.state !== 'closed') enc.close(); } catch (e) { } if (!o.cv) drop([cv]); }
    if (err) throw err; if (!desc || out.length !== o.n || out.some((s, i) => i && s.t <= out[i - 1].t)) throw new Error('encode');
    if (o.onp) o.onp(1); return muxMp4(out, { w: o.w, h: o.h, fps: o.fps, desc, color });
  }
  async function encMR(o) {
    const P = HTMLCanvasElement.prototype, cap = P.captureStream || P.mozCaptureStream, mt = pickType(); if (!cap || !mt) throw new Error('unsupported');
    if (o.prepRT) await o.prepRT();
    const cv = o.cv || mk(o.w, o.h), c = cv.getContext('2d'); await o.draw(0, c, true);
    const st = cap.call(cv, 30), rec = new MediaRecorder(st, { mimeType: mt, videoBitsPerSecond: o.bitrate }), ch = [], done = new Promise(r => { rec.onstop = r; }); rec.ondataavailable = e => { if (e.data && e.data.size) ch.push(e.data); };
    rec.start(); const t0 = performance.now(); let last = 0;
    for (; ;) { if (o.cancel && o.cancel()) break; const i = Math.floor((performance.now() - t0) / 1000 * o.fps); if (i >= o.n) break; if (i !== last) { last = i; await o.draw(i, c, true); if (o.onp) o.onp(i / o.n); } await raf(); }
    rec.stop(); await done; st.getTracks().forEach(t => t.stop()); if (!o.cv) drop([cv]); if (o.cancel && o.cancel()) return null;
    const type = String(rec.mimeType || mt).split(';')[0], b = new Blob(ch, { type }); if (!b.size) throw new Error('empty'); if (o.onp) o.onp(1); return b;
  }
  async function encode(o) {
    try { const b = await encWC(o); if (b) return b; } catch (e) { console.warn('webcodecs', e); }
    if (o.cancel && o.cancel()) return null; return encMR(o);
  }
  const canVideo = () => !!(window.VideoEncoder || (window.MediaRecorder && HTMLCanvasElement.prototype.captureStream));
  const dims = f => ({ w: f[0].width - f[0].width % 2, h: f[0].height - f[0].height % 2 });
  function encodeHalf(frames, cancel) { const n = frames.length, d = dims(frames); return encode({ w: d.w, h: d.h, fps: FPS, n, gop: 1e6, bitrate: UP_BPS, cancel, draw: (i, c) => { c.drawImage(frames[i], 0, 0, d.w, d.h); } }); }
  function encodeLoop(frames, cancel) { const n = frames.length, d = dims(frames); return encode({ w: d.w, h: d.h, fps: FPS, n: loopLen(n), bitrate: LOOP_BPS, cancel, draw: (i, c) => { c.drawImage(frames[loopAt(i, n)], 0, 0, d.w, d.h); } }); }
  const extOf = b => /mp4/.test(b.type) ? 'mp4' : 'webm';

  /* ---------- 저장 · 지우기 ---------- */
  /* o = { still, clip, loop, txt, bg, caption, at, vis:{ c:연인, f:친구 } } */
  async function saveMem(o) {
    const m = ME(); if (!m) throw new Error('로그인이 필요해요');
    const at = o.at, day = ymdL(at), id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`, base = `${m.id}/${day}/${id}`, sto = sb.storage.from(BK), done = [];
    const up = async (p, b) => { const r = await sto.upload(p, b, { contentType: b.type, upsert: false, cacheControl: '31536000' }); if (r.error) throw r.error; done.push(p); cPut(p, b); return p; }, ext = b => /webp/.test(b.type) ? 'webp' : 'jpg';
    const v = vacOn(day), row = { day, taken_at: at.toISOString(), caption: String(o.caption || '').trim().slice(0, 40), vac_id: v && v.id != null ? String(v.id) : null, kind: v ? kindOf(v) : null };
    if (DY() && DY().ok) { row.to_couple = !!(o.vis ? o.vis.c : true); row.to_friends = !!(o.vis && o.vis.f); }
    try {
      if (o.txt) { row.txt = String(o.txt).trim().slice(0, 200); row.bg = o.bg || 'white'; }
      else if (o.clip) { const c = await shrink(o.still, 640, .72, 6e4); row.clip = await up(`${base}_h.${extOf(o.clip)}`, o.clip); if (o.loop) cPut(row.clip + '.loop', o.loop); row.path = await up(`${base}.${ext(c.b)}`, c.b); row.w = c.w; row.h = c.h; }
      else { const b = await shrink(o.still, 1350, .78, 38e4), t = await shrink(o.still, 560, .7, 7e4); row.path = await up(`${base}.${ext(b.b)}`, b.b); row.thumb = await up(`${base}_t.${ext(t.b)}`, t.b); row.w = b.w; row.h = b.h; }
      const ins = await sb.from('memories').insert(row).select().single(); if (ins.error) throw ins.error;
      M.list = (M.list || []).concat([ins.data]).sort((a, b) => (a.taken_at < b.taken_at ? -1 : 1)); M.at = performance.now(); if (DY() && DY().added) DY().added(ins.data); touch(); return ins.data;
    } catch (e) { if (done.length) { try { await sto.remove(done); } catch (x) { } cDel(done); } throw e; }
  }
  async function delMem(x) {
    const r = await sb.from('memories').delete().eq('id', x.id); if (r.error) throw r.error; const fs = [x.path, x.thumb, x.clip].filter(Boolean);
    if (fs.length) { try { await sb.storage.from(BK).remove(fs); } catch (e) { } cDel(fs); }
    M.list = (M.list || []).filter(y => y.id !== x.id); M.at = performance.now(); if (DY() && DY().gone) DY().gone(x.id); touch();
  }
  async function visMem(x, vis) {   // 공개범위 바꾸기
    const u = { to_couple: !!vis.c, to_friends: !!vis.f }, r = await sb.from('memories').update(u).eq('id', x.id); if (r.error) throw r.error; Object.assign(x, u);
    const y = (M.list || []).find(z => z.id === x.id); if (y) Object.assign(y, u); if (DY() && DY().changed) DY().changed(x.id, u);
  }
  /* 회원 탈퇴 · 동의 철회 : 내가 올린 사진 · 움짤 · 글을 파일까지 모두 지워요 */
  window.memWipe = async function () {
    const m = ME(); if (!m) return 0; const { data, error } = await sb.from('memories').select('id,path,thumb,clip').eq('user_id', m.id).limit(20000); if (error) { if (/42P01|PGRST205|does not exist|schema cache/i.test(etext(error))) return 0; throw error; }
    const L = data || [], fs = L.flatMap(x => [x.path, x.thumb, x.clip]).filter(Boolean); for (let i = 0; i < fs.length; i += 100) { const r = await sb.storage.from(BK).remove(fs.slice(i, i + 100)); if (r && r.error) throw r.error; }
    if (L.length) { const r = await sb.from('memories').delete().eq('user_id', m.id); if (r.error) throw r.error; } M.list = null; M.tried = false; await cEach(p => p.startsWith(m.id)); touch(); return L.length;
  };
  window.memOut = async function () { try { M.out = 1; cacheP = null; if (window.caches) await caches.delete(CN); } catch (e) { } };   // 로그아웃하면 이 폰에 저장해 둔 사본을 비워요
  function byDay(L) { const g = {}; L.forEach(x => { (g[x.day] = g[x.day] || []).push(x); }); return Object.keys(g).sort().reverse().map(d => ({ day: d, items: g[d].sort((a, b) => (a.taken_at < b.taken_at ? -1 : 1)) })); }

  /* ================= 스타일 (앱 색 변수 --mil-* 사용) ================= */
  function css() {
    if (document.getElementById('mm-css')) return;
    const st = document.createElement('style'); st.id = 'mm-css'; st.textContent = `
/* 프로필 위에 떠 있는 카메라 (선물 상자와 같은 자리 규칙) */
#mem-anchor{position:relative;height:0;margin:0!important;z-index:45;pointer-events:none}
.mem-cam{position:absolute;right:24px;width:34px;height:34px;border:0;background:none;padding:0;pointer-events:auto;transform-origin:50% 90%;animation:mmWig 3.4s ease-in-out .9s infinite;filter:drop-shadow(0 2px 3px rgba(0,0,0,.16));transition:opacity .2s,right .25s;-webkit-tap-highlight-color:transparent}
.mem-cam::before{content:'';position:absolute;inset:-7px}.mem-cam.off{opacity:0;pointer-events:none}.mem-cam svg{width:100%;height:100%;display:block;overflow:visible}
.mem-cam .pr{animation:mmPr 3.4s ease-in-out .9s infinite}.mem-cam .fl{transform-box:fill-box;transform-origin:50% 50%;opacity:0;animation:mmFl 3.4s ease-in-out .9s infinite}
.mem-cam i{position:absolute;top:0;right:-12px;min-width:16px;height:16px;padding:0 4px;border-radius:8px;background:#191F28;color:#fff;font:800 10.5px/16px ${FF};font-style:normal;border:2px solid #fff;text-align:center;box-sizing:content-box;margin:-2px}
@keyframes mmWig{0%,64%,100%{transform:rotate(0) translateY(0)}68%{transform:rotate(-9deg) translateY(-3px)}74%{transform:rotate(8deg) translateY(-3px)}80%{transform:rotate(-5deg) translateY(-2px)}87%{transform:rotate(3deg)}}
@keyframes mmPr{0%,62%,100%{transform:translateY(0)}76%,90%{transform:translateY(-1.5px)}}@keyframes mmFl{0%,72%,86%,100%{opacity:0;transform:scale(.4)}78%{opacity:1;transform:scale(1)}}
@media (prefers-reduced-motion:reduce){.mem-cam,.mem-cam *{animation:none!important}}
/* 캘린더 날짜 칸 · 지난 질문 달력 · 일정 · 홈 캘린더 카드 · Q&A 에 보이는 추억 */
.mm-hr img[data-p],.mm-vr img[data-p],.mm-qm img[data-p],.mm-sc img[data-p],.cf-m img[data-p],.qc-n img[data-p]{opacity:0;transition:opacity .22s}.mm-hr img.ok,.mm-vr img.ok,.mm-qm img.ok,.mm-sc img.ok,.cf-m img.ok,.qc-n img.ok{opacity:1}
#cf-grid .cf-m{position:relative}#cf-grid .cf-m>*{position:relative;z-index:1}#cf-grid .cf-m>.th{position:absolute;inset:2px;z-index:0;border-radius:9px;background:#E5E8EB;overflow:hidden}
#cf-grid .cf-m>.th::after{content:'';position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,.42),rgba(0,0,0,.04) 52%,rgba(0,0,0,.1))}#cf-grid .cf-m.tx>.th::after{background:none}#cf-grid .cf-m.tx>div:first-of-type>span:first-child:not([style]){background:rgba(255,255,255,.88);width:21px;height:21px;margin:1.5px}
#cf-grid .cf-m:not(.tx)>div:first-of-type>span:first-child{color:#fff!important;text-shadow:0 1px 4px rgba(0,0,0,.55)}#cf-grid .cf-m.bg-\\[\\#FAFBFC\\]>.th{opacity:.45}
#cf-grid .cf-m>em{position:absolute;right:5px;bottom:5px;font:900 10px/1 ${FF};color:#fff;background:rgba(0,0,0,.5);border-radius:99px;padding:3px 6px}
.qc-n>.th{position:absolute;inset:0;border-radius:50%;overflow:hidden;background:#E5E8EB}.qc-n>.th::after{content:'';position:absolute;inset:0;background:rgba(0,0,0,.3)}.qc-n>b{position:relative;z-index:1;color:#fff;font-weight:800;text-shadow:0 1px 3px rgba(0,0,0,.45)}.qc-n.ph{border:0!important}.qc-n.ph.td{box-shadow:0 0 0 2px #fff,0 0 0 4px #191F28}.qc-n.ph.sl{box-shadow:0 0 0 2px #fff,0 0 0 4.5px var(--mil-green)}
.qc-n>.th .mm-tx p,#cf-grid .cf-m .mm-tx p{display:none}.qc-n.sl+i,.qc-n.td+i{margin-top:8px}
.mm-hr{display:flex;align-items:center;gap:12px;margin-top:14px;padding-top:14px;border-top:1px solid #F2F3F5;cursor:pointer;font-family:${FF};-webkit-tap-highlight-color:transparent}.mm-hr .st,.mm-vr .st{display:flex;flex:none}
.mm-hr .th{width:42px;height:42px;border-radius:13px;border:2px solid #fff;margin-left:-14px;box-sizing:border-box;flex:none}.mm-hr .th:first-child{margin-left:-2px}.mm-hr .t{flex:1;min-width:0}.mm-hr .t b{display:block;font-size:14.5px;font-weight:800;color:#191F28;letter-spacing:-.2px}.mm-hr .t small{display:block;margin-top:1px;font-size:12px;font-weight:600;color:#8B95A1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mm-hr .go,.mm-vr .go{color:#B0B8C1;display:flex;flex:none}
.mm-hr .th .mm-tx p,.mm-vr .th .mm-tx p{display:none}
.mm-vr{display:flex;align-items:center;gap:9px;width:100%;margin-top:11px;padding:7px 10px 7px 7px;border:0;border-radius:13px;background:#fff;font-family:${FF};text-align:left;-webkit-tap-highlight-color:transparent}.mm-vr:active{background:#F9FAFB}.mm-vr .th{width:32px;height:32px;border-radius:9px;margin-right:4px;flex:none}.mm-vr b{flex:1;font-size:13px;font-weight:800;color:#333D4B}
.mm-hr .th,.mm-vr .th{position:relative;display:block;overflow:hidden;background:#E5E8EB}
.mm-qm{background:#fff;border-radius:28px;border:1px solid rgba(107,123,92,.05);box-shadow:0 8px 24px rgba(107,123,92,.04),0 2px 8px rgba(0,0,0,.02);padding:16px 18px 18px;font-family:${FF};overflow:hidden}
.mm-qm .h{display:flex;align-items:center;gap:7px;margin-bottom:11px}.mm-qm .h b{font-size:14px;font-weight:800;color:#191F28}.mm-qm .h em{font-style:normal;font-size:12px;font-weight:800;color:var(--mil-green);background:var(--mil-soft);border-radius:99px;padding:2px 8px}.mm-qm .h button{margin-left:auto;border:0;background:none;padding:6px 0 6px 12px;font:700 12.5px ${FF};color:#8B95A1}
.mm-qm .ln,.mm-ds .ln{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:0 -18px;padding:0 18px;-webkit-overflow-scrolling:touch}.mm-qm .ln::-webkit-scrollbar,.mm-ds .ln::-webkit-scrollbar{display:none}
.mm-sc{position:relative;flex:none;width:70px;aspect-ratio:4/5;border:0;padding:0;border-radius:16px;overflow:hidden;background:#E5E8EB;-webkit-tap-highlight-color:transparent}.mm-sc>.th{position:absolute;inset:0}.mm-sc:not(.tx)::after{content:'';position:absolute;inset:auto 0 0;height:46%;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.5))}
.mm-sc i{position:absolute;left:8px;bottom:7px;z-index:1;font:800 11px ${FF};color:#fff;font-variant-numeric:tabular-nums}.mm-sc.tx i{color:var(--fg);opacity:.7}.mm-sc u{position:absolute;right:7px;top:7px;z-index:1;color:#fff;display:flex;filter:drop-shadow(0 1px 2px rgba(0,0,0,.4))}
.mm-sc.add{border:1.5px dashed var(--mil-border);background:var(--mil-soft);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;color:var(--mil-green);font:800 12px ${FF}}.mm-sc.add::after{display:none}
.mm-q1{display:flex;align-items:center;gap:12px;width:100%;border:0;background:none;padding:0;text-align:left;font-family:${FF};-webkit-tap-highlight-color:transparent}.mm-q1>svg{width:40px;height:40px;flex:none;overflow:visible}.mm-q1 .t{flex:1;min-width:0}.mm-q1 .t b{display:block;font-size:14.5px;font-weight:800;color:#191F28}.mm-q1 .t small{display:block;margin-top:2px;font-size:12.5px;font-weight:600;color:#8B95A1}.mm-q1 .b{flex:none;height:36px;padding:0 15px;border-radius:12px;background:var(--mil-green);color:#fff;font-size:13.5px;font-weight:800;display:flex;align-items:center}
.mm-ds{position:fixed;inset:0;z-index:91;background:rgba(17,20,26,.5);display:flex;align-items:flex-end;justify-content:center;opacity:0;transition:opacity .2s;font-family:${FF};color:#191F28}.mm-ds.in{opacity:1}.mm-ds>div{width:100%;max-width:448px;max-height:92vh;max-height:92dvh;overflow-y:auto;box-sizing:border-box;background:#fff;border-radius:28px 28px 0 0;padding:22px 22px calc(18px + env(safe-area-inset-bottom));transform:translateY(40px);transition:transform .3s cubic-bezier(.2,.8,.2,1)}.mm-ds.in>div{transform:none}.mm-ds button{font-family:inherit}.mm-ds .hd{display:flex;align-items:flex-start;gap:10px;margin-bottom:14px}.mm-ds .hd>div{flex:1;min-width:0}.mm-ds .hd b{display:block;font-size:21px;font-weight:900;letter-spacing:-.5px}.mm-ds .mm-su{margin:6px 0 0}.mm-ds .x{width:36px;height:36px;border:0;border-radius:50%;background:#F2F4F6;color:#4E5968;font-size:14px;flex:none;display:flex;align-items:center;justify-content:center;padding:0}
.mm-ds .ln{margin:0 -22px;padding:0 22px}.mm-ds .mm-sc{width:118px;border-radius:20px}.mm-ds .mm-sc i{left:11px;bottom:10px;font-size:13px}.mm-ds .mm-sc p{max-height:none}
.mm-ds .q{display:block;width:100%;margin-top:10px;padding:13px 15px;border:0;border-radius:18px;background:#F7F8F9;text-align:left}.mm-ds .q small{display:flex;align-items:center;gap:4px;font-size:11.5px;font-weight:800;color:var(--mil-green)}.mm-ds .q strong{display:block;margin-top:4px;font-size:14px;font-weight:800;line-height:1.45;word-break:keep-all;color:#191F28}.mm-ds .q span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-top:6px;font-size:13px;font-weight:500;line-height:1.5;color:#4E5968}.mm-ds .q span em{font-style:normal;font-weight:800;color:#8B95A1;margin-right:6px}
.mm-ds .ft{display:grid;grid-template-columns:1fr 1.5fr;gap:8px;margin-top:16px}.mm-ds .mm-btn.p{background:var(--mil-green);color:#fff}.mm-ds .mm-btn.s{background:#F2F4F6;color:#333D4B}
.mm-vh{margin:2px 4px 16px}.mm-vh b{display:block;font-size:24px;font-weight:900;letter-spacing:-.6px}.mm-vh p{word-break:keep-all;margin:6px 0 0;font-size:13.5px;font-weight:600;color:#8B95A1}
.mm-ov{position:fixed;inset:0;z-index:92;display:flex;flex-direction:column;background:var(--bg-main,#F7F8F9);color:#191F28;font-family:${FF};opacity:0;transform:translateY(28px);transition:opacity .25s,transform .32s cubic-bezier(.2,.8,.2,1);-webkit-tap-highlight-color:transparent}
.mm-ov.in{opacity:1;transform:none}.mm-ov.dk{background:#0E120D;color:#fff}
.mm-ov button{font-family:inherit;cursor:pointer;color:inherit}.mm-ov [hidden]{display:none!important}
.mm-hd{display:flex;align-items:center;gap:10px;padding:max(14px,env(safe-area-inset-top)) 16px 10px;flex:none}
.mm-bk{width:40px;height:40px;flex:none;border-radius:50%;border:1px solid #E5E8EB;background:#fff;font-size:18px;font-weight:700;display:flex;align-items:center;justify-content:center;padding:0}
.mm-ov.dk .mm-bk{background:rgba(255,255,255,.12);border-color:transparent}
.mm-tt{flex:1;font-size:27px;font-weight:900;letter-spacing:-.6px}
.mm-ht{flex:1;text-align:center;font-size:17px;font-weight:600;letter-spacing:-.3px}
.mm-seg{display:flex;background:#ECEEF1;border-radius:999px;padding:4px;flex:none}
.mm-seg button{border:0;background:none;padding:8px 15px;border-radius:999px;font-size:13.5px;font-weight:700;color:#6B7684}
.mm-seg button.on{background:#fff;color:#191F28;font-weight:800;box-shadow:0 1px 4px rgba(0,0,0,.08)}
.mm-bd{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:4px 16px calc(28px + env(safe-area-inset-bottom));scrollbar-width:none}.mm-bd::-webkit-scrollbar{display:none}
.mm-mo{font-size:21px;font-weight:900;margin:16px 4px 14px;letter-spacing:-.4px}
.mm-day{display:flex;gap:12px;margin-bottom:24px;cursor:pointer}
.mm-dn{width:48px;flex:none;text-align:center}.mm-dn b{display:block;font-size:28px;font-weight:800;line-height:1.05;letter-spacing:-.5px}.mm-dn span{display:block;font-size:13px;color:#8B95A1;margin-top:5px;font-weight:600}
.mm-dn.su span{color:#E5484D}.mm-dn.sa span{color:#3B82F6}.mm-dn.td b{color:var(--mil-green)}
.mm-dc{flex:1;min-width:0}
.mm-col{position:relative;border-radius:22px;overflow:hidden;background:#ECEEF1;aspect-ratio:4/3;display:grid;gap:3px}
.mm-er{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:600 12px ${FF};color:#8B95A1;text-align:center;padding:0 8px}
.mm-ov img[data-p]{opacity:0;transition:opacity .22s}.mm-ov img[data-p].ok{opacity:1}
.mm-tx{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background-size:cover;background-position:center;overflow:hidden;container-type:size}
.mm-tx p{margin:0;width:84%;text-align:center;font-family:${FF};font-weight:800;line-height:1.42;letter-spacing:-.2px;white-space:pre-wrap;word-break:keep-all;overflow-wrap:anywhere;font-size:4vw;font-size:min(calc(var(--k)*100cqw),calc(var(--k)*80cqh))}
.mm-col>.th{position:relative;display:block;overflow:hidden;background:#E5E8EB;min-width:0;min-height:0}.th>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.mm-col.n1{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr)}.mm-col.n2{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:minmax(0,1fr)}
.mm-col.n3{grid-template-columns:minmax(0,2fr) minmax(0,1fr);grid-template-rows:repeat(2,minmax(0,1fr))}.mm-col.n3 .th:first-child{grid-row:1/3}
.mm-col.n4{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr))}
.mm-col.n0{display:flex;align-items:center;justify-content:center;flex-direction:column;gap:10px;border:1.5px dashed var(--mil-border);background:#fff;font-size:14px;font-weight:700;color:#4E5968}
.mm-ci{width:54px;height:54px;border-radius:18px;display:flex;align-items:center;justify-content:center;background:var(--mil-soft);color:var(--mil-green)}
.mm-more{position:absolute;left:10px;bottom:10px;background:rgba(20,24,18,.6);color:#fff;font-size:12px;font-weight:800;border-radius:999px;padding:5px 10px}
.mm-add{position:absolute;right:10px;bottom:10px;background:#fff;color:#191F28;font-size:12.5px;font-weight:800;border-radius:999px;padding:8px 13px;box-shadow:0 4px 14px rgba(0,0,0,.12)}
.mm-ti{margin:10px 4px 0;font-size:16px;font-weight:800;letter-spacing:-.3px}
.mm-su{margin:5px 4px 0;font-size:13px;color:#8B95A1;font-weight:600;display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.mm-chip{display:inline-flex;align-items:center;font-size:11px;font-weight:800;color:#fff;border-radius:999px;padding:3px 8px;background:var(--vc,#6B7B5C)}
.mm-empty{text-align:center;color:#8B95A1;font-size:14px;line-height:1.65;padding:64px 20px}
.mm-empty>b{display:block;color:#191F28;font-size:18px;margin:14px 0 6px}.mm-empty .mm-ci{margin:0 auto;width:62px;height:62px;border-radius:21px}
.mm-empty>img{height:150px;margin:0 auto;display:block}
.mm-cal{background:#fff;border:1px solid #EEF0F2;border-radius:24px;padding:8px 8px 14px;margin-top:6px}
.mm-cn{display:flex;align-items:center;justify-content:space-between;padding:4px 6px 10px}.mm-cn b{font-size:18px;font-weight:900}
.mm-cn button{width:38px;height:38px;border:0;background:none;font-size:22px;color:#4E5968}
.mm-wk,.mm-gr{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}
.mm-wk span{text-align:center;font-size:12px;font-weight:700;color:#8B95A1;padding:4px 0}.mm-wk span:first-child{color:#E5484D}.mm-wk span:last-child{color:#3B82F6}
.mm-c{position:relative;aspect-ratio:3/4;border-radius:12px;overflow:hidden;background:#F7F8F9;border:0;padding:0}
.mm-c>.th{position:absolute;inset:0;overflow:hidden}.mm-c.tx i{color:#191F28;text-shadow:0 0 5px #fff,0 0 2px #fff}
.mm-c i{position:absolute;left:6px;top:5px;font-style:normal;font-size:12px;font-weight:800;color:#4E5968;z-index:1}.mm-c.ph i{color:#fff;text-shadow:0 1px 4px rgba(0,0,0,.55)}
.mm-c em{position:absolute;right:5px;bottom:5px;font-style:normal;font-size:10px;font-weight:900;color:#fff;background:rgba(0,0,0,.45);border-radius:99px;padding:1px 6px;z-index:1}
.mm-c.vac::after{content:'';position:absolute;left:6px;right:6px;bottom:5px;height:4px;border-radius:2px;background:var(--vc)}.mm-c.ph.vac::after{display:none}
.mm-c.td{box-shadow:inset 0 0 0 2px var(--mil-green)}.mm-c.x{visibility:hidden}
.mm-lg{display:flex;gap:12px;justify-content:center;margin:12px 0 0;font-size:12px;color:#6B7684;font-weight:700}.mm-lg span{display:inline-flex;align-items:center;gap:5px}.mm-lg i{width:9px;height:9px;border-radius:50%;background:var(--vc)}
.mm-hint{font-size:13px;color:#8B95A1;text-align:center;margin:12px 0 0;font-weight:600}
.mm-hero{position:relative;overflow:hidden;border-radius:26px;background:var(--mil-dark);color:#fff;padding:20px;min-height:138px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center}
.mm-hero::before{content:'';position:absolute;right:-34px;top:-30px;width:216px;height:216px;border-radius:50%;background:var(--mil-dark2)}
.mm-hero>img{position:absolute;right:12px;top:14px;height:176px;filter:drop-shadow(0 6px 12px rgba(0,0,0,.28))}
.mm-hero .k{align-self:flex-start;position:relative;font-size:11px;font-weight:800;border-radius:999px;padding:4px 10px;background:rgba(255,255,255,.14);color:var(--mil-t0)}
.mm-hero h2{position:relative;font-size:22px;font-weight:900;margin:10px 0 5px;letter-spacing:-.5px;line-height:1.25;max-width:58%;word-break:keep-all}
.mm-hero p{position:relative;margin:0;font-size:12.5px;font-weight:600;color:var(--mil-t1);max-width:58%;line-height:1.5}
.mm-acts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0 0}
.mm-btn{height:50px;border-radius:16px;border:0;font-size:15px;font-weight:800;letter-spacing:-.2px;display:flex;align-items:center;justify-content:center;gap:7px;padding:0 14px;transition:transform .12s}.mm-btn:active{transform:scale(.98)}
.mm-ov .mm-btn.p{background:var(--mil-green);color:#fff}.mm-ov .mm-btn.s{background:#fff;color:#191F28;border:1px solid #E5E8EB}.mm-ov .mm-btn:disabled{opacity:.4}
.mm-ov.dk .mm-btn.s{background:rgba(255,255,255,.12);border-color:transparent;color:#fff}
.mm-gh{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;width:100%;box-sizing:border-box;margin-top:12px;padding:38px 20px 40px;border:1.5px dashed var(--mil-border);border-radius:26px;background:#fff;text-align:center}
.mm-gh .mm-ci{color:var(--mil-green)}.mm-gh b{font-size:17px;font-weight:800;margin-top:14px;letter-spacing:-.3px}.mm-gh>span:last-child{font-size:13.5px;font-weight:500;line-height:1.6;color:#8B95A1}
.mm-feed{display:flex;flex-direction:column;gap:12px;margin-top:12px}
.mm-card{position:relative;border-radius:26px;overflow:hidden;aspect-ratio:4/5;background:var(--mil-dark)}
.mm-card>img,.mm-card>video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.mm-card>video{opacity:0;transition:opacity .25s}.mm-card>video.on{opacity:1}
.mm-card::before,.mm-pv::before{content:'';position:absolute;inset:0;z-index:1;pointer-events:none;background:radial-gradient(ellipse 70% 32% at 50% 52%,rgba(0,0,0,.2),rgba(0,0,0,0)),linear-gradient(180deg,rgba(0,0,0,.34),rgba(0,0,0,0) 24%,rgba(0,0,0,0) 62%,rgba(0,0,0,.28))}
.mm-nm{position:absolute;left:16px;top:15px;z-index:2;color:#fff;font-size:15px;font-weight:800;text-shadow:0 1px 8px rgba(0,0,0,.4);display:flex;align-items:center;gap:7px}
.mm-nm i{width:26px;height:26px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-style:normal;font-size:12px;background:rgba(255,255,255,.26)}.mm-nm svg{opacity:.9}
.mm-tm{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);z-index:2;text-align:center;color:#fff;text-shadow:0 2px 18px rgba(0,0,0,.45),0 1px 3px rgba(0,0,0,.3);pointer-events:none}
.mm-tm b{display:block;font-size:52px;font-weight:900;letter-spacing:-1px;line-height:1}.mm-tm span{display:block;font-size:18px;font-weight:700;margin-top:10px;padding:0 26px;word-break:keep-all}
.mm-card.tx::before{display:none}.mm-card.tx .mm-nm,.mm-card.tx .mm-t2{color:var(--fg);text-shadow:none}.mm-card.tx .mm-nm i{background:rgba(128,128,128,.2)}.mm-t2{position:absolute;left:0;right:0;bottom:18px;z-index:2;text-align:center;font-size:16px;font-weight:800;opacity:.72;font-variant-numeric:tabular-nums}
.mm-dots{position:absolute;right:12px;top:11px;z-index:3;width:36px;height:36px;border-radius:50%;border:0;background:rgba(0,0,0,.3);font-size:17px;font-weight:900}.mm-ov .mm-dots{color:#fff}
.mm-ft{flex:none;display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:10px 16px calc(12px + env(safe-area-inset-bottom))}
.mm-ft.go{display:flex}.mm-ft.go .p{flex:1;height:54px;border-radius:18px;font-size:16px}.mm-ft.go .s{flex:none;width:54px;height:54px;border-radius:18px;padding:0}
.mm-pv,.mm-vf{position:relative;margin:2px auto 0;width:min(100%,440px,calc((100vh - 316px)*.8));width:min(100%,440px,calc((100dvh - 316px)*.8));aspect-ratio:4/5;border-radius:26px;overflow:hidden;background:#1A1F18}
.mm-pv>img,.mm-pv>canvas,.mm-pv>video,.mm-vf>video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.mm-vf>video.mir{transform:scaleX(-1)}
.mm-bo{position:absolute;left:18px;right:18px;bottom:14px;height:3px;border-radius:2px;background:rgba(255,255,255,.28);z-index:2;overflow:hidden}.mm-bo i{display:block;height:100%;background:#fff;border-radius:2px;transform-origin:0 50%;transform:scaleX(0)}
.mm-wt{position:absolute;inset:0;z-index:3;display:flex;align-items:center;justify-content:center;background:rgba(14,18,13,.45);font-size:14px;font-weight:700}
.mm-fm{width:min(100%,440px);margin:12px auto 0;display:flex;flex-direction:column;gap:8px}
.mm-in{width:100%;height:50px;border-radius:16px;border:0;background:rgba(255,255,255,.1);color:#fff;font:600 16px ${FF};padding:0 16px;outline:none;-webkit-appearance:none;appearance:none;box-sizing:border-box}.mm-in::placeholder{color:rgba(255,255,255,.45)}.mm-in:focus{box-shadow:inset 0 0 0 1.5px var(--mil-t1)}
.mm-tr{display:flex;align-items:center;justify-content:space-between;gap:12px;background:rgba(255,255,255,.1);border-radius:16px;padding:0 7px 0 16px;height:50px;font-size:14.5px;font-weight:700}
.mm-tr input[type=time]{width:126px;height:37px;border:0;border-radius:11px;background:rgba(255,255,255,.12);color:#fff;font:700 15px ${FF};text-align:center;-webkit-appearance:none;appearance:none;color-scheme:dark}
.mm-tr input[type=range]{flex:1;min-width:0;margin-right:10px;accent-color:var(--mil-t1);height:30px}
.mm-md{display:flex;justify-content:center;margin:14px auto 0;background:rgba(255,255,255,.1);border-radius:999px;padding:4px;width:max-content}
.mm-md button{border:0;background:none;padding:7px 18px;border-radius:999px;font-size:13.5px;font-weight:800;opacity:.6}.mm-md button.on{opacity:1;background:var(--mil-green)}
.mm-sr{display:flex;align-items:center;justify-content:center;gap:44px;margin-top:14px}
.mm-sb{width:50px;height:50px;border-radius:50%;border:0;background:rgba(255,255,255,.12);display:flex;align-items:center;justify-content:center;padding:0}
.mm-shut{position:relative;width:82px;height:82px;border:0;background:none;padding:0;border-radius:50%}.mm-shut:disabled{opacity:.35}
.mm-shut svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}.mm-shut circle{fill:none}.mm-shut .tr{stroke:#fff;stroke-width:4}.mm-shut .pr{stroke:${GOLD};stroke-width:5;stroke-linecap:round;stroke-dasharray:239;stroke-dashoffset:239;opacity:0}
.mm-shut i{position:absolute;inset:10px;border-radius:31px;background:var(--mil-green);transition:inset .2s,border-radius .2s,background .2s}.mm-cm.ph .mm-shut i{background:#fff}
.mm-cm.rec .mm-shut .tr{stroke:rgba(255,255,255,.25)}.mm-cm.rec .mm-shut .pr{opacity:1}.mm-cm.rec .mm-shut i{inset:27px;border-radius:9px;background:${GOLD}}
.mm-cm.rec .mm-md,.mm-cm.rec .mm-sb,.mm-cm.rec .mm-bk{opacity:.25;pointer-events:none}
.mm-rc{position:absolute;right:14px;top:14px;z-index:2;display:none;align-items:center;gap:6px;font-size:13px;font-weight:800;background:rgba(14,18,13,.55);border-radius:999px;padding:6px 11px;font-variant-numeric:tabular-nums}.mm-rc::before{content:'';width:8px;height:8px;border-radius:50%;background:${GOLD}}.mm-cm.rec .mm-rc{display:flex}
.mm-no{position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:22px;text-align:center;background:#1A1F18;font-size:13.5px;line-height:1.6;color:rgba(255,255,255,.66)}.mm-no b{font-size:17px;color:#fff}.mm-no .mm-btn{width:100%;max-width:250px;margin-top:4px}
.mm-msg{word-break:keep-all;text-align:center;font-size:13px;color:rgba(255,255,255,.62);margin-top:12px;font-weight:600;min-height:18px;line-height:1.5}
.mm-stage{position:relative;margin:0 auto;height:min(64vh,560px);aspect-ratio:9/16;border-radius:24px;overflow:hidden;background:#000;box-shadow:0 20px 50px rgba(0,0,0,.4)}.mm-stage.sq{height:auto;width:min(100%,400px);aspect-ratio:4/5}
.mm-stage canvas,.mm-stage video,.mm-stage img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000}
.mm-prog{width:min(70%,300px);height:5px;border-radius:3px;background:rgba(255,255,255,.14);margin:16px auto 0;overflow:hidden}.mm-prog i{display:block;height:100%;width:0;background:var(--mil-t1);border-radius:3px}
.mm-opts{display:flex;justify-content:center;gap:10px;margin-top:14px;flex-wrap:wrap}.mm-opts button{border:0;border-radius:999px;padding:9px 16px;font-size:13px;font-weight:800;background:rgba(255,255,255,.12)}
.mm-opts .sw{width:26px;height:26px;padding:0;border-radius:50%;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.28)}.mm-opts .sw.on{box-shadow:0 0 0 2px #0E120D,0 0 0 4px #fff}
.mm-pk{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.mm-pk button{position:relative;aspect-ratio:4/5;border:0;padding:0;border-radius:14px;overflow:hidden;background:#222}.mm-pk .th{position:absolute;inset:0;overflow:hidden}.mm-pk .mm-tx p{text-shadow:none}
.mm-pk b{position:absolute;right:7px;top:7px;width:26px;height:26px;border-radius:50%;border:2px solid #fff;background:rgba(0,0,0,.25);font-size:13px;display:flex;align-items:center;justify-content:center;box-sizing:border-box}.mm-pk button.on b{background:var(--mil-green)}
.mm-pk .tm{position:absolute;left:8px;bottom:7px;font-size:12px;font-weight:800;text-shadow:0 1px 6px rgba(0,0,0,.6)}
.mm-dim{position:absolute;inset:0;z-index:20;background:rgba(17,20,26,.42);display:flex;align-items:flex-end;opacity:0;transition:opacity .2s}.mm-dim.in{opacity:1}
.mm-sheet{width:100%;box-sizing:border-box;background:#fff;color:#191F28;border-radius:24px 24px 0 0;padding:10px 12px calc(14px + env(safe-area-inset-bottom));transform:translateY(100%);transition:transform .28s cubic-bezier(.2,.8,.2,1)}.mm-dim.in .mm-sheet{transform:none}
.mm-sheet::before{content:'';display:block;width:38px;height:4px;border-radius:2px;background:#E5E8EB;margin:0 auto 8px}
.mm-sheet button{display:flex;align-items:center;gap:12px;width:100%;height:54px;border:0;background:none;border-radius:16px;padding:0 12px;font-size:16px;font-weight:700;text-align:left}.mm-sheet button:active{background:#F5F6F8}.mm-ov .mm-sheet .d{color:#E5484D}
.mm-vs{display:flex;align-items:center;gap:6px;height:50px;border-radius:16px;background:rgba(255,255,255,.1);padding:0 7px 0 16px;font-size:14.5px;font-weight:700}.mm-vs>span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mm-vs button{flex:none;display:inline-flex;align-items:center;gap:5px;height:36px;border:0;border-radius:12px;padding:0 12px 0 10px;font-size:13.5px;font-weight:800;background:rgba(255,255,255,.1);color:rgba(255,255,255,.55);transition:background .15s}.mm-vs button.on{background:var(--mil-green);color:#fff}
.mm-sheet .mm-vs{background:#F5F6F8;color:#191F28;height:56px;padding:0 9px 0 16px;font-size:15px}.mm-ov .mm-sheet .mm-vs button{width:auto;height:38px;gap:5px;padding:0 13px 0 11px;font-size:14px;font-weight:800;border-radius:12px;background:#fff;color:#8B95A1}.mm-ov .mm-sheet .mm-vs button.on{background:var(--mil-green);color:#fff}
.mm-ta{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background-size:cover;background-position:center;container-type:size}
.mm-txv .mm-pv::before{display:none}
.mm-ta textarea{width:84%;border:0;background:none;outline:none;resize:none;padding:0;margin:0;color:inherit;caret-color:currentColor;text-align:center;font-family:${FF};font-weight:800;line-height:1.42;letter-spacing:-.2px;word-break:keep-all;overflow-wrap:anywhere;overflow:hidden;-webkit-appearance:none;appearance:none;border-radius:0;font-size:22px;font-size:max(16px,calc(var(--k)*100cqw))}
.mm-ta textarea::placeholder{color:currentColor;opacity:.42}
.mm-bgs{display:flex;gap:10px;overflow-x:auto;scrollbar-width:none;padding:3px 3px;margin:14px -16px 0;padding-left:19px;padding-right:19px}.mm-bgs::-webkit-scrollbar{display:none}
.mm-bgs button{flex:none;width:44px;height:44px;border-radius:50%;border:2px solid rgba(255,255,255,.24);padding:0;background-size:cover;background-position:center}.mm-bgs button.on{border-color:transparent;box-shadow:0 0 0 2px #0E120D,0 0 0 4.5px #fff}
.mm-cnt{position:absolute;right:14px;bottom:12px;font-size:12px;font-weight:700;opacity:.5;z-index:2}
.mm-ask{position:fixed;inset:0;z-index:140;background:rgba(17,20,26,.5);display:flex;align-items:flex-end;justify-content:center;opacity:0;transition:opacity .2s;font-family:${FF};color:#191F28}.mm-ask.in{opacity:1}
.mm-ask>div{width:100%;max-width:448px;max-height:92vh;max-height:92dvh;overflow-y:auto;box-sizing:border-box;background:#fff;border-radius:28px 28px 0 0;padding:26px 22px calc(18px + env(safe-area-inset-bottom));transform:translateY(40px);transition:transform .3s cubic-bezier(.2,.8,.2,1)}.mm-ask.in>div{transform:none}
.mm-ask h3{margin:0;font-size:21px;font-weight:900;letter-spacing:-.5px}.mm-ask h3 em{font-style:normal;font-size:12px;font-weight:800;color:#6B7684;background:#F2F4F6;border-radius:8px;padding:4px 8px;margin-left:8px;vertical-align:3px}
.mm-ask .sb{margin:8px 0 16px;font-size:14px;line-height:1.55;color:#6B7684;font-weight:500}
.mm-ask dl{margin:0;background:#F7F8F9;border-radius:18px;padding:4px 16px}.mm-ask dl div{display:flex;gap:14px;padding:12px 0;border-top:1px solid #ECEEF1;font-size:13.5px;line-height:1.5}.mm-ask dl div:first-child{border:0}.mm-ask dt{flex:none;width:58px;color:#8B95A1;font-weight:700}.mm-ask dd{margin:0;font-weight:700;color:#333D4B;word-break:keep-all}
.mm-ask ul{margin:14px 2px 0;padding:0;list-style:none}.mm-ask li{position:relative;padding-left:13px;margin-top:6px;font-size:12.5px;line-height:1.55;color:#6B7684;font-weight:500;word-break:keep-all}.mm-ask li::before{content:'';position:absolute;left:2px;top:8px;width:4px;height:4px;border-radius:50%;background:#C4CBD3}.mm-ask li b{color:#333D4B}
.mm-ask button{font-family:inherit}.mm-ask .ok{width:100%;height:54px;border:0;border-radius:17px;background:var(--mil-green);color:#fff;font-size:16px;font-weight:800;margin-top:18px}.mm-ask .no{width:100%;height:44px;border:0;background:none;color:#8B95A1;font-size:14px;font-weight:700;margin-top:4px}.mm-ask a{color:#4E5968;font-weight:700;text-decoration:underline}
`; document.head.appendChild(st);
  }
  const svg = (s, w, p) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC = {
    cam: (s = 18) => svg(s, 2, '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.6"/>'),
    vid: (s = 20) => svg(s, 2, '<rect x="2.5" y="6" width="13" height="12" rx="3"/><path d="m15.5 10.8 5.5-3v8.4l-5.5-3z"/>'),
    pics: (s = 20) => svg(s, 2, '<rect x="3" y="5" width="15" height="15" rx="3"/><path d="M7 2h11a3 3 0 0 1 3 3v11"/><path d="m3 16 4-4 4 4 3-3 4 4"/>'),
    flip: (s = 22) => svg(s, 2, '<path d="M4 9a8.2 8.2 0 0 1 14-3l2 2"/><path d="M20 4v4h-4"/><path d="M20 15a8.2 8.2 0 0 1-14 3l-2-2"/><path d="M4 20v-4h4"/>'),
    loop: (s = 15) => svg(s, 2.4, '<path d="m17 2 4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="m7 22-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>'),
    play: (s = 15) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>`,
    grid: (s = 16) => svg(s, 2.2, '<rect x="4" y="3" width="7" height="8" rx="1.6"/><rect x="13" y="3" width="7" height="8" rx="1.6"/><rect x="4" y="13" width="7" height="8" rx="1.6"/><rect x="13" y="13" width="7" height="8" rx="1.6"/>'),
    share: (s = 18) => svg(s, 2.1, '<path d="M12 3v12"/><path d="m7.5 7.5 4.5-4.5 4.5 4.5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>'),
    save: (s = 18) => svg(s, 2.1, '<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>'),
    del: (s = 20) => svg(s, 2, '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="m6 7 1 13h10l1-13"/>'),
    go: (s = 14) => svg(s, 2.4, '<path d="m9 5 7 7-7 7"/>'),
    x: (s = 12) => svg(s, 2.6, '<path d="m6 6 12 12"/><path d="M18 6 6 18"/>'),
    aa: (s = 20) => svg(s, 2.2, '<path d="M2.5 18 7.4 6h1.2l4.9 12"/><path d="M4.3 14h7.4"/><circle cx="18" cy="14.6" r="3.3"/><path d="M21.3 11v7"/>'),
    lock: (s = 16) => svg(s, 2.2, '<rect x="5" y="10.5" width="14" height="10" rx="2.6"/><path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7"/>'),
    eye: (s = 20) => svg(s, 2, '<path d="M2 12s3.6-6.6 10-6.6S22 12 22 12s-3.6 6.6-10 6.6S2 12 2 12z"/><circle cx="12" cy="12" r="2.9"/>'),
    cp: (s = 17) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="currentColor" aria-hidden="true"><circle cx="7.1" cy="11.2" r="3"/><circle cx="16.9" cy="11.2" r="3"/><path d="M1.6 20.6v-.7a5.5 5.5 0 0 1 10.4-2.5 5.5 5.5 0 0 1 10.4 2.5v.7a.9.9 0 0 1-.9.9h-19a.9.9 0 0 1-.9-.9z"/><path d="M12 8.6C9.9 7.1 8.9 5.9 8.9 4.6a1.75 1.75 0 0 1 3.1-1.1 1.75 1.75 0 0 1 3.1 1.1c0 1.3-1 2.5-3.1 4z"/></svg>`,
    fr: (s = 17) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="currentColor" aria-hidden="true"><circle cx="12" cy="7.7" r="3.7"/><path d="M5.4 19.7v-.5a6.6 6.6 0 0 1 13.2 0v.5a.9.9 0 0 1-.9.9H6.3a.9.9 0 0 1-.9-.9z"/><circle cx="4.5" cy="10.3" r="2.5"/><circle cx="19.5" cy="10.3" r="2.5"/><path d="M.4 18.1v-.3a4.1 4.1 0 0 1 4.9-4 8.3 8.3 0 0 0-1.7 5.1H1.2a.8.8 0 0 1-.8-.8z"/><path d="M23.6 18.1v-.3a4.1 4.1 0 0 0-4.9-4 8.3 8.3 0 0 1 1.7 5.1h2.4a.8.8 0 0 0 .8-.8z"/></svg>`,
  };
  const thumb = x => `<span class="th">${x.path ? `<img data-p="${E(x.thumb || x.path)}" alt="">` : txHTML(x)}</span>`;

  /* ---------- 화면 틀 ---------- */
  function ov(cls) { css(); const o = document.createElement('div'); o.className = 'mm-ov ' + (cls || ''); document.body.appendChild(o); if (DY() && DY().hold) DY().hold(true); requestAnimationFrame(() => requestAnimationFrame(() => { if (!o._closed) o.classList.add('in'); })); return o; }
  function closeOv(o) { if (!o || o._closed) return; o._closed = true; o.classList.remove('in'); if (DY() && DY().hold && ![...document.querySelectorAll('.mm-ov')].some(x => !x._closed)) DY().hold(false); setTimeout(() => o.remove(), 280); if (o._onClose) try { o._onClose(); } catch (e) { } }
  const head = (t, x) => `<div class="mm-hd"><button class="mm-bk" aria-label="${x ? '닫기' : '뒤로'}">${x ? '✕' : '‹'}</button><div class="mm-ht">${t}</div><span style="width:40px;flex:none"></span></div>`;
  function shareable(f) { try { return !!(navigator.canShare && navigator.canShare({ files: [f] })); } catch (e) { return false; } }
  const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  async function shareFile(f) { if (shareable(f)) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e && e.name === 'AbortError') return; } } saveFile(f, true); }
  function saveFile(f, force) {
    if (!force && isIOS() && shareable(f)) { navigator.share({ files: [f] }).catch(() => { }); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); toast('저장했어요');
  }
  function wireOut(o, f) { o._file = f; o.querySelectorAll('.mm-ft button').forEach(b => { b.disabled = false; b.onclick = () => (b.dataset.x === 'save' ? saveFile(f) : shareFile(f)); }); }
  const outBtns = `<div class="mm-ft"><button class="mm-btn s" data-x="save" disabled>${IC.save()}저장</button><button class="mm-btn p" data-x="share" disabled>${IC.share()}공유하기</button></div>`;
  function sheet(o, items) {
    const d = document.createElement('div'); d.className = 'mm-dim'; d.innerHTML = `<div class="mm-sheet">${items.map((x, i) => `<button data-i="${i}" class="${x.d ? 'd' : ''}">${x.ic}${E(x.t)}</button>`).join('')}</div>`; o.appendChild(d); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('in')));
    const shut = () => { d.classList.remove('in'); setTimeout(() => d.remove(), 260); }; d.onclick = e => { if (e.target === d) shut(); };
    d.querySelectorAll('button').forEach(b => b.onclick = () => { shut(); items[+b.dataset.i].f(); });
  }

  /* ================= 사진 · 영상 저장 동의 (선택 · 처음 찍거나 고를 때 한 번) ================= */
  const MD_VER = '2026-12-30';
  const metaOf = () => { try { return (session && session.user && session.user.user_metadata) || {}; } catch (e) { return {}; } };
  function mediaOK() { const m = ME(); return !!(m && (m.agree_media_at || metaOf().agree_media)); }
  async function setMedia(on) {
    const m = ME(), at = on ? new Date().toISOString() : null; let ok = false;
    try { const r = await sb.rpc('save_media_consent', { on_: !!on }); if (!r.error) { ok = true; if (m) m.agree_media_at = on ? (r.data || at) : null; } } catch (e) { }
    try { const r = await sb.auth.updateUser({ data: { agree_media: at, agree_media_ver: on ? MD_VER : null } }); if (!r.error) { ok = true; if (r.data && r.data.user && typeof session !== 'undefined' && session) session.user = r.data.user; } } catch (e) { }
    if (m && on && !m.agree_media_at) m.agree_media_at = at; return ok;
  }
  /* cb 는 버튼을 누른 그 순간에 바로 불러요 (그래야 아이폰에서 카메라 · 앨범이 열려요) */
  function needMedia(cb, cam) {
    if (mediaOK()) return cb(); css(); const d = document.createElement('div'); d.className = 'mm-ask';
    d.innerHTML = `<div role="dialog" aria-modal="true"><h3>사진 · 영상 저장 동의<em>선택</em></h3><p class="sb">추억과 일상에 사진이나 움짤을 올리려면 동의가 필요해요.</p>
      <dl><div><dt>저장</dt><dd>내가 찍거나 고른 사진 · 움짤, 한 줄 글, 찍은 시간</dd></div><div><dt>이유</dt><dd>추억으로 보관하고, 내가 고른 연인 · 친구에게 보여주기</dd></div><div><dt>기간</dt><dd>내가 지우거나 탈퇴할 때까지</dd></div></dl>
      <ul><li>소리는 녹음하지 않고, 사진에 들어 있는 위치 정보는 지우고 저장해요.</li><li>동의하지 않아도 돼요. 글 올리기와 다른 기능은 그대로 쓸 수 있어요.</li><li>설정 → 계정에서 언제든 동의를 철회할 수 있어요.</li><li><b>부대 안을 찍거나, 다른 사람을 허락 없이 찍어 올리면 안 돼요.</b></li>${cam ? `<li>다음에 카메라를 써도 되는지 묻는 창이 나오면 <b>허용</b>을 눌러주세요. 카메라는 찍을 때만 켜져요.</li>` : ''}</ul>
      <button class="ok">동의하고 계속</button><button class="no">나중에</button><div style="text-align:center;font-size:12.5px;margin-top:2px"><a href="privacy.html#media" target="_blank" rel="noopener">개인정보처리방침 보기</a></div></div>`;
    document.body.appendChild(d); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('in')));
    const shut = () => { d.classList.remove('in'); setTimeout(() => d.remove(), 240); };
    d.onclick = e => { if (e.target === d) shut(); }; d.querySelector('.no').onclick = shut; d.querySelector('.ok').onclick = () => { shut(); setMedia(true); cb(); };
  }

  /* ---------- 공개범위 : 연인 / 친구 / 나만 보기 ---------- */
  const canVis = () => !!(DY() && DY().ok);
  const visDef = v => { const D = DY(); return canVis() ? { c: !!PT() && (!!v || D.set.couple), f: !!(D.set.friends && D.inc.length) } : { c: true, f: false }; };
  const visText = v => { const n = canVis() ? DY().inc.length : 0; return v.c && v.f ? `연인과 친구 ${n}명이 봐요` : v.c ? '연인만 봐요' : v.f ? `친구 ${n}명이 봐요` : '나만 봐요'; };
  const visBtns = () => { if (!canVis()) return ''; return `${PT() ? `<button type="button" data-k="c">${IC.cp(16)}연인</button>` : ''}${DY().nFriends() ? `<button type="button" data-k="f">${IC.fr(16)}친구</button>` : ''}`; };
  const visHTML = () => { const b = visBtns(); return b ? `<div class="mm-vs" data-vis><span></span>${b}</div>` : ''; };
  function wireVis(o, vis) {
    const w = o.querySelector('[data-vis]'); if (!w) return; const D = DY(), t = w.querySelector('span'), B = w.querySelectorAll('[data-k]');
    const paint = () => { B.forEach(b => b.classList.toggle('on', !!vis[b.dataset.k])); t.textContent = visText(vis); };
    B.forEach(b => b.onclick = () => { const k = b.dataset.k; if (k === 'f' && !vis.f && !(D.set.friends && D.inc.length)) return D.pickFriends(ok => { if (ok) vis.f = true; paint(); }); vis[k] = !vis[k]; paint(); }); paint();
  }
  function visSheet(o, x, cb) {
    const vis = { c: x.to_couple !== false && !!PT(), f: !!x.to_friends }, d = document.createElement('div'); d.className = 'mm-dim';
    d.innerHTML = `<div class="mm-sheet" style="padding:10px 16px calc(16px + env(safe-area-inset-bottom))"><div style="font-size:18px;font-weight:900;padding:6px 4px 12px">공개범위</div><div class="mm-vs lt" data-vis><span></span>${visBtns()}</div><button class="mm-btn p" data-x="ok" style="margin-top:12px;justify-content:center">저장</button></div>`; o.appendChild(d); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('in')));
    const shut = () => { d.classList.remove('in'); setTimeout(() => d.remove(), 260); }; d.onclick = e => { if (e.target === d) shut(); }; wireVis(d, vis);
    d.querySelector('[data-x=ok]').onclick = async () => { shut(); try { await visMem(x, vis); toast(visText(vis)); if (cb) cb(); } catch (e) { alertX('바꾸지 못했어요', errHTML(e)); } };
  }
  const visIcon = x => !canVis() ? '' : `${x.to_couple !== false && PT() ? IC.cp(15) : ''}${x.to_friends ? IC.fr(15) : ''}${(x.to_couple === false || !PT()) && !x.to_friends ? IC.lock(14) : ''}`;

  const postNow = cb => { const T = ymdL(new Date()); return onBase(T) ? openText(T, cb) : openCam(T, cb); };
  const el = id => document.getElementById(id), md = d => { const t = pdL(d); return `${t.getMonth() + 1}월 ${t.getDate()}일`; };

  /* ================= 홈 : 휴가 · 외박 · 외출 날, 선물 상자처럼 프로필 위에 뜨는 카메라 ================= */
  const CAM = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect class="pr" x="14.5" y="4" width="19" height="19" rx="2.8" fill="#fff" stroke="#fff" stroke-width="6.6"/><rect x="4.4" y="15.4" width="39.2" height="28" rx="7.6" fill="#fff" stroke="#fff" stroke-width="6.6"/><g class="pr"><rect x="14.5" y="4" width="19" height="19" rx="2.8" fill="#fff" stroke="#191F28" stroke-width="2.4"/><path d="M17.8 7.4h12.4v8.2H17.8z" fill="#BFE0F5"/><path d="m17.8 15.6 4-4.4 2.8 2.9 2.2-2.1 3.4 3.6z" fill="#7C8C6B"/></g><rect x="4.4" y="15.4" width="39.2" height="28" rx="7.6" fill="#FBF4E2" stroke="#191F28" stroke-width="2.4"/><path d="M5.6 34h36.8v1.8a6.4 6.4 0 0 1-6.4 6.4H12a6.4 6.4 0 0 1-6.4-6.4z" fill="#7C8C6B"/><path d="M5 33.6h38" stroke="#191F28" stroke-width="2.2"/><circle cx="24" cy="29.4" r="9.2" fill="#fff" stroke="#191F28" stroke-width="2.4"/><circle cx="24" cy="29.4" r="5" fill="#3A4535"/><circle cx="22.2" cy="27.6" r="1.7" fill="#fff"/><rect x="33.2" y="19.4" width="6" height="4.8" rx="1.6" fill="#FFC43D" stroke="#191F28" stroke-width="1.9"/><circle cx="11" cy="21.8" r="2.1" fill="#F04452"/><path class="fl" d="M38.5 6.5l2.2 5.8 5.8 2.2-5.8 2.2-2.2 5.8-2.2-5.8-5.8-2.2 5.8-2.2z" fill="#FFD25E" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  function floatCam(v, n) {
    const pc = el('profile-container'), own = typeof giftCard === 'function' ? giftCard() : null, pad = () => { if (typeof homePad === 'function') homePad(); }; let an = el('mem-anchor');
    if (!v || !pc || !own) { if (an) an.remove(); if (pc) pc._mcPlace = null; pad(); return; }
    css(); if (!an) { an = document.createElement('div'); an.id = 'mem-anchor'; pc.parentNode.insertBefore(an, pc); } pad();
    let b = an.firstElementChild; if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'mem-cam'; an.appendChild(b); }
    b.onclick = e => { e.stopPropagation(); const T = ymdL(new Date()); if ((M.list || []).some(x => x.day === T)) window.openMemDay(T); else postNow(() => { refreshHome(); window.openMemDay(T); }); };
    const h = CAM + (n ? `<i>${n}</i>` : ''); if (b._h !== h) { b._h = h; b.innerHTML = h; } b.setAttribute('aria-label', n ? `오늘의 추억 ${n}개 보기` : `${VKX[kindOf(v)].n} 추억 남기기`);
    const pg = own.closest('.pg'), place = pc._mcPlace = () => {
      if (!b.isConnected) return; const r0 = pc.getBoundingClientRect(), r1 = pg && pg.getBoundingClientRect(), cr = el('zp-coin-row'), hb = cr ? cr.getBoundingClientRect().bottom : 0, g = document.querySelector('#gift-anchor .gift-box');
      b.style.top = (r0.top - an.getBoundingClientRect().top - 35) + 'px';   // 카메라 34px + 틈 : 프로필과 겹치지 않게
      b.style.right = (g ? 74 : 24) + 'px';
      b.classList.toggle('off', !(pg && !pg.classList.contains('hidden') && Math.abs(r1.left - r0.left) < r0.width / 2 && r0.top - 35 >= hb - 4));
    };
    place(); requestAnimationFrame(place); setTimeout(place, 350); try { if (!localStorage.getItem('zt_mem_tip')) { localStorage.setItem('zt_mem_tip', '1'); setTimeout(() => toast(`${VKX[kindOf(v)].n} 추억은 프로필 위 카메라로 남겨요`), 1500); } } catch (e) { }
    if (!pc._mcS) { pc._mcS = 1; const f = () => { if (pc._mcPlace) pc._mcPlace(); }; pc.addEventListener('scroll', f, { passive: true }); window.addEventListener('scroll', f, { passive: true }); window.addEventListener('resize', f, { passive: true }); }
  }
  /* 실시간으로 받은 오늘 것(daily.js)을 추억 목록에도 합쳐요 */
  function mergeToday(T) {
    const D = DY(), R = D && D.ok && D.rows[T]; if (!M.list || !R || !(D.at > (M.at || 0))) return false; const m = ME(), p = PT(), ids = [m && m.id, p && p.id], N = R.filter(x => ids.includes(x.user_id)), K = L => L.map(x => x.id).sort().join();
    if (K(N) === K(M.list.filter(x => x.day === T))) return false; const has = new Map(M.list.map(x => [x.id, x])); M.list = M.list.filter(x => x.day !== T).concat(N.map(x => has.get(x.id) || x)).sort((a, b) => (a.taken_at < b.taken_at ? -1 : 1)); return true;
  }
  const ensure = () => { if (!M.list && !M.tried && ME()) { M.tried = true; load().then(touch).catch(() => { }); } };
  window.memHome = function () {
    try {
      const m = ME(), T = ymdL(new Date()), mf = !!m && (m.gender === 'M' || m.gender === 'F'), v = mf ? vacOn(T) : null, D = DY(); if (m && M.uid !== m.id) { M.uid = m.id; M.list = null; M.tried = false; }
      if (mf) ensure(); if (mergeToday(T) && M.qd) window.memQna(M.qd); floatCam(v, (M.list || []).filter(x => x.day === T).length); window.memHomeRow(); if (D && D.home) D.home();
    } catch (e) { console.warn('memHome', e); }
  };
  const refreshHome = () => { try { window.memHome(); } catch (e) { } };
  /* 추억이 늘거나 줄면 : 보이는 곳을 한꺼번에 새로 그려요 */
  let tq = 0; function touch() {
    clearTimeout(tq); tq = setTimeout(() => {
      refreshHome(); if (M.qd) try { window.memQna(M.qd); } catch (e) { } const c = el('modal-mycal'), k = el('modal-qcal');
      if (c && !c.classList.contains('hidden') && typeof renderCalF === 'function') try { renderCalF(); } catch (e) { } if (k && !k.classList.contains('hidden') && typeof renderQcal === 'function') try { renderQcal(); } catch (e) { }
    }, 40);
  }

  /* ================= 앱 곳곳에 보이는 추억 ================= */
  /* 이 칸에 있는 사진 불러오기 (다시 그리면 앞에 쓰던 임시 주소는 비워요) */
  function fill(r) { if (r._il) r._il.disconnect(); if (r._bag) setTimeout(r._bag.free, 600); r._bag = bag(); r._il = lazy(r, r._bag, null); }
  window.memFill = r => { if (r && r.querySelector('img[data-p]')) fill(r); };
  const byDate = () => { const g = {}; (M.list || []).forEach(x => { (g[x.day] = g[x.day] || []).push(x); }); return g; }, coverOf = L => L.find(x => x.path) || L[0], inVac = v => (M.list || []).filter(x => x.day >= v.start_date && x.day <= v.end_date);
  const cell = x => `<button type="button" class="mm-sc${x.path ? '' : ' tx'}" data-id="${E(x.id)}"${x.path ? '' : ` style="--fg:${bgOf(x.bg).fg}"`} aria-label="${hm(new Date(x.taken_at))} 추억 보기">${thumb(x)}<i>${hm(new Date(x.taken_at))}</i>${x.clip ? `<u>${IC.loop(13)}</u>` : ''}</button>`;
  /* 캘린더 : 날짜 칸에 그날의 사진 */
  window.memCal = function (g) {
    css(); if (!M.list) return ensure(); const by = byDate();
    g.querySelectorAll('[data-x]').forEach(c => { const L = by[c.dataset.x]; if (!L) return; const u = coverOf(L); c.classList.add('cf-m'); if (!u.path) c.classList.add('tx'); c.insertAdjacentHTML('afterbegin', thumb(u)); if (L.length > 1) c.insertAdjacentHTML('beforeend', `<em>${L.length}</em>`); }); fill(g);
  };
  /* 지난 질문 달력 : 추억이 있는 날은 날짜 동그라미에 사진 */
  window.memQcal = function (g) {
    css(); const lg = el('qc-lgm'); if (lg) lg.classList.add('hidden'); if (!M.list) return ensure(); const by = byDate(), T = ymdL(new Date()); let n = 0;
    g.querySelectorAll('button[data-x]:not([disabled])').forEach(c => { const L = by[c.dataset.x], s = c.querySelector('.qc-n'); if (!L || !s) return; n++; const sel = s.classList.contains('text-white'); s.classList.add('ph'); if (sel) { s.classList.add('sl'); s.style.background = ''; } else if (c.dataset.x === T) s.classList.add('td'); s.innerHTML = `${thumb(coverOf(L))}<b>${E(s.textContent)}</b>`; }); if (lg) lg.classList.toggle('hidden', !n); fill(g);
  };
  /* 등록한 일정 : 그 휴가 · 외박 · 외출의 추억 */
  window.memVacRow = function (v) { css(); const L = inVac(v); return L.length ? `<button type="button" class="mm-vr" onclick="event.stopPropagation();openMemVac('${E(v.id)}')"><span class="st">${pick4(L).map(thumb).join('')}</span><b>추억 ${L.length}개</b><span class="go">${IC.go(14)}</span></button>` : ''; };
  window.openMemVac = id => { const v = (typeof vacs !== 'undefined' && Array.isArray(vacs) ? vacs : []).find(x => String(x.id) === String(id)); if (v) window.openMemories({ v }); };
  /* 홈 캘린더 카드 : 최근 추억 한 줄 */
  window.memHomeRow = function () {
    const box = el('vacation-list'), A = M.list || [], m = ME(); if (!box) return; if (!A.length || !m) { if (M.hr) M.hr.remove(); return; } css();
    let r = M.hr; if (!r) { r = M.hr = document.createElement('div'); r.className = 'mm-hr'; r.setAttribute('role', 'button'); r.onclick = e => { e.stopPropagation(); window.openMemories(); }; }
    const T = ymdL(new Date()), x = A[A.length - 1], v = vacOn(x.day), S = A.slice(-3).reverse(), s = [A.length, x.id, x.day === T, v && v.id].join('|');
    if (r._s !== s) { r._s = s; r.innerHTML = `<span class="st">${S.map(thumb).join('')}</span><span class="t"><b>추억 ${A.length}개</b><small>${x.day === T ? '오늘' : `최근 ${md(x.day)}`} · ${E(vacLabel(v, x.day))}</small></span><span class="go">${IC.go(15)}</span>`; fill(r); }
    if (box.lastElementChild !== r) box.appendChild(r);
  };
  /* Q&A : 그날 질문 아래에 그날의 추억 (휴가 날 오늘은 여기서도 바로 찍을 수 있어요) */
  window.memQna = function (day) {
    const b = el('qna-mem'), m = ME(); if (!b || !m) return; M.qd = day; ensure(); const T = ymdL(new Date()), v = vacOn(day), L = (M.list || []).filter(x => x.day === day), live = day === T && !!v, s = [day, live, v && v.id, L.map(x => x.id).join()].join('|');
    b.classList.toggle('hidden', !L.length && !live); if (b._s === s) return; b._s = s; if (!L.length && !live) { b.innerHTML = ''; return; } css();
    const add = () => postNow(() => { refreshHome(); window.memQna(M.qd); });
    b.innerHTML = L.length ? `<div class="mm-qm"><div class="h"><b>${day === T ? '오늘의' : '그날의'} ${v ? '추억' : '일상'}</b><em>${L.length}</em><button type="button" data-a="all">크게 보기 ›</button></div><div class="ln">${live ? `<button type="button" class="mm-sc add" data-a="add">${IC.cam(22)}<span>남기기</span></button>` : ''}${L.map(cell).join('')}</div></div>`
      : `<div class="mm-qm" style="padding:15px 16px 15px 18px"><button type="button" class="mm-q1" data-a="add">${CAM}<span class="t"><b>오늘의 순간도 남겨보세요</b><small>이 질문과 함께 남아요</small></span><span class="b">찍기</span></button></div>`;
    b.querySelectorAll('[data-a=add]').forEach(x => x.onclick = add); const al = b.querySelector('[data-a=all]'); if (al) al.onclick = () => window.openMemDay(day); b.querySelectorAll('.mm-sc[data-id]').forEach(c => c.onclick = () => window.openMemDay(day, { at: c.dataset.id })); fill(b);
  };
  /* 캘린더에서 추억이 있는 날을 누르면 : 그날의 추억 + 그날 답한 질문 */
  window.memPick = function (day) { if (!(M.list || []).some(x => x.day === day)) return false; daySheet(day); return true; };
  function daySheet(day) {
    css(); const d = document.createElement('div'), dt = pdL(day), v = vacOn(day), K = chipOf(v); d.className = 'mm-ds'; d.innerHTML = '<div role="dialog" aria-modal="true"></div>'; const bx = d.firstElementChild; let gone = false;
    const shut = () => { if (gone) return; gone = true; d.classList.remove('in'); if (bx._il) bx._il.disconnect(); setTimeout(() => { d.remove(); if (bx._bag) bx._bag.free(); }, 260); };
    function draw(Q) {
      const L = (M.list || []).filter(x => x.day === day); if (!L.length) return shut(); const sc = bx.querySelector('.ln'), sl = sc ? sc.scrollLeft : 0;
      bx.innerHTML = `<div class="hd"><div><b>${md(day)} ${KO[dt.getDay()]}요일</b><div class="mm-su"><span class="mm-chip" style="--vc:${K.c}">${K.n}</span><span>${v ? E(vacLabel(v, day)) + ' · ' : ''}${cntText(L)}</span></div></div><button type="button" class="x" aria-label="닫기">✕</button></div><div class="ln">${L.map(cell).join('')}</div>
        <div class="qs">${(Q || []).slice(0, 2).map((q, i) => `<button type="button" class="q" data-q="${i}"><small>${q.couple ? '그날의 커플 질문' : `${IC.lock(12)} 그날의 일기`}</small><strong>${E(q.q)}</strong><span><em>나</em>${E(q.me)}</span>${q.pt ? `<span><em>${E((PT() || {}).nickname || '상대')}</em>${E(q.pt)}</span>` : ''}</button>`).join('')}</div>
        <div class="ft"><button type="button" class="mm-btn s" data-a="plan">일정 등록</button><button type="button" class="mm-btn p" data-a="all">크게 보기</button></div>`;
      bx.querySelector('.ln').scrollLeft = sl; fill(bx); const open = at => window.openMemDay(day, { at, onBack: () => { if (!gone) draw(Q); } });
      bx.querySelector('.x').onclick = shut; bx.querySelector('[data-a=plan]').onclick = () => { shut(); openVac(day); }; bx.querySelector('[data-a=all]').onclick = () => open(); bx.querySelectorAll('.mm-sc').forEach(c => c.onclick = () => open(c.dataset.id));
      bx.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { shut(); qnaOpen(Q[+b.dataset.q].k); });
    }
    d.onclick = e => { if (e.target === d) shut(); }; document.body.appendChild(d); draw(null); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('in')));
    if (typeof qnaOf === 'function') qnaOf(day).then(Q => { if (!gone && Q && Q.length) draw(Q); });
  }

  /* ================= 추억 모아보기 (캘린더 → 추억 · 홈 캘린더 카드 · 일정마다 opt.v) ================= */
  window.openMemories = async function (opt) {
    const V = opt && opt.v, o = ov('mm-gal'), now = new Date(), cal = { y: now.getFullYear(), m: now.getMonth() };
    o.innerHTML = `<div class="mm-hd"><button class="mm-bk" aria-label="뒤로">‹</button>${V ? '<div class="mm-ht">추억</div><span style="width:40px;flex:none"></span>' : '<div class="mm-tt">추억</div><div class="mm-seg"><button data-v="list">날짜별</button><button data-v="cal">달력</button></div>'}</div><div class="mm-bd"><div class="mm-empty">불러오는 중…</div></div>`;
    o.querySelector('.mm-bk').onclick = () => closeOv(o);
    const bd = o.querySelector('.mm-bd'), B = bag(); let L = null, err = null, io = null; o._onClose = () => { if (io) io.disconnect(); setTimeout(B.free, 400); };
    o.querySelectorAll('.mm-seg button').forEach(b => b.onclick = () => { M.view = b.dataset.v; paint(); });
    async function paint() {
      o.querySelectorAll('.mm-seg button').forEach(b => b.classList.toggle('on', b.dataset.v === M.view));
      if (err) { bd.innerHTML = `<div class="mm-empty"><div class="mm-ci">${IC.pics(26)}</div><b>추억을 불러오지 못했어요</b>${errHTML(err)}</div>`; return; }
      if (!L) return;
      const T = ymdL(new Date()), inV = d => !V || (d >= V.start_date && d <= V.end_date), days = byDay(L.filter(x => inV(x.day))), vt = inV(T) && (vacOn(T) || (canVis() && DY().on())); if (V) days.reverse(); if (io) io.disconnect(); io = null;
      if (M.view === 'cal' && !V) { paintCal(bd, days, cal, paint); io = lazy(bd, B, bd); return; }
      if (vt && !days.some(d => d.day === T)) days[V ? 'push' : 'unshift']({ day: T, items: [] });
      if (!days.length) { bd.innerHTML = `<div class="mm-empty"><img src="${charSrc()}" alt=""><b>아직 남긴 추억이 없어요</b>휴가 · 외박 · 외출 날이 되면<br>홈 프로필 위에 카메라가 나타나요</div>`; return; }
      let h = '', mo = '';
      if (V) { const k = kindOf(V), A = days.flatMap(d => d.items), us = [...new Set(A.map(x => who(x.user_id)).filter(Boolean))]; h += `<div class="mm-vh"><span class="mm-chip" style="--vc:${VKX[k].c}">${VKX[k].n}</span><b style="margin-top:8px">${E((V.title || VKX[k].n).trim())}</b><p>${md(V.start_date)}${V.end_date !== V.start_date ? ` ~ ${md(V.end_date)}` : ''}${us.length > 1 ? ' · ' + E(us.join(', ')) : ''}<br>${cntText(A)}</p></div>`; mo = null; }
      days.forEach(d => {
        const dt = pdL(d.day), key = `${dt.getFullYear()}-${dt.getMonth()}`, n = d.items.length, v = vacOn(d.day), K = chipOf(v);
        if (!V && key !== mo) { mo = key; h += `<div class="mm-mo">${dt.getFullYear() !== now.getFullYear() ? dt.getFullYear() + '년 ' : ''}${dt.getMonth() + 1}월</div>`; }
        const sh = pick4(d.items), names = [...new Set(d.items.map(x => who(x.user_id)).filter(Boolean))], wd = dt.getDay();
        const col = n ? `<div class="mm-col n${sh.length}">${sh.map(thumb).join('')}${n > 4 ? `<span class="mm-more">+${n - 4}</span>` : ''}${d.day === T && vt ? '<span class="mm-add">+ 추가</span>' : ''}</div>`
          : `<div class="mm-col n0"><span class="mm-ci">${IC.vid(24)}</span><span>오늘의 첫 ${v ? '추억' : '일상'} 남기기</span></div>`;
        h += `<div class="mm-day" data-d="${d.day}"><div class="mm-dn${wd === 0 ? ' su' : wd === 6 ? ' sa' : ''}${d.day === T ? ' td' : ''}"><b>${dt.getDate()}</b><span>${KO[wd]}</span></div><div class="mm-dc">${col}<div class="mm-ti">${E(vacLabel(v, d.day))}</div><div class="mm-su">${v ? `<span class="mm-chip" style="--vc:${K.c}">${K.n}</span>` : ''}<span>${n ? cntText(d.items) : '아직 남긴 순간이 없어요'}${names.length ? ' · ' + E(names.join(', ')) : ''}</span></div></div></div>`;
      });
      bd.innerHTML = h; io = lazy(bd, B, bd); bd.querySelectorAll('.mm-day').forEach(el => el.onclick = () => window.openMemDay(el.dataset.d, { onBack: refresh }));
    }
    async function refresh() { try { L = await load(true); err = null; } catch (e) { err = e; } paint(); }
    o._refresh = refresh; await refresh();
  };
  /* 하루에서 고르게 4장 · 두 사람 것이 있으면 둘 다 들어가게 */
  function pick4(items) {
    const n = items.length; if (n <= 4) return items.slice();
    const ix = [...new Set([0, Math.round((n - 1) / 3), Math.round((n - 1) * 2 / 3), n - 1])], us = [...new Set(items.map(x => x.user_id))];
    us.forEach(u => {
      if (ix.some(i => items[i].user_id === u)) return; const cand = items.map((x, i) => i).filter(i => items[i].user_id === u), cnt = {}; ix.forEach(i => { cnt[items[i].user_id] = (cnt[items[i].user_id] || 0) + 1; });
      let best = null; ix.forEach((i, k) => { if (k === 0 || k === ix.length - 1 || cnt[items[i].user_id] < 2) return; cand.forEach(c => { const d = Math.abs(c - i); if (!best || d < best.d) best = { k, c, d }; }); }); if (best) ix[best.k] = best.c;
    });
    return [...new Set(ix)].sort((a, b) => a - b).map(i => items[i]);
  }
  function paintCal(bd, days, cal, repaint) {
    const map = {}; days.forEach(d => { map[d.day] = d; });
    const first = new Date(cal.y, cal.m, 1), nd = new Date(cal.y, cal.m + 1, 0).getDate(), cells = []; for (let i = 0; i < first.getDay(); i++) cells.push(0); for (let d = 1; d <= nd; d++) cells.push(d); while (cells.length % 7) cells.push(0);
    const key = d => `${cal.y}-${pad(cal.m + 1)}-${pad(d)}`, cov = it => it.items.find(x => x.path) || it.items[0], T = ymdL(new Date()), cnt = cells.filter(d => d && map[key(d)]).length;
    bd.innerHTML = `<div class="mm-cal"><div class="mm-cn"><button data-n="-1" aria-label="이전 달">‹</button><b>${cal.y}년 ${cal.m + 1}월</b><button data-n="1" aria-label="다음 달">›</button></div><div class="mm-wk">${[...KO].map(x => `<span>${x}</span>`).join('')}</div><div class="mm-gr">${cells.map(d => {
      if (!d) return '<span class="mm-c x"></span>'; const k = key(d), it = map[k], v = vacOn(k), u = it && cov(it);
      return `<button class="mm-c${it ? ' ph' : ''}${u && !u.path ? ' tx' : ''}${v ? ' vac' : ''}${k === T ? ' td' : ''}" data-d="${k}"${v ? ` style="--vc:${VKX[kindOf(v)].c}"` : ''}>${u ? thumb(u) : ''}<i>${d}</i>${it && it.items.length > 1 ? `<em>${it.items.length}</em>` : ''}</button>`;
    }).join('')}</div></div><div class="mm-lg">${Object.values(VKX).map(x => `<span style="--vc:${x.c}"><i></i>${x.n}</span>`).join('')}</div><p class="mm-hint">${cnt ? `이번 달 추억 ${cnt}일` : '이번 달에는 아직 추억이 없어요'} · 날짜를 누르면 그날로 가요</p>`;
    bd.querySelectorAll('.mm-cn button').forEach(b => b.onclick = () => { cal.m += +b.dataset.n; if (cal.m < 0) { cal.m = 11; cal.y--; } if (cal.m > 11) { cal.m = 0; cal.y++; } repaint(); });
    bd.querySelectorAll('.mm-c[data-d]').forEach(b => b.onclick = () => { const k = b.dataset.d; if (map[k] || (vacOn(k) && k <= T)) window.openMemDay(k, { onBack: () => { const o = bd.closest('.mm-ov'); if (o && o._refresh) o._refresh(); } }); else toast(k > T ? '아직 오지 않은 날이에요' : '이날은 추억이 없어요'); });
  }

  /* ================= 하루 보기 : 시간 순 카드 ================= */
  window.openMemDay = async function (day, opt) {
    opt = opt || {}; const o = ov('mm-dayv'), dt = pdL(day), T = ymdL(new Date()), v = vacOn(day), K = chipOf(v), live = day === T, D = DY(), dOn = canVis() && D.on(), base = onBase(day), canAdd = day <= T && (!!v || (live && dOn)), H = new Date().getHours(), tx = canVis();
    const big = (c, ic, t) => `<button class="mm-btn p" data-c="${c}">${ic}<span>${t}</span></button>`, sm = (c, ic, t) => `<button class="mm-btn s" data-c="${c}" aria-label="${t}">${ic}</button>`;
    o.innerHTML = `${head(`${dt.getMonth() + 1}월 ${dt.getDate()}일 ${KO[dt.getDay()]}요일`)}<div class="mm-bd"><div class="mm-empty">불러오는 중…</div></div>${canAdd ? `<div class="mm-ft go">${base ? big('txt', IC.aa(22), `${H}시 일상 글로 올리기`) : (live ? big('cam', IC.vid(22), `${H}시의 순간 찍기`) + sm('alb', IC.pics(21), '앨범에서 고르기') : big('alb', IC.pics(21), '앨범에서 고르기')) + (tx ? sm('txt', IC.aa(22), '글로 남기기') : '')}</div>` : ''}`;
    const bd = o.querySelector('.mm-bd'), B = bag(); let io = null, il = null, sig = '';
    o.querySelector('.mm-bk').onclick = () => closeOv(o);
    o._onClose = () => { if (io) io.disconnect(); if (il) il.disconnect(); bd.querySelectorAll('video').forEach(x => { x.pause(); x.removeAttribute('src'); x.load(); }); setTimeout(B.free, 500); refreshHome(); if (opt.onBack) opt.onBack(); setTimeout(freeBlobs, 600); };
    const added = () => paint(false, true), act = { cam: () => openCam(day, added), alb: () => pickFile(false, f => editor(f, day, { saved: added, retry: act.alb, rl: '다시 고르기' })), txt: () => openText(day, added) };
    o.querySelectorAll('.mm-ft [data-c]').forEach(b => b.onclick = () => act[b.dataset.c]());
    async function paint(force, toEnd) {
      let L; try { L = (await load(force)).filter(x => x.day === day); } catch (e) { if (sig) return; bd.innerHTML = `<div class="mm-empty"><div class="mm-ci">${IC.pics(26)}</div><b>추억을 불러오지 못했어요</b>${errHTML(e)}</div>`; return; }
      const s = 'v' + L.map(x => `${x.id}${x.to_couple}${x.to_friends}`).join(); if (s === sig) return; sig = s; if (io) io.disconnect(); if (il) il.disconnect();
      const m = ME(), names = [...new Set(L.map(x => who(x.user_id)).filter(Boolean))], tt = L.map(x => hm(new Date(x.taken_at))), word = v ? '순간' : '일상';
      let h = `<div class="mm-hero"><img src="${charSrc(day)}" alt=""><span class="k">${K.n}</span><h2>${E(v ? vacLabel(v, day) : live ? '오늘의 일상' : '그날의 일상')}</h2><p>${L.length ? `${cntText(L)}<br>${tt[0]}${L.length > 1 ? ` ~ ${tt[tt.length - 1]}` : ''}${names.length > 1 ? '<br>' + E(names.join(', ')) : ''}` : live ? `아직 남긴 ${word}이 없어요` : `이날은 남긴 ${word}이 없어요`}</p></div>`;
      if (L.length) h += `<div class="mm-acts"><button class="mm-btn s" data-a="vlog">${IC.play()}브이로그 만들기</button><button class="mm-btn s" data-a="4cut">${IC.grid()}네컷 만들기</button></div>`;
      else if (canAdd) h += `<button class="mm-gh"><span class="mm-ci">${base ? IC.aa(27) : live ? IC.vid(26) : IC.pics(24)}</span><b>${base ? '지금 뭐 하는지 글로 남겨보세요' : live ? '지금 이 순간을 찍어보세요' : '그날 찍은 걸 골라보세요'}</b><span>${base ? '부대 안에서는 사진 대신<br>배경을 골라 글로 올려요' : live ? '2.5초만 찍으면 앞뒤로 반복되는<br>움짤이 돼요' : '영상은 앞뒤로 반복되는 움짤로,<br>사진은 그대로 남아요'}</span></button>`;
      h += `<div class="mm-feed">${L.map(x => { const t = !x.path, n = who(x.user_id), mine = m && x.user_id === m.id; return `<div class="mm-card${t ? ' tx' : ''}" data-id="${E(x.id)}"${t ? ` style="--fg:${bgOf(x.bg).fg}"` : ''}>${t ? txHTML(x) : `<img data-p="${E(x.path)}" alt="">${x.clip ? `<video muted loop playsinline webkit-playsinline preload="none" data-c="${E(x.clip)}"></video>` : ''}`}<div class="mm-nm"><i>${E((n || '?').slice(0, 1))}</i>${E(n)}${x.clip ? IC.loop() : ''}${mine ? visIcon(x) : ''}</div>${t ? `<div class="mm-t2">${hm(new Date(x.taken_at))}</div>` : `<div class="mm-tm"><b>${hm(new Date(x.taken_at))}</b>${x.caption ? `<span>${E(x.caption)}</span>` : ''}</div>`}<button class="mm-dots" aria-label="더보기">⋯</button></div>`; }).join('')}</div>`;
      bd.innerHTML = h; il = lazy(bd, B, bd);
      bd.querySelectorAll('[data-a]').forEach(b => b.onclick = () => (b.dataset.a === 'vlog' ? makeVlog : make4)(day, L)); const gh = bd.querySelector('.mm-gh'); if (gh) gh.onclick = base ? act.txt : live ? act.cam : act.alb;
      bd.querySelectorAll('.mm-dots').forEach(b => b.onclick = e => { e.stopPropagation(); const x = L.find(y => y.id === b.closest('.mm-card').dataset.id); if (x) moreMenu(o, x, () => { paint(); refreshHome(); }); });
      io = playVisible(bd, B);
      if (toEnd) { const c = bd.querySelectorAll('.mm-card'); if (c.length) c[c.length - 1].scrollIntoView({ block: 'center' }); }
      else if (opt.at) { const c = [...bd.querySelectorAll('.mm-card')].find(x => x.dataset.id === String(opt.at)); opt.at = null; if (c) c.scrollIntoView({ block: 'center' }); }
    }
    o._repaint = paint; const had = !!M.list; await paint(false); if (had) paint(true);
  };
  /* ⋯ : 저장 · 공유 / 공개범위 / 지우기 */
  function moreMenu(o, x, done) {
    const m = ME(), mine = m && x.user_id === m.id, it = []; if (mine || !frOf(x.user_id) || (PT() && x.user_id === PT().id)) it.push({ t: x.clip ? '움짤 저장 · 공유' : x.path ? '사진 저장 · 공유' : '이미지로 저장 · 공유', ic: IC.share(20), f: () => makeOne(x) });
    if (mine && visBtns()) it.push({ t: '공개범위 바꾸기', ic: IC.eye(20), f: () => visSheet(o, x, done) });
    if (mine) it.push({ t: '지우기', ic: IC.del(20), d: true, f: async () => { const ok = typeof zConfirm === 'function' ? await zConfirm('지울까요?\n지우면 되돌릴 수 없어요.', { ok: '지우기', danger: true }) : confirm('지울까요?'); if (!ok) return; try { await delMem(x); if (done) done(true); } catch (er) { alertX('지우지 못했어요', errHTML(er)); } } });
    if (it.length) sheet(o, it);
  }
  /* 화면에 보이는 움짤만 불러와서 재생해요 */
  function playVisible(root, B, sc) {
    const vs = root.querySelectorAll('video[data-c]'), run = async (x, on) => { x._on = on; if (!on) return x.pause(); if (!x.src) { if (x._ld) return; x._ld = 1; try { const u = await B.loop(x.dataset.c); if (u) x.src = u; } catch (e) { x._ld = 0; return; } } if (x._on && x.isConnected) { const p = x.play(); if (p) p.catch(() => { }); } };
    vs.forEach(x => { x.muted = true; x.onplaying = () => x.classList.add('on'); x._run = on => run(x, on); });
    if (!window.IntersectionObserver) { vs.forEach(x => run(x, true)); return null; }
    const io = new IntersectionObserver(es => es.forEach(e => run(e.target, e.isIntersecting)), { root: sc === undefined ? root : sc, threshold: .25 }); vs.forEach(x => io.observe(x)); return io;
  }

  /* ================= 고르기 · 찍기 ================= */
  function pickFile(cam, cb) { needMedia(() => pickNow(cam, cb), cam); }
  function pickNow(cam, cb) {
    const i = document.createElement('input'); i.type = 'file'; i.accept = cam ? 'video/*' : 'image/*,video/*'; if (cam) i.setAttribute('capture', 'environment');
    i.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0'; document.body.appendChild(i); i.onchange = () => { const f = i.files && i.files[0]; i.remove(); if (f) cb({ type: /^video\//.test(f.type) || /\.(mov|mp4|m4v|webm|3gp)$/i.test(f.name) ? 'video' : 'photo', file: f }); };
    setTimeout(() => { try { i.remove(); } catch (e) { } }, 10 * 60e3); i.click();
  }
  /* 앱 안 카메라 : 누르면 2.5초 → 움짤 */
  function openCam(day, onSaved) { needMedia(() => camNow(day, onSaved), true); }
  function camNow(day, onSaved) {
    if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) || !canVideo()) { const again = () => pickFile(true, f => editor(f, day, { saved: onSaved, retry: again, rl: '다시 찍기' })); return again(); }
    const o = ov('dk mm-cm'), nm = (ME() || {}).nickname || '나'; let stream = null, face = 'environment', mir = false, seq = 0, dead = false, busy = false, editing = false;
    const tx = canVis(); o.innerHTML = `${head(`${new Date().getHours()}시의 ${vacOn(day) ? '순간' : '일상'}`, 1)}<div class="mm-bd"><div class="mm-vf"><video autoplay muted playsinline webkit-playsinline></video><div class="mm-nm"><i>${E(nm.slice(0, 1))}</i>${E(nm)}</div><div class="mm-rc">2.5</div><div class="mm-no" hidden></div></div>
      <div class="mm-md"><button data-m="clip">움짤</button><button data-m="photo">사진</button>${tx ? '<button data-m="txt">글</button>' : ''}</div>
      <div class="mm-sr"><button class="mm-sb" data-x="alb" aria-label="앨범에서 고르기">${IC.pics(21)}</button><button class="mm-shut" data-x="go" aria-label="찍기" disabled><svg viewBox="0 0 84 84"><circle class="tr" cx="42" cy="42" r="38"/><circle class="pr" cx="42" cy="42" r="38"/></svg><i></i></button><button class="mm-sb" data-x="flip" aria-label="앞뒤 카메라 바꾸기">${IC.flip()}</button></div><div class="mm-msg"></div></div>`;
    const v = o.querySelector('video'), go = o.querySelector('.mm-shut'), pr = o.querySelector('.pr'), rc = o.querySelector('.mm-rc'), no = o.querySelector('.mm-no'), msg = o.querySelector('.mm-msg'); v.muted = true;
    const mode = m => { M.mode = m; o.classList.toggle('ph', m === 'photo'); o.querySelectorAll('.mm-md button').forEach(b => b.classList.toggle('on', b.dataset.m === m)); msg.textContent = m === 'photo' ? '사진 한 장으로 남겨요' : '한 번 누르면 2.5초를 찍어 앞뒤로 반복되는 움짤로 만들어요'; };
    const stop = () => { seq++; if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; v.srcObject = null; go.disabled = true; };
    const edit = f => { editing = true; stop(); editor(f, day, { saved: () => { closeOv(o); if (onSaved) onSaved(); }, retry: () => { editing = false; start(); }, rl: '다시 찍기' }); };
    const write = () => { editing = true; stop(); openText(day, () => { closeOv(o); if (onSaved) onSaved(); }, { back: () => { editing = false; start(); } }); };
    async function start() {
      stop(); const my = seq; no.hidden = true; let s;
      try { s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: face }, width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 30 } } }); }
      catch (e) {
        if (dead || my !== seq) return; const deny = e && /NotAllowed|Security|PermissionDenied/.test(e.name);
        no.innerHTML = `<b>${deny ? '카메라 사용을 허용해 주세요' : '카메라를 열지 못했어요'}</b><span>${deny ? '허용하지 않아도 휴대폰 카메라로 찍거나<br>앨범에서 고를 수 있어요' : '휴대폰 카메라로 찍거나<br>앨범에서 고를 수 있어요'}</span><button class="mm-btn p" data-n="cam">휴대폰 카메라로 찍기</button><button class="mm-btn s" data-n="alb">앨범에서 고르기</button>${tx ? '<button class="mm-btn s" data-n="txt">글로 올리기</button>' : ''}`; no.hidden = false;
        no.querySelectorAll('[data-n]').forEach(b => b.onclick = () => b.dataset.n === 'txt' ? write() : pickFile(b.dataset.n === 'cam', edit)); return;
      }
      if (dead || my !== seq) { s.getTracks().forEach(t => t.stop()); return; }
      stream = s; const tr = s.getVideoTracks()[0]; let f = face; try { f = tr.getSettings().facingMode || face; } catch (e) { } mir = f === 'user'; v.classList.toggle('mir', mir); v.srcObject = s; try { await v.play(); } catch (e) { }
      for (let i = 0; i < 60 && !v.videoWidth; i++) await sleep(50); if (my === seq) go.disabled = false;
    }
    async function shoot() {
      if (busy || !stream) return; busy = true;
      try {
        if (M.mode === 'photo') { const cv = mk(1080, 1350), c = cv.getContext('2d'); if (mir) { c.translate(1080, 0); c.scale(-1, 1); } coverImg(c, v, 0, 0, 1080, 1350); return edit({ type: 'photo', cv, at: new Date() }); }
        const at = new Date(); o.classList.add('rec');
        const fr = await grab(v, { ms: SHOT * 1000, n: NF, w: CW, h: CH, mirror: mir, stop: () => dead || !stream, onp: p => { pr.style.strokeDashoffset = 239 * (1 - p); rc.textContent = (SHOT * (1 - p)).toFixed(1); } });
        if (fr && fr.length > 1) edit({ type: 'clip', frames: fr, at });
      } finally { busy = false; o.classList.remove('rec'); pr.style.strokeDashoffset = 239; }
    }
    const vis = () => { if (dead || editing) return; if (document.hidden) stop(); else start(); }; document.addEventListener('visibilitychange', vis);
    o._onClose = () => { dead = true; stop(); document.removeEventListener('visibilitychange', vis); };
    o.querySelector('.mm-bk').onclick = () => closeOv(o); go.onclick = shoot; o.querySelectorAll('.mm-md button').forEach(b => b.onclick = () => { if (busy) return; if (b.dataset.m === 'txt') write(); else mode(b.dataset.m); });
    o.querySelector('[data-x=flip]').onclick = () => { if (busy) return; face = face === 'user' ? 'environment' : 'user'; start(); };
    o.querySelector('[data-x=alb]').onclick = () => { if (!busy) pickFile(false, edit); };
    mode(M.mode); start();
  }

  /* 글 올리기 : 빈 화면이나 배경을 고르고 글자만 */
  function openText(day, onSaved, opt) {
    opt = opt || {}; const o = ov('dk mm-txv'), v = vacOn(day), T = ymdL(new Date()), H = new Date().getHours(), vis = visDef(v), base = onBase(day), hint = v ? '지금 이 순간을 적어보세요' : '지금 뭐 하고 있어요?'; let bg = M.bg || 'white', done = false;
    o.innerHTML = `${head(day === T ? `${H}시의 ${v ? '순간' : '일상'}` : '글로 남기기', 1)}<div class="mm-bd"><div class="mm-pv"><div class="mm-ta"><textarea rows="1" maxlength="200" placeholder="${hint}" aria-label="올릴 글"></textarea></div><span class="mm-cnt"></span></div><div class="mm-bgs">${BGS.map(b => `<button data-b="${b.k}" aria-label="${b.n}" style="background-image:url(${bgURL(b.k)})"></button>`).join('')}</div><div class="mm-fm">${visHTML()}</div><div class="mm-msg">${base ? '부대 안에서는 촬영이 안 돼서 글로만 올려요<br>휴가 · 외박 · 외출 날에는 사진과 움짤도 올릴 수 있어요' : ''}</div></div><div class="mm-ft" style="grid-template-columns:1fr"><button class="mm-btn p" data-x="ok" disabled>올리기</button></div>`;
    const box = o.querySelector('.mm-ta'), ta = box.querySelector('textarea'), cnt = o.querySelector('.mm-cnt'), ok = o.querySelector('[data-x=ok]');
    const size = () => { box.style.setProperty('--k', fitK(ta.value || hint)); ta.style.height = '0'; ta.style.height = `${ta.scrollHeight + 2}px`; cnt.textContent = ta.value.length > 120 ? `${ta.value.length}/200` : ''; ok.disabled = !ta.value.trim(); };
    const paint = () => { M.bg = bg; box.style.backgroundImage = `url(${bgURL(bg)})`; box.style.color = cnt.style.color = bgOf(bg).fg; o.querySelectorAll('[data-b]').forEach(b => b.classList.toggle('on', b.dataset.b === bg)); size(); };
    ta.oninput = size; box.onclick = e => { if (e.target !== ta) ta.focus(); }; o.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { bg = b.dataset.b; paint(); });
    o.querySelector('.mm-bk').onclick = async () => { if (ta.value.trim().length > 4 && typeof zConfirm === 'function' && !(await zConfirm('쓰던 글을 지우고 나갈까요?', { ok: '나가기' }))) return; closeOv(o); }; o._onClose = () => { if (!done && opt.back) opt.back(); };
    ok.onclick = async () => {
      ok.disabled = true; ok.textContent = '올리는 중…'; const at = day === T ? new Date() : pdL(day); if (day !== T) at.setHours(12, 0, 0, 0);
      try { await saveMem({ txt: ta.value, bg, at, vis }); if (DY() && DY().posted) DY().posted(vis, v); done = true; toast('올렸어요'); closeOv(o); refreshHome(); if (onSaved) onSaved(); } catch (e) { ok.disabled = false; ok.textContent = '올리기'; alertX('올리지 못했어요', errHTML(e)); }
    };
    wireVis(o, vis); paint(); { const b = o.querySelector('.mm-bgs .on'), w = o.querySelector('.mm-bgs'); if (b) w.scrollLeft = b.offsetLeft - w.clientWidth / 2 + 22; } setTimeout(() => { size(); try { ta.focus({ preventScroll: true }); } catch (e) { } }, 340);
  }

  /* 확인하고 저장 : 움짤 · 사진 · 앨범 영상(구간 고르기) */
  async function editor(md, day, cb) {
    const o = ov('dk mm-edv'), m = ME(), T = ymdL(new Date()), now = new Date(), nm = (m && m.nickname) || '나', v = vacOn(day), vis = visDef(v); let t0 = md.at || now, frames = md.frames || null, stopLoop = null, enc = null, dead = false, vid = null, img = md.cv || null, iu = null;
    if (!md.at) { if (day !== T) { t0 = pdL(day); t0.setHours(12, 0, 0, 0); } const lm = md.file && md.file.lastModified ? new Date(md.file.lastModified) : null; if (lm && ymdL(lm) === day && (day !== T || now - lm > 3 * 60e3)) t0 = lm; }
    o.innerHTML = `${head(v || !canVis() ? '추억 남기기' : '일상 올리기', 1)}<div class="mm-bd"><div class="mm-pv"><canvas width="${CW}" height="${CH}"></canvas><div class="mm-nm"><i>${E(nm.slice(0, 1))}</i>${E(nm)}</div><div class="mm-tm"><b>${hm(t0)}</b><span></span></div><div class="mm-bo" hidden><i></i></div><div class="mm-wt" hidden></div></div>
      <div class="mm-fm"><div class="mm-tr" data-r hidden><span>구간</span><input type="range" min="0" max="1" step="0.1" value="0" aria-label="움짤로 만들 구간"></div><input class="mm-in" maxlength="20" placeholder="지금 뭐 하고 있어요? (20자)" enterkeyhint="done"><div class="mm-tr"><span>찍은 시간</span><input type="time" value="${hm(t0)}"></div>${visHTML()}</div></div>
      <div class="mm-ft"><button class="mm-btn s" data-x="re">${cb.rl || '다시 고르기'}</button><button class="mm-btn p" data-x="ok" disabled>${v || !canVis() ? '저장' : '올리기'}</button></div>`; wireVis(o, vis); const okT = o.querySelector('[data-x=ok]').textContent;
    const pv = o.querySelector('.mm-pv'), cv = pv.querySelector('canvas'), bo = o.querySelector('.mm-bo'), wt = o.querySelector('.mm-wt'), cap = o.querySelector('.mm-in'), tm = o.querySelector('input[type=time]'), ok = o.querySelector('[data-x=ok]'), wait = s => { wt.textContent = s || ''; wt.hidden = !s; };
    const sync = () => { o.querySelector('.mm-tm span').textContent = cap.value.trim(); o.querySelector('.mm-tm b').textContent = tm.value || hm(t0); }; cap.oninput = sync; tm.oninput = sync; cap.onkeydown = e => { if (e.key === 'Enter') cap.blur(); };
    const undo = () => { if (stopLoop) stopLoop(); stopLoop = null; if (enc) enc.x = true; enc = null; }, wipe = () => { undo(); drop(frames); frames = null; };
    const useLoop = () => { stopLoop = playLoop(cv, frames, bo.firstElementChild); bo.hidden = false; const j = { x: false, q: null }; j.p = encodeHalf(frames, () => j.x).catch(e => { console.warn('clip', e); return null; }); j.p.then(b => { if (b && !j.x) return encodeLoop(frames, () => j.x).then(l => { j.q = l; }); }).catch(() => { }); enc = j; ok.disabled = false; };   // 올릴 절반을 먼저, 이 폰에서 볼 반복본은 그다음
    o._onClose = () => { dead = true; if (vid) shutVid(vid); setTimeout(() => { wipe(); if (md.cv) drop([md.cv]); if (iu) URL.revokeObjectURL(iu); }, 320); };
    o.querySelector('.mm-bk').onclick = () => { closeOv(o); if (cb.rl === '다시 찍기' && cb.retry && document.querySelector('.mm-cm')) cb.retry(); };
    o.querySelector('[data-x=re]').onclick = () => { closeOv(o); if (cb.retry) cb.retry(); };
    ok.onclick = async () => {
      const [H, Mi] = String(tm.value || hm(t0)).split(':').map(Number), at = pdL(day); at.setHours(H || 0, Mi || 0, 0, 0); if (at > new Date(Date.now() + 5 * 60e3)) return alertX('시간을 확인해 주세요', '아직 오지 않은 시간이에요.');
      ok.disabled = true; ok.textContent = '저장 중…';
      try {
        let clip = null; if (frames) { clip = enc ? await enc.p : null; if (!clip) toast('이 기기에서는 움짤을 만들 수 없어 사진으로 저장해요'); }
        await saveMem({ still: frames ? frames[0] : img, clip, loop: clip && enc && enc.q, caption: cap.value, at, vis }); if (DY() && DY().posted) DY().posted(vis, v); toast(!v && canVis() ? '일상을 올렸어요' : clip ? '움짤을 남겼어요' : '추억을 남겼어요'); closeOv(o); refreshHome(); if (cb.saved) cb.saved();
      } catch (e) { ok.disabled = false; ok.textContent = okT; alertX('저장하지 못했어요', errHTML(e)); }
    };
    const still = () => { const d = dimOf(img); if (d[0] && d[1]) coverImg(cv.getContext('2d'), img, 0, 0, CW, CH, 1, .45); ok.disabled = false; };
    if (md.type === 'clip') return useLoop();
    if (md.type === 'photo') { if (img) return still(); try { const r = await fileImg(md.file); img = r.im; iu = r.u; if (!dead) still(); } catch (e) { closeOv(o); alertX('사진을 열지 못했어요', '다른 사진을 골라주세요.'); } return; }
    /* 앨범 · 휴대폰 카메라 영상 */
    wait('영상을 여는 중…'); try { vid = await openVid(md.file); } catch (e) { closeOv(o); return alertX('영상을 열지 못했어요', '다른 영상을 골라주세요.'); } if (dead) return shutVid(vid);
    vid.style.cssText = ''; pv.insertBefore(vid, cv);   // 화면 안에 둬야 아이폰에서 확실히 재생돼요
    const D = isFinite(vid.duration) ? vid.duration : 0, rw = o.querySelector('[data-r]'), rg = rw.querySelector('input'); let start = 0, cutN = 0;
    const seek = t => new Promise(r => { let k = false; const f = () => { if (!k) { k = true; vid.removeEventListener('seeked', f); r(); } }; vid.addEventListener('seeked', f); setTimeout(f, 1500); try { vid.currentTime = t; } catch (e) { f(); } });
    const cut = async () => {
      const my = ++cutN; ok.disabled = true; wipe(); bo.hidden = true; vid.pause(); wait('움짤 만드는 중…'); await seek(start + .001); if (my !== cutN || dead) return;
      try { await vid.play(); } catch (e) { wait('눌러서 움짤 만들기'); wt.onclick = () => { wt.onclick = null; cut(); }; return; }
      const c = cv.getContext('2d'), fr = await grab(vid, { ms: SHOT * 1000, n: NF, w: CW, h: CH, clock: () => (vid.currentTime - start) * 1000, stop: () => dead || my !== cutN, onp: () => coverImg(c, vid, 0, 0, CW, CH) }); vid.pause(); if (!fr || my !== cutN || dead) return drop(fr);
      if (fr.length < 2) { closeOv(o); return alertX('영상이 너무 짧아요', '조금 더 긴 영상을 골라주세요.'); } frames = fr; wait(''); useLoop();
    };
    if (D > SHOT + .4) { rw.hidden = false; rg.max = Math.max(.1, Math.floor((D - SHOT) * 10) / 10); rg.oninput = () => { cutN++; undo(); bo.hidden = true; ok.disabled = true; start = +rg.value; wait(`${start.toFixed(1)}초부터`); vid.pause(); seek(start).then(() => { if (!dead) coverImg(cv.getContext('2d'), vid, 0, 0, CW, CH); }); }; rg.onchange = () => { start = +rg.value; cut(); }; }
    cut();
  }

  /* ================= 한 개 저장 · 공유 (시간과 한 줄이 들어간 움짤 · 사진) ================= */
  function paintTextCard(c, x, W, H) {
    paintText(c, x, 0, 0, W, H); const s = W / 1080, d = pdL(x.day), nm = who(x.user_id), fg = bgOf(x.bg).fg; c.globalAlpha = .8; if (nm) txt(c, nm, 56 * s, 96 * s, { size: 42 * s, color: fg, max: W * .6 }); txt(c, `${pad(d.getMonth() + 1)}.${pad(d.getDate())}`, W - 56 * s, 96 * s, { size: 38 * s, align: 'right', color: fg });
    txt(c, hm(new Date(x.taken_at)), W / 2, H - 104 * s, { size: 44 * s, align: 'center', color: fg }); c.globalAlpha = .5; txt(c, 'ZZAMTIGER', W / 2, H - 50 * s, { size: 24 * s, align: 'center', color: fg }); c.globalAlpha = 1;
  }
  function paintCard(c, im, x, W, H) {
    coverImg(c, im, 0, 0, W, H, 1, .45); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(0,0,0,.36)'); g.addColorStop(.24, 'rgba(0,0,0,0)'); g.addColorStop(.62, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.34)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const r = c.createRadialGradient(W / 2, H * .52, 10, W / 2, H * .52, W * .55); r.addColorStop(0, 'rgba(0,0,0,.22)'); r.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = r; c.fillRect(0, 0, W, H);
    const s = W / 1080, d = pdL(x.day), nm = who(x.user_id); if (nm) txt(c, nm, 56 * s, 96 * s, { size: 42 * s, sh: 'rgba(0,0,0,.4)', max: W * .6 }); txt(c, `${pad(d.getMonth() + 1)}.${pad(d.getDate())}`, W - 56 * s, 96 * s, { size: 38 * s, align: 'right', color: 'rgba(255,255,255,.88)', sh: 'rgba(0,0,0,.4)' });
    txt(c, hm(new Date(x.taken_at)), W / 2, H / 2 + 34 * s, { size: 168 * s, w: 900, align: 'center', sh: 'rgba(0,0,0,.45)', sb: 26 * s }); if (x.caption) txt(c, x.caption, W / 2, H / 2 + 116 * s, { size: 54 * s, w: 700, align: 'center', sh: 'rgba(0,0,0,.5)', max: W - 140 * s });
    txt(c, 'ZZAMTIGER', W / 2, H - 50 * s, { size: 24 * s, w: 800, align: 'center', color: 'rgba(255,255,255,.7)', sh: 'rgba(0,0,0,.35)' });
  }
  async function makeOne(x) {
    const o = ov('dk mm-mk'), W = 1080, H = 1350; let stop = false, fr = null, end = null;
    o.innerHTML = `${head(x.clip ? '움짤' : x.path ? '사진' : '글', 1)}<div class="mm-bd" style="display:flex;flex-direction:column;justify-content:center"><div class="mm-stage sq"><canvas width="${W}" height="${H}"></canvas><video playsinline muted loop hidden></video></div><div class="mm-prog"><i></i></div><div class="mm-msg">불러오는 중…</div></div>${outBtns}`;
    const cv = o.querySelector('canvas'), c = cv.getContext('2d'), bar = o.querySelector('.mm-prog i'), msg = o.querySelector('.mm-msg'), vid = o.querySelector('video'), nm = `zzamtiger_${x.day.replace(/-/g, '')}_${hm(new Date(x.taken_at)).replace(':', '')}`;
    o.querySelector('.mm-bk').onclick = () => closeOv(o); o._onClose = () => { stop = true; drop(fr); setTimeout(() => { if (vid.src) URL.revokeObjectURL(vid.src); freeBlobs(); }, 600); if (end) end(); };
    try {
      await fontsFor((x.caption || '') + (x.txt || '') + who(x.user_id));
      if (x.clip) {
        try { fr = await clipFrames(await fileOf(x.clip), CW, CH, isHalf(x.clip)); } catch (e) { console.warn(e); } if (stop) return;
        if (fr && fr.length > 1) {
          msg.textContent = '움짤 만드는 중…'; const n = fr.length, b = await encode({ cv, w: W, h: H, fps: FPS, n: loopLen(n), bitrate: 5e6, cancel: () => stop, onp: p => { bar.style.width = `${p * 100}%`; }, draw: (i, cc) => paintCard(cc, fr[loopAt(i, n)], x, W, H) }); if (!b || stop) return;
          vid.src = URL.createObjectURL(b); vid.hidden = false; vid.muted = true; vid.play().catch(() => { }); msg.textContent = '저장을 누르면 사진첩에, 공유하기로 인스타 · 카톡에 보낼 수 있어요'; return wireOut(o, new File([b], `${nm}.${extOf(b)}`, { type: b.type }));
        }
      }
      if (x.path) paintCard(c, await imgOf(x.path), x, W, H); else paintTextCard(c, x, W, H); if (stop) return; bar.parentNode.hidden = true; const b = await new Promise(r => cv.toBlob(r, 'image/jpeg', .92)); msg.textContent = '저장을 누르면 사진첩에, 공유하기로 인스타 · 카톡에 보낼 수 있어요'; wireOut(o, new File([b], `${nm}.jpg`, { type: 'image/jpeg' }));
    } catch (e) { if (!stop) { msg.textContent = '만들지 못했어요'; alertX('만들지 못했어요', errHTML(e)); } }
  }

  /* ================= 브이로그 ================= */
  function slotsOf(L) {
    const out = [], byH = {}; L.forEach((x, i) => { const h = new Date(x.taken_at).getHours(); (byH[h] = byH[h] || []).push(i); });
    Object.keys(byH).map(Number).sort((a, b) => a - b).forEach(h => {
      const f1 = {}, rest = []; byH[h].forEach(i => { const u = L[i].user_id; if (f1[u] == null) f1[u] = i; else rest.push(i); }); const f = Object.values(f1).sort((a, b) => a - b);
      if (f.length >= 2) { out.push([f[0], f[1]]); f.slice(2).forEach(i => out.push([i])); } else out.push([f[0]]); rest.forEach(i => out.push([i]));
    });
    return out.slice(0, 30);
  }
  async function makeVlog(day, L) {
    if (!canVideo()) return alertX('브이로그 만들기', '이 기기 브라우저에서는 영상 만들기를 지원하지 않아요.<br>대신 <b>네컷 만들기</b>로 남겨보세요.');
    const o = ov('dk mm-mk'), v = vacOn(day), K = chipOf(v), dt = pdL(day), title = v ? vacLabel(v, day) : '오늘의 일상', C = TH(), WW = 720, HH = 1280;
    o.innerHTML = `${head('브이로그', 1)}<div class="mm-bd" style="display:flex;flex-direction:column;justify-content:center"><div class="mm-stage"><canvas width="${WW}" height="${HH}"></canvas><video playsinline muted loop hidden></video></div><div class="mm-prog"><i></i></div><div class="mm-msg">불러오는 중…</div></div>${outBtns}`;
    let stop = false; const cv = o.querySelector('canvas'), vid = o.querySelector('video'), bar = o.querySelector('.mm-prog i'), msg = o.querySelector('.mm-msg'), CF = {}, VD = {};
    o.querySelector('.mm-bk').onclick = () => closeOv(o); o._onClose = () => { stop = true; Object.values(VD).forEach(shutVid); setTimeout(() => { Object.values(CF).forEach(drop); if (vid.src) URL.revokeObjectURL(vid.src); }, 500); };
    await fontsFor(title + L.map(x => (x.caption || '') + (x.txt || '') + who(x.user_id)).join('')); const ims = await Promise.all(L.map(x => stillOf(x).catch(() => null))); if (stop) return;
    let hero = null; try { hero = new Image(); hero.src = charSrc(day); await hero.decode(); } catch (e) { hero = null; }
    const SL = slotsOf(L), IN = 1700, OUT = 2000, FD = 260; let TM = SL.map(s => s.some(i => L[i].clip) ? 3000 : s.some(i => !L[i].path) ? 2400 : 1700); const sum = TM.reduce((a, b) => a + b, 0); if (sum > 54000) TM = TM.map(x => x * 54000 / sum);
    const S0 = []; let acc = IN; TM.forEach(d => { S0.push(acc); acc += d; }); const EN = acc, total = EN + OUT, bg = ims.find((x, i) => x && L[i].path) || null, bgB = bg ? blurOf(bg, WW, HH) : null, name = i => who(L[i].user_id), cnt = L.length;
    const seg = t => { if (t < IN) return { s: -1, t, b: 0 }; if (t >= EN) return { s: -2, t: t - EN, b: EN }; let i = S0.length - 1; while (i > 0 && t < S0[i]) i--; return { s: i, t: t - S0[i], b: S0[i] }; };
    /* 지금 칸에 필요한 움짤만 풀어 두고, 지난 칸은 첫 장만 남겼다가 비워요 */
    async function ensure(t) {
      const q = seg(t), cur = q.s >= 0 ? SL[q.s] : [], prev = q.t < FD ? (q.s > 0 ? SL[q.s - 1] : q.s === -2 && SL.length ? SL[SL.length - 1] : []) : [];
      Object.keys(CF).map(Number).forEach(i => { if (cur.includes(i)) return; if (prev.includes(i)) { if (CF[i].length > 1) { drop(CF[i].slice(1)); CF[i] = CF[i].slice(0, 1); } } else { drop(CF[i]); delete CF[i]; } });
      for (const i of cur) if (L[i].clip && !CF[i]) { const pw = WW, ph = cur.length === 2 ? HH / 2 - 3 : HH, s = Math.max(1, Math.max(pw / CW, ph / CH)); try { CF[i] = await clipFrames(await fileOf(L[i].clip), pw / s, ph / s, isHalf(L[i].clip)) || []; } catch (e) { CF[i] = []; } }
    }
    const prepRT = async () => { for (const [n, s] of SL.entries()) for (const i of s) if (L[i].clip && !VD[i]) try { VD[i] = await openVid(await loopOf(L[i].clip)); VD[i].loop = true; VD[i].playbackRate = Math.max(.5, Math.min(3, (VD[i].duration || 5) * 1000 / TM[n])); } catch (e) { } }; let rtS = -9;
    function pane(c, i, x, y, w, h, p, big, rt) {
      if (!L[i].path) { const fg = bgOf(L[i].bg).fg, n0 = name(i); paintText(c, L[i], x, y, w, h); c.save(); c.globalAlpha = .75; if (n0) txt(c, n0, x + 34, y + (y > 0 ? 58 : 96), { size: big ? 30 : 28, color: fg, max: w - 200 }); txt(c, hm(new Date(L[i].taken_at)), x + w / 2, y + h - (big ? 90 : 40), { size: big ? 46 : 38, align: 'center', color: fg }); c.restore(); return; }
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); const f = CF[i], rv = rt && VD[i];
      if (rv && rv.readyState >= 2) coverImg(c, rv, x, y, w, h); else if (f && f.length) coverImg(c, f[Math.round((p < .5 ? p * 2 : 2 - p * 2) * (f.length - 1))] || f[0], x, y, w, h); else coverImg(c, ims[i], x, y, w, h, 1.02 + .07 * p, .42);
      const cy = y + h / 2, g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(0,0,0,.38)'); g.addColorStop(.25, 'rgba(0,0,0,0)'); g.addColorStop(.6, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.42)'); c.fillStyle = g; c.fillRect(x, y, w, h);
      const rg = c.createRadialGradient(x + w / 2, cy, 10, x + w / 2, cy, w * .62); rg.addColorStop(0, 'rgba(0,0,0,.22)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = rg; c.fillRect(x, y, w, h);
      const nm = name(i); if (nm) txt(c, nm, x + 34, y + (y > 0 ? 58 : 96), { size: big ? 30 : 28, sh: 'rgba(0,0,0,.4)', max: w - 200 });
      const a = ease(p * 5); c.globalAlpha = a; txt(c, hm(new Date(L[i].taken_at)), x + w / 2, cy + (big ? 30 : 22) - (1 - a) * 18, { size: big ? 132 : 96, w: 900, align: 'center', sh: 'rgba(0,0,0,.45)', sb: 24 });
      if (L[i].caption) txt(c, L[i].caption, x + w / 2, cy + (big ? 96 : 76) - (1 - a) * 18, { size: big ? 40 : 34, w: 700, align: 'center', sh: 'rgba(0,0,0,.5)', max: w - 90 }); c.globalAlpha = 1; c.restore();
    }
    function heroAt(c, bot, h, a) { if (!hero) return; const w = h * hero.naturalWidth / hero.naturalHeight; c.save(); c.globalAlpha = a; c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 30; c.shadowOffsetY = 12; c.drawImage(hero, WW / 2 - w / 2, bot - h, w, h); c.restore(); }
    function intro(c, t) {
      c.fillStyle = C.d; c.fillRect(0, 0, WW, HH); if (bgB) { c.save(); c.globalAlpha = .5; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(bgB, 0, 0, WW, HH); c.restore(); }
      const g = c.createLinearGradient(0, 0, 0, HH); g.addColorStop(0, rgba(C.d, .82)); g.addColorStop(.5, rgba(C.d, .62)); g.addColorStop(1, rgba(C.d, .96)); c.fillStyle = g; c.fillRect(0, 0, WW, HH);
      const a = ease(t / 600), dy = (1 - a) * 30; c.globalAlpha = a; c.font = `800 26px ${FF}`; const cw = c.measureText(K.n).width + 40; rr(c, WW / 2 - cw / 2, 196 + dy, cw, 50, 25); c.fillStyle = K.c; c.fill(); txt(c, K.n, WW / 2, 230 + dy, { size: 26, align: 'center' });
      txt(c, `${pad(dt.getMonth() + 1)}.${pad(dt.getDate())}`, WW / 2, 400 + dy, { size: 164, w: 900, align: 'center', color: CREAM }); txt(c, `${KO[dt.getDay()]}요일`, WW / 2, 462 + dy, { size: 36, w: 700, align: 'center', color: rgba(CREAM, .7) });
      txt(c, title, WW / 2, 560 + dy, { size: 54, w: 900, align: 'center', max: 620 }); txt(c, `오늘의 순간 ${cnt}개`, WW / 2, 612 + dy, { size: 28, w: 600, align: 'center', color: 'rgba(255,255,255,.66)' }); c.globalAlpha = 1;
      heroAt(c, 1170 + (1 - ease((t - 150) / 650)) * 60, 490, ease((t - 150) / 500)); txt(c, 'ZZAMTIGER', WW / 2, HH - 48, { size: 20, align: 'center', color: 'rgba(255,255,255,.5)' });
    }
    function outro(c, t) {
      c.fillStyle = C.d; c.fillRect(0, 0, WW, HH); const th = ims.filter(Boolean).slice(0, 9), n = th.length, cols = n > 4 ? 3 : n > 1 ? 2 : 1, cw = cols === 1 ? 400 : (WW - 120 - 12 * (cols - 1)) / cols, ch = cw * 1.25, rows = Math.ceil(n / cols), x0 = (WW - cw * cols - 12 * (cols - 1)) / 2, y0 = Math.max(110, 470 - (rows * ch + 12 * (rows - 1)) / 2);
      th.forEach((im, i) => { const r = Math.floor(i / cols), inR = r === rows - 1 ? n - cols * (rows - 1) : cols, x = x0 + (i % cols) * (cw + 12) + (cols - inR) * (cw + 12) / 2, y = y0 + r * (ch + 12), a = ease((t - i * 50) / 400); c.save(); c.globalAlpha = a; rr(c, x, y, cw, ch, 20); c.clip(); coverImg(c, im, x, y, cw, ch, 1, .4); c.restore(); });
      const a = ease((t - 200) / 600), yy = 1010; c.globalAlpha = a; txt(c, `순간 ${cnt}개로 남긴 하루`, WW / 2, yy, { size: 54, w: 900, align: 'center', color: CREAM, max: 640 }); txt(c, title, WW / 2, yy + 60, { size: 34, w: 700, align: 'center', color: 'rgba(255,255,255,.8)', max: 600 }); txt(c, `${dt.getFullYear()}.${pad(dt.getMonth() + 1)}.${pad(dt.getDate())}`, WW / 2, yy + 106, { size: 28, w: 600, align: 'center', color: C.t1 }); c.globalAlpha = 1;
      txt(c, 'ZZAMTIGER · 짬타이거', WW / 2, HH - 64, { size: 22, align: 'center', color: 'rgba(255,255,255,.5)' });
    }
    function drawSeg(c, q, rt) {
      if (q.s === -1) return intro(c, q.t); if (q.s === -2) return outro(c, q.t); const ids = SL[q.s], p = Math.min(1, q.t / TM[q.s]);
      if (ids.length === 2) { pane(c, ids[0], 0, 0, WW, HH / 2 - 3, p, false, rt); pane(c, ids[1], 0, HH / 2 + 3, WW, HH / 2 - 3, p, false, rt); c.fillStyle = '#fff'; c.fillRect(0, HH / 2 - 3, WW, 6); } else pane(c, ids[0], 0, 0, WW, HH, p, true, rt);
      txt(c, `${pad(dt.getMonth() + 1)}.${pad(dt.getDate())}`, WW - 34, 96, { size: 26, align: 'right', color: 'rgba(255,255,255,.85)', sh: 'rgba(0,0,0,.4)' });
    }
    function frame(c, t, rt) {
      const q = seg(t); if (rt && q.s !== rtS) { if (SL[rtS]) SL[rtS].forEach(i => VD[i] && VD[i].pause()); rtS = q.s; if (SL[rtS]) SL[rtS].forEach(i => { if (VD[i]) { try { VD[i].currentTime = 0; } catch (e) { } VD[i].play().catch(() => { }); } }); }
      drawSeg(c, q, rt); if (q.b > 0 && q.t < FD) { c.save(); const pq = seg(q.b - 1), al = 1 - q.t / FD, tmp = frame.t || (frame.t = mk(WW, HH)), tc = tmp.getContext('2d'); drawSeg(tc, pq, false); c.globalAlpha = al; c.drawImage(tmp, 0, 0); c.restore(); }
      if (q.s >= 0) { const n = SL.length, g = 6, w = (WW - 48 - g * (n - 1)) / n; for (let i = 0; i < n; i++) { const p = Math.max(0, Math.min(1, (t - S0[i]) / TM[i])); rr(c, 24 + i * (w + g), 26, w, 5, 2.5); c.fillStyle = 'rgba(255,255,255,.32)'; c.fill(); if (p > 0) { rr(c, 24 + i * (w + g), 26, Math.max(5, w * p), 5, 2.5); c.fillStyle = '#fff'; c.fill(); } } }
    }
    msg.textContent = '영상 만드는 중… 화면을 켜 둔 채로 잠깐만 기다려 주세요';
    try {
      const b = await encode({ cv, w: WW, h: HH, fps: 30, n: Math.round(total / 1000 * 30), bitrate: 5e6, prepRT, cancel: () => stop, onp: p => { bar.style.width = `${p * 100}%`; }, draw: async (i, c, rt) => { const t = i * 1000 / 30; if (!rt) await ensure(t); frame(c, Math.min(t, total - 1), rt); } });
      Object.keys(CF).forEach(i => { drop(CF[i]); delete CF[i]; }); if (frame.t) drop([frame.t]); if (!b || stop) return;
      vid.src = URL.createObjectURL(b); vid.hidden = false; vid.muted = true; vid.play().catch(() => { }); msg.textContent = `완성! ${Math.round(total / 1000)}초 · 공유하기 → Instagram → 스토리에 올릴 수 있어요`; wireOut(o, new File([b], `zzamtiger_vlog_${day.replace(/-/g, '')}.${extOf(b)}`, { type: b.type }));
    } catch (e) { if (!stop) { msg.textContent = '영상을 만들지 못했어요'; alertX('브이로그 만들기', `영상을 만들지 못했어요.<br>${E(e.message || e)}`); } }
  }

  /* ================= 네컷 ================= */
  const FR = [{ n: '올리브', bg: '#4B5940', fg: '#F4EFDF', sub: 'rgba(244,239,223,.62)' }, { n: '크림', bg: '#F1EADB', fg: '#2E3526', sub: '#8C8772' }, { n: '블랙', bg: '#141712', fg: '#FFFFFF', sub: 'rgba(255,255,255,.55)' }, { n: '화이트', bg: '#FFFFFF', fg: '#191F28', sub: '#8B95A1' }, { n: '핑크', bg: '#F8D7E0', fg: '#5A2234', sub: '#B46A82' }];
  async function make4(day, L) {
    const o = ov('dk mm-mk'), v = vacOn(day), dt = pdL(day), title = v ? vacLabel(v, day) : '오늘의 일상'; let fr = FR[0], sel = pick4(L).map(x => L.indexOf(x)), file = null, job = 0;
    o.innerHTML = `${head('네컷', 1)}<div class="mm-bd"><div class="mm-stage" style="height:min(58vh,520px)"><img alt=""></div><div class="mm-opts">${FR.map((x, i) => `<button class="sw${i ? '' : ' on'}" data-f="${i}" style="background:${x.bg}" aria-label="${x.n}"></button>`).join('')}</div>${L.length > 4 ? '<div class="mm-opts"><button data-x="pick">4컷 직접 고르기</button></div>' : ''}<div class="mm-msg"></div></div>${outBtns}`;
    o.querySelector('.mm-bk').onclick = () => closeOv(o); const img = o.querySelector('.mm-stage img'), msg = o.querySelector('.mm-msg');
    await fontsFor(title + L.map(x => (x.caption || '') + (x.txt || '') + who(x.user_id)).join('')); const ims = await Promise.all(L.map(x => stillOf(x).catch(() => null)));
    async function draw() {
      const my = ++job; o.querySelectorAll('.mm-ft button').forEach(b => { b.disabled = true; }); const W = 1080, H = 1920, cv = mk(W, H), c = cv.getContext('2d'); c.fillStyle = fr.bg; c.fillRect(0, 0, W, H);
      txt(c, 'ZZAMTIGER  4CUT', W / 2, 150, { size: 30, w: 900, align: 'center', color: fr.fg }); txt(c, title, W / 2, 232, { size: 58, w: 900, align: 'center', color: fr.fg, max: 900 }); txt(c, `${dt.getFullYear()}.${pad(dt.getMonth() + 1)}.${pad(dt.getDate())} ${KO[dt.getDay()]}요일`, W / 2, 288, { size: 30, w: 600, align: 'center', color: fr.sub });
      const gx = 64, gap = 22, cw = (W - gx * 2 - gap) / 2, ch = cw * 4 / 3, gy = 350;
      for (let n = 0; n < 4; n++) {
        const x = gx + (n % 2) * (cw + gap), y = gy + Math.floor(n / 2) * (ch + gap), i = sel[n]; c.save(); rr(c, x, y, cw, ch, 22); c.clip(); c.fillStyle = 'rgba(128,128,128,.25)'; c.fillRect(x, y, cw, ch);
        if (i != null && !L[i].path) { const fg = bgOf(L[i].bg).fg, nm = who(L[i].user_id); paintText(c, L[i], x, y, cw, ch); c.globalAlpha = .75; txt(c, hm(new Date(L[i].taken_at)), x + 28, y + ch - 32, { size: 38, w: 900, color: fg }); if (nm) txt(c, nm, x + 26, y + 50, { size: 24, color: fg, max: cw - 50 }); c.globalAlpha = 1; }
        else if (i != null && ims[i]) {
          coverImg(c, ims[i], x, y, cw, ch, 1, .4); const g = c.createLinearGradient(0, y + ch * .55, 0, y + ch); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = g; c.fillRect(x, y, cw, ch);
          txt(c, hm(new Date(L[i].taken_at)), x + 28, y + ch - (L[i].caption ? 70 : 32), { size: 52, w: 900, sh: 'rgba(0,0,0,.35)' }); if (L[i].caption) txt(c, L[i].caption, x + 30, y + ch - 30, { size: 28, w: 700, max: cw - 56, sh: 'rgba(0,0,0,.4)' }); const nm = who(L[i].user_id); if (nm) txt(c, nm, x + 26, y + 50, { size: 24, sh: 'rgba(0,0,0,.45)', max: cw - 50 });
        } c.restore();
      }
      txt(c, `오늘의 순간 ${L.length}개`, W / 2, gy + ch * 2 + gap + 96, { size: 30, w: 700, align: 'center', color: fr.sub }); txt(c, '짬타이거', W / 2, H - 90, { size: 26, w: 900, align: 'center', color: fr.fg });
      const b = await new Promise(r => cv.toBlob(r, 'image/png')); drop([cv]); if (my !== job || !b) return; file = new File([b], `zzamtiger_4cut_${day.replace(/-/g, '')}.png`, { type: 'image/png' }); if (img.src) URL.revokeObjectURL(img.src); img.src = URL.createObjectURL(b);
      msg.textContent = L.length < 4 ? `아직 ${L.length}개라 빈 칸이 있어요` : ''; wireOut(o, file); o.querySelectorAll('.mm-opts [data-x=pick]').forEach(p => { p.onclick = pick; });
    }
    const pick = () => chooser(L, sel, s => { sel = s; draw(); }), pb = o.querySelector('[data-x=pick]'); if (pb) pb.onclick = pick;
    o.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { fr = FR[+b.dataset.f]; o.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('on', x === b)); draw(); });
    o._onClose = () => { if (img.src) setTimeout(() => URL.revokeObjectURL(img.src), 500); }; draw();
  }
  async function chooser(L, cur, cb) {
    const o = ov('dk mm-pick'); const B = bag(); let s = cur.slice(0, 4);
    o.innerHTML = `${head('4컷 고르기', 1)}<div class="mm-bd"><div class="mm-pk">${L.map((x, i) => `<button data-i="${i}">${thumb(x)}<b></b><span class="tm">${hm(new Date(x.taken_at))}</span></button>`).join('')}</div></div><div class="mm-ft" style="grid-template-columns:1fr"><button class="mm-btn p" data-x="ok">이걸로 만들기</button></div>`;
    lazy(o, B, o.querySelector('.mm-bd')); o._onClose = () => setTimeout(B.free, 400);
    const paint = () => { o.querySelectorAll('.mm-pk button').forEach(b => { const n = s.indexOf(+b.dataset.i); b.classList.toggle('on', n >= 0); b.querySelector('b').textContent = n >= 0 ? n + 1 : ''; }); o.querySelector('[data-x=ok]').disabled = !s.length; };
    o.querySelectorAll('.mm-pk button').forEach(b => b.onclick = () => { const i = +b.dataset.i, n = s.indexOf(i); if (n >= 0) s.splice(n, 1); else if (s.length < 4) s.push(i); else toast('4개까지 고를 수 있어요'); paint(); });
    o.querySelector('.mm-bk').onclick = () => closeOv(o); o.querySelector('[data-x=ok]').onclick = () => { closeOv(o); cb(s.slice().sort((a, b) => a - b)); }; paint();
  }
  /* daily.js(일상 공유)가 같이 쓰는 도구 */
  window.ZTM = { M, IC, svg, E, FF, TH, VKX, KO, pad, ymdL, pdL, hm, sleep, toast, alertX, errHTML, ME, PT, who, frOf, vacOn, onBase, charSrc, css, ov, closeOv, sheet, load, fileOf, bag, lazy, playVisible, txHTML, bgOf, postNow, openCam, openText, moreMenu, visText, visDef, mediaOK, setMedia, needMedia, refreshHome, cEach };
})();
