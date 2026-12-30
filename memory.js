/* =====================================================================
   memory.js — 휴가 · 외박 · 외출 "추억"
   · 움짤 : 앱 안 카메라로 2.5초 찍기 → 앞으로 + 뒤로 이어 붙인 약 5초 무음 반복 영상(MP4, 초당 15장)
   · 셋로그처럼 : 찍은 시간 + 한 줄 → 시간 순 카드 · 연결된 연인과 같은 날을 같이 봐요
   · 브이로그 : 하루를 시간 순으로 이어 붙인 세로 영상 (같은 시간대 두 사람은 위아래 분할)
   · 네컷 : 4장으로 만드는 네컷 사진
   · 홈 : 휴가/외박/외출 날에만 날씨 칸 바로 위에 '추억 남기기'
   · 캘린더 : 뒤로 버튼 옆 '추억' → 날짜별 / 달력
   · 저장 : memories 테이블 + memories 비공개 버킷 (schema_plus43.sql, 움짤은 schema_plus44.sql)
   ===================================================================== */
(function () {
  'use strict';
  const BK = 'memories', KO = '일월화수목금토';
  const FPS = 15, SHOT = 2.5, NF = 38, CW = 720, CH = 900;   // 2.5초 × 초당 15장 = 38장 → 앞 + 뒤 74장 = 약 5초
  const VKX = { vacation: { n: '휴가', c: '#6B7B5C' }, stay: { n: '외박', c: '#5B8A99' }, out: { n: '외출', c: '#C99A4B' } };
  const FF = 'Pretendard, -apple-system, "Apple SD Gothic Neo", "Noto Sans KR", "Noto Sans CJK KR", sans-serif';
  const M = { list: null, loading: null, url: {}, blob: {}, view: 'list', pill: null, mode: 'clip' };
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
    if (/'clip' column|mime type|invalid_mime|maximum allowed size|payload too large|entity too large/i.test(s)) return ['움짤을 저장하려면', 'schema_plus44.sql'];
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
  /* 그날 계급에 맞는 캐릭터 */
  function charSrc(day) {
    const m = ME();
    try {
      if (m && m.gender === 'F') return m.gf_theme === 'cat' ? 'gf_cat.png' : 'gf_bear.png';
      const S = S_(), r = S && S.enlist_date ? rankOf(S, day ? pdL(day) : new Date()).r : '이병'; return rankFile(r, S && S.bf_theme);
    } catch (e) { return 'tiger_ilb.png'; }
  }
  function cntText(L) { const c = L.filter(x => x.clip).length, p = L.length - c; return c && p ? `움짤 ${c}개 · 사진 ${p}장` : c ? `움짤 ${c}개` : `사진 ${p}장`; }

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
  async function dl(path) { const { data, error } = await sb.storage.from(BK).download(path); if (error || !data) throw error || new Error('download'); return data; }
  async function imgOf(path) {
    if (M.blob[path]) return M.blob[path];
    const im = new Image(); im.src = URL.createObjectURL(await dl(path)); await im.decode(); M.blob[path] = im; return im;
  }
  function freeBlobs() { if (document.querySelector('.mm-mk')) return; Object.values(M.blob).forEach(im => { try { URL.revokeObjectURL(im.src); } catch (e) { } }); M.blob = {}; }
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
  async function shrink(im, max, q) {
    const [w0, h0] = dimOf(im), k = Math.min(1, max / Math.max(w0, h0)), cv = mk(w0 * k, h0 * k), c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(im, 0, 0, cv.width, cv.height);
    const w = cv.width, h = cv.height, b = await new Promise(r => cv.toBlob(r, 'image/jpeg', q)); drop([cv]); if (!b) throw new Error('사진을 줄이지 못했어요'); return { b, w, h };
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
  async function clipFrames(blob, w, h) {   // 앞으로 가는 절반만 뽑아요 (뒤로 가는 절반은 거꾸로 쓰면 돼요)
    if (window.VideoDecoder && window.EncodedVideoChunk) {
      try {
        const D = demux(new Uint8Array(await blob.arrayBuffer()));
        if (D && D.S.length && D.S[0].key) {
          const n = Math.floor((D.S.length + 2) / 2), out = []; let err = null;
          const dec = new VideoDecoder({ output: f => { try { const cv = mk(w, h), fw = f.displayWidth, fh = f.displayHeight, k = Math.max(w / fw, h / fh); cv.getContext('2d').drawImage(f, (w - fw * k) / 2, (h - fh * k) / 2, fw * k, fh * k); out.push(cv); } catch (e) { err = e; } f.close(); }, error: e => { err = e; } });
          dec.configure({ codec: D.codec, codedWidth: D.w, codedHeight: D.h, description: D.desc });
          for (let i = 0; i < n; i++) dec.decode(new EncodedVideoChunk({ type: D.S[i].key ? 'key' : 'delta', timestamp: i * 66667, data: D.S[i].d }));
          await Promise.race([dec.flush(), sleep(8000).then(() => { throw new Error('decode timeout'); })]); try { dec.close(); } catch (e) { }
          if (!err && out.length >= Math.min(n, 2)) return out; drop(out);
        }
      } catch (e) { console.warn('decode', e); }
    }
    const v = await openVid(blob); try { const half = (isFinite(v.duration) && v.duration > .4 ? v.duration : 5) / 2; await v.play(); return await grab(v, { ms: half * 1000, n: NF, w, h, clock: () => v.currentTime * 1000 }) || []; } finally { shutVid(v); }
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
  async function encWC(o) {
    if (!window.VideoEncoder || !window.VideoFrame) return null; let cf = null;
    for (const codec of ['avc1.42E028', 'avc1.4D4028', 'avc1.640028', 'avc1.42E01F']) { const t = { codec, width: o.w, height: o.h, bitrate: o.bitrate, framerate: o.fps, avc: { format: 'avc' } }; try { const s = await VideoEncoder.isConfigSupported(t); if (s && s.supported) { cf = t; break; } } catch (e) { } }
    if (!cf) return null;
    const cv = o.cv || mk(o.w, o.h), c = cv.getContext('2d'), out = []; let err = null, desc = null, color = null;
    const enc = new VideoEncoder({ output: (ch, m) => { const d = new Uint8Array(ch.byteLength); ch.copyTo(d); out.push({ d, key: ch.type === 'key', t: ch.timestamp }); const dc = m && m.decoderConfig; if (dc && dc.description) { const q = dc.description; desc = new Uint8Array(q instanceof ArrayBuffer ? q.slice(0) : q.buffer.slice(q.byteOffset, q.byteOffset + q.byteLength)); color = dc.colorSpace || null; } }, error: e => { err = e; } });
    try {
      enc.configure(cf);
      for (let i = 0; i < o.n; i++) {
        if (err) throw err; if (o.cancel && o.cancel()) return null;
        await o.draw(i, c, false);
        const f = new VideoFrame(cv, { timestamp: Math.round(i * 1e6 / o.fps), duration: Math.round(1e6 / o.fps) }); enc.encode(f, { keyFrame: i % (o.fps * 2) === 0 }); f.close();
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
  function encodeLoop(frames, cancel, onp) {
    const n = frames.length; return encode({ w: CW, h: CH, fps: FPS, n: loopLen(n), bitrate: 2.6e6, cancel, onp, draw: (i, c) => { c.drawImage(frames[loopAt(i, n)], 0, 0, CW, CH); } });
  }
  const extOf = b => /mp4/.test(b.type) ? 'mp4' : 'webm';

  /* ---------- 저장 · 지우기 ---------- */
  async function saveMem(src, caption, at, clip) {
    const m = ME(); if (!m) throw new Error('로그인이 필요해요');
    const day = ymdL(at), id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
    const big = await shrink(src, 1440, .86), sm = await shrink(src, 480, .8), base = `${m.id}/${day}/${id}`, st = sb.storage.from(BK), done = [];
    const up = async (p, b, t) => { const r = await st.upload(p, b, { contentType: t, upsert: false }); if (r.error) throw r.error; done.push(p); return p; };
    try {
      const cp = clip ? await up(`${base}.${extOf(clip)}`, clip, clip.type) : null, p = await up(`${base}.jpg`, big.b, 'image/jpeg'), pt = await up(`${base}_t.jpg`, sm.b, 'image/jpeg');
      const v = vacOn(day), row = { day, taken_at: at.toISOString(), caption: String(caption || '').trim().slice(0, 40), path: p, thumb: pt, w: big.w, h: big.h, vac_id: v && v.id != null ? String(v.id) : null, kind: v ? kindOf(v) : null }; if (cp) row.clip = cp;
      const ins = await sb.from('memories').insert(row).select().single(); if (ins.error) throw ins.error;
      M.list = (M.list || []).concat([ins.data]).sort((a, b) => (a.taken_at < b.taken_at ? -1 : 1)); return ins.data;
    } catch (e) { if (done.length) try { await st.remove(done); } catch (x) { } throw e; }
  }
  async function delMem(x) {
    const r = await sb.from('memories').delete().eq('id', x.id); if (r.error) throw r.error;
    try { await sb.storage.from(BK).remove([x.path, x.thumb, x.clip].filter(Boolean)); } catch (e) { }
    M.list = (M.list || []).filter(y => y.id !== x.id);
  }
  function byDay(L) { const g = {}; L.forEach(x => { (g[x.day] = g[x.day] || []).push(x); }); return Object.keys(g).sort().reverse().map(d => ({ day: d, items: g[d].sort((a, b) => (a.taken_at < b.taken_at ? -1 : 1)) })); }

  /* ================= 스타일 (앱 색 변수 --mil-* 사용) ================= */
  function css() {
    if (document.getElementById('mm-css')) return;
    const st = document.createElement('style'); st.id = 'mm-css'; st.textContent = `
#mem-pill{display:inline-flex;align-items:center;gap:7px;height:36px;padding:0 13px 0 12px;border:1px solid #E5E8EB;border-radius:999px;background:#fff;color:#191F28;font:800 13px ${FF};letter-spacing:-.2px;box-shadow:0 2px 8px rgba(0,0,0,.04);white-space:nowrap;pointer-events:auto;-webkit-tap-highlight-color:transparent;transition:transform .12s}
#mem-pill:active{transform:scale(.96)}#mem-pill svg{flex:none}#mem-pill .ic{display:flex;color:var(--mil-green)}#mem-pill .go{color:#B0B8C1;display:flex;margin-left:-2px}
#mem-pill em{font-style:normal;font-size:12px;font-weight:800;color:var(--mil-green);background:var(--mil-soft);border-radius:999px;padding:2px 8px}
#menu-btn-row.mem-on.mv-tray{margin-top:56px!important}#menu-btn-row.mem-on.mv-tray #mem-pill{position:absolute;left:0;bottom:9px}
#menu-btn-row.mem-on.mv-btn{align-items:center}#menu-btn-row.mem-on.mv-btn #mem-pill{order:-1;margin-right:auto}
#menu-btn-row.mem-on.mv-bar #mem-pill{display:flex;margin-top:8px;width:max-content}#menu-btn-row.mem-on.mv-bar:has(+#zp-mil-wx){margin-bottom:-8px}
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
.mm-col img{width:100%;height:100%;object-fit:cover;display:block;background:#E5E8EB;min-width:0;min-height:0}
.mm-col.n1{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr)}.mm-col.n2{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:minmax(0,1fr)}
.mm-col.n3{grid-template-columns:minmax(0,2fr) minmax(0,1fr);grid-template-rows:repeat(2,minmax(0,1fr))}.mm-col.n3 img:first-child{grid-row:1/3}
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
.mm-c img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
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
.mm-msg{text-align:center;font-size:13px;color:rgba(255,255,255,.62);margin-top:12px;font-weight:600;min-height:18px;line-height:1.5}
.mm-stage{position:relative;margin:0 auto;height:min(64vh,560px);aspect-ratio:9/16;border-radius:24px;overflow:hidden;background:#000;box-shadow:0 20px 50px rgba(0,0,0,.4)}.mm-stage.sq{height:auto;width:min(100%,400px);aspect-ratio:4/5}
.mm-stage canvas,.mm-stage video,.mm-stage img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000}
.mm-prog{width:min(70%,300px);height:5px;border-radius:3px;background:rgba(255,255,255,.14);margin:16px auto 0;overflow:hidden}.mm-prog i{display:block;height:100%;width:0;background:var(--mil-t1);border-radius:3px}
.mm-opts{display:flex;justify-content:center;gap:10px;margin-top:14px;flex-wrap:wrap}.mm-opts button{border:0;border-radius:999px;padding:9px 16px;font-size:13px;font-weight:800;background:rgba(255,255,255,.12)}
.mm-opts .sw{width:26px;height:26px;padding:0;border-radius:50%;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.28)}.mm-opts .sw.on{box-shadow:0 0 0 2px #0E120D,0 0 0 4px #fff}
.mm-pk{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.mm-pk button{position:relative;aspect-ratio:4/5;border:0;padding:0;border-radius:14px;overflow:hidden;background:#222}.mm-pk img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.mm-pk b{position:absolute;right:7px;top:7px;width:26px;height:26px;border-radius:50%;border:2px solid #fff;background:rgba(0,0,0,.25);font-size:13px;display:flex;align-items:center;justify-content:center;box-sizing:border-box}.mm-pk button.on b{background:var(--mil-green)}
.mm-pk span{position:absolute;left:8px;bottom:7px;font-size:12px;font-weight:800;text-shadow:0 1px 6px rgba(0,0,0,.6)}
.mm-dim{position:absolute;inset:0;z-index:20;background:rgba(17,20,26,.42);display:flex;align-items:flex-end;opacity:0;transition:opacity .2s}.mm-dim.in{opacity:1}
.mm-sheet{width:100%;box-sizing:border-box;background:#fff;color:#191F28;border-radius:24px 24px 0 0;padding:10px 12px calc(14px + env(safe-area-inset-bottom));transform:translateY(100%);transition:transform .28s cubic-bezier(.2,.8,.2,1)}.mm-dim.in .mm-sheet{transform:none}
.mm-sheet::before{content:'';display:block;width:38px;height:4px;border-radius:2px;background:#E5E8EB;margin:0 auto 8px}
.mm-sheet button{display:flex;align-items:center;gap:12px;width:100%;height:54px;border:0;background:none;border-radius:16px;padding:0 12px;font-size:16px;font-weight:700;text-align:left}.mm-sheet button:active{background:#F5F6F8}.mm-ov .mm-sheet .d{color:#E5484D}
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
  };

  /* ---------- 화면 틀 ---------- */
  function ov(cls) { css(); const o = document.createElement('div'); o.className = 'mm-ov ' + (cls || ''); document.body.appendChild(o); requestAnimationFrame(() => requestAnimationFrame(() => o.classList.add('in'))); return o; }
  function closeOv(o) { if (!o || o._closed) return; o._closed = true; o.classList.remove('in'); setTimeout(() => o.remove(), 280); if (o._onClose) try { o._onClose(); } catch (e) { } }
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

  /* ================= 홈 : 날씨 칸 바로 위 '추억 남기기' ================= */
  function paintPill(p, v, n) {
    p.innerHTML = `<span class="ic">${IC.cam(17)}</span><span>${n ? '오늘의 추억' : `${VKX[kindOf(v)].n} 추억 남기기`}</span>${n ? `<em>${n}</em>` : ''}<span class="go">${IC.go(13)}</span>`;
    p.setAttribute('aria-label', n ? `오늘의 추억 ${n}개` : `${VKX[kindOf(v)].n} 추억 남기기`);
  }
  window.memHome = function () {
    try {
      const m = ME(), T = ymdL(new Date()), v = m && (m.gender === 'M' || m.gender === 'F') ? vacOn(T) : null, row = document.getElementById('menu-btn-row'), own = document.getElementById('mem-row'); let p = M.pill;
      if (!v) { if (p) p.remove(); if (row) row.classList.remove('mem-on'); if (own) own.remove(); return; }
      css(); if (!p) { p = M.pill = document.createElement('button'); p.id = 'mem-pill'; p.type = 'button'; p.onclick = e => { e.stopPropagation(); window.openMemDay(ymdL(new Date())); }; }
      paintPill(p, v, M.list ? M.list.filter(x => x.day === T).length : 0);
      if (row && !row.classList.contains('hidden')) { row.classList.add('mem-on'); if (p.parentNode !== row) row.appendChild(p); if (own) own.remove(); }
      else {
        let r = own; if (!r) { const wx = document.getElementById('zp-mil-wx'), ref = document.getElementById('pager-dots') || document.getElementById('profile-container'); if (!wx && !ref) return; r = document.createElement('div'); r.id = 'mem-row'; if (wx) wx.before(r); else ref.after(r); }
        if (p.parentNode !== r) r.appendChild(p);
      }
      if (!M.list && !M.loadTried) { M.loadTried = true; load().then(L => paintPill(p, v, L.filter(x => x.day === T).length)).catch(() => { }); }
    } catch (e) { console.warn('memHome', e); }
  };
  const refreshHome = () => { try { window.memHome(); } catch (e) { } };

  /* ================= 추억 모아보기 (캘린더 → 추억) ================= */
  window.openMemories = async function () {
    const o = ov('mm-gal'), now = new Date(), cal = { y: now.getFullYear(), m: now.getMonth() };
    o.innerHTML = `<div class="mm-hd"><button class="mm-bk" aria-label="뒤로">‹</button><div class="mm-tt">추억</div><div class="mm-seg"><button data-v="list">날짜별</button><button data-v="cal">달력</button></div></div><div class="mm-bd"><div class="mm-empty">불러오는 중…</div></div>`;
    o.querySelector('.mm-bk').onclick = () => closeOv(o);
    const bd = o.querySelector('.mm-bd'); let L = null, err = null;
    o.querySelectorAll('.mm-seg button').forEach(b => b.onclick = () => { M.view = b.dataset.v; paint(); });
    async function paint() {
      o.querySelectorAll('.mm-seg button').forEach(b => b.classList.toggle('on', b.dataset.v === M.view));
      if (err) { bd.innerHTML = `<div class="mm-empty"><div class="mm-ci">${IC.pics(26)}</div><b>추억을 불러오지 못했어요</b>${errHTML(err)}</div>`; return; }
      if (!L) return;
      const days = byDay(L), T = ymdL(new Date()), vt = vacOn(T);
      if (M.view === 'cal') return paintCal(bd, days, cal, paint);
      if (vt && !days.some(d => d.day === T)) days.unshift({ day: T, items: [] });
      if (!days.length) { bd.innerHTML = `<div class="mm-empty"><img src="${charSrc()}" alt=""><b>아직 남긴 추억이 없어요</b>휴가 · 외박 · 외출 날에는 홈 화면 날씨 위에<br>추억 남기기 버튼이 생겨요</div>`; return; }
      const U = await urls(days.flatMap(d => pick4(d.items).map(x => x.thumb || x.path))); let h = '', mo = '';
      days.forEach(d => {
        const dt = pdL(d.day), key = `${dt.getFullYear()}-${dt.getMonth()}`, n = d.items.length, v = vacOn(d.day), k = kindOf(v);
        if (key !== mo) { mo = key; h += `<div class="mm-mo">${dt.getFullYear() !== now.getFullYear() ? dt.getFullYear() + '년 ' : ''}${dt.getMonth() + 1}월</div>`; }
        const sh = pick4(d.items), names = [...new Set(d.items.map(x => who(x.user_id)).filter(Boolean))], wd = dt.getDay();
        const col = n ? `<div class="mm-col n${sh.length}">${sh.map(x => `<img src="${E(U[x.thumb || x.path] || '')}" alt="" loading="lazy">`).join('')}${n > 4 ? `<span class="mm-more">+${n - 4}</span>` : ''}${d.day === T && v ? '<span class="mm-add">+ 추가</span>' : ''}</div>`
          : `<div class="mm-col n0"><span class="mm-ci">${IC.vid(24)}</span><span>오늘의 첫 추억 남기기</span></div>`;
        h += `<div class="mm-day" data-d="${d.day}"><div class="mm-dn${wd === 0 ? ' su' : wd === 6 ? ' sa' : ''}${d.day === T ? ' td' : ''}"><b>${dt.getDate()}</b><span>${KO[wd]}</span></div><div class="mm-dc">${col}<div class="mm-ti">${E(vacLabel(v, d.day))}</div><div class="mm-su">${v ? `<span class="mm-chip" style="--vc:${VKX[k].c}">${VKX[k].n}</span>` : ''}<span>${n ? cntText(d.items) : '아직 남긴 순간이 없어요'}${names.length ? ' · ' + E(names.join(', ')) : ''}</span></div></div></div>`;
      });
      bd.innerHTML = h; bd.querySelectorAll('.mm-day').forEach(el => el.onclick = () => window.openMemDay(el.dataset.d, { onBack: refresh }));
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
  async function paintCal(bd, days, cal, repaint) {
    const map = {}; days.forEach(d => { map[d.day] = d; });
    const first = new Date(cal.y, cal.m, 1), nd = new Date(cal.y, cal.m + 1, 0).getDate(), cells = []; for (let i = 0; i < first.getDay(); i++) cells.push(0); for (let d = 1; d <= nd; d++) cells.push(d); while (cells.length % 7) cells.push(0);
    const key = d => `${cal.y}-${pad(cal.m + 1)}-${pad(d)}`, cov = it => it.items[0].thumb || it.items[0].path, U = await urls(cells.filter(d => d && map[key(d)]).map(d => cov(map[key(d)]))), T = ymdL(new Date()), cnt = cells.filter(d => d && map[key(d)]).length;
    bd.innerHTML = `<div class="mm-cal"><div class="mm-cn"><button data-n="-1" aria-label="이전 달">‹</button><b>${cal.y}년 ${cal.m + 1}월</b><button data-n="1" aria-label="다음 달">›</button></div><div class="mm-wk">${[...KO].map(x => `<span>${x}</span>`).join('')}</div><div class="mm-gr">${cells.map(d => {
      if (!d) return '<span class="mm-c x"></span>'; const k = key(d), it = map[k], v = vacOn(k), u = it && U[cov(it)];
      return `<button class="mm-c${it ? ' ph' : ''}${v ? ' vac' : ''}${k === T ? ' td' : ''}" data-d="${k}"${v ? ` style="--vc:${VKX[kindOf(v)].c}"` : ''}>${u ? `<img src="${E(u)}" alt="">` : ''}<i>${d}</i>${it && it.items.length > 1 ? `<em>${it.items.length}</em>` : ''}</button>`;
    }).join('')}</div></div><div class="mm-lg">${Object.values(VKX).map(x => `<span style="--vc:${x.c}"><i></i>${x.n}</span>`).join('')}</div><p class="mm-hint">${cnt ? `이번 달 추억 ${cnt}일` : '이번 달에는 아직 추억이 없어요'} · 날짜를 누르면 그날로 가요</p>`;
    bd.querySelectorAll('.mm-cn button').forEach(b => b.onclick = () => { cal.m += +b.dataset.n; if (cal.m < 0) { cal.m = 11; cal.y--; } if (cal.m > 11) { cal.m = 0; cal.y++; } repaint(); });
    bd.querySelectorAll('.mm-c[data-d]').forEach(b => b.onclick = () => { const k = b.dataset.d; if (map[k] || (vacOn(k) && k <= T)) window.openMemDay(k, { onBack: () => { const o = bd.closest('.mm-ov'); if (o && o._refresh) o._refresh(); } }); else toast(k > T ? '아직 오지 않은 날이에요' : '이날은 추억이 없어요'); });
  }

  /* ================= 하루 보기 : 시간 순 카드 ================= */
  window.openMemDay = async function (day, opt) {
    opt = opt || {}; const o = ov('mm-dayv'), dt = pdL(day), T = ymdL(new Date()), v = vacOn(day), k = kindOf(v), live = day === T, canAdd = !!v && day <= T;
    o.innerHTML = `${head(`${dt.getMonth() + 1}월 ${dt.getDate()}일 ${KO[dt.getDay()]}요일`)}<div class="mm-bd"><div class="mm-empty">불러오는 중…</div></div>${canAdd ? `<div class="mm-ft go"><button class="mm-btn p" data-c="${live ? 'cam' : 'alb'}">${live ? IC.vid(22) + `<span>${new Date().getHours()}시의 순간 찍기</span>` : IC.pics(21) + '앨범에서 고르기'}</button>${live ? `<button class="mm-btn s" data-c="alb" aria-label="앨범에서 고르기">${IC.pics(21)}</button>` : ''}</div>` : ''}`;
    const bd = o.querySelector('.mm-bd'); let io = null, sig = '';
    o.querySelector('.mm-bk').onclick = () => closeOv(o);
    o._onClose = () => { if (io) io.disconnect(); bd.querySelectorAll('video').forEach(x => { x.pause(); x.removeAttribute('src'); x.load(); }); refreshHome(); if (opt.onBack) opt.onBack(); setTimeout(freeBlobs, 600); };
    const added = () => paint(false, true), cam = () => openCam(day, added), alb = () => pickFile(false, f => editor(f, day, { saved: added, retry: alb, rl: '다시 고르기' }));
    o.querySelectorAll('.mm-ft [data-c]').forEach(b => b.onclick = () => (b.dataset.c === 'cam' ? cam() : alb()));
    async function paint(force, toEnd) {
      let L; try { L = (await load(force)).filter(x => x.day === day); } catch (e) { if (sig) return; bd.innerHTML = `<div class="mm-empty"><div class="mm-ci">${IC.pics(26)}</div><b>추억을 불러오지 못했어요</b>${errHTML(e)}</div>`; return; }
      const s = 'v' + L.map(x => x.id).join(); if (s === sig) return; sig = s; if (io) io.disconnect();
      const U = await urls(L.flatMap(x => [x.path, x.clip])), m = ME(), names = [...new Set(L.map(x => who(x.user_id)).filter(Boolean))], tt = L.map(x => hm(new Date(x.taken_at)));
      let h = `<div class="mm-hero"><img src="${charSrc(day)}" alt=""><span class="k">${v ? VKX[k].n : '추억'}</span><h2>${E(vacLabel(v, day))}</h2><p>${L.length ? `${cntText(L)}<br>${tt[0]}${L.length > 1 ? ` ~ ${tt[tt.length - 1]}` : ''}${names.length > 1 ? '<br>' + E(names.join(', ')) : ''}` : live ? '아직 남긴 순간이 없어요' : '이날은 남긴 순간이 없어요'}</p></div>`;
      if (L.length) h += `<div class="mm-acts"><button class="mm-btn s" data-a="vlog">${IC.play()}브이로그 만들기</button><button class="mm-btn s" data-a="4cut">${IC.grid()}네컷 만들기</button></div>`;
      else if (canAdd) h += `<button class="mm-gh"><span class="mm-ci">${live ? IC.vid(26) : IC.pics(24)}</span><b>${live ? '지금 이 순간을 찍어보세요' : '그날 찍은 걸 골라보세요'}</b><span>${live ? '2.5초만 찍으면 앞뒤로 반복되는<br>움짤이 돼요' : '영상은 앞뒤로 반복되는 움짤로,<br>사진은 그대로 남아요'}</span></button>`;
      h += `<div class="mm-feed">${L.map(x => `<div class="mm-card" data-id="${E(x.id)}"><img src="${E(U[x.path] || '')}" alt="">${x.clip && U[x.clip] ? `<video muted loop playsinline webkit-playsinline preload="none" data-src="${E(U[x.clip])}"></video>` : ''}<div class="mm-nm"><i>${E((who(x.user_id) || '?').slice(0, 1))}</i>${E(who(x.user_id))}${x.clip ? IC.loop() : ''}</div><div class="mm-tm"><b>${hm(new Date(x.taken_at))}</b>${x.caption ? `<span>${E(x.caption)}</span>` : ''}</div><button class="mm-dots" aria-label="더보기">⋯</button></div>`).join('')}</div>`;
      bd.innerHTML = h;
      bd.querySelectorAll('[data-a]').forEach(b => b.onclick = () => (b.dataset.a === 'vlog' ? makeVlog : make4)(day, L)); const gh = bd.querySelector('.mm-gh'); if (gh) gh.onclick = live ? cam : alb;
      bd.querySelectorAll('.mm-dots').forEach(b => b.onclick = e => {
        e.stopPropagation(); const x = L.find(y => y.id === b.closest('.mm-card').dataset.id); if (!x) return;
        const it = [{ t: x.clip ? '움짤 저장 · 공유' : '사진 저장 · 공유', ic: IC.share(20), f: () => makeOne(x) }];
        if (m && x.user_id === m.id) it.push({ t: '지우기', ic: IC.del(20), d: true, f: async () => { const ok = typeof zConfirm === 'function' ? await zConfirm('이 추억을 지울까요?', { ok: '지우기', danger: true }) : confirm('이 추억을 지울까요?'); if (!ok) return; try { await delMem(x); paint(); refreshHome(); } catch (er) { alertX('지우지 못했어요', errHTML(er)); } } });
        sheet(o, it);
      });
      /* 화면에 보이는 움짤만 재생해요 */
      const vs = bd.querySelectorAll('video'); vs.forEach(x => { x.muted = true; x.onplaying = () => x.classList.add('on'); x.closest('.mm-card').onclick = () => { if (x.paused) { if (!x.src) x.src = x.dataset.src; x.play().catch(() => { }); } }; });
      const run = (x, on) => { if (on) { if (!x.src) x.src = x.dataset.src; const p = x.play(); if (p) p.catch(() => { }); } else x.pause(); };
      if (window.IntersectionObserver) { io = new IntersectionObserver(es => es.forEach(e => run(e.target, e.isIntersecting)), { root: bd, threshold: .25 }); vs.forEach(x => io.observe(x)); } else vs.forEach(x => run(x, true));
      if (toEnd) { const c = bd.querySelectorAll('.mm-card'); if (c.length) c[c.length - 1].scrollIntoView({ block: 'center' }); }
    }
    o._repaint = paint; const had = !!M.list; await paint(false); if (had) paint(true);
  };

  /* ================= 고르기 · 찍기 ================= */
  function pickFile(cam, cb) {
    const i = document.createElement('input'); i.type = 'file'; i.accept = cam ? 'video/*' : 'image/*,video/*'; if (cam) i.setAttribute('capture', 'environment');
    i.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0'; document.body.appendChild(i); i.onchange = () => { const f = i.files && i.files[0]; i.remove(); if (f) cb({ type: /^video\//.test(f.type) || /\.(mov|mp4|m4v|webm|3gp)$/i.test(f.name) ? 'video' : 'photo', file: f }); };
    setTimeout(() => { try { i.remove(); } catch (e) { } }, 10 * 60e3); i.click();
  }
  /* 앱 안 카메라 : 누르면 2.5초 → 움짤 */
  function openCam(day, onSaved) {
    if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) || !canVideo()) { const again = () => pickFile(true, f => editor(f, day, { saved: onSaved, retry: again, rl: '다시 찍기' })); return again(); }
    const o = ov('dk mm-cm'), nm = (ME() || {}).nickname || '나'; let stream = null, face = 'environment', mir = false, seq = 0, dead = false, busy = false, editing = false;
    o.innerHTML = `${head(`${new Date().getHours()}시의 순간`, 1)}<div class="mm-bd"><div class="mm-vf"><video autoplay muted playsinline webkit-playsinline></video><div class="mm-nm"><i>${E(nm.slice(0, 1))}</i>${E(nm)}</div><div class="mm-rc">2.5</div><div class="mm-no" hidden></div></div>
      <div class="mm-md"><button data-m="clip">움짤</button><button data-m="photo">사진</button></div>
      <div class="mm-sr"><button class="mm-sb" data-x="alb" aria-label="앨범에서 고르기">${IC.pics(21)}</button><button class="mm-shut" data-x="go" aria-label="찍기" disabled><svg viewBox="0 0 84 84"><circle class="tr" cx="42" cy="42" r="38"/><circle class="pr" cx="42" cy="42" r="38"/></svg><i></i></button><button class="mm-sb" data-x="flip" aria-label="앞뒤 카메라 바꾸기">${IC.flip()}</button></div><div class="mm-msg"></div></div>`;
    const v = o.querySelector('video'), go = o.querySelector('.mm-shut'), pr = o.querySelector('.pr'), rc = o.querySelector('.mm-rc'), no = o.querySelector('.mm-no'), msg = o.querySelector('.mm-msg'); v.muted = true;
    const mode = m => { M.mode = m; o.classList.toggle('ph', m === 'photo'); o.querySelectorAll('.mm-md button').forEach(b => b.classList.toggle('on', b.dataset.m === m)); msg.textContent = m === 'photo' ? '사진 한 장으로 남겨요' : '한 번 누르면 2.5초를 찍어 앞뒤로 반복되는 움짤로 만들어요'; };
    const stop = () => { seq++; if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; v.srcObject = null; go.disabled = true; };
    const edit = f => { editing = true; stop(); editor(f, day, { saved: () => { closeOv(o); if (onSaved) onSaved(); }, retry: () => { editing = false; start(); }, rl: '다시 찍기' }); };
    async function start() {
      stop(); const my = seq; no.hidden = true; let s;
      try { s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: face }, width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 30 } } }); }
      catch (e) {
        if (dead || my !== seq) return; const deny = e && /NotAllowed|Security|PermissionDenied/.test(e.name);
        no.innerHTML = `<b>${deny ? '카메라 사용을 허용해 주세요' : '카메라를 열지 못했어요'}</b><span>${deny ? '허용하지 않아도 휴대폰 카메라로 찍거나<br>앨범에서 고를 수 있어요' : '휴대폰 카메라로 찍거나<br>앨범에서 고를 수 있어요'}</span><button class="mm-btn p" data-n="cam">휴대폰 카메라로 찍기</button><button class="mm-btn s" data-n="alb">앨범에서 고르기</button>`; no.hidden = false;
        no.querySelectorAll('[data-n]').forEach(b => b.onclick = () => pickFile(b.dataset.n === 'cam', edit)); return;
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
    o.querySelector('.mm-bk').onclick = () => closeOv(o); go.onclick = shoot; o.querySelectorAll('.mm-md button').forEach(b => b.onclick = () => mode(b.dataset.m));
    o.querySelector('[data-x=flip]').onclick = () => { if (busy) return; face = face === 'user' ? 'environment' : 'user'; start(); };
    o.querySelector('[data-x=alb]').onclick = () => { if (!busy) pickFile(false, edit); };
    mode(M.mode); start();
  }

  /* 확인하고 저장 : 움짤 · 사진 · 앨범 영상(구간 고르기) */
  async function editor(md, day, cb) {
    const o = ov('dk mm-edv'), m = ME(), T = ymdL(new Date()), now = new Date(), nm = (m && m.nickname) || '나'; let t0 = md.at || now, frames = md.frames || null, stopLoop = null, enc = null, dead = false, vid = null, img = md.cv || null, iu = null;
    if (!md.at) { if (day !== T) { t0 = pdL(day); t0.setHours(12, 0, 0, 0); } const lm = md.file && md.file.lastModified ? new Date(md.file.lastModified) : null; if (lm && ymdL(lm) === day && (day !== T || now - lm > 3 * 60e3)) t0 = lm; }
    o.innerHTML = `${head('추억 남기기', 1)}<div class="mm-bd"><div class="mm-pv"><canvas width="${CW}" height="${CH}"></canvas><div class="mm-nm"><i>${E(nm.slice(0, 1))}</i>${E(nm)}</div><div class="mm-tm"><b>${hm(t0)}</b><span></span></div><div class="mm-bo" hidden><i></i></div><div class="mm-wt" hidden></div></div>
      <div class="mm-fm"><div class="mm-tr" data-r hidden><span>구간</span><input type="range" min="0" max="1" step="0.1" value="0" aria-label="움짤로 만들 구간"></div><input class="mm-in" maxlength="20" placeholder="지금 뭐 하고 있어요? (20자)" enterkeyhint="done"><div class="mm-tr"><span>찍은 시간</span><input type="time" value="${hm(t0)}"></div></div></div>
      <div class="mm-ft"><button class="mm-btn s" data-x="re">${cb.rl || '다시 고르기'}</button><button class="mm-btn p" data-x="ok" disabled>저장</button></div>`;
    const pv = o.querySelector('.mm-pv'), cv = pv.querySelector('canvas'), bo = o.querySelector('.mm-bo'), wt = o.querySelector('.mm-wt'), cap = o.querySelector('.mm-in'), tm = o.querySelector('input[type=time]'), ok = o.querySelector('[data-x=ok]'), wait = s => { wt.textContent = s || ''; wt.hidden = !s; };
    const sync = () => { o.querySelector('.mm-tm span').textContent = cap.value.trim(); o.querySelector('.mm-tm b').textContent = tm.value || hm(t0); }; cap.oninput = sync; tm.oninput = sync; cap.onkeydown = e => { if (e.key === 'Enter') cap.blur(); };
    const undo = () => { if (stopLoop) stopLoop(); stopLoop = null; if (enc) enc.x = true; enc = null; }, wipe = () => { undo(); drop(frames); frames = null; };
    const useLoop = () => { stopLoop = playLoop(cv, frames, bo.firstElementChild); bo.hidden = false; const j = { x: false }; j.p = encodeLoop(frames, () => j.x).catch(e => { console.warn('clip', e); return null; }); enc = j; ok.disabled = false; };
    o._onClose = () => { dead = true; if (vid) shutVid(vid); setTimeout(() => { wipe(); if (md.cv) drop([md.cv]); if (iu) URL.revokeObjectURL(iu); }, 320); };
    o.querySelector('.mm-bk').onclick = () => { closeOv(o); if (cb.rl === '다시 찍기' && cb.retry && document.querySelector('.mm-cm')) cb.retry(); };
    o.querySelector('[data-x=re]').onclick = () => { closeOv(o); if (cb.retry) cb.retry(); };
    ok.onclick = async () => {
      const [H, Mi] = String(tm.value || hm(t0)).split(':').map(Number), at = pdL(day); at.setHours(H || 0, Mi || 0, 0, 0); if (at > new Date(Date.now() + 5 * 60e3)) return alertX('시간을 확인해 주세요', '아직 오지 않은 시간이에요.');
      ok.disabled = true; ok.textContent = '저장 중…';
      try {
        let clip = null; if (frames) { clip = enc ? await enc.p : null; if (!clip) toast('이 기기에서는 움짤을 만들 수 없어 사진으로 저장해요'); }
        await saveMem(frames ? frames[0] : img, cap.value, at, clip); toast(clip ? '움짤을 남겼어요' : '추억을 남겼어요'); closeOv(o); refreshHome(); if (cb.saved) cb.saved();
      } catch (e) { ok.disabled = false; ok.textContent = '저장'; alertX('저장하지 못했어요', errHTML(e)); }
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
  function paintCard(c, im, x, W, H) {
    coverImg(c, im, 0, 0, W, H, 1, .45); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(0,0,0,.36)'); g.addColorStop(.24, 'rgba(0,0,0,0)'); g.addColorStop(.62, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.34)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const r = c.createRadialGradient(W / 2, H * .52, 10, W / 2, H * .52, W * .55); r.addColorStop(0, 'rgba(0,0,0,.22)'); r.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = r; c.fillRect(0, 0, W, H);
    const s = W / 1080, d = pdL(x.day), nm = who(x.user_id); if (nm) txt(c, nm, 56 * s, 96 * s, { size: 42 * s, sh: 'rgba(0,0,0,.4)', max: W * .6 }); txt(c, `${pad(d.getMonth() + 1)}.${pad(d.getDate())}`, W - 56 * s, 96 * s, { size: 38 * s, align: 'right', color: 'rgba(255,255,255,.88)', sh: 'rgba(0,0,0,.4)' });
    txt(c, hm(new Date(x.taken_at)), W / 2, H / 2 + 34 * s, { size: 168 * s, w: 900, align: 'center', sh: 'rgba(0,0,0,.45)', sb: 26 * s }); if (x.caption) txt(c, x.caption, W / 2, H / 2 + 116 * s, { size: 54 * s, w: 700, align: 'center', sh: 'rgba(0,0,0,.5)', max: W - 140 * s });
    txt(c, 'ZZAMTIGER', W / 2, H - 50 * s, { size: 24 * s, w: 800, align: 'center', color: 'rgba(255,255,255,.7)', sh: 'rgba(0,0,0,.35)' });
  }
  async function makeOne(x) {
    const o = ov('dk mm-mk'), W = 1080, H = 1350; let stop = false, fr = null, end = null;
    o.innerHTML = `${head(x.clip ? '움짤' : '사진', 1)}<div class="mm-bd" style="display:flex;flex-direction:column;justify-content:center"><div class="mm-stage sq"><canvas width="${W}" height="${H}"></canvas><video playsinline muted loop hidden></video></div><div class="mm-prog"><i></i></div><div class="mm-msg">불러오는 중…</div></div>${outBtns}`;
    const cv = o.querySelector('canvas'), c = cv.getContext('2d'), bar = o.querySelector('.mm-prog i'), msg = o.querySelector('.mm-msg'), vid = o.querySelector('video'), nm = `zzamtiger_${x.day.replace(/-/g, '')}_${hm(new Date(x.taken_at)).replace(':', '')}`;
    o.querySelector('.mm-bk').onclick = () => closeOv(o); o._onClose = () => { stop = true; drop(fr); setTimeout(() => { if (vid.src) URL.revokeObjectURL(vid.src); freeBlobs(); }, 600); if (end) end(); };
    try {
      await fontsFor((x.caption || '') + who(x.user_id));
      if (x.clip) {
        try { fr = await clipFrames(await dl(x.clip), CW, CH); } catch (e) { console.warn(e); } if (stop) return;
        if (fr && fr.length > 1) {
          msg.textContent = '움짤 만드는 중…'; const n = fr.length, b = await encode({ cv, w: W, h: H, fps: FPS, n: loopLen(n), bitrate: 5e6, cancel: () => stop, onp: p => { bar.style.width = `${p * 100}%`; }, draw: (i, cc) => paintCard(cc, fr[loopAt(i, n)], x, W, H) }); if (!b || stop) return;
          vid.src = URL.createObjectURL(b); vid.hidden = false; vid.muted = true; vid.play().catch(() => { }); msg.textContent = '저장을 누르면 사진첩에, 공유하기로 인스타 · 카톡에 보낼 수 있어요'; return wireOut(o, new File([b], `${nm}.${extOf(b)}`, { type: b.type }));
        }
      }
      paintCard(c, await imgOf(x.path), x, W, H); if (stop) return; bar.parentNode.hidden = true; const b = await new Promise(r => cv.toBlob(r, 'image/jpeg', .92)); msg.textContent = '저장을 누르면 사진첩에, 공유하기로 인스타 · 카톡에 보낼 수 있어요'; wireOut(o, new File([b], `${nm}.jpg`, { type: 'image/jpeg' }));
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
    const o = ov('dk mm-mk'), v = vacOn(day), k = kindOf(v), dt = pdL(day), title = vacLabel(v, day), C = TH(), WW = 720, HH = 1280;
    o.innerHTML = `${head('브이로그', 1)}<div class="mm-bd" style="display:flex;flex-direction:column;justify-content:center"><div class="mm-stage"><canvas width="${WW}" height="${HH}"></canvas><video playsinline muted loop hidden></video></div><div class="mm-prog"><i></i></div><div class="mm-msg">불러오는 중…</div></div>${outBtns}`;
    let stop = false; const cv = o.querySelector('canvas'), vid = o.querySelector('video'), bar = o.querySelector('.mm-prog i'), msg = o.querySelector('.mm-msg'), CF = {}, VD = {};
    o.querySelector('.mm-bk').onclick = () => closeOv(o); o._onClose = () => { stop = true; Object.values(VD).forEach(shutVid); setTimeout(() => { Object.values(CF).forEach(drop); if (vid.src) URL.revokeObjectURL(vid.src); }, 500); };
    await fontsFor(title + L.map(x => (x.caption || '') + who(x.user_id)).join('')); const ims = await Promise.all(L.map(x => imgOf(x.path).catch(() => null))); if (stop) return;
    let hero = null; try { hero = new Image(); hero.src = charSrc(day); await hero.decode(); } catch (e) { hero = null; }
    const SL = slotsOf(L), IN = 1700, OUT = 2000, FD = 260; let TM = SL.map(s => s.some(i => L[i].clip) ? 3000 : 1700); const sum = TM.reduce((a, b) => a + b, 0); if (sum > 54000) TM = TM.map(x => x * 54000 / sum);
    const S0 = []; let acc = IN; TM.forEach(d => { S0.push(acc); acc += d; }); const EN = acc, total = EN + OUT, bg = ims.find(Boolean), bgB = bg ? blurOf(bg, WW, HH) : null, name = i => who(L[i].user_id), cnt = L.length;
    const seg = t => { if (t < IN) return { s: -1, t, b: 0 }; if (t >= EN) return { s: -2, t: t - EN, b: EN }; let i = S0.length - 1; while (i > 0 && t < S0[i]) i--; return { s: i, t: t - S0[i], b: S0[i] }; };
    /* 지금 칸에 필요한 움짤만 풀어 두고, 지난 칸은 첫 장만 남겼다가 비워요 */
    async function ensure(t) {
      const q = seg(t), cur = q.s >= 0 ? SL[q.s] : [], prev = q.t < FD ? (q.s > 0 ? SL[q.s - 1] : q.s === -2 && SL.length ? SL[SL.length - 1] : []) : [];
      Object.keys(CF).map(Number).forEach(i => { if (cur.includes(i)) return; if (prev.includes(i)) { if (CF[i].length > 1) { drop(CF[i].slice(1)); CF[i] = CF[i].slice(0, 1); } } else { drop(CF[i]); delete CF[i]; } });
      for (const i of cur) if (L[i].clip && !CF[i]) { const pw = WW, ph = cur.length === 2 ? HH / 2 - 3 : HH, s = Math.max(1, Math.max(pw / CW, ph / CH)); try { CF[i] = await clipFrames(await dl(L[i].clip), pw / s, ph / s) || []; } catch (e) { CF[i] = []; } }
    }
    const prepRT = async () => { for (const [n, s] of SL.entries()) for (const i of s) if (L[i].clip && !VD[i]) try { VD[i] = await openVid(await dl(L[i].clip)); VD[i].loop = true; VD[i].playbackRate = Math.max(.5, Math.min(3, (VD[i].duration || 5) * 1000 / TM[n])); } catch (e) { } }; let rtS = -9;
    function pane(c, i, x, y, w, h, p, big, rt) {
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
      const a = ease(t / 600), dy = (1 - a) * 30; c.globalAlpha = a; c.font = `800 26px ${FF}`; const cw = c.measureText(VKX[k].n).width + 40; rr(c, WW / 2 - cw / 2, 196 + dy, cw, 50, 25); c.fillStyle = VKX[k].c; c.fill(); txt(c, VKX[k].n, WW / 2, 230 + dy, { size: 26, align: 'center' });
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
    const o = ov('dk mm-mk'), v = vacOn(day), dt = pdL(day), title = vacLabel(v, day); let fr = FR[0], sel = pick4(L).map(x => L.indexOf(x)), file = null, job = 0;
    o.innerHTML = `${head('네컷', 1)}<div class="mm-bd"><div class="mm-stage" style="height:min(58vh,520px)"><img alt=""></div><div class="mm-opts">${FR.map((x, i) => `<button class="sw${i ? '' : ' on'}" data-f="${i}" style="background:${x.bg}" aria-label="${x.n}"></button>`).join('')}</div>${L.length > 4 ? '<div class="mm-opts"><button data-x="pick">4컷 직접 고르기</button></div>' : ''}<div class="mm-msg"></div></div>${outBtns}`;
    o.querySelector('.mm-bk').onclick = () => closeOv(o); const img = o.querySelector('.mm-stage img'), msg = o.querySelector('.mm-msg');
    await fontsFor(title + L.map(x => (x.caption || '') + who(x.user_id)).join('')); const ims = await Promise.all(L.map(x => imgOf(x.path).catch(() => null)));
    async function draw() {
      const my = ++job; o.querySelectorAll('.mm-ft button').forEach(b => { b.disabled = true; }); const W = 1080, H = 1920, cv = mk(W, H), c = cv.getContext('2d'); c.fillStyle = fr.bg; c.fillRect(0, 0, W, H);
      txt(c, 'ZZAMTIGER  4CUT', W / 2, 150, { size: 30, w: 900, align: 'center', color: fr.fg }); txt(c, title, W / 2, 232, { size: 58, w: 900, align: 'center', color: fr.fg, max: 900 }); txt(c, `${dt.getFullYear()}.${pad(dt.getMonth() + 1)}.${pad(dt.getDate())} ${KO[dt.getDay()]}요일`, W / 2, 288, { size: 30, w: 600, align: 'center', color: fr.sub });
      const gx = 64, gap = 22, cw = (W - gx * 2 - gap) / 2, ch = cw * 4 / 3, gy = 350;
      for (let n = 0; n < 4; n++) {
        const x = gx + (n % 2) * (cw + gap), y = gy + Math.floor(n / 2) * (ch + gap), i = sel[n]; c.save(); rr(c, x, y, cw, ch, 22); c.clip(); c.fillStyle = 'rgba(128,128,128,.25)'; c.fillRect(x, y, cw, ch);
        if (i != null && ims[i]) {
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
    const o = ov('dk mm-pick'); let s = cur.slice(0, 4); const U = await urls(L.map(x => x.thumb || x.path));
    o.innerHTML = `${head('4컷 고르기', 1)}<div class="mm-bd"><div class="mm-pk">${L.map((x, i) => `<button data-i="${i}"><img src="${E(U[x.thumb || x.path] || '')}" alt=""><b></b><span>${hm(new Date(x.taken_at))}</span></button>`).join('')}</div></div><div class="mm-ft" style="grid-template-columns:1fr"><button class="mm-btn p" data-x="ok">이걸로 만들기</button></div>`;
    const paint = () => { o.querySelectorAll('.mm-pk button').forEach(b => { const n = s.indexOf(+b.dataset.i); b.classList.toggle('on', n >= 0); b.querySelector('b').textContent = n >= 0 ? n + 1 : ''; }); o.querySelector('[data-x=ok]').disabled = !s.length; };
    o.querySelectorAll('.mm-pk button').forEach(b => b.onclick = () => { const i = +b.dataset.i, n = s.indexOf(i); if (n >= 0) s.splice(n, 1); else if (s.length < 4) s.push(i); else toast('4개까지 고를 수 있어요'); paint(); });
    o.querySelector('.mm-bk').onclick = () => closeOv(o); o.querySelector('[data-x=ok]').onclick = () => { closeOv(o); cb(s.slice().sort((a, b) => a - b)); }; paint();
  }
})();
