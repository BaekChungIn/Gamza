/* ================= 스토리 공유 · 복무 현황 / 기다림 현황 =================
   인스타 스토리(1080×1920) 이미지를 여러 컨셉으로 그려서 공유 시트(Instagram → 스토리 · 사진 저장)로 보내요.
   · 그대로 : 지금 화면을 그대로 옮겨 그려요 (화면 요소를 캔버스에 다시 그리는 방식 · 외부 라이브러리 없음)
   · 기본 : 그대로 · D-DAY · 복무 달력
   · 질문 : 군생활 일기 질문 + 내 답변 (화이트 · 다크 · 글래스) · 질문은 골라서
   · 감성 : 시네마 · 매거진 · 포스터 · 오로라 · 카운트다운 · 포토부스 · 플레이리스트 · 결산 · 영수증 · 폴라로이드
   · 심플 : 글래스(iOS 26) · 로드맵 · 잠금화면 · 위젯 · 신제품 · 링 · 키노트
   · 재미 : 전역 충전 · 짬타이거 일보 · 전역.exe · 전역 티켓 · 군번줄
   · 부대 이름은 넣지 않아요 (군사보안) · 이름은 숨길 수 있어요 */
(function () {
  const W = 1080, H = 1920, FF = 'Pretendard, "Apple SD Gothic Neo", "Noto Sans KR", "Noto Sans CJK KR", sans-serif';
  const FS = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Apple SD Gothic Neo", Pretendard, "Noto Sans KR", "Noto Sans CJK KR", sans-serif'; // 애플 느낌
  const FM = 'ui-monospace, "SF Mono", Menlo, Consolas, "DejaVu Sans Mono", "Apple SD Gothic Neo", Pretendard, monospace'; // 영수증
  const FSE = '"Nanum Myeongjo", AppleMyungjo, "Noto Serif KR", "Noto Serif CJK KR", serif'; // 신문
  const ST = { kind: 'sd', idx: 0, hide: false, D: null, file: null, job: 0, pjob: 0, snaps: {}, imgs: new Map(), list: [] };
  let SK = 1; // 지금 그리는 캔버스의 배율 (그림자 크기 보정)

  /* ---------- 공통 도구 ---------- */
  const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hash = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const font = (c, sz, wt, ff) => { c.font = `${wt || 700} ${sz}px ${ff || FF}`; };
  const tw = (c, s, ls) => { if (!ls) return c.measureText(s).width; let w = 0; for (const ch of s) w += c.measureText(ch).width + ls; return w - ls; };
  function fit(c, s, sz, wt, max, ls, ff) { font(c, sz, wt, ff); while (max && sz > 12 && tw(c, s, ls) > max) { sz -= 2; font(c, sz, wt, ff); } return sz; }
  /* 글자 쓰기: o = { size, w(굵기), color, align, max(최대 폭), ls(자간), shadow:[색, 흐림, y] } → 실제 글자 크기를 돌려줘요 */
  function T(c, s, x, y, o) {
    o = o || {}; s = String(s); const sz = fit(c, s, o.size || 40, o.w || 700, o.max, o.ls, o.ff);
    c.fillStyle = o.color || '#191F28'; c.textBaseline = 'alphabetic';
    if (o.shadow) { c.save(); const k = c.__sk || SK; c.shadowColor = o.shadow[0]; c.shadowBlur = o.shadow[1] * k; c.shadowOffsetY = (o.shadow[2] || 0) * k; }
    if (o.ls) { const w = tw(c, s, o.ls); let sx = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x; c.textAlign = 'left'; for (const ch of s) { c.fillText(ch, sx, y); sx += c.measureText(ch).width + o.ls; } }
    else { c.textAlign = o.align || 'left'; c.fillText(s, x, y); }
    if (o.shadow) c.restore();
    return sz;
  }
  function RR(c, x, y, w, h, r) {
    const m = Math.max(0, Math.min(w, h) / 2), R = (Array.isArray(r) ? r : [r, r, r, r]).map(v => Math.max(0, Math.min(m, v || 0)));
    c.beginPath(); c.moveTo(x + R[0], y); c.arcTo(x + w, y, x + w, y + h, R[1]); c.arcTo(x + w, y + h, x, y + h, R[2]); c.arcTo(x, y + h, x, y, R[3]); c.arcTo(x, y, x + w, y, R[0]); c.closePath();
  }
  function shadow(c, col, blur, dx, dy) { const k = c.__sk || SK; c.shadowColor = col; c.shadowBlur = blur * k; c.shadowOffsetX = (dx || 0) * k; c.shadowOffsetY = (dy || 0) * k; }
  function noShadow(c) { c.shadowColor = 'rgba(0,0,0,0)'; c.shadowBlur = 0; c.shadowOffsetX = 0; c.shadowOffsetY = 0; }
  function load(src) {
    if (!src) return Promise.resolve(null); if (ST.imgs.has(src)) return ST.imgs.get(src);
    const p = new Promise(res => {
      const im = new Image(); let u = src;
      try { const U = new URL(src, location.href); if (/^https?:$/.test(U.protocol) && U.origin !== location.origin) { im.crossOrigin = 'anonymous'; u = src + (src.includes('?') ? '&' : '?') + 'zst=1'; } } catch (e) { }
      im.onload = () => res(im); im.onerror = () => res(null); im.src = u;
    });
    ST.imgs.set(src, p); return p;
  }
  /* 투명 여백을 잘라낸 캐릭터 그림 */
  function trim(im) {
    try {
      const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const x = cv.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, w, h).data; let a = w, b = h, e = -1, f = -1;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3] > 10) { if (i < a) a = i; if (i > e) e = i; if (j < b) b = j; if (j > f) f = j; }
      if (e < 0) return im; const o = document.createElement('canvas'); o.width = e - a + 1; o.height = f - b + 1; o.getContext('2d').drawImage(cv, a, b, o.width, o.height, 0, 0, o.width, o.height); return o;
    } catch (err) { return im; }
  }
  const iw = im => im.naturalWidth || im.width, ih = im => im.naturalHeight || im.height;
  function contain(c, im, x, y, w, h, ax, ay) { const k = Math.min(w / iw(im), h / ih(im)), dw = iw(im) * k, dh = ih(im) * k; c.drawImage(im, x + (w - dw) * (ax == null ? .5 : ax), y + (h - dh) * (ay == null ? .5 : ay), dw, dh); return [dw, dh]; }
  function cover(c, im, x, y, w, h, ay) { const k = Math.max(w / iw(im), h / ih(im)), dw = iw(im) * k, dh = ih(im) * k; c.drawImage(im, x + (w - dw) / 2, y + (h - dh) * (ay == null ? .5 : ay), dw, dh); }
  /* 캐릭터(또는 프로필 사진) : box = [x, y, w, h] · 사진이면 동그랗게 */
  function hero(c, D, x, y, w, h, o) {
    o = o || {}; const im = D.hero && D.hero.im; if (!im) return;
    c.save();
    if (D.hero.photo) {
      const r = Math.min(w, h) / 2 * (o.pr || .92), cx = x + w / 2, cy = o.ay === 1 ? y + h - r : y + h / 2;
      shadow(c, 'rgba(0,0,0,.25)', 30, 0, 12); c.beginPath(); c.arc(cx, cy, r + (o.ring ? 14 : 0), 0, Math.PI * 2); c.fillStyle = o.ring || '#fff'; c.fill(); noShadow(c);
      c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.clip(); cover(c, im, cx - r, cy - r, r * 2, r * 2);
    } else { if (o.sh !== false) shadow(c, o.shc || 'rgba(0,0,0,.28)', o.shb || 30, 0, o.shy || 14); contain(c, im, x, y, w, h, .5, o.ay == null ? 1 : o.ay); }
    c.restore();
  }
  function bar(c, x, y, w, h, p, cols, trk) {
    RR(c, x, y, w, h, h / 2); c.fillStyle = trk; c.fill();
    const fw = Math.max(h, w * Math.min(100, Math.max(0, p)) / 100), g = c.createLinearGradient(x, 0, x + fw, 0); g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]);
    RR(c, x, y, fw, h, h / 2); c.fillStyle = g; c.fill();
  }
  function chips(c, list, cx, y, o) {
    o = o || {}; const sz = o.size || 32, padX = o.pad || 26, hh = o.h || 64, gap = 14; font(c, sz, 700);
    const ws = list.map(s => tw(c, s) + padX * 2), tot = ws.reduce((a, b) => a + b, 0) + gap * (list.length - 1); let x = cx - tot / 2;
    list.forEach((s, i) => { RR(c, x, y, ws[i], hh, hh / 2); c.fillStyle = o.bg || 'rgba(255,255,255,.12)'; c.fill(); if (o.stroke) { c.lineWidth = 2; c.strokeStyle = o.stroke; c.stroke(); } T(c, s, x + ws[i] / 2, y + hh / 2 + sz * .36, { size: sz, w: 700, color: o.color || '#fff', align: 'center' }); x += ws[i] + gap; });
  }
  /* D-400 처럼 'D-' 는 작게 · 숫자는 크게 */
  function bigD(c, s, cx, y, sz, col, o) {
    o = o || {}; const m = /^D-(\d+)$/.exec(s);
    const wt = o.w || 900;
    if (!m) { T(c, s, cx, y, { size: sz * .7, w: wt, color: col, align: 'center', max: o.max || 900, shadow: o.shadow, ff: o.ff }); return; }
    font(c, sz * .5, wt, o.ff); const a = c.measureText('D-').width; font(c, sz, wt, o.ff); let b = c.measureText(m[1]).width, k = 1; const g = sz * .03;
    if (o.max && a + b + g > o.max) k = o.max / (a + b + g);
    const x0 = cx - (a + b + g) * k / 2;
    T(c, 'D-', x0, y, { size: sz * .5 * k, w: wt, color: o.pre || col, shadow: o.shadow, ff: o.ff }); T(c, m[1], x0 + (a + g) * k, y, { size: sz * k, w: wt, color: col, shadow: o.shadow, ff: o.ff });
  }
  function wm(c, y, col) { T(c, 'ZZAMTIGER · 짬타이거', W / 2, y, { size: 24, w: 800, color: col || 'rgba(0,0,0,.28)', align: 'center', ls: 3 }); }
  function blob(c, cx, cy, r, R) {
    const n = 9, p = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, rr = r * (.6 + R() * .7); p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * (.55 + R() * .35)]); }
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; c.beginPath(); let s = mid(p[n - 1], p[0]); c.moveTo(s[0], s[1]);
    for (let i = 0; i < n; i++) { const a = p[i], e = mid(a, p[(i + 1) % n]); c.quadraticCurveTo(a[0], a[1], e[0], e[1]); } c.closePath();
  }
  function plane(c, x, y, s, col, rot) {
    c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(s / 100, s / 100); c.fillStyle = col; c.beginPath();
    c.moveTo(50, 0); c.quadraticCurveTo(50, -7, 40, -7); c.lineTo(10, -7); c.lineTo(-12, -44); c.lineTo(-25, -44); c.lineTo(-9, -7); c.lineTo(-34, -7); c.lineTo(-44, -22); c.lineTo(-53, -22); c.lineTo(-47, 0);
    c.lineTo(-53, 22); c.lineTo(-44, 22); c.lineTo(-34, 7); c.lineTo(-9, 7); c.lineTo(-25, 44); c.lineTo(-12, 44); c.lineTo(10, 7); c.lineTo(40, 7); c.quadraticCurveTo(50, 7, 50, 0); c.closePath(); c.fill(); c.restore();
  }
  function star(c, cx, cy, r, rot) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = (rot || 0) - Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } c.closePath(); }
  function heart(c, cx, cy, s) { c.beginPath(); c.moveTo(cx, cy + s * .35); c.bezierCurveTo(cx - s * 1.1, cy - s * .35, cx - s * .45, cy - s * 1.05, cx, cy - s * .45); c.bezierCurveTo(cx + s * .45, cy - s * 1.05, cx + s * 1.1, cy - s * .35, cx, cy + s * .35); c.closePath(); }
  const pctS = (p, n) => p.toFixed(n == null ? 2 : n) + '%';

  /* ================= 컨셉들 ================= */
  /* 1) 그대로 : 화면 카드들을 그대로 */
  async function cAs(c, D) {
    c.fillStyle = D.pageBg || '#F7F8F9'; c.fillRect(0, 0, W, H);
    const sn = await snaps(D);
    if (!sn.length) { T(c, '화면을 불러오지 못했어요', W / 2, H / 2, { size: 40, color: '#8B95A1', align: 'center' }); return; }
    const cw = W - 120, gap = 16, cssW = Math.max(...sn.map(s => s.cw)), sumH = sn.reduce((a, s) => a + s.ch, 0) + gap * (sn.length - 1), maxH = H - 400;
    let k = cw / cssW; if (sumH * k + 150 > maxH) k = (maxH - 150) / sumH;
    let y = (H - (150 + sumH * k)) / 2 - 24; const x0 = (W - cssW * k) / 2;
    /* 헤더 (‹ 복무 현황) */
    c.save(); shadow(c, 'rgba(0,0,0,.06)', 6, 0, 2); c.beginPath(); c.arc(x0 + 44, y + 50, 44, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill(); c.restore();
    c.beginPath(); c.arc(x0 + 44, y + 50, 44, 0, Math.PI * 2); c.lineWidth = 2; c.strokeStyle = '#E5E8EB'; c.stroke();
    T(c, '‹', x0 + 44, y + 66, { size: 50, w: 700, color: '#191F28', align: 'center' });
    T(c, D.kind === 'gd' ? '기다림 현황' : '복무 현황', x0 + 116, y + 68, { size: 46, w: 800, color: '#191F28' });
    y += 150;
    for (const s of sn) { c.drawImage(s.cv, x0 + (cssW - s.cw) * k / 2, y, s.cw * k, s.ch * k); y += s.ch * k + gap * k; }
    wm(c, Math.min(H - 90, y + 70), 'rgba(0,0,0,.22)');
  }

  /* 2) D-DAY 포스터 */
  async function cDday(c, D) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3B482E'); g.addColorStop(1, '#141A10'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const R = rnd(7), cols = ['#2B3522', '#4A563B', '#1F271A', '#5A6645'];
    c.save(); for (let i = 0; i < 48; i++) { c.globalAlpha = .2 + R() * .22; c.fillStyle = cols[i % 4]; blob(c, R() * W, R() * H, 90 + R() * 170, R); c.fill(); } c.restore();
    const v = c.createRadialGradient(W / 2, H * .42, 160, W / 2, H * .5, H * .78); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
    T(c, 'ZZAMTIGER', W / 2, 232, { size: 26, w: 800, color: 'rgba(233,227,200,.55)', align: 'center', ls: 12 });
    T(c, [D.rankLine, D.name].filter(Boolean).join('  '), W / 2, 322, { size: 50, w: 800, color: '#fff', align: 'center', max: 900 });
    T(c, D.until, W / 2, 405, { size: 40, w: 700, color: '#E9E3C8', align: 'center' });
    bigD(c, D.dday, W / 2, 700, 350, '#FFFFFF', { pre: '#E9E3C8', max: 960, shadow: ['rgba(0,0,0,.35)', 30, 10] });
    T(c, `${D.dis} ${D.endWord}`, W / 2, 790, { size: 38, w: 600, color: 'rgba(233,227,200,.85)', align: 'center' });
    const bx = 130, bw = 820, by = 900;
    T(c, `${D.verb} 진행률`, bx, by - 26, { size: 32, w: 700, color: '#E9E3C8' });
    T(c, pctS(D.pct), bx + bw, by - 24, { size: 40, w: 900, color: '#FFD66E', align: 'right' });
    bar(c, bx, by, bw, 34, D.pct, ['#F5B83D', '#FFE08A'], 'rgba(255,255,255,.14)');
    chips(c, [`${D.sd}일째`, D.prL && D.prD ? `${D.prL} ${D.prD}` : '', D.vac && D.vac !== '-' ? `휴가 ${D.vac}` : ''].filter(Boolean), W / 2, 985, { bg: 'rgba(255,255,255,.1)', color: '#F2EEDC', size: 30, h: 60 });
    const sp = c.createRadialGradient(W / 2, 1600, 30, W / 2, 1600, 560); sp.addColorStop(0, 'rgba(255,224,138,.33)'); sp.addColorStop(1, 'rgba(255,224,138,0)'); c.fillStyle = sp; c.fillRect(0, 1040, W, 880);
    c.save(); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(W / 2, 1872, 250, 34, 0, 0, Math.PI * 2); c.fill(); c.restore();
    hero(c, D, W / 2 - 400, 1105, 800, 775, { shc: 'rgba(0,0,0,.45)', shb: 40, shy: 16, ring: '#E9E3C8', ay: 1 });
  }

  /* 3) 복무 달력 : 하루 = 점 하나 */
  async function cDots(c, D) {
    c.fillStyle = '#F5F2EA'; c.fillRect(0, 0, W, H);
    c.save(); c.globalAlpha = .55; c.fillStyle = '#ECE6D6'; c.beginPath(); c.arc(W - 40, 160, 330, 0, Math.PI * 2); c.fill(); c.restore();
    const X0 = 90;
    T(c, `${D.verb} ${D.td}일 중`, X0, 262, { size: 40, w: 700, color: '#8C8778' });
    font(c, 170, 900); const nw = c.measureText(String(D.sd)).width;
    T(c, String(D.sd), X0, 440, { size: 170, w: 900, color: '#3E4A2F' });
    T(c, '일째', X0 + nw + 14, 440, { size: 66, w: 800, color: '#191F28' });
    T(c, D.name ? `${D.rankLine} ${D.name}` : D.rankLine, X0, 508, { size: 34, w: 700, color: '#6B6656', max: 640 });
    hero(c, D, 760, 150, 250, 380, { shb: 18, shy: 8, shc: 'rgba(60,50,30,.22)', pr: .86, ring: '#fff' });
    /* 점 격자 */
    const gx = 90, gw = 900, gy = 575, gh = 930, td = Math.max(1, D.td);
    const cols = Math.ceil(Math.sqrt(td * gw / gh)), rows = Math.ceil(td / cols), p = Math.min(gw / cols, gh / rows), r = p * .36, ox = gx + (gw - cols * p) / 2;
    const day = d => Math.round((d - D.e) / 864e5), promo = new Set(D.promos.map(day));
    for (let i = 0; i < td; i++) {
      const cx = ox + (i % cols) * p + p / 2, cy = gy + Math.floor(i / cols) * p + p / 2, past = i < D.sd - 1, now = i === D.sd - 1, last = i === td - 1;
      if (now) { c.beginPath(); c.arc(cx, cy, r * 1.75, 0, Math.PI * 2); c.fillStyle = 'rgba(255,122,69,.25)'; c.fill(); }
      c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2);
      c.fillStyle = now ? '#FF7A45' : past ? (promo.has(i) ? '#E2A93B' : '#4E5B3A') : last ? '#fff' : '#DDD8CA'; c.fill();
      if (!past && !now && promo.has(i)) { c.lineWidth = r * .42; c.strokeStyle = '#E2A93B'; c.stroke(); }
      if (last) { c.lineWidth = r * .42; c.strokeStyle = '#E5484D'; c.stroke(); }
    }
    const by = gy + rows * p + 74, L = [['#4E5B3A', '지난 날'], ['#FF7A45', '오늘'], ['#E2A93B', '진급'], ['#DDD8CA', '남은 날'], ['#E5484D', D.endWord]];
    font(c, 28, 700); const lw = L.map(([, t]) => 34 + tw(c, t)), lt = lw.reduce((a, b) => a + b, 0) + 30 * (L.length - 1); let lx = W / 2 - lt / 2;
    L.forEach(([col, t], i) => { c.beginPath(); c.arc(lx + 11, by - 10, 11, 0, Math.PI * 2); if (i === 4) { c.fillStyle = '#fff'; c.fill(); c.lineWidth = 5; c.strokeStyle = col; c.stroke(); } else { c.fillStyle = col; c.fill(); } T(c, t, lx + 32, by, { size: 28, w: 700, color: '#6B6656' }); lx += lw[i] + 30; });
    T(c, D.dday === '전역!' ? `${D.endWord} 완료!` : `${D.until} ${D.dday} · ${pctS(D.pct, 1)}`, W / 2, by + 110, { size: 50, w: 900, color: '#191F28', align: 'center', max: 920 });
    wm(c, H - 120, 'rgba(60,50,30,.3)');
  }

  /* 4) 전역 티켓 (탑승권) */
  async function cTicket(c, D) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8ECAFF'); g.addColorStop(.55, '#CFE9FF'); g.addColorStop(1, '#F5FAFF'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const cloud = (x, y, s, a) => { c.save(); c.globalAlpha = a; c.fillStyle = '#fff'; c.beginPath(); [[0, 0, 1], [.95, -.4, 1.25], [2, 0, 1], [1, .2, 1.1]].forEach(([dx, dy, r]) => { c.moveTo(x + dx * s + r * s, y + dy * s); c.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); }); c.rect(x, y, 2 * s, s); c.fill(); c.restore(); };
    cloud(60, 170, 52, .9); cloud(760, 120, 40, .75); cloud(-60, 1640, 70, .85); cloud(640, 1790, 60, .9); cloud(840, 1560, 36, .7);
    plane(c, 905, 205, 64, 'rgba(255,255,255,.95)', -.32);
    c.save(); c.setLineDash([14, 16]); c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.moveTo(600, 330); c.quadraticCurveTo(740, 230, 860, 222); c.stroke(); c.restore();
    const tx = 90, ty = 290, tw0 = 900, th = 1230;
    c.save(); shadow(c, 'rgba(20,60,110,.22)', 50, 0, 24); RR(c, tx, ty, tw0, th, 44); c.fillStyle = '#fff'; c.fill(); c.restore();
    RR(c, tx, ty, tw0, 132, [44, 44, 0, 0]); c.fillStyle = '#4E5B3A'; c.fill();
    T(c, 'BOARDING PASS', tx + 56, ty + 80, { size: 30, w: 800, color: '#E9E3C8', ls: 5 });
    T(c, `${D.endWord}행`, tx + tw0 - 120, ty + 82, { size: 36, w: 800, color: '#fff', align: 'right' }); plane(c, tx + tw0 - 76, ty + 70, 52, '#fff');
    const ry = ty + 300, gd = D.kind === 'gd';
    T(c, gd ? 'FROM' : 'DEPART', tx + 60, ry - 78, { size: 24, w: 800, color: '#8B95A1', ls: 3 });
    T(c, '입대', tx + 60, ry + 22, { size: 100, w: 900, color: '#191F28' });
    T(c, D.enl, tx + 62, ry + 80, { size: 32, w: 600, color: '#6B7684' });
    T(c, gd ? 'TO' : 'ARRIVE', tx + tw0 - 60, ry - 78, { size: 24, w: 800, color: '#8B95A1', ls: 3, align: 'right' });
    T(c, D.endWord, tx + tw0 - 60, ry + 22, { size: 100, w: 900, color: '#191F28', align: 'right', max: 300 });
    T(c, D.dis, tx + tw0 - 62, ry + 80, { size: 32, w: 600, color: '#6B7684', align: 'right' });
    const x1 = tx + 315, x2 = tx + tw0 - 315, ly = ry - 14, px = x1 + (x2 - x1) * Math.min(1, D.pct / 100);
    c.save(); c.lineCap = 'round'; c.setLineDash([2, 14]); c.lineWidth = 7; c.strokeStyle = '#C9D3DD'; c.beginPath(); c.moveTo(x1, ly); c.lineTo(x2, ly); c.stroke();
    c.setLineDash([]); c.lineWidth = 7; c.strokeStyle = '#4E5B3A'; c.beginPath(); c.moveTo(x1, ly); c.lineTo(px, ly); c.stroke(); c.restore();
    c.beginPath(); c.arc(x1, ly, 9, 0, Math.PI * 2); c.fillStyle = '#4E5B3A'; c.fill(); c.beginPath(); c.arc(x2, ly, 9, 0, Math.PI * 2); c.lineWidth = 5; c.strokeStyle = '#C9D3DD'; c.fillStyle = '#fff'; c.fill(); c.stroke();
    plane(c, px, ly, 62, '#4E5B3A');
    T(c, `${D.td}일 · ${pctS(D.pct, 1)}`, (x1 + x2) / 2, ly + 62, { size: 26, w: 700, color: '#8B95A1', align: 'center' });
    const notch = y => { c.save(); c.fillStyle = g; [tx, tx + tw0].forEach(x => { c.beginPath(); c.arc(x, y, 34, 0, Math.PI * 2); c.fill(); }); c.setLineDash([12, 12]); c.lineWidth = 3; c.strokeStyle = '#D5DCE3'; c.beginPath(); c.moveTo(tx + 52, y); c.lineTo(tx + tw0 - 52, y); c.stroke(); c.restore(); };
    notch(ty + 470);
    const info = [[gd ? '곰신 · PASSENGER' : '승객 · PASSENGER', D.name || '—'], ['등급 · CLASS', D.rankLine], ['소속 · FROM', D.org], ['남은 비행 · REMAIN', D.dday], [D.prL || '진급', D.prD || '-'], ['다음 휴가 · LEAVE', D.vac && D.vac !== '-' ? D.vac : '미정']];
    info.forEach(([l, v], i) => { const x = tx + 60 + (i % 2) * (tw0 / 2 - 20), y = ty + 560 + Math.floor(i / 2) * 140; T(c, l, x, y, { size: 24, w: 700, color: '#8B95A1', ls: 1, max: 370 }); T(c, v, x, y + 60, { size: 46, w: 800, color: '#191F28', max: 380 }); });
    notch(ty + 990);
    const bx0 = tx + 90, bw0 = tw0 - 180, R = rnd(hash(D.dis + D.name)); let bx = bx0; c.fillStyle = '#191F28';
    while (bx < bx0 + bw0) { const w = 3 + Math.floor(R() * 4) * 2; if (bx + w > bx0 + bw0) break; if (R() > .3) c.fillRect(bx, ty + 1030, w, 120); bx += w + 3 + Math.floor(R() * 3) * 2; }
    T(c, `ZT-${D.dis.replace(/\./g, '')}-${String(D.sd).padStart(3, '0')}`, tx + tw0 / 2, ty + 1192, { size: 24, w: 700, color: '#8B95A1', align: 'center', ls: 4 });
    T(c, `${D.until} ${D.dday}`, 90, ty + th + 120, { size: 56, w: 900, color: '#17324D', max: 580 });
    T(c, 'Have a nice flight!', 92, ty + th + 176, { size: 30, w: 700, color: '#4A6B8A' });
    hero(c, D, 700, ty + th - 110, 340, 420, { shc: 'rgba(20,60,110,.3)', shb: 26, shy: 12, ring: '#fff', ay: 1 });
  }

  /* 5) 군번줄 (인식표) */
  function camo(c, R) {
    const gw = 10, gh = 18, A = Array.from({ length: (gw + 1) * (gh + 1) }, R), B = Array.from({ length: (gw * 2 + 1) * (gh * 2 + 1) }, R);
    const val = (Q, n, m, x, y) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, s = t => t * t * (3 - 2 * t), a = Q[j * (n + 1) + i], b = Q[j * (n + 1) + i + 1], cc = Q[(j + 1) * (n + 1) + i], d = Q[(j + 1) * (n + 1) + i + 1], u = s(fx), v = s(fy); return a + (b - a) * u + (cc - a) * v + (a - b - cc + d) * u * v; };
    const cols = ['#5D6B45', '#3E482F', '#7B7652', '#24281E'], P = 24;
    for (let y = 0; y < H; y += P) for (let x = 0; x < W; x += P) {
      const v = val(A, gw, gh, x / W * gw * .999, y / H * gh * .999) * .65 + val(B, gw * 2, gh * 2, x / W * gw * 2 * .999, y / H * gh * 2 * .999) * .35;
      c.fillStyle = cols[v < .38 ? 0 : v < .5 ? 1 : v < .62 ? 2 : 3]; c.fillRect(x, y, P + .5, P + .5);
    }
  }
  function tag(c, cx, cy, rot, draw) {
    const w = 420, h = 740, x = -w / 2, y = -h / 2;
    c.save(); c.translate(cx, cy); c.rotate(rot);
    c.save(); shadow(c, 'rgba(0,0,0,.5)', 36, 10, 22); RR(c, x, y, w, h, 96); c.fillStyle = '#B9BEC4'; c.fill(); c.restore();
    c.save(); RR(c, x, y, w, h, 96); c.clip();
    const g = c.createLinearGradient(x, y, x + w, y + h); [[0, '#F3F5F7'], [.3, '#C2C7CD'], [.52, '#EDEFF2'], [.78, '#AEB4BB'], [1, '#DEE2E6']].forEach(s => g.addColorStop(s[0], s[1])); c.fillStyle = g; c.fillRect(x, y, w, h);
    const R = rnd(5); for (let i = 0; i < 120; i++) { c.fillStyle = R() > .5 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.05)'; c.fillRect(x, y + R() * h, w, 1 + R() * 2); }
    c.restore();
    RR(c, x + 22, y + 22, w - 44, h - 44, 76); c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,.55)'; c.stroke();
    RR(c, x + 26, y + 26, w - 52, h - 52, 72); c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.14)'; c.stroke();
    RR(c, x, y, w, h, 96); c.lineWidth = 2; c.strokeStyle = 'rgba(0,0,0,.28)'; c.stroke();
    c.beginPath(); c.arc(0, y + 70, 24, 0, Math.PI * 2); c.fillStyle = 'rgba(0,0,0,.45)'; c.fill(); c.beginPath(); c.arc(0, y + 70, 24, 0, Math.PI * 2); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.6)'; c.stroke();
    draw(); c.restore();
  }
  function emb(c, s, x, y, sz, wt, max, ls) { const z = fit(c, s, sz, wt, max, ls); const o = { size: z, w: wt, align: 'center', ls }; T(c, s, x - 2, y - 2, Object.assign({}, o, { color: 'rgba(255,255,255,.85)' })); T(c, s, x + 2, y + 2, Object.assign({}, o, { color: 'rgba(0,0,0,.3)' })); T(c, s, x, y, Object.assign({}, o, { color: '#6D737A' })); }
  async function cTag(c, D) {
    camo(c, rnd(11)); c.fillStyle = 'rgba(8,12,6,.38)'; c.fillRect(0, 0, W, H);
    const v = c.createRadialGradient(W / 2, H * .45, 200, W / 2, H * .5, H * .8); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
    T(c, 'ZZAMTIGER', W / 2, 220, { size: 26, w: 800, color: 'rgba(233,227,200,.6)', align: 'center', ls: 12 });
    const a1 = -10 * Math.PI / 180, a2 = 9 * Math.PI / 180, p1 = [352, 1000], p2 = [748, 1098];
    tag(c, p1[0], p1[1], a1, () => {
      const X = -34; emb(c, D.org, X, -170, 34, 800, 290); emb(c, D.name || D.rankLine, X, -72, 70, 900, 300); if (D.name) emb(c, D.rankLine, X, 4, 40, 800, 300);
      emb(c, `ENL ${D.enl}`, X, 110, 30, 700, 290, 1); emb(c, `DIS ${D.dis}`, X, 162, 30, 700, 290, 1); emb(c, 'ROK · ZZAMTIGER', X, 280, 22, 800, 270, 3);
    });
    tag(c, p2[0], p2[1], a2, () => {
      emb(c, D.until, 8, -170, 36, 800, 320);
      const m = /^D-(\d+)$/.exec(D.dday); if (m) { emb(c, 'D-' + m[1], 8, -40, 120, 900, 330); } else emb(c, D.dday, 8, -50, 96, 900, 330);
      emb(c, D.dis, 8, 30, 32, 700, 320, 1); emb(c, `${D.verb} 진행률`, 8, 150, 28, 700, 320); emb(c, pctS(D.pct), 8, 214, 56, 900, 320);
      RR(c, -150 + 8, 246, 300, 20, 10); c.fillStyle = 'rgba(0,0,0,.18)'; c.fill(); RR(c, -150 + 8, 246, Math.max(20, 300 * D.pct / 100), 20, 10); c.fillStyle = 'rgba(80,88,96,.65)'; c.fill();
    });
    /* 볼 체인 : 두 인식표 구멍을 지나가요 */
    const h1 = [p1[0] + Math.sin(a1) * 300 * 1, p1[1] - Math.cos(a1) * 300], h2 = [p2[0] + Math.sin(a2) * 300, p2[1] - Math.cos(a2) * 300];
    const pts = [[-60, 330], [140, 560], h1, h2, [930, 620], [W + 60, 300]], path = [];
    for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], a = pts[i], b = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)]; for (let t = 0; t < 1; t += .02) { const t2 = t * t, t3 = t2 * t, f = (k0, k1, k2, k3) => .5 * (2 * k1 + (-k0 + k2) * t + (2 * k0 - 5 * k1 + 4 * k2 - k3) * t2 + (-k0 + 3 * k1 - 3 * k2 + k3) * t3); path.push([f(p0[0], a[0], b[0], p3[0]), f(p0[1], a[1], b[1], p3[1])]); } }
    let acc = 0, last = path[0]; const balls = [last];
    for (const q of path.slice(1)) { acc += Math.hypot(q[0] - last[0], q[1] - last[1]); last = q; if (acc >= 21) { balls.push(q); acc = 0; } }
    balls.forEach(([x, y]) => { const gg = c.createRadialGradient(x - 3, y - 3, 1, x, y, 10); gg.addColorStop(0, '#FFFFFF'); gg.addColorStop(.45, '#C9CDD2'); gg.addColorStop(1, '#6E747B'); c.beginPath(); c.arc(x, y, 9, 0, Math.PI * 2); c.fillStyle = gg; c.fill(); });
    T(c, D.dday === '전역!' ? `${D.endWord} 완료!` : `${D.until} ${D.dday}`, W / 2, 1640, { size: 60, w: 900, color: '#F2EEDC', align: 'center', shadow: ['rgba(0,0,0,.5)', 20, 4], max: 900 });
    T(c, D.kind === 'gd' ? `${D.sd}일째 함께 기다리는 중` : `${D.sd}일째 군번줄을 차고 있어요`, W / 2, 1708, { size: 32, w: 700, color: 'rgba(233,227,200,.8)', align: 'center', max: 900 });
  }

  /* 6) 폴라로이드 */
  async function cPolar(c, D) {
    await need('700 60px Gaegu', D.today + '오늘도 잘 기다렸어요 무사히 :)');
    c.fillStyle = '#F4ECE1'; c.fillRect(0, 0, W, H);
    c.save(); c.strokeStyle = 'rgba(120,100,80,.08)'; c.lineWidth = 2; for (let x = 27; x < W; x += 54) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 27; y < H; y += 54) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } c.restore();
    const R = rnd(21), pc = ['#F7A8B8', '#FFD66E', '#9FD0FF', '#A9DBA0'];
    for (let i = 0; i < 22; i++) { const x = R() * W, y = R() * H; if (x > 90 && x < 990 && y > 330 && y < 1420) continue; c.fillStyle = pc[i % 4]; if (i % 2) { star(c, x, y, 16 + R() * 14, R()); c.fill(); } else { heart(c, x, y, 18 + R() * 12); c.fill(); } }
    T(c, 'ZZAMTIGER', W / 2, 232, { size: 26, w: 800, color: 'rgba(90,70,50,.4)', align: 'center', ls: 12 });
    c.save(); c.translate(540, 880); c.rotate(-3.5 * Math.PI / 180);
    const pw = 760, ph = 920; c.save(); shadow(c, 'rgba(70,50,30,.28)', 40, 0, 18); RR(c, -pw / 2, -ph / 2, pw, ph, 10); c.fillStyle = '#FFFDF8'; c.fill(); c.restore();
    const fx = -pw / 2 + 40, fy = -ph / 2 + 40, fw = pw - 80, fh = 690;
    c.save(); RR(c, fx, fy, fw, fh, 4); c.clip();
    const g = c.createLinearGradient(0, fy, 0, fy + fh); g.addColorStop(0, '#CFE6FF'); g.addColorStop(1, '#FFE4EC'); c.fillStyle = g; c.fillRect(fx, fy, fw, fh);
    const sun = c.createRadialGradient(fx + fw * .78, fy + 140, 10, fx + fw * .78, fy + 140, 220); sun.addColorStop(0, 'rgba(255,240,190,.95)'); sun.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = sun; c.fillRect(fx, fy, fw, fh);
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(fx + fw / 2, fy + fh + 40, fw * .7, 150, 0, 0, Math.PI * 2); c.fill();
    if (D.hero && D.hero.photo && D.hero.im) cover(c, D.hero.im, fx, fy, fw, fh); else hero(c, D, fx + 60, fy + 60, fw - 120, fh - 70, { shb: 20, shy: 8, shc: 'rgba(60,40,30,.25)' });
    c.restore();
    T(c, D.dday === '전역!' ? `${D.endWord} 완료!` : `${D.until} ${D.dday}`, 0, ph / 2 - 112, { size: 60, w: 900, color: '#2B2B2B', align: 'center', max: pw - 80 });
    T(c, `${[D.rankLine, D.name].filter(Boolean).join(' ')} · ${pctS(D.pct, 1)}`, 0, ph / 2 - 56, { size: 32, w: 600, color: '#7A7A7A', align: 'center', max: pw - 80 });
    [[-pw / 2 + 70, -ph / 2 - 6, -.6], [pw / 2 - 70, -ph / 2 - 6, .6]].forEach(([x, y, a]) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = 'rgba(232,210,160,.82)'; c.fillRect(-110, -32, 220, 64); c.fillStyle = 'rgba(255,255,255,.18)'; for (let i = -100; i < 110; i += 22) c.fillRect(i, -32, 8, 64); c.restore(); });
    c.restore();
    c.save(); c.translate(810, 1520); c.rotate(.2); c.strokeStyle = 'rgba(229,72,77,.85)'; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, 122, 0, Math.PI * 2); c.stroke(); c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 104, 0, Math.PI * 2); c.stroke();
    T(c, 'ZZAMTIGER', 0, -50, { size: 20, w: 800, color: 'rgba(229,72,77,.9)', align: 'center', ls: 3 }); T(c, `${D.sd}일째`, 0, 22, { size: 54, w: 900, color: 'rgba(229,72,77,.92)', align: 'center', max: 190 }); T(c, D.today, 0, 66, { size: 22, w: 700, color: 'rgba(229,72,77,.9)', align: 'center' });
    c.restore();
    T(c, D.today, 110, 1470, { size: 40, w: 700, color: '#8C7B6A', ff: FH });
    T(c, D.kind === 'gd' ? '오늘도 잘 기다렸어요 :)' : '오늘도 무사히 :)', 110, 1546, { size: 64, w: 700, color: '#4A4036', max: 560, ff: FH });
  }

  /* ================= 추가 컨셉 : 감성 · 심플 · 재미 ================= */
  const WD = '일월화수목금토';
  const FH = 'Gaegu, "Nanum Pen Script", Pretendard, "Noto Sans KR", "Noto Sans CJK KR", sans-serif'; // 손글씨
  const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
  const josa = (w, a, b) => { const ch = String(w || '').trim().slice(-1), cd = ch.charCodeAt(0) - 0xAC00; return cd >= 0 && cd <= 11171 ? (cd % 28 ? a : b) : a; };
  const noEmo = s => String(s || '').replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\uFE0F\u200D]/gu, '').replace(/\s+/g, ' ').trim();
  const fin = D => !/^D-\d+$/.test(D.dday);
  /* 웹 폰트(신문용 명조 · 손글씨)는 스토리 화면을 열 때만 불러와요 · 못 불러오면 기본 글꼴로 그려요 */
  const WEBF = 'https://fonts.googleapis.com/css2?family=Nanum+Myeongjo:wght@400;800&family=Gaegu:wght@700&family=Playfair+Display:ital,wght@0,700;1,400&display=swap';
  let wfP = null;
  function webFonts() {
    return wfP || (wfP = new Promise(res => {
      try { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = WEBF; l.onload = l.onerror = () => res(); document.head.appendChild(l); } catch (e) { res(); }
      setTimeout(res, 3500);
    }));
  }
  async function need(spec, text) { try { await webFonts(); if (document.fonts && document.fonts.load) await Promise.race([document.fonts.load(spec, text), new Promise(r => setTimeout(r, 2500))]); } catch (e) { } }
  function grain(c, n, a, R) { for (let i = 0; i < n; i++) { c.fillStyle = R() > .5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`; c.fillRect(R() * W, R() * H, 2, 2); } }
  function glow(c, x, y, r, hex, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, hexA(hex, a)); g.addColorStop(1, hexA(hex, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  function sparkle(c, x, y, r) { c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.closePath(); }
  function wrap(c, s, x, y, maxW, lh, o) {
    o = o || {}; font(c, o.size || 32, o.w || 500, o.ff); c.fillStyle = o.color || '#191F28'; c.textAlign = o.align || 'left'; c.textBaseline = 'alphabetic';
    let lines = [], line = '';
    for (const w of String(s).split(/(\s+)/)) {
      const t = line + w; if (c.measureText(t).width > maxW && line.trim()) { lines.push(line.trim()); line = w.trimStart(); } else line = t;
      while (c.measureText(line).width > maxW) { let i = line.length; while (i > 1 && c.measureText(line.slice(0, i)).width > maxW) i--; lines.push(line.slice(0, i)); line = line.slice(i); }
    }
    if (line.trim()) lines.push(line.trim());
    if (o.max && lines.length > o.max) { lines = lines.slice(0, o.max); lines[o.max - 1] = lines[o.max - 1].replace(/.$/, '…'); }
    lines.forEach((l, i) => c.fillText(l, x, y + i * lh)); return y + lines.length * lh;
  }
  function ring(c, cx, cy, r, w, p, c1, c2, trk) {
    c.save(); c.lineCap = 'round'; c.lineWidth = w; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.strokeStyle = trk; c.stroke();
    const f = Math.max(.002, Math.min(1, p / 100)), a0 = -Math.PI / 2, a1 = a0 + Math.PI * 2 * f; let st = c2;
    if (c.createConicGradient) { const g = c.createConicGradient(a0, cx, cy); g.addColorStop(0, c1); g.addColorStop(f, c2); g.addColorStop(Math.min(1, f + .001), c2); st = g; }
    c.beginPath(); c.arc(cx, cy, r, a0, a1); c.strokeStyle = st; c.stroke();
    c.beginPath(); c.arc(cx, cy - r, w / 2, 0, Math.PI * 2); c.fillStyle = c1; c.fill(); c.restore();
  }
  function pill(c, s, cx, y, o) { o = o || {}; const sz = o.size || 30; font(c, sz, o.w || 800, o.ff); const w = tw(c, s) + (o.pad || 28) * 2, h = o.h || sz * 2; RR(c, cx - w / 2, y - h / 2, w, h, h / 2); c.fillStyle = o.bg || '#fff'; c.fill(); if (o.stroke) { c.lineWidth = 2; c.strokeStyle = o.stroke; c.stroke(); } T(c, s, cx, y + sz * .36, { size: sz, w: o.w || 800, color: o.color || '#191F28', align: 'center', ff: o.ff }); return w; }
  /* 캐릭터 둘레에 흰 테두리를 둘러 스티커처럼 */
  function stickerOf(im, k) {
    if (!im) return null; const w = iw(im), h = ih(im), r = Math.max(4, Math.round(Math.max(w, h) * (k || .03))); im.__stk = im.__stk || {}; if (im.__stk[r]) return im.__stk[r];
    try {
      const p = r + 2, cv = document.createElement('canvas'); cv.width = w + p * 2; cv.height = h + p * 2; const x = cv.getContext('2d');
      const s = document.createElement('canvas'); s.width = w; s.height = h; const sx = s.getContext('2d'); sx.drawImage(im, 0, 0); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = '#fff'; sx.fillRect(0, 0, w, h);
      for (let a = 0; a < 360; a += 12) { const t = a * Math.PI / 180; x.drawImage(s, p + Math.cos(t) * r, p + Math.sin(t) * r); }
      x.drawImage(s, p, p); x.drawImage(im, p, p); return (im.__stk[r] = cv);
    } catch (e) { return im; }
  }
  function halftone(D, cell, ink) {
    const im = D.hero && D.hero.im; if (!im) return null; if (D.hero.ht) return D.hero.ht;
    try {
      const w = iw(im), h = ih(im), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'); x.drawImage(im, 0, 0, w, h);
      const d = x.getImageData(0, 0, w, h).data, o = document.createElement('canvas'); o.width = w; o.height = h; const y = o.getContext('2d'); y.fillStyle = ink;
      for (let j = cell / 2; j < h; j += cell) for (let i = cell / 2; i < w; i += cell) { const k = (Math.floor(j) * w + Math.floor(i)) * 4, a = d[k + 3] / 255; if (a < .1) continue; const L = (d[k] * .299 + d[k + 1] * .587 + d[k + 2] * .114) / 255, r = cell / 2 * Math.sqrt(Math.max(0, 1 - L)) * 1.18 * a; if (r > .35) { y.beginPath(); y.arc(i, j, r, 0, Math.PI * 2); y.fill(); } }
      return (D.hero.ht = o);
    } catch (e) { return im; }
  }
  const md = () => { const n = new Date(); return { y: n.getFullYear(), M: n.getMonth() + 1, d: n.getDate(), wd: WD[n.getDay()] + '요일', hm: `${String(n.getHours()).padStart(2, '0')}:${String(n.getMinutes()).padStart(2, '0')}` }; };
  const ymdK = s => { const [y, m, d] = String(s).split('.').map(Number); return y ? `${y}년 ${m}월 ${d}일` : ''; };
  const vacTxt = D => !D.vac || D.vac === '-' ? '' : D.vac;

  /* ---------- MZ 1) 오로라 : 메쉬 그라데이션 + 유리 카드 ---------- */
  async function cAurora(c, D) {
    const gd = D.kind === 'gd'; c.fillStyle = gd ? '#FCEFF4' : '#F3ECFA'; c.fillRect(0, 0, W, H);
    (gd ? [[140, 300, 760, '#FFC2D1'], [980, 560, 700, '#FFD6A5'], [160, 1540, 760, '#CDB4DB'], [960, 1740, 700, '#FFAFCC'], [560, 1060, 560, '#FDE2E4']]
      : [[140, 300, 760, '#FFB3A7'], [980, 560, 700, '#B7A4FF'], [160, 1540, 760, '#9FE7D3'], [960, 1740, 700, '#FFA3CF'], [560, 1060, 560, '#FFE6A6']]).forEach(([x, y, r, col]) => glow(c, x, y, r, col, .95));
    grain(c, 5000, .035, rnd(3));
    const P = '#2A1F45', cx = 90, cy = 680, cw = 900, ch = 900;
    T(c, 'ZZAMTIGER', W / 2, 250, { size: 26, w: 800, color: 'rgba(60,40,90,.45)', align: 'center', ls: 12 });
    c.save(); shadow(c, 'rgba(90,60,140,.18)', 60, 0, 30); RR(c, cx, cy, cw, ch, 72); c.fillStyle = 'rgba(255,255,255,.34)'; c.fill(); c.restore();
    const gl = c.createLinearGradient(0, cy, 0, cy + ch); gl.addColorStop(0, 'rgba(255,255,255,.6)'); gl.addColorStop(.5, 'rgba(255,255,255,.18)'); gl.addColorStop(1, 'rgba(255,255,255,.32)'); RR(c, cx, cy, cw, ch, 72); c.fillStyle = gl; c.fill();
    c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.8)'; RR(c, cx + 1.5, cy + 1.5, cw - 3, ch - 3, 70); c.stroke();
    hero(c, D, W / 2 - 240, 300, 480, 460, { shc: 'rgba(80,50,120,.25)', shb: 30, shy: 14, ring: '#fff', ay: 1 });
    pill(c, `✦ ${D.verb} ${D.sd}일째`, W / 2, cy + 150, { bg: 'rgba(255,255,255,.75)', color: P, size: 30 });
    T(c, D.until, W / 2, cy + 275, { size: 42, w: 700, color: hexA(P, .7), align: 'center' });
    bigD(c, D.dday, W / 2, cy + 490, 250, P, { pre: hexA(P, .5), max: 800 });
    bar(c, cx + 90, cy + 575, cw - 180, 26, D.pct, gd ? ['#FF8FB1', '#FFB36B'] : ['#FF8FB1', '#A78BFA'], 'rgba(255,255,255,.6)');
    T(c, `${D.verb} 진행률`, cx + 90, cy + 645, { size: 30, w: 700, color: hexA(P, .6) }); T(c, pctS(D.pct), cx + cw - 90, cy + 647, { size: 34, w: 900, color: P, align: 'right' });
    T(c, [D.rankLine, D.name].filter(Boolean).join(' · '), W / 2, cy + 775, { size: 40, w: 800, color: P, align: 'center', max: 760 });
    T(c, `${D.enl}  —  ${D.dis}`, W / 2, cy + 835, { size: 30, w: 600, color: hexA(P, .55), align: 'center' });
    T(c, `#${D.endWord.replace(/\s/g, '')}까지  #${D.dday.replace(/[!-]/g, '')}  #짬타이거`, W / 2, cy + ch + 110, { size: 34, w: 700, color: hexA(P, .55), align: 'center', max: 900 });
  }

  /* ---------- MZ 2) 카운트다운 : 인스타 감성 그라데이션 + 숫자 타일 ---------- */
  async function cCount(c, D) {
    const gd = D.kind === 'gd', g = c.createLinearGradient(0, H, W, 0);
    (gd ? [[0, '#FFC3A0'], [.45, '#FF7EB3'], [1, '#A77BF3']] : [[0, '#FFC371'], [.4, '#FF5F6D'], [.75, '#C850C0'], [1, '#4F6BE8']]).forEach(([p, col]) => g.addColorStop(p, col));
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    glow(c, 880, 260, 560, '#FFFFFF', .22); glow(c, 140, 1700, 600, '#FFFFFF', .14); grain(c, 4000, .03, rnd(41));
    const R = rnd(43); c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 22; i++) { const x = 60 + R() * 960, y = 120 + R() * 1720; if (y > 380 && y < 1640) continue; sparkle(c, x, y, 10 + R() * 22); c.fill(); }
    [[1000, 650, 34], [70, 1330, 28], [990, 1520, 18]].forEach(([x, y, r]) => { sparkle(c, x, y, r); c.fill(); });
    const cx = 110, cw = 860, cy = 700, ch = 780, A = gd ? '#FF6F91' : '#FF6A55', B = gd ? '#9B6BFF' : '#7B5CFF';
    const im = D.hero && D.hero.im;
    if (im) { c.save(); c.translate(cx + 220, cy + 10); c.rotate(-.08); if (D.hero.photo) hero(c, D, -170, -320, 340, 340, { ring: '#fff' }); else { const s = stickerOf(im), [dw, dh] = (() => { const k = Math.min(360 / iw(s), 450 / ih(s)); return [iw(s) * k, ih(s) * k]; })(); shadow(c, 'rgba(60,10,60,.25)', 24, 0, 10); c.drawImage(s, -dw / 2, -310, dw, dh); } c.restore(); }
    if (D.name) T(c, D.name, cx + cw - 10, cy - 46, { size: 54, w: 900, color: '#fff', align: 'right', max: 380, shadow: ['rgba(60,0,60,.25)', 12, 4] });
    T(c, noEmo(D.rankLine), cx + cw - 10, cy - (D.name ? 116 : 46), { size: 32, w: 700, color: 'rgba(255,255,255,.85)', align: 'right', max: 380 });
    c.save(); shadow(c, 'rgba(60,10,60,.28)', 60, 0, 28); RR(c, cx, cy, cw, ch, 60); c.fillStyle = '#fff'; c.fill(); c.restore();
    const tg = c.createLinearGradient(W / 2 - 220, 0, W / 2 + 220, 0); tg.addColorStop(0, A); tg.addColorStop(1, B);
    T(c, fin(D) ? '축하해요!' : D.until, W / 2, cy + 126, { size: 60, w: 900, color: tg, align: 'center', max: cw - 120 });
    const m = /^D-(\d+)$/.exec(D.dday), digs = m ? m[1].split('') : null, ty = cy + 176;
    if (digs) {
      const gap = 22, tW = Math.min(190, (cw - 160 - gap * (digs.length - 1)) / digs.length), tH = tW * 1.28; let x = W / 2 - (tW * digs.length + gap * (digs.length - 1)) / 2;
      digs.forEach(d => { RR(c, x, ty, tW, tH, 30); c.fillStyle = '#F4F1F8'; c.fill(); c.fillStyle = 'rgba(40,20,60,.06)'; c.fillRect(x, ty + tH / 2 - 2, tW, 4); T(c, d, x + tW / 2, ty + tH * .74, { size: tW * .92, w: 900, color: '#1A1426', align: 'center' }); x += tW + gap; });
      T(c, '일 남았어요', W / 2, ty + tH + 70, { size: 36, w: 700, color: '#8A8496', align: 'center' });
    } else T(c, `${D.endWord} 완료!`, W / 2, ty + 190, { size: 120, w: 900, color: '#1A1426', align: 'center', max: cw - 120 });
    const by = cy + 560; bar(c, cx + 80, by, cw - 160, 22, D.pct, [A, B], '#EFEBF4');
    T(c, `${D.verb} ${D.sd}일째`, cx + 80, by + 66, { size: 30, w: 700, color: '#8A8496' }); T(c, pctS(D.pct), cx + cw - 80, by + 66, { size: 32, w: 900, color: '#1A1426', align: 'right' });
    const pw = 520, ph = 84, px = W / 2 - pw / 2, py = cy + ch - 120; const pg = c.createLinearGradient(px, 0, px + pw, 0); pg.addColorStop(0, A); pg.addColorStop(1, B); RR(c, px, py, pw, ph, 42); c.fillStyle = pg; c.fill();
    T(c, `${ymdK(D.dis)} ${D.endWord}`, W / 2, py + 54, { size: 32, w: 800, color: '#fff', align: 'center', max: pw - 50 });
    T(c, `#${D.endWord.replace(/\s/g, '')}까지  #${D.dday.replace(/[!-]/g, '')}  #짬타이거`, W / 2, cy + ch + 120, { size: 36, w: 800, color: 'rgba(255,255,255,.92)', align: 'center', max: 920 });
  }

  /* ---------- MZ 3) 포토부스 : 네 컷 사진 ---------- */
  async function cCut4(c, D) {
    const gd = D.kind === 'gd', cap = [`입대 ${D.enl}`, `${D.verb} ${D.sd}일째`, noEmo(D.rankLine), `${D.until} ${D.dday}`];
    await need('700 40px Gaegu', cap.join('') + 'ZZAMTIGER4CUT');
    const bg = c.createLinearGradient(0, 0, W, H); bg.addColorStop(0, gd ? '#FFF1F5' : '#F2F5EA'); bg.addColorStop(1, gd ? '#F1EAFF' : '#E7EEF7'); c.fillStyle = bg; c.fillRect(0, 0, W, H); grain(c, 4000, .03, rnd(9));
    const R = rnd(4); for (let i = 0; i < 18; i++) { const x = R() * W, y = R() * H; if (x > 170 && x < 910) continue; c.fillStyle = ['#FFB3C6', '#FFD166', '#9AD0FF', '#B8E3A8'][i % 4]; if (i % 3) { star(c, x, y, 14 + R() * 16, R()); c.fill(); } else { heart(c, x, y, 16 + R() * 10); c.fill(); } }
    const sw = 640, sh = 1700, im = D.hero && D.hero.im;
    c.save(); c.translate(W / 2, 110 + sh / 2); c.rotate(-2.4 * Math.PI / 180);
    c.save(); shadow(c, 'rgba(0,0,0,.3)', 40, 0, 20); RR(c, -sw / 2, -sh / 2, sw, sh, 8); c.fillStyle = '#151515'; c.fill(); c.restore();
    const pad = 34, gap = 22, pw = sw - pad * 2, ph = (sh - pad * 2 - 170 - gap * 3) / 4, cb = gd ? ['#FFD3DC', '#E6D9FF', '#FFE9C7', '#FFD9EC'] : ['#FFD3DC', '#CFE5FF', '#FFF0B5', '#D5F3CF'];
    for (let i = 0; i < 4; i++) {
      const x = -sw / 2 + pad, y = -sh / 2 + pad + i * (ph + gap);
      c.save(); RR(c, x, y, pw, ph, 4); c.clip(); c.fillStyle = cb[i]; c.fillRect(x, y, pw, ph);
      c.fillStyle = 'rgba(255,255,255,.45)'; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(x + (k * 97 + i * 41) % pw, y + 30 + (k * 53) % (ph - 40), 6 + (k % 3) * 4, 0, Math.PI * 2); c.fill(); }
      if (im) {
        if (D.hero.photo) { c.save(); c.translate(x + pw / 2, y + ph / 2); c.scale(1 + i * .1, 1 + i * .1); cover(c, im, -pw / 2, -ph / 2, pw, ph, .22); c.restore(); }
        else if (i === 1) { const dw = pw * .95, dh = dw * ih(im) / iw(im); c.drawImage(im, x + (pw - dw) / 2, y + 26, dw, dh); }
        else if (i === 2) { c.save(); c.translate(x + pw / 2, y + ph / 2 + 20); c.rotate(-.16); contain(c, im, -pw * .42, -ph * .52, pw * .84, ph * 1.02, .5, 1); c.restore(); }
        else contain(c, im, x + 40, y + 22, pw - 80, ph - 22 + (i === 3 ? 0 : 20), .5, 1);
      }
      if (i === 3) { c.fillStyle = '#fff'; heart(c, x + pw - 60, y + 60, 26); c.fill(); heart(c, x + pw - 110, y + 100, 16); c.fill(); }
      if (i === 0) { c.fillStyle = '#fff'; star(c, x + pw - 54, y + 54, 22, .2); c.fill(); }
      c.save(); c.translate(x + 22, y + ph - 34); c.rotate((i % 2 ? 3 : -3) * Math.PI / 180); const ts = fit(c, cap[i], 38, 700, pw - 110, 0, FH), lw = tw(c, cap[i]) + 44;
      c.fillStyle = 'rgba(255,253,245,.9)'; c.fillRect(0, -ts - 6, lw, ts + 26); c.fillStyle = 'rgba(0,0,0,.05)'; for (let k = 8; k < lw; k += 18) c.fillRect(k, -ts - 6, 6, ts + 26);
      T(c, cap[i], 22, 6, { size: ts, w: 700, color: '#3A3530', ff: FH }); c.restore();
      c.restore();
    }
    T(c, 'ZZAMTIGER  4CUT', 0, sh / 2 - 94, { size: 36, w: 900, color: '#FFFFFF', align: 'center', ls: 4 });
    T(c, `${D.today}  ·  ${D.name || noEmo(D.rankLine)}`, 0, sh / 2 - 46, { size: 26, w: 600, color: 'rgba(255,255,255,.55)', align: 'center', max: pw });
    c.restore();
    c.save(); c.translate(860, 1640); c.rotate(.18); c.beginPath(); c.arc(0, 0, 104, 0, Math.PI * 2); const sg = c.createLinearGradient(-100, -100, 100, 100); sg.addColorStop(0, gd ? '#FF8FB1' : '#FF8A65'); sg.addColorStop(1, gd ? '#B794F6' : '#FF5C8A'); shadow(c, 'rgba(0,0,0,.25)', 20, 0, 8); c.fillStyle = sg; c.fill(); noShadow(c); c.lineWidth = 9; c.strokeStyle = '#fff'; c.stroke();
    T(c, D.dday, 0, 18, { size: 50, w: 900, color: '#fff', align: 'center', max: 170 }); c.restore();
    c.save(); c.translate(170, 300); c.rotate(-.2); c.fillStyle = '#fff'; shadow(c, 'rgba(0,0,0,.15)', 12, 0, 4); heart(c, 0, 0, 62); c.fill(); noShadow(c); c.fillStyle = gd ? '#FF7EA5' : '#FF6B6B'; heart(c, 0, 0, 44); c.fill(); c.restore();
  }

  /* ---------- MZ 4) 플레이리스트 : 지금 재생 중 ---------- */
  async function cMusic(c, D) {
    const gd = D.kind === 'gd', g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, gd ? '#C98B9B' : '#55643F'); g.addColorStop(.55, gd ? '#7A4E5E' : '#2C3622'); g.addColorStop(1, gd ? '#2E1E25' : '#12160E'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    glow(c, 540, 640, 760, gd ? '#FFC6D5' : '#B8CC8A', .35); grain(c, 3000, .03, rnd(13));
    const ax = 140, ay = 250, aw = 800;
    c.save(); shadow(c, 'rgba(0,0,0,.45)', 70, 0, 36); RR(c, ax, ay, aw, aw, 36); c.fillStyle = '#000'; c.fill(); c.restore();
    c.save(); RR(c, ax, ay, aw, aw, 36); c.clip();
    const ag = c.createLinearGradient(ax, ay, ax + aw, ay + aw); ag.addColorStop(0, gd ? '#FFE6EE' : '#EEF4DE'); ag.addColorStop(1, gd ? '#F6BFD0' : '#C4D4A2'); c.fillStyle = ag; c.fillRect(ax, ay, aw, aw);
    c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.arc(ax + aw * .78, ay + aw * .2, 170, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(ax + aw * .14, ay + aw * .9, 240, 0, Math.PI * 2); c.fill();
    if (D.hero && D.hero.photo) cover(c, D.hero.im, ax, ay, aw, aw); else hero(c, D, ax + 90, ay + 70, aw - 180, aw - 40, { shb: 24, shy: 10, shc: 'rgba(0,0,0,.2)' });
    T(c, 'ZZAMTIGER', ax + 40, ay + 70, { size: 26, w: 900, color: 'rgba(0,0,0,.35)', ls: 5 }); T(c, `VOL.${D.sd}`, ax + aw - 40, ay + 70, { size: 26, w: 900, color: 'rgba(0,0,0,.35)', align: 'right' });
    c.restore();
    T(c, fin(D) ? `${D.endWord} 완료!` : `${D.until} ${D.dday}`, 140, 1190, { size: 56, w: 800, color: '#fff', max: 640 });
    T(c, [D.rankLine, D.name].filter(Boolean).join(' '), 140, 1248, { size: 38, w: 500, color: 'rgba(255,255,255,.62)', max: 640 });
    c.save(); c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,.9)'; heart(c, 900, 1180, 30); c.stroke(); c.restore();
    const ty = 1350, x1 = 140, x2 = 940, px = x1 + (x2 - x1) * D.pct / 100;
    RR(c, x1, ty - 4, x2 - x1, 8, 4); c.fillStyle = 'rgba(255,255,255,.25)'; c.fill(); RR(c, x1, ty - 4, Math.max(8, px - x1), 8, 4); c.fillStyle = 'rgba(255,255,255,.95)'; c.fill();
    c.beginPath(); c.arc(px, ty, 15, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill();
    T(c, `${D.sd}일`, x1, ty + 56, { size: 26, w: 600, color: 'rgba(255,255,255,.6)' }); T(c, `-${D.left}일`, x2, ty + 56, { size: 26, w: 600, color: 'rgba(255,255,255,.6)', align: 'right' });
    const cy = 1540; c.fillStyle = '#fff';
    const tri = (x, y, s, dir) => { c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + dir * s * 1.25, y); c.lineTo(x, y + s); c.closePath(); c.fill(); };
    tri(300, cy, 30, -1); tri(262, cy, 30, -1);
    RR(c, 540 - 34, cy - 46, 22, 92, 8); c.fill(); RR(c, 540 + 12, cy - 46, 22, 92, 8); c.fill();
    tri(780, cy, 30, 1); tri(818, cy, 30, 1);
    const vy = 1680; RR(c, 210, vy - 4, 660, 8, 4); c.fillStyle = 'rgba(255,255,255,.25)'; c.fill(); RR(c, 210, vy - 4, 430, 8, 4); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill();
    c.fillStyle = 'rgba(255,255,255,.6)'; RR(c, 150, vy - 12, 16, 24, 3); c.fill(); c.beginPath(); c.moveTo(164, vy - 12); c.lineTo(184, vy - 24); c.lineTo(184, vy + 24); c.lineTo(164, vy + 12); c.fill();
    RR(c, 890, vy - 12, 16, 24, 3); c.fill(); c.beginPath(); c.moveTo(904, vy - 12); c.lineTo(924, vy - 24); c.lineTo(924, vy + 24); c.lineTo(904, vy + 12); c.fill();
    c.save(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 4; [16, 28].forEach(r => { c.beginPath(); c.arc(934, vy, r, -.7, .7); c.stroke(); }); c.restore();
    T(c, `♪  짬타이거 · ${gd ? '기다림' : '군생활'} 플레이리스트`, W / 2, 1800, { size: 26, w: 600, color: 'rgba(255,255,255,.45)', align: 'center' });
  }

  /* ---------- MZ 5) 연말 결산 ---------- */
  async function cWrap(c, D) {
    const gd = D.kind === 'gd', t = md(); c.fillStyle = '#0D0D0F'; c.fillRect(0, 0, W, H);
    const R = rnd(31); c.save(); for (let i = 0; i < 26; i++) { c.fillStyle = ['#C6F432', '#FF6BCB', '#7C5CFF', '#FF8A3D'][i % 4]; const x = R() * W, y = 60 + R() * 120; c.beginPath(); c.arc(x, y, 3 + R() * 5, 0, Math.PI * 2); c.fill(); } c.restore();
    hero(c, D, 700, 200, 340, 440, { shc: 'rgba(0,0,0,.5)', shb: 30, shy: 14, ring: '#fff', ay: 1 });
    T(c, String(t.y), 84, 420, { size: 260, w: 900, color: '#C6F432' });
    T(c, `${D.verb} 결산`, 90, 545, { size: 112, w: 900, color: '#FFFFFF', max: 900 });
    T(c, D.name ? `${D.name}님의 ${t.y}년` : `나의 ${t.y}년`, 96, 620, { size: 40, w: 700, color: 'rgba(255,255,255,.55)', max: 880 });
    const bx = 70, by = 700, bw = 455, bh = 440, g = 30;
    const B = [['#C6F432', '#101010', `올해 ${D.verb}한 날`, `${D.yearDays}일`], ['#FF6BCB', '#101010', gd ? '곰신 레벨' : '지금 계급', noEmo(D.rankLine)], ['#7C5CFF', '#FFFFFF', D.until, D.dday], ['#FF8A3D', '#101010', `${D.verb} 진행률`, pctS(D.pct, 1)]];
    B.forEach(([bgc, fg, lab, val], i) => {
      const x = bx + (i % 2) * (bw + g), y = by + Math.floor(i / 2) * (bh + g); c.save(); c.translate(x + bw / 2, y + bh / 2); c.rotate((i % 2 ? 1.4 : -1.2) * Math.PI / 180);
      RR(c, -bw / 2, -bh / 2, bw, bh, 46); c.fillStyle = bgc; c.fill();
      T(c, lab, -bw / 2 + 40, -bh / 2 + 84, { size: 34, w: 800, color: fg === '#FFFFFF' ? 'rgba(255,255,255,.72)' : 'rgba(16,16,16,.72)', max: bw - 80 });
      T(c, val, -bw / 2 + 36, bh / 2 - 60, { size: 128, w: 900, color: fg, max: bw - 72 }); c.restore();
    });
    pill(c, `#짬타이거${D.verb}결산`, 70 + 200, 1720, { size: 34, h: 76, bg: '#FFFFFF', color: '#101010' });
    T(c, 'ZZAMTIGER', 1010, 1734, { size: 24, w: 800, color: 'rgba(255,255,255,.35)', ls: 6, align: 'right' });
  }

  /* ---------- MZ 6) 영수증 ---------- */
  async function cReceipt(c, D) {
    const gd = D.kind === 'gd', t = md(); c.fillStyle = '#E6E2D9'; c.fillRect(0, 0, W, H); grain(c, 5000, .04, rnd(17));
    const v = c.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, H * .8); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.18)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
    const rk = noEmo(D.rankLine);
    const meta = [['결제수단', gd ? '사랑카드 (무이자 할부)' : '청춘카드 (일시불)'], D.name ? ['고객명', `${D.name} (${rk})`] : null, ['승인번호', `ZT-${D.dis.replace(/\./g, '')}-${String(D.sd).padStart(3, '0')}`]].filter(Boolean);
    const pw = 780, ph = 1234 + meta.length * 42, top = Math.round((H - ph) / 2) - 40; c.save(); c.translate(W / 2, top + ph / 2); c.rotate(-1.4 * Math.PI / 180);
    const x0 = -pw / 2, y0 = -ph / 2, tz = 22;
    c.beginPath(); c.moveTo(x0, y0 + tz); for (let x = x0; x < x0 + pw; x += tz * 2) { c.lineTo(x + tz, y0); c.lineTo(x + tz * 2, y0 + tz); }
    c.lineTo(x0 + pw, y0 + ph - tz); for (let x = x0 + pw; x > x0; x -= tz * 2) { c.lineTo(x - tz, y0 + ph); c.lineTo(x - tz * 2, y0 + ph - tz); } c.closePath();
    c.save(); shadow(c, 'rgba(60,50,30,.25)', 40, 0, 18); c.fillStyle = '#FCFBF7'; c.fill(); c.restore();
    const ink = '#2A2A2A', L = x0 + 64, Rr = x0 + pw - 64, dash = y => { c.save(); c.setLineDash([10, 9]); c.lineWidth = 3; c.strokeStyle = '#9A9A9A'; c.beginPath(); c.moveTo(L, y); c.lineTo(Rr, y); c.stroke(); c.restore(); };
    let y = y0 + 130;
    T(c, 'ZZAMTIGER', 0, y, { size: 52, w: 800, color: ink, align: 'center', ls: 10, ff: FM }); y += 56;
    T(c, gd ? '곰신 영수증 · WAITING RECEIPT' : '군 복무 영수증 · SERVICE RECEIPT', 0, y, { size: 26, w: 700, color: ink, align: 'center', ff: FM, max: pw - 120 }); y += 44;
    T(c, `${t.y}-${String(t.M).padStart(2, '0')}-${String(t.d).padStart(2, '0')} ${t.hm}   No.${String(D.sd).padStart(4, '0')}`, 0, y, { size: 24, w: 500, color: '#777', align: 'center', ff: FM }); y += 40;
    dash(y); y += 70;
    const rows = [['입대일', D.enl], [gd ? '곰신 탈출일' : '전역일', D.dis], [`전체 ${D.verb}일`, `${D.td}일`], [`현재 ${D.verb}일`, `${D.sd}일`], [`남은 ${D.verb}일`, `${D.left}일`], [noEmo(D.prL) || '진급', D.prD || '-'], ['다음 휴가', vacTxt(D) || '미정']];
    rows.forEach(([a, b]) => { T(c, a, L, y, { size: 32, w: 600, color: ink, ff: FM, max: 380 }); T(c, b, Rr, y, { size: 32, w: 700, color: ink, align: 'right', ff: FM }); y += 62; });
    y += 4; dash(y); y += 84;
    T(c, 'TOTAL', L, y, { size: 46, w: 900, color: ink, ff: FM }); T(c, pctS(D.pct), Rr, y, { size: 56, w: 900, color: ink, align: 'right', ff: FM }); y += 60;
    meta.forEach(([a, b]) => { T(c, a, L, y, { size: 26, w: 500, color: '#555', ff: FM }); T(c, b, L + 170, y, { size: 26, w: 600, color: '#444', ff: FM, max: pw - 128 - 170 }); y += 42; });
    y += 2; dash(y); y += 36;
    const R = rnd(hash(D.dis + D.sd)); let bx = L + 40; c.fillStyle = ink; while (bx < Rr - 40) { const w = 3 + Math.floor(R() * 4) * 2; if (R() > .3) c.fillRect(bx, y, w, 110); bx += w + 3 + Math.floor(R() * 3) * 2; } y += 160;
    T(c, 'THANK YOU FOR YOUR SERVICE', 0, y, { size: 26, w: 800, color: ink, align: 'center', ls: 2, ff: FM }); y += 44;
    T(c, gd ? '* 곰신 탈출 후 교환 · 환불 불가 *' : '* 전역 후 교환 · 환불 불가 *', 0, y, { size: 24, w: 500, color: '#888', align: 'center', ff: FM });
    c.restore();
    c.save(); c.translate(900, Math.min(H - 150, top + ph + 60)); c.rotate(.14); hero(c, D, -150, -260, 300, 360, { shc: 'rgba(0,0,0,.28)', shb: 24, shy: 10, ring: '#fff', ay: 1 }); c.restore();
  }

  /* ---------- 애플 1) 잠금화면 ---------- */
  async function cLock(c, D) {
    const gd = D.kind === 'gd', t = md(), g = c.createLinearGradient(0, 0, 0, H);
    (gd ? [[0, '#F6C7DA'], [.5, '#C9B7F2'], [1, '#8EC5FC']] : [[0, '#1C2A4E'], [.55, '#6E5A8C'], [1, '#F0A27E']]).forEach(([p, col]) => g.addColorStop(p, col)); c.fillStyle = g; c.fillRect(0, 0, W, H);
    glow(c, 860, 420, 520, gd ? '#FFFFFF' : '#FFC9A3', .22); glow(c, 160, 1500, 620, gd ? '#FFE0EC' : '#8DA1FF', .25);
    c.save(); c.translate(W / 2, 170); c.fillStyle = 'rgba(255,255,255,.9)'; RR(c, -17, -6, 34, 28, 6); c.fill(); c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(0, -6, 11, Math.PI, 0); c.stroke(); c.restore();
    T(c, `${t.M}월 ${t.d}일 ${t.wd}`, W / 2, 290, { size: 46, w: 600, color: 'rgba(255,255,255,.92)', align: 'center', ff: FS });
    bigD(c, D.dday, W / 2, 575, 290, 'rgba(255,255,255,.94)', { pre: 'rgba(255,255,255,.94)', max: 960, ff: FS, w: 700 });
    hero(c, D, W / 2 - 300, 535, 600, 705, { shc: 'rgba(0,0,0,.22)', shb: 40, shy: 16, ring: 'rgba(255,255,255,.9)', ay: 1 });
    const vt = vacTxt(D), N = [[fin(D) ? `${D.endWord} 완료!` : `${D.until} ${D.dday}`, `오늘로 ${D.verb} ${D.sd}일째 · ${pctS(D.pct, 1)} 완료`, '지금'],
    [D.prL && D.prD ? `${noEmo(D.prL)} ${D.prD}` : `남은 ${D.verb}일 ${D.left}일`, gd ? '조금만 더 기다려요 🌸' : '조금만 더 힘내요 💪', '5분 전'],
    [vt ? (vt === '휴가중' ? '지금은 휴가 중' : `다음 휴가 ${vt}`) : `${D.dis} ${D.endWord}`, vt ? (vt === '휴가중' ? '복귀 날짜는 잠시 잊어요 🌿' : '짐 챙길 준비 되셨나요? 🧳') : '오늘도 무사히 :)', '1시간 전']];
    N.forEach(([ti, bo, tm], i) => {
      const x = 52, y = 1272 + i * 164, w = W - 104, h = 150;
      c.save(); shadow(c, 'rgba(0,0,0,.12)', 30, 0, 10); RR(c, x, y, w, h, 40); c.fillStyle = 'rgba(255,255,255,.78)'; c.fill(); c.restore();
      RR(c, x, y, w, h, 40); c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,255,255,.55)'; c.stroke();
      c.save(); RR(c, x + 28, y + 35, 80, 80, 20); c.clip(); const ig = c.createLinearGradient(0, y + 35, 0, y + 115); ig.addColorStop(0, gd ? '#F7A1BA' : '#6B7C4E'); ig.addColorStop(1, gd ? '#E57299' : '#3E4A2F'); c.fillStyle = ig; c.fillRect(x + 28, y + 35, 80, 80);
      const im = D.hero && D.hero.im; if (im) { if (D.hero.photo) cover(c, im, x + 28, y + 35, 80, 80); else { const dw = 80 * 1.35, dh = dw * ih(im) / iw(im); c.drawImage(im, x + 28 + (80 - dw) / 2, y + 41, dw, dh); } } c.restore();
      T(c, '짬타이거', x + 132, y + 56, { size: 26, w: 600, color: 'rgba(60,60,67,.75)', ff: FS }); T(c, tm, x + w - 32, y + 56, { size: 24, w: 500, color: 'rgba(60,60,67,.6)', align: 'right', ff: FS });
      T(c, ti, x + 132, y + 98, { size: 31, w: 700, color: '#111', ff: FS, max: w - 170 }); T(c, bo, x + 132, y + 134, { size: 27, w: 500, color: 'rgba(17,17,17,.85)', ff: FS, max: w - 170 });
    });
    [[150, 1836], [930, 1836]].forEach(([x, y], i) => {
      c.beginPath(); c.arc(x, y, 46, 0, Math.PI * 2); c.fillStyle = 'rgba(0,0,0,.28)'; c.fill(); c.fillStyle = '#fff';
      if (i === 0) { RR(c, x - 9, y - 8, 18, 32, 5); c.fill(); c.beginPath(); c.moveTo(x - 15, y - 24); c.lineTo(x + 15, y - 24); c.lineTo(x + 9, y - 8); c.lineTo(x - 9, y - 8); c.closePath(); c.fill(); }
      else { RR(c, x - 22, y - 13, 44, 31, 8); c.fill(); RR(c, x - 9, y - 20, 18, 9, 3); c.fill(); c.beginPath(); c.arc(x, y + 3, 9, 0, Math.PI * 2); c.fillStyle = 'rgba(0,0,0,.45)'; c.fill(); }
    });
    RR(c, W / 2 - 150, H - 26, 300, 10, 5); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill();
  }

  /* ---------- 애플 2) 위젯 ---------- */
  async function cWidget(c, D) {
    const gd = D.kind === 'gd', t = md(), g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, gd ? '#FCE3EC' : '#E3ECF8'); g.addColorStop(1, gd ? '#EDE4FB' : '#F6E7EE'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    glow(c, 900, 300, 600, gd ? '#FFB8CF' : '#BFD2FF', .5); glow(c, 160, 1500, 700, gd ? '#D5C4FF' : '#FFD1E2', .5);
    const wg = (x, y, w, h) => { c.save(); shadow(c, 'rgba(30,40,70,.12)', 40, 0, 16); RR(c, x, y, w, h, 58); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(); c.restore(); };
    const lab = (s, x, y) => T(c, s, x, y, { size: 26, w: 600, color: 'rgba(40,40,50,.7)', align: 'center', ff: FS });
    const G = 70, Y1 = 200;
    wg(G, Y1, 940, 440);
    c.beginPath(); c.arc(G + 215, Y1 + 220, 170, 0, Math.PI * 2); c.fillStyle = gd ? '#FDEBF1' : '#EEF3E6'; c.fill();
    hero(c, D, G + 75, Y1 + 40, 280, 380, { shb: 14, shy: 6, shc: 'rgba(0,0,0,.18)', pr: .82 });
    T(c, D.until, G + 470, Y1 + 120, { size: 34, w: 600, color: '#8E8E93', ff: FS });
    bigD(c, D.dday, G + 470 + 210, Y1 + 280, 170, '#1C1C1E', { pre: '#8E8E93', max: 420, ff: FS, w: 700 });
    T(c, `${D.dis} ${D.endWord}`, G + 470, Y1 + 360, { size: 30, w: 600, color: '#8E8E93', ff: FS, max: 420 });
    lab('짬타이거', W / 2, Y1 + 484);
    const Y2 = 740, S = 450;
    wg(G, Y2, S, S); ring(c, G + S / 2, Y2 + S / 2, 150, 40, D.pct, '#30D158', '#34C759', '#E9E9EE');
    T(c, `${Math.floor(D.pct)}%`, G + S / 2, Y2 + S / 2 + 20, { size: 76, w: 700, color: '#1C1C1E', align: 'center', ff: FS }); T(c, '진행률', G + S / 2, Y2 + S / 2 + 66, { size: 26, w: 600, color: '#8E8E93', align: 'center', ff: FS });
    lab(`${D.verb} 진행`, G + S / 2, Y2 + S + 44);
    const X2 = G + S + 40; wg(X2, Y2, S, S);
    T(c, `${t.M}월`, X2 + 48, Y2 + 92, { size: 38, w: 700, color: '#FF3B30', ff: FS }); T(c, t.wd, X2 + 48, Y2 + 140, { size: 30, w: 600, color: '#8E8E93', ff: FS });
    T(c, String(t.d), X2 + 40, Y2 + 330, { size: 190, w: 300, color: '#1C1C1E', ff: FS }); T(c, `${D.verb} ${D.sd}일째`, X2 + 48, Y2 + 400, { size: 28, w: 600, color: '#8E8E93', ff: FS, max: S - 80 });
    lab('캘린더', X2 + S / 2, Y2 + S + 44);
    const Y3 = 1310; wg(G, Y3, 940, 420);
    T(c, '다가오는 일정', G + 50, Y3 + 82, { size: 34, w: 700, color: '#1C1C1E', ff: FS });
    [['#FF9500', noEmo(D.prL) || '진급', D.prD || '-'], ['#34C759', '다음 휴가', vacTxt(D) || '미정'], ['#5856D6', D.endWord, D.dday]].forEach(([col, a, b], i) => {
      const y = Y3 + 150 + i * 88; RR(c, G + 50, y - 34, 9, 56, 4.5); c.fillStyle = col; c.fill();
      T(c, a, G + 84, y + 6, { size: 34, w: 600, color: '#1C1C1E', ff: FS, max: 560 }); T(c, b, G + 890, y + 6, { size: 34, w: 700, color: col, align: 'right', ff: FS });
    });
    lab('미리 알림', W / 2, Y3 + 464);
    [0, 1].forEach(i => { c.beginPath(); c.arc(W / 2 - 14 + i * 28, 1850, 8, 0, Math.PI * 2); c.fillStyle = i ? 'rgba(0,0,0,.18)' : 'rgba(0,0,0,.5)'; c.fill(); });
  }

  /* ---------- 애플 3) 신제품 : 제품 소개 페이지처럼 ---------- */
  async function cProduct(c, D) {
    const gd = D.kind === 'gd', rk = noEmo(D.rankLine), bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#FFFFFF'); bg.addColorStop(1, '#F2F2F5'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    T(c, 'New', W / 2, 250, { size: 34, w: 600, color: '#BF4800', align: 'center', ff: FS });
    T(c, `${D.endWord} Pro`, W / 2, 380, { size: 124, w: 700, color: '#1D1D1F', align: 'center', ff: FS, max: 960 });
    T(c, gd ? '역대 가장 단단한 기다림.' : `역대 가장 강력한 ${rk.replace(/\s*\d+호봉$/, '') || '군생활'}.`, W / 2, 462, { size: 46, w: 600, color: '#1D1D1F', align: 'center', ff: FS, max: 940 });
    c.save(); c.translate(W / 2, 1215); c.scale(1, .13); const fl = c.createRadialGradient(0, 0, 0, 0, 0, 330); fl.addColorStop(0, 'rgba(0,0,0,.28)'); fl.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = fl; c.beginPath(); c.arc(0, 0, 330, 0, Math.PI * 2); c.fill(); c.restore();
    hero(c, D, W / 2 - 290, 545, 580, 665, { sh: false, ring: '#fff', ay: 1 });
    T(c, `${ymdK(D.dis)} 출시`, W / 2, 1330, { size: 44, w: 600, color: '#6E6E73', align: 'center', ff: FS });
    const m = /^D-(\d+)$/.exec(D.dday), big = m ? D.dday : '출시 완료', sz = fit(c, big, 150, 700, 900, 0, FS), bw = tw(c, big), gg = c.createLinearGradient(W / 2 - bw / 2, 0, W / 2 + bw / 2, 0);
    gg.addColorStop(0, '#5E5CE6'); gg.addColorStop(1, '#BF5AF2'); c.fillStyle = gg; c.textAlign = 'center'; c.fillText(big, W / 2, 1480);
    T(c, '더 알아보기 ›', W / 2 - 30, 1570, { size: 36, w: 500, color: '#0071E3', align: 'right', ff: FS }); T(c, '사전 알림 받기 ›', W / 2 + 30, 1570, { size: 36, w: 500, color: '#0071E3', ff: FS });
    const S = [[`${D.td}일`, `전체 ${D.verb}`], [`${D.sd}일`, '지금까지'], [pctS(D.pct, 1), '진행률']];
    S.forEach(([a, b], i) => { const x = 200 + i * 340; T(c, a, x, 1730, { size: 52, w: 700, color: '#1D1D1F', align: 'center', ff: FS, max: 300 }); T(c, b, x, 1778, { size: 26, w: 500, color: '#6E6E73', align: 'center', ff: FS }); if (i) { c.fillStyle = '#D2D2D7'; c.fillRect(x - 170, 1680, 2, 110); } });
  }

  /* ---------- 애플 4) 링 ---------- */
  async function cRings(c, D) {
    const t = md(); c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    T(c, `${D.verb} 링`, 90, 300, { size: 76, w: 800, color: '#fff', ff: FS }); T(c, `${t.M}월 ${t.d}일 ${t.wd}`, 92, 362, { size: 34, w: 600, color: '#8E8E93', ff: FS });
    const cx = W / 2, cy = 820, L = [[D.until, D.pct, D.dday, '#FF3D6E', '#FF8FA8'], [noEmo(D.prL) || '진급', D.prP, D.prD, '#FF9F0A', '#FFD66B'], [noEmo(D.hoL) || '호봉', D.hoP, D.hoD, '#7A6CFF', '#B9AFFF']];
    L.forEach(([, p, , c1, c2], i) => ring(c, cx, cy, 330 - i * 100, 84, p || 0, c1, c2, hexA(c1, .2)));
    L.forEach(([a, p, d, , c2], i) => { const y = 1300 + i * 170; T(c, a, 90, y, { size: 32, w: 700, color: c2, ff: FS, max: 560 }); T(c, `${(p || 0).toFixed(1)}%`, 90, y + 84, { size: 78, w: 700, color: c2, ff: FS }); T(c, d || '', 990, y + 84, { size: 54, w: 700, color: '#fff', align: 'right', ff: FS }); });
    T(c, 'ZZAMTIGER', W / 2, H - 100, { size: 24, w: 700, color: '#3A3A3C', align: 'center', ls: 8, ff: FS });
  }

  /* ---------- 애플 5) 키노트 ---------- */
  async function cKeynote(c, D) {
    c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    const m = /^D-(\d+)$/.exec(D.dday), big = m ? m[1] : D.endWord;
    glow(c, W / 2, 900, 640, '#FF4FA0', .16); glow(c, W / 2 + 200, 960, 420, '#8B6CFF', .12);
    T(c, D.until, W / 2, 640, { size: 46, w: 600, color: '#86868B', align: 'center', ff: FS });
    fit(c, big, m ? 470 : 260, 700, 960, 0, FS); const bw = tw(c, big), gx = W / 2 - bw / 2, g = c.createLinearGradient(gx, 0, gx + bw, 0);
    g.addColorStop(0, '#FF9F6B'); g.addColorStop(.5, '#FF4FA0'); g.addColorStop(1, '#8B6CFF'); c.fillStyle = g; c.textAlign = 'center'; c.fillText(big, W / 2, 1060);
    T(c, m ? '일 남았습니다.' : '축하합니다.', W / 2, 1190, { size: 78, w: 700, color: '#F5F5F7', align: 'center', ff: FS });
    T(c, `${D.dis}, ${D.endWord}.  ${pctS(D.pct, 1)} 완료.`, W / 2, 1270, { size: 36, w: 500, color: '#86868B', align: 'center', ff: FS, max: 900 });
    RR(c, 240, 1400, 600, 6, 3); c.fillStyle = '#2C2C2E'; c.fill(); const pg = c.createLinearGradient(240, 0, 840, 0); pg.addColorStop(0, '#FF9F6B'); pg.addColorStop(.5, '#FF4FA0'); pg.addColorStop(1, '#8B6CFF'); RR(c, 240, 1400, Math.max(6, 600 * D.pct / 100), 6, 3); c.fillStyle = pg; c.fill();
    T(c, [D.rankLine, D.name].filter(Boolean).join(' '), W / 2, 1490, { size: 32, w: 500, color: '#6E6E73', align: 'center', ff: FS, max: 900 });
    T(c, 'ZZAMTIGER', W / 2, H - 120, { size: 24, w: 700, color: '#3A3A3C', align: 'center', ls: 8, ff: FS });
  }

  /* ---------- 참신 1) 전역 충전 ---------- */
  async function cBattery(c, D) {
    const g = c.createRadialGradient(W / 2, 900, 80, W / 2, 900, 1200); g.addColorStop(0, '#132A18'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    T(c, `${D.endWord} 충전 중`, W / 2, 400, { size: 58, w: 700, color: '#fff', align: 'center', ff: FS });
    T(c, `${Math.floor(D.pct)}%`, W / 2, 640, { size: 210, w: 700, color: '#fff', align: 'center', ff: FS });
    const bx = 190, by = 760, bw = 640, bh = 300, lv = Math.max(.04, D.pct / 100);
    RR(c, bx, by, bw, bh, 72); c.lineWidth = 14; c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke(); RR(c, bx + bw + 20, by + bh / 2 - 52, 34, 104, 14); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill();
    c.save(); shadow(c, 'rgba(52,199,89,.7)', 50, 0, 0); const fg = c.createLinearGradient(bx, 0, bx + bw, 0); fg.addColorStop(0, '#2FB24C'); fg.addColorStop(1, '#7DF59A'); RR(c, bx + 26, by + 26, (bw - 52) * lv, bh - 52, 46); c.fillStyle = fg; c.fill(); c.restore();
    c.save(); c.translate(W / 2, by + bh / 2); c.beginPath(); c.moveTo(22, -118); c.lineTo(-62, 16); c.lineTo(-6, 16); c.lineTo(-24, 118); c.lineTo(62, -16); c.lineTo(6, -16); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 8; c.strokeStyle = 'rgba(0,0,0,.35)'; c.stroke(); c.restore();
    T(c, fin(D) ? '완충 완료!' : `완충까지 ${D.left}일 · ${D.dis}`, W / 2, 1170, { size: 38, w: 600, color: 'rgba(255,255,255,.7)', align: 'center', ff: FS, max: 900 });
    chips(c, [`${D.verb} ${D.sd}일째`, D.prL && D.prD ? `${noEmo(D.prL)} ${D.prD}` : ''].filter(Boolean), W / 2, 1220, { bg: 'rgba(255,255,255,.1)', color: '#E8FFEC', size: 30, h: 60 });
    glow(c, W / 2, 1800, 420, '#34C759', .22);
    hero(c, D, W / 2 - 300, 1360, 600, 520, { shc: 'rgba(52,199,89,.35)', shb: 40, shy: 0, ring: 'rgba(125,245,154,.9)', ay: 1 });
  }

  /* ---------- 참신 2) 짬타이거 일보 (신문) ---------- */
  async function cNews(c, D) {
    const gd = D.kind === 'gd', t = md(), rk = noEmo(D.rankLine), ink = '#1B1B1B', X0 = 70, X1 = W - 70;
    const subj = gd ? (D.name || rk) : [D.name, rk].filter(Boolean).join(' ');
    const head = fin(D) ? `${subj}, 드디어 ${D.endWord}!` : `${subj}, ${D.until} ${D.dday}`;
    const who = gd ? (D.name ? `${rk} ${D.name} 씨` : rk) : subj, prN = String(D.prD || '').replace(/^D-/, ''), vt = vacTxt(D);
    const art = `[짬타이거=${gd ? '곰신' : '특급전사'} 기자] ${gd ? '' : D.org + ' '}${who}${josa(who, '이', '가')} 오늘로 ${D.verb} ${D.sd}일째를 맞았다. 전체 ${D.td}일 가운데 ${pctS(D.pct, 1)}를 ${gd ? '함께 ' : ''}지나온 셈이다. `
      + `${D.prL && /^\d+$/.test(prN) ? `${noEmo(D.prL)}까지는 ${prN}일, ` : ''}${D.endWord}까지는 ${D.left}일이 남았다. 관계자에 따르면 요즘 가장 자주 하는 말은 "${gd ? '보고 싶다' : '오늘도 무사히'}"라고 전해졌다. `
      + (/^D-\d+$/.test(vt) ? `다음 휴가는 ${vt === 'D-1' ? '바로 내일' : vt.slice(2) + '일 뒤'}로, 벌써부터 설렘을 감추지 못하고 있다는 후문이다.` : vt === '휴가중' ? '현재 휴가 중으로, 복귀 날짜는 애써 모른 척하고 있다는 후문이다.' : '한편 다음 휴가 일정에도 관심이 쏠리고 있다.');
    await need('800 80px "Nanum Myeongjo"', '짬타이거 일보' + head + D.dday + '0123456789'); await need('400 30px "Nanum Myeongjo"', art);
    c.fillStyle = '#F2EDE2'; c.fillRect(0, 0, W, H); grain(c, 7000, .05, rnd(23));
    c.fillStyle = ink; c.fillRect(X0, 160, X1 - X0, 7); c.fillRect(X0, 174, X1 - X0, 2);
    T(c, '짬타이거 일보', W / 2, 320, { size: 128, w: 800, color: ink, align: 'center', ff: FSE, max: X1 - X0 });
    c.fillStyle = ink; c.fillRect(X0, 352, X1 - X0, 2); T(c, `제${D.sd}호  ·  ${t.y}년 ${t.M}월 ${t.d}일 ${t.wd}  ·  ${gd ? '곰신' : '국군'} 소식`, W / 2, 392, { size: 26, w: 600, color: '#444', align: 'center', max: X1 - X0 }); c.fillStyle = ink; c.fillRect(X0, 414, X1 - X0, 2); c.fillRect(X0, 421, X1 - X0, 6);
    let y = wrap(c, head, X0, 535, X1 - X0, 96, { size: 82, w: 800, color: ink, ff: FSE, max: 2 });
    T(c, `${D.verb} ${D.sd}일째… 진행률 ${pctS(D.pct)} 돌파`, X0, y + 6, { size: 36, w: 700, color: '#3A3A3A', max: X1 - X0 }); y += 50;
    c.fillStyle = ink; c.fillRect(X0, y, X1 - X0, 2); y += 40;
    const phW = 500, phH = 640, ht = halftone(D, 7, '#1B1B1B');
    c.save(); RR(c, X0, y, phW, phH, 0); c.clip(); c.fillStyle = '#E4DED0'; c.fillRect(X0, y, phW, phH); if (ht) contain(c, ht, X0 + 30, y + 30, phW - 60, phH - 40, .5, 1); c.restore();
    c.lineWidth = 2; c.strokeStyle = ink; c.strokeRect(X0, y, phW, phH);
    T(c, `▲ ${who}. (사진=짬타이거)`, X0, y + phH + 36, { size: 22, w: 600, color: '#555', max: phW });
    wrap(c, art, X0 + phW + 40, y + 34, X1 - (X0 + phW + 40), 46, { size: 29, w: 400, color: '#222', ff: FSE, max: 14 });
    y += phH + 80;
    c.lineWidth = 3; c.strokeStyle = ink; c.strokeRect(X0, y, X1 - X0, 200);
    T(c, '■ 오늘의 카운트다운', X0 + 36, y + 62, { size: 28, w: 800, color: ink });
    bar(c, X0 + 36, y + 110, 560, 26, D.pct, ['#1B1B1B', '#4A4A4A'], 'rgba(0,0,0,.12)'); T(c, `${D.enl} → ${D.dis}`, X0 + 36, y + 170, { size: 24, w: 600, color: '#555' });
    T(c, D.dday, X1 - 36, y + 150, { size: 110, w: 800, color: ink, align: 'right', ff: FSE, max: 300 });
    T(c, 'ZZAMTIGER · 짬타이거', W / 2, H - 110, { size: 22, w: 700, color: '#777', align: 'center', ls: 3 });
  }

  /* ---------- 참신 3) 전역.exe (레트로 다운로드 창) ---------- */
  async function cExe(c, D) {
    const gd = D.kind === 'gd', t = md(), nm = gd ? '곰신탈출' : '전역'; c.fillStyle = '#0E7C7B'; c.fillRect(0, 0, W, H);
    const bev = (x, y, w, h, inset) => { c.fillStyle = '#C3C3C3'; c.fillRect(x, y, w, h); const a = inset ? '#7B7B7B' : '#FFFFFF', b = inset ? '#FFFFFF' : '#404040'; c.fillStyle = a; c.fillRect(x, y, w, 4); c.fillRect(x, y, 4, h); c.fillStyle = b; c.fillRect(x, y + h - 4, w, 4); c.fillRect(x + w - 4, y, 4, h); };
    const icon = (x, y, kind, label) => {
      if (kind === 0) { c.fillStyle = '#F6D365'; c.fillRect(x, y + 14, 96, 70); c.fillStyle = '#E0B43C'; c.fillRect(x, y, 44, 18); c.strokeStyle = '#000'; c.lineWidth = 3; c.strokeRect(x, y + 14, 96, 70); }
      else if (kind === 1) { c.fillStyle = '#D9D9D9'; c.fillRect(x + 14, y + 10, 68, 76); c.strokeStyle = '#000'; c.lineWidth = 3; c.strokeRect(x + 14, y + 10, 68, 76); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x + 32 + i * 16, y + 22); c.lineTo(x + 32 + i * 16, y + 76); c.stroke(); } c.fillStyle = '#000'; c.fillRect(x + 6, y, 84, 10); }
      else { c.fillStyle = '#fff'; c.fillRect(x + 16, y, 64, 86); c.strokeStyle = '#000'; c.lineWidth = 3; c.strokeRect(x + 16, y, 64, 86); for (let i = 0; i < 4; i++) { c.fillStyle = '#7B7B7B'; c.fillRect(x + 26, y + 18 + i * 16, 44, 5); } }
      T(c, label, x + 48, y + 130, { size: 26, w: 700, color: '#fff', align: 'center', shadow: ['rgba(0,0,0,.8)', 0, 2], max: 200 });
    };
    icon(70, 170, 0, `내 ${gd ? '기다림' : '군생활'}`); icon(70, 380, 1, '짬 보관함'); icon(70, 590, 2, '휴가 계획.txt');
    const wx = 70, wy = 880, ww = 940, wh = 720; bev(wx, wy, ww, wh, false);
    const tg = c.createLinearGradient(wx, 0, wx + ww, 0); tg.addColorStop(0, '#000080'); tg.addColorStop(1, '#1084D0'); c.fillStyle = tg; c.fillRect(wx + 8, wy + 8, ww - 16, 66);
    T(c, `${nm}.exe 다운로드 중`, wx + 30, wy + 53, { size: 30, w: 700, color: '#fff', max: ww - 260 });
    ['_', '□', '×'].forEach((s, i) => { const bx = wx + ww - 210 + i * 64; bev(bx, wy + 16, 54, 50, false); T(c, s, bx + 27, wy + 52, { size: 30, w: 900, color: '#000', align: 'center' }); });
    const fx = wx + 60, fy = wy + 120; c.fillStyle = '#fff'; c.fillRect(fx, fy, 92, 116); c.strokeStyle = '#000'; c.lineWidth = 3; c.strokeRect(fx, fy, 92, 116); c.fillStyle = '#000080'; c.fillRect(fx + 10, fy + 14, 72, 22); T(c, 'EXE', fx + 46, fy + 31, { size: 18, w: 900, color: '#fff', align: 'center' }); for (let i = 0; i < 3; i++) { c.fillStyle = '#9A9A9A'; c.fillRect(fx + 14, fy + 52 + i * 18, 64, 6); }
    T(c, '다운로드 대상:', wx + 190, wy + 150, { size: 28, w: 600, color: '#000' }); T(c, `${nm}.exe  (${D.td}일)`, wx + 190, wy + 196, { size: 34, w: 800, color: '#000', max: ww - 240 });
    T(c, '보낸 사람: 국방부 시계', wx + 190, wy + 240, { size: 26, w: 500, color: '#222', max: ww - 240 }); T(c, `받는 사람: ${D.name || noEmo(D.rankLine)}`, wx + 190, wy + 280, { size: 26, w: 500, color: '#222', max: ww - 240 });
    const px = wx + 50, py = wy + 330, pw = ww - 100, ph = 66; bev(px, py, pw, ph, true); c.fillStyle = '#fff'; c.fillRect(px + 4, py + 4, pw - 8, ph - 8);
    const blk = 26, gp = 6, n = Math.floor((pw - 16) / (blk + gp)), on = Math.round(n * D.pct / 100); c.fillStyle = '#000080'; for (let i = 0; i < on; i++) c.fillRect(px + 8 + i * (blk + gp), py + 10, blk, ph - 20);
    T(c, fin(D) ? '다운로드 완료!' : `${pctS(D.pct)} 완료  ·  남은 시간: 약 ${D.left}일`, wx + 50, wy + 460, { size: 30, w: 700, color: '#000', max: ww - 100 });
    T(c, '전송 속도: 하루에 하루씩  ·  중간에 끌 수 없음', wx + 50, wy + 506, { size: 26, w: 500, color: '#444', max: ww - 100 });
    T(c, '* 국방부 시계는 거꾸로 매달아도 갑니다', wx + 50, wy + 548, { size: 24, w: 500, color: '#666', max: ww - 100 });
    bev(wx + ww - 590, wy + wh - 120, 250, 76, false); T(c, '취소', wx + ww - 465, wy + wh - 70, { size: 30, w: 700, color: '#8A8A8A', align: 'center' });
    bev(wx + ww - 320, wy + wh - 120, 270, 76, false); T(c, gd ? '계속 기다리기' : '계속 버티기', wx + ww - 185, wy + wh - 70, { size: 30, w: 700, color: '#000', align: 'center', max: 240 });
    hero(c, D, wx + ww - 330, wy - 360, 300, 370, { shc: 'rgba(0,0,0,.35)', shb: 20, shy: 8, ring: '#fff', ay: 1 });
    bev(0, H - 110, W, 110, false); bev(18, H - 94, 190, 78, false); T(c, '시작', 113, H - 42, { size: 34, w: 900, color: '#000', align: 'center' });
    bev(W - 210, H - 94, 192, 78, true); T(c, t.hm, W - 114, H - 42, { size: 30, w: 700, color: '#000', align: 'center' });
    T(c, 'ZZAMTIGER', W / 2, H - 44, { size: 24, w: 800, color: '#555', align: 'center', ls: 6 });
    const vt = vacTxt(D), bx2 = W - 600, by2 = H - 300, bw2 = 560, bh2 = 150;
    c.save(); shadow(c, 'rgba(0,0,0,.3)', 0, 6, 6); RR(c, bx2, by2, bw2, bh2, 16); c.fillStyle = '#FFFFE1'; c.fill(); c.restore();
    RR(c, bx2, by2, bw2, bh2, 16); c.lineWidth = 3; c.strokeStyle = '#000'; c.stroke();
    c.beginPath(); c.moveTo(W - 170, by2 + bh2 - 2); c.lineTo(W - 120, by2 + bh2 + 60); c.lineTo(W - 120, by2 + bh2 - 2); c.closePath(); c.fillStyle = '#FFFFE1'; c.fill(); c.beginPath(); c.moveTo(W - 170, by2 + bh2); c.lineTo(W - 120, by2 + bh2 + 60); c.lineTo(W - 120, by2 + bh2); c.stroke();
    c.fillStyle = '#FFFFE1'; c.fillRect(W - 168, by2 + bh2 - 4, 46, 6);
    T(c, vt === '휴가중' ? '휴가 중' : '휴가 알림', bx2 + 28, by2 + 54, { size: 28, w: 900, color: '#000' }); T(c, '×', bx2 + bw2 - 30, by2 + 50, { size: 30, w: 700, color: '#000', align: 'right' });
    T(c, vt ? (vt === '휴가중' ? '복귀 날짜는 잠시 잊으세요' : `다음 휴가까지 ${vt} · ${gd ? '데이트 코스 짜는 중' : '짐 싸는 중'}`) : `${D.verb} ${D.sd}일째 · 오늘도 무사히`, bx2 + 28, by2 + 104, { size: 27, w: 600, color: '#000', max: bw2 - 56 });
  }

  /* ================= iOS 26 리퀴드 글래스 도구 ================= */
  function mkCv(c, w, h) { const k = c.__sk || 1, cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(w * k)); cv.height = Math.max(1, Math.round(h * k)); const x = cv.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); x.__sk = k; return [cv, x]; }
  function freeCv(cv) { try { cv.width = 0; cv.height = 0; } catch (e) { } }
  function wallpaper(x, gd) {
    const g = x.createLinearGradient(0, 0, W * .35, H);
    (gd ? [[0, '#3A1747'], [.5, '#6E2A5E'], [1, '#2A1238']] : [[0, '#0D1A3A'], [.5, '#1B2C5A'], [1, '#0A1330']]).forEach(([p, col]) => g.addColorStop(p, col));
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    const B = gd ? [[880, 360, 640, '#FF8FB8', .95], [150, 760, 580, '#FFB37A', .8], [840, 1320, 720, '#B58CFF', .9], [220, 1720, 640, '#FF6FA1', .75], [600, 1000, 380, '#FFE0EF', .5]]
      : [[860, 340, 660, '#2EC4B6', .85], [170, 800, 600, '#FF8A3D', .85], [860, 1320, 740, '#5B6CFF', .9], [220, 1730, 660, '#FFC14D', .75], [560, 1000, 420, '#9BF0E1', .4]];
    B.forEach(([cx, cy, r, col, a]) => { const rg = x.createRadialGradient(cx, cy, 0, cx, cy, r); rg.addColorStop(0, hexA(col, a)); rg.addColorStop(.55, hexA(col, a * .38)); rg.addColorStop(1, hexA(col, 0)); x.fillStyle = rg; x.fillRect(0, 0, W, H); });
    x.save(); const rb = x.createLinearGradient(0, 700, W, 1250); rb.addColorStop(0, 'rgba(255,255,255,0)'); rb.addColorStop(.5, 'rgba(255,255,255,.16)'); rb.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = rb; x.beginPath(); x.moveTo(-100, 1160); x.bezierCurveTo(260, 860, 640, 1360, 1180, 780); x.lineTo(1180, 900); x.bezierCurveTo(660, 1480, 260, 980, -100, 1300); x.closePath(); x.fill(); x.restore();
  }
  function glassBg(c, gd) {
    const k = c.__sk || 1, key = `g${gd ? 1 : 0}_${k}`; ST.gc = ST.gc || {}; if (ST.gc[key]) return ST.gc[key];
    const [wp, wx] = mkCv(c, W, H); wallpaper(wx, gd); grain(wx, 4000, .02, rnd(77));
    const s1 = document.createElement('canvas'); s1.width = Math.max(1, Math.round(wp.width / 4)); s1.height = Math.max(1, Math.round(wp.height / 4)); const a = s1.getContext('2d'); a.imageSmoothingQuality = 'high'; a.drawImage(wp, 0, 0, s1.width, s1.height);
    const s2 = document.createElement('canvas'); s2.width = Math.max(1, Math.round(W / 20)); s2.height = Math.max(1, Math.round(H / 20)); const b = s2.getContext('2d'); b.imageSmoothingQuality = 'high'; b.drawImage(s1, 0, 0, s2.width, s2.height); freeCv(s1);
    return (ST.gc[key] = { wp, blur: s2 });
  }
  /* 유리판 : 뒤 배경을 흐리게 · 살짝 확대(굴절)해서 비추고, 가장자리에 빛 테두리 */
  function glassPane(c, G, x, y, w, h, r, o) {
    o = o || {}; const k = c.__sk || 1;
    c.save(); c.shadowColor = o.sh || 'rgba(0,0,0,.2)'; c.shadowBlur = 48 * k; c.shadowOffsetX = 10000 * k; c.shadowOffsetY = 16 * k; RR(c, x - 10000, y, w, h, r); c.fillStyle = '#000'; c.fill(); c.restore();
    c.save(); RR(c, x, y, w, h, r); c.clip();
    const cx = x + w / 2, cy = y + h / 2, m = o.mag || 1.08;
    c.save(); c.translate(cx, cy); c.scale(m, m); c.translate(-cx, -cy); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(G.blur, 0, 0, W, H); c.restore();
    c.fillStyle = o.tint || 'rgba(255,255,255,.14)'; c.fillRect(x, y, w, h);
    const gl = c.createLinearGradient(0, y, 0, y + h); gl.addColorStop(0, 'rgba(255,255,255,.22)'); gl.addColorStop(.45, 'rgba(255,255,255,.03)'); gl.addColorStop(1, 'rgba(255,255,255,.09)'); c.fillStyle = gl; c.fillRect(x, y, w, h);
    [[28, .045], [15, .07], [6, .12]].forEach(([lw, a]) => { c.lineWidth = lw; c.strokeStyle = `rgba(255,255,255,${a})`; RR(c, x, y, w, h, r); c.stroke(); });
    const sp = c.createRadialGradient(x + w * .2, y + h * .06, 0, x + w * .2, y + h * .06, Math.max(w, h) * .55); sp.addColorStop(0, 'rgba(255,255,255,.2)'); sp.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = sp; c.fillRect(x, y, w, h);
    c.restore();
    const rg = c.createLinearGradient(x, y, x + w, y + h); rg.addColorStop(0, 'rgba(255,255,255,.95)'); rg.addColorStop(.3, 'rgba(255,255,255,.26)'); rg.addColorStop(.7, 'rgba(255,255,255,.12)'); rg.addColorStop(1, 'rgba(255,255,255,.62)');
    c.lineWidth = o.rw || 2.4; c.strokeStyle = rg; RR(c, x + .8, y + .8, w - 1.6, h - 1.6, Math.max(0, r - .8)); c.stroke();
  }
  /* 유리 글자 : 글자 모양 안에 굴절된 배경 + 안쪽 빛 + 바깥 테두리 */
  function glassText(c, G, parts, o) {
    o = o || {}; const [mc, mx] = mkCv(c, W, H), top = o.top, bot = o.bot, cx = W / 2, cy = (top + bot) / 2, m = o.mag || 1.12;
    const each = (x, fn) => parts.forEach(p => { font(x, p.size, p.w || 700, p.ff || FS); x.textAlign = p.align || 'left'; x.textBaseline = 'alphabetic'; fn(p); });
    mx.fillStyle = '#000'; each(mx, p => mx.fillText(p.s, p.x, p.y));
    mx.globalCompositeOperation = 'source-in';
    mx.save(); mx.translate(cx, cy); mx.scale(m, m); mx.translate(-cx, -cy); mx.imageSmoothingQuality = 'high'; mx.drawImage(G.blur, 0, 0, W, H); mx.restore();
    mx.globalCompositeOperation = 'source-atop';
    mx.fillStyle = o.tint || 'rgba(255,255,255,.3)'; mx.fillRect(0, top - 60, W, bot - top + 120);
    const g = mx.createLinearGradient(0, top, 0, bot); g.addColorStop(0, 'rgba(255,255,255,.6)'); g.addColorStop(.42, 'rgba(255,255,255,.1)'); g.addColorStop(.75, 'rgba(255,255,255,.05)'); g.addColorStop(1, 'rgba(255,255,255,.32)'); mx.fillStyle = g; mx.fillRect(0, top - 60, W, bot - top + 120);
    mx.lineJoin = 'round'; each(mx, p => { mx.lineWidth = p.size * .1; mx.strokeStyle = 'rgba(255,255,255,.28)'; mx.strokeText(p.s, p.x, p.y); mx.lineWidth = p.size * .04; mx.strokeStyle = 'rgba(255,255,255,.42)'; mx.strokeText(p.s, p.x, p.y); });
    mx.globalCompositeOperation = 'source-over';
    const k = c.__sk || 1; c.save(); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 50 * k; c.shadowOffsetY = 20 * k; c.drawImage(mc, 0, 0, W, H); c.restore();
    c.save(); const rg = c.createLinearGradient(0, top, 0, bot); rg.addColorStop(0, 'rgba(255,255,255,.95)'); rg.addColorStop(.55, 'rgba(255,255,255,.3)'); rg.addColorStop(1, 'rgba(255,255,255,.72)'); c.strokeStyle = rg; c.lineJoin = 'round';
    each(c, p => { c.lineWidth = Math.max(2.5, p.size * .011); c.strokeText(p.s, p.x, p.y); }); c.restore();
    freeCv(mc);
  }
  /* 줄바꿈(엔터)까지 살린 줄 나누기 */
  function lines(c, s, maxW, size, wt, ff) {
    font(c, size, wt, ff); const out = [];
    String(s || '').replace(/\r/g, '').split('\n').forEach(para => {
      const p = para.trim(); if (!p) { if (out.length && out[out.length - 1] !== '') out.push(''); return; }
      let line = '';
      for (const w of p.split(/(\s+)/)) {
        if (!w) continue; const t = line + w;
        if (c.measureText(t).width > maxW && line.trim()) { out.push(line.trim()); line = w.trimStart(); } else line = t;
        while (c.measureText(line).width > maxW) { let i = line.length; while (i > 1 && c.measureText(line.slice(0, i)).width > maxW) i--; out.push(line.slice(0, i)); line = line.slice(i); }
      }
      if (line.trim()) out.push(line.trim());
    });
    while (out.length && out[out.length - 1] === '') out.pop(); return out;
  }
  function ell(c, s, maxW) { s = String(s).replace(/\s+$/, ''); while (s.length > 1 && c.measureText(s + '…').width > maxW) s = s.slice(0, -1); return s + '…'; }
  function lockIcon(c, x, y, s, col) { c.save(); c.fillStyle = col; c.strokeStyle = col; RR(c, x, y - s * .62, s, s * .66, s * .16); c.fill(); c.lineWidth = s * .14; c.beginPath(); c.arc(x + s / 2, y - s * .62, s * .3, Math.PI, 0); c.stroke(); c.restore(); }
  function avatar(c, D, cx, cy, d, bg) {
    const im = D.hero && D.hero.im; c.save(); c.beginPath(); c.arc(cx, cy, d / 2, 0, Math.PI * 2); c.clip(); c.fillStyle = bg; c.fillRect(cx - d / 2, cy - d / 2, d, d);
    if (im) { if (D.hero.photo) cover(c, im, cx - d / 2, cy - d / 2, d, d, .3); else { const dw = d * 1.3, dh = dw * ih(im) / iw(im); c.drawImage(im, cx - dw / 2, cy - d / 2 + d * .1, dw, dh); } }
    c.restore();
  }

  /* ================= 질문 (군생활 일기) ================= */
  const QA = { list: [], idx: 0, ok: false };
  async function loadQA() {
    QA.list = []; QA.idx = 0; QA.ok = false;
    try {
      if (typeof sb === 'undefined' || typeof me === 'undefined' || !me || me.gender !== 'M' || typeof qRow !== 'function' || typeof milInfo !== 'function') return;
      const S = typeof S_ === 'function' ? S_() : null; if (!S || !S.enlist_date || S.id !== me.id) return;
      QA.ok = true;
      let rows = []; try { const { data, error } = await sb.from('qna_answers').select('day,answer').eq('user_id', me.id).gte('day', 10001).lte('day', 19999); if (!error) rows = data || []; } catch (e) { }
      try { if (typeof pendGet === 'function') pendGet().filter(x => x.user_id === me.id && x.day >= 10001 && x.day <= 19999).forEach(p => { rows = rows.filter(r => r.day !== p.day).concat([p]); }); } catch (e) { }
      const I = milInfo(S), e0 = new Date(I.e.getFullYear(), I.e.getMonth(), I.e.getDate());
      QA.list = rows.filter(r => String(r.answer || '').trim()).map(r => { const k = typeof qDec === 'function' ? qDec(r.day) : { d: r.day - 10000, p: -1 }, d = k.d; let R = {}, B = {}; try { B = qRow(d, false) || {}; R = k.p >= 0 ? qByKey(r.day, false) || {} : B; } catch (e) { } return { day: d, q: String(R.q || ''), per: R.per || B.per || '', sp: R.n || R.sp || '', a: String(r.answer).trim(), date: new Date(e0.getFullYear(), e0.getMonth(), e0.getDate() + d - 1) }; }).filter(x => x.q).sort((a, b) => b.day - a.day);
    } catch (e) { QA.list = []; }
  }
  function qaCur(D) {
    const x = QA.list[QA.idx]; if (x) return x;
    let R = {}; try { R = qRow(D.sd || 1, false) || {}; } catch (e) { }
    const n = new Date(); return { day: D.sd || 1, q: String(R.q || '오늘 하루는 어땠나요?'), per: R.per || '', sp: R.sp || '', a: '', date: new Date(n.getFullYear(), n.getMonth(), n.getDate()), empty: true };
  }
  const QPAL = {
    white: { bg: c => { c.fillStyle = '#F2F2F7'; c.fillRect(0, 0, W, H); glow(c, 980, 120, 640, '#DCE8CC', .55); glow(c, 60, 1860, 620, '#F6DCCB', .45); }, card: (c, G, x, y, w, h, r) => { c.save(); shadow(c, 'rgba(0,0,0,.05)', 30, 0, 8); RR(c, x, y, w, h, r); c.fillStyle = '#FFFFFF'; c.fill(); c.restore(); },
      h1: '#000000', h3: '#8E8E93', c1: '#1C1C1E', c2: '#2C2C2E', c3: '#8E8E93', sec: '#6D6D72', tagBg: '#EEF2EB', tagFg: '#4E5B3A', av: '#E3E9D9', wm: 'rgba(60,60,67,.32)', num: '#C7C7CC' },
    dark: { bg: c => { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); glow(c, 160, 160, 700, '#4E6B35', .28); glow(c, 980, 1780, 600, '#3A4A7A', .18); }, card: (c, G, x, y, w, h, r) => { RR(c, x, y, w, h, r); c.fillStyle = '#1C1C1E'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,255,255,.06)'; c.stroke(); },
      h1: '#FFFFFF', h3: '#8E8E93', c1: '#F2F2F7', c2: '#E5E5EA', c3: '#8E8E93', sec: '#8E8E93', tagBg: '#27311F', tagFg: '#B9DB9F', av: '#2C2C2E', wm: 'rgba(235,235,245,.28)', num: '#48484A' },
    glass: { glass: true, bg: (c, G) => c.drawImage(G.wp, 0, 0, W, H), card: (c, G, x, y, w, h, r) => glassPane(c, G, x, y, w, h, r, { tint: 'rgba(255,255,255,.52)', mag: 1.05 }),
      h1: '#FFFFFF', h3: 'rgba(255,255,255,.82)', c1: '#101014', c2: '#1C1C22', c3: 'rgba(28,28,36,.62)', sec: 'rgba(255,255,255,.88)', tagBg: 'rgba(255,255,255,.6)', tagFg: '#1F2A44', av: 'rgba(255,255,255,.35)', wm: 'rgba(255,255,255,.55)', num: 'rgba(255,255,255,.5)', hs: ['rgba(0,0,0,.22)', 10, 2] },
  };
  function cQA(pal) {
    return async function (c, D) {
      const P = QPAL[pal], Q = qaCur(D), G = P.glass ? glassBg(c, false) : null, S0 = 160, S1 = 1770, X0 = 60, CW = W - 120, PAD = 56, TW = CW - PAD * 2;
      P.bg(c, G);
      let qs = 62, qL; for (; ;) { qL = lines(c, Q.q, TW, qs, 700, FS); if (qL.length <= 3 || qs <= 44) break; qs -= 4; }
      if (qL.length > 5) { qL = qL.slice(0, 5); font(c, qs, 700, FS); qL[4] = ell(c, qL[4], TW); }
      const tags = [...new Set([Q.sp, Q.per].filter(Boolean))], tagH = tags.length ? 82 : 0, qLH = qs * 1.34, qH = PAD * 2 + tagH + qL.length * qLH - (qLH - qs);
      const headH = 260, secH = 62, gap = 46, footH = 60;
      const availA = (S1 - S0) - (headH + gap + secH + qH + gap + secH + 34 + footH);
      const ans = Q.empty ? '아직 답한 질문이 없어요.\nQ&A 탭 → 군생활 일기에서 오늘의 기록을 남기면 여기에 담겨요.' : Q.a;
      let as = 52, aL, aLH; for (; ;) { aL = lines(c, ans, TW, as, 500, FS); aLH = as * 1.58; if ((aL.length * aLH - (aLH - as) + PAD * 2 <= availA && aL.length <= 6) || as <= 30) break; as -= 2; }
      const maxL = Math.max(1, Math.floor((availA - PAD * 2 + (aLH - as)) / aLH)); if (aL.length > maxL) { aL = aL.slice(0, maxL); font(c, as, 500, FS); aL[maxL - 1] = ell(c, aL[maxL - 1] || '', TW); }
      const aH = PAD * 2 + aL.length * aLH - (aLH - as), total = headH + gap + secH + qH + gap + secH + aH + 34 + footH;
      let y = S0 + Math.max(0, (S1 - S0 - total) * .45); const hs = P.hs;
      font(c, 34, 600, FS); lockIcon(c, X0 + 4 + tw(c, '군생활 일기') + 14, y + 33, 24, P.h3);
      T(c, '군생활 일기', X0 + 4, y + 34, { size: 34, w: 600, color: P.h3, ff: FS, shadow: hs });
      const dt = T(c, `Day ${Q.day}`, X0, y + 150, { size: 112, w: 800, color: P.h1, ff: FS, shadow: hs }); font(c, dt, 800, FS); const dw = tw(c, `Day ${Q.day}`);
      T(c, ` / ${D.td}`, X0 + dw + 6, y + 150, { size: 54, w: 700, color: P.num, ff: FS });
      T(c, `${ymdK(`${Q.date.getFullYear()}.${Q.date.getMonth() + 1}.${Q.date.getDate()}`)} ${WD[Q.date.getDay()]}요일`, X0 + 4, y + 214, { size: 34, w: 500, color: P.h3, ff: FS, shadow: hs });
      const ad = 172, acx = W - X0 - ad / 2, acy = y + 112;
      if (P.glass) glassPane(c, G, acx - ad / 2, acy - ad / 2, ad, ad, ad / 2, { tint: 'rgba(255,255,255,.2)' });
      avatar(c, D, acx, acy, ad - (P.glass ? 14 : 0), P.glass ? 'rgba(255,255,255,0)' : P.av);
      y += headH + gap;
      T(c, '질문', X0 + 30, y + 34, { size: 29, w: 700, color: P.sec, ff: FS, shadow: hs }); y += secH;
      P.card(c, G, X0, y, CW, qH, 46);
      let ty = y + PAD;
      if (tags.length) { let tx = X0 + PAD; tags.forEach(s => { font(c, 26, 700, FS); const w = tw(c, s) + 40; RR(c, tx, ty, w, 52, 26); c.fillStyle = P.tagBg; c.fill(); T(c, s, tx + w / 2, ty + 35, { size: 26, w: 700, color: P.tagFg, align: 'center', ff: FS }); tx += w + 12; }); ty += tagH; }
      qL.forEach((l, i) => T(c, l, X0 + PAD, ty + qs * .88 + i * qLH, { size: qs, w: 700, color: P.c1, ff: FS }));
      y += qH + gap;
      T(c, '나의 답변', X0 + 30, y + 34, { size: 29, w: 700, color: P.sec, ff: FS, shadow: hs }); y += secH;
      P.card(c, G, X0, y, CW, aH, 46);
      aL.forEach((l, i) => { if (l) T(c, l, X0 + PAD, y + PAD + as * .88 + i * aLH, { size: as, w: 500, color: Q.empty ? P.c3 : P.c2, ff: FS }); });
      y += aH + 34;
      T(c, [D.name, noEmo(D.rankLine)].filter(Boolean).join(' · '), X0 + 30, y + 30, { size: 28, w: 600, color: P.h3, ff: FS, max: 560, shadow: hs });
      T(c, fin(D) ? `${D.endWord} 완료` : `${D.until} ${D.dday}`, W - X0 - 30, y + 30, { size: 28, w: 600, color: P.h3, ff: FS, align: 'right', shadow: hs });
      T(c, 'ZZAMTIGER', W / 2, H - 84, { size: 22, w: 800, color: P.wm, align: 'center', ls: 8, ff: FS });
    };
  }

  /* ---------- 심플 1) 글래스 : iOS 26 잠금화면 ---------- */
  async function cGlass(c, D) {
    const gd = D.kind === 'gd', t = md(), G = glassBg(c, gd); c.drawImage(G.wp, 0, 0, W, H);
    const hs = ['rgba(0,0,0,.2)', 10, 2];
    T(c, `${t.M}월 ${t.d}일 ${t.wd}`, W / 2, 236, { size: 46, w: 600, color: 'rgba(255,255,255,.96)', align: 'center', ff: FS, shadow: hs });
    const lab = fin(D) ? '축하해요' : D.until; font(c, 32, 700, FS); const cw = tw(c, lab) + 70; glassPane(c, G, W / 2 - cw / 2, 284, cw, 72, 36, { tint: 'rgba(255,255,255,.12)' });
    T(c, lab, W / 2, 331, { size: 32, w: 700, color: '#fff', align: 'center', ff: FS, shadow: ['rgba(0,0,0,.18)', 6, 1] });
    const m = /^D-(\d+)$/.exec(D.dday), base = 772;
    if (m) {
      let big = 440, gap = 16; const meas = () => { font(c, big, 700, FS); const bw = tw(c, m[1]); font(c, big * .4, 700, FS); return [bw, tw(c, 'D-')]; };
      let [bw, dw] = meas(); if (bw + dw + gap > 990) { big *= 990 / (bw + dw + gap); gap *= 990 / (bw + dw + gap); [bw, dw] = meas(); }
      const x0 = W / 2 - (bw + dw + gap) / 2;
      glassText(c, G, [{ s: 'D-', x: x0, y: base, size: big * .4 }, { s: m[1], x: x0 + dw + gap, y: base, size: big }], { top: base - big * .74, bot: base + 10 });
    } else glassText(c, G, [{ s: D.endWord + '!', x: W / 2, y: base, size: 230, align: 'center' }], { top: base - 180, bot: base + 10 });
    hero(c, D, W / 2 - 270, 655, 540, 640, { shc: 'rgba(0,0,0,.3)', shb: 40, shy: 16, ring: 'rgba(255,255,255,.9)', ay: 1 });
    const wy = 1450, d = 200, xs = [W / 2 - 252, W / 2, W / 2 + 252];
    xs.forEach(x => glassPane(c, G, x - d / 2, wy - d / 2, d, d, d / 2, { tint: 'rgba(255,255,255,.12)' }));
    ring(c, xs[0], wy, 68, 14, D.pct, '#FFFFFF', '#FFFFFF', 'rgba(255,255,255,.26)');
    T(c, `${Math.floor(D.pct)}%`, xs[0], wy + 15, { size: 42, w: 700, color: '#fff', align: 'center', ff: FS, shadow: hs });
    const w2 = D.prL && D.prD ? [D.prD, noEmo(D.prL)] : [`${D.sd}`, `${D.verb}일째`], vt = vacTxt(D), w3 = vt ? [vt === '휴가중' ? '휴가 중' : vt, '다음 휴가'] : [`${D.left}`, '남은 날'];
    [[xs[1], w2], [xs[2], w3]].forEach(([x, [v, l]]) => { T(c, v, x, wy + 10, { size: 46, w: 700, color: '#fff', align: 'center', ff: FS, max: 160, shadow: hs }); T(c, l, x, wy + 52, { size: 24, w: 600, color: 'rgba(255,255,255,.85)', align: 'center', ff: FS, max: 150 }); });
    [[150, 1812], [930, 1812]].forEach(([x, y], i) => {
      glassPane(c, G, x - 52, y - 52, 104, 104, 52, { tint: 'rgba(255,255,255,.1)', sh: 'rgba(0,0,0,.12)' }); c.fillStyle = '#fff';
      if (i === 0) { RR(c, x - 9, y - 8, 18, 32, 5); c.fill(); c.beginPath(); c.moveTo(x - 15, y - 24); c.lineTo(x + 15, y - 24); c.lineTo(x + 9, y - 8); c.lineTo(x - 9, y - 8); c.closePath(); c.fill(); }
      else { RR(c, x - 22, y - 13, 44, 31, 8); c.fill(); RR(c, x - 9, y - 20, 18, 9, 3); c.fill(); c.beginPath(); c.arc(x, y + 3, 9, 0, Math.PI * 2); c.fillStyle = 'rgba(40,40,60,.55)'; c.fill(); }
    });
    RR(c, W / 2 - 150, H - 26, 300, 10, 5); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill();
  }

  /* ---------- 심플 2) 로드맵 : 입대부터 전역까지 ---------- */
  async function cRoad(c, D) {
    const gd = D.kind === 'gd', A = gd ? '#E8788F' : '#5E7346', A2 = gd ? '#F6B3C4' : '#A9C08A', n = new Date(), T0 = new Date(n.getFullYear(), n.getMonth(), n.getDate()), f = d => `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
    const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, gd ? '#FFF6F8' : '#F6F8F2'); bg.addColorStop(1, '#FAFAF8'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    glow(c, 960, 160, 520, gd ? '#FFD3DF' : '#DCE8CC', .7);
    T(c, gd ? '우리의 기다림 로드맵' : '나의 복무 로드맵', 80, 236, { size: 34, w: 600, color: '#8E8E93', ff: FS });
    if (fin(D)) T(c, `${D.endWord} 완료`, 74, 360, { size: 104, w: 800, color: '#111', ff: FS, max: 640 }); else bigD(c, D.dday, 80 + 260, 360, 150, '#111', { pre: '#111', max: 560, ff: FS, w: 800 });
    T(c, `${D.until.replace('까지', '')}까지 · ${pctS(D.pct, 1)} 지나왔어요`, 80, 428, { size: 34, w: 600, color: '#6E6E73', ff: FS, max: 620 });
    hero(c, D, 720, 120, 300, 380, { sh: false, ring: '#fff', ay: 1 });
    const M = [['입대', D.e], ['훈련 수료', D.grad], ['일병 진급', D.promos[0]], ['상병 진급', D.promos[1]], ['병장 진급', D.promos[2]], [D.endWord, D.disD]].filter(x => x[1]);
    const X = 150, Y0 = 600, Y1 = 1690, step = (Y1 - Y0) / Math.max(1, M.length - 1), ys = M.map((_, i) => Y0 + i * step), done = M.map(x => x[1] <= T0);
    c.lineCap = 'round';
    for (let i = 0; i < M.length - 1; i++) {
      c.lineWidth = 10; c.strokeStyle = '#E5E5EA'; c.beginPath(); c.moveTo(X, ys[i]); c.lineTo(X, ys[i + 1]); c.stroke();
      const a = M[i][1], b = M[i + 1][1], fr = done[i + 1] ? 1 : done[i] ? Math.max(0, Math.min(1, (T0 - a) / Math.max(1, b - a))) : 0;
      if (fr > 0) { const g = c.createLinearGradient(0, ys[i], 0, ys[i + 1]); g.addColorStop(0, A); g.addColorStop(1, A2); c.strokeStyle = g; c.beginPath(); c.moveTo(X, ys[i]); c.lineTo(X, ys[i] + (ys[i + 1] - ys[i]) * fr); c.stroke(); }
      if (done[i] && !done[i + 1] && !fin(D)) {
        const yy = ys[i] + (ys[i + 1] - ys[i]) * fr; c.save(); shadow(c, hexA(A, .5), 16, 0, 0); c.beginPath(); c.arc(X, yy, 15, 0, Math.PI * 2); c.fillStyle = A; c.fill(); c.restore(); c.beginPath(); c.arc(X, yy, 6, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill();
        const s = `오늘 · ${D.verb} ${D.sd}일째`; font(c, 28, 700, FS); const pw = tw(c, s) + 44, py = Math.max(ys[i] + 104, Math.min(yy, ys[i + 1] - 80));
        if (Math.abs(py - yy) > 2) { c.save(); c.strokeStyle = hexA(A, .5); c.lineWidth = 3; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(X + 16, yy); c.lineTo(X + 40, py); c.stroke(); c.restore(); }
        RR(c, X + 40, py - 28, pw, 56, 28); c.fillStyle = A; c.fill(); T(c, s, X + 40 + pw / 2, py + 10, { size: 28, w: 700, color: '#fff', align: 'center', ff: FS });
      }
    }
    M.forEach(([lab, d], i) => {
      const y = ys[i], ok = done[i], nx = !ok && (i === 0 || done[i - 1]);
      c.beginPath(); c.arc(X, y, 26, 0, Math.PI * 2); c.fillStyle = ok ? A : '#fff'; c.fill(); if (!ok) { c.lineWidth = 6; c.strokeStyle = nx ? A : '#D1D1D6'; c.stroke(); }
      if (ok) { c.save(); c.strokeStyle = '#fff'; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath(); c.moveTo(X - 11, y + 1); c.lineTo(X - 3, y + 9); c.lineTo(X + 12, y - 8); c.stroke(); c.restore(); }
      T(c, lab, X + 64, y - 2, { size: 42, w: 700, color: ok || nx ? '#1C1C1E' : '#8E8E93', ff: FS, max: 520 });
      T(c, f(d), X + 64, y + 42, { size: 28, w: 500, color: '#8E8E93', ff: FS });
      const dd = Math.round((d - T0) / 864e5); T(c, ok ? '완료' : `D-${dd}`, W - 80, y + 14, { size: ok ? 30 : 36, w: 700, color: ok ? A : nx ? '#1C1C1E' : '#AEAEB2', align: 'right', ff: FS });
    });
    T(c, [D.name, noEmo(D.rankLine)].filter(Boolean).join(' · '), 80, 1800, { size: 28, w: 600, color: '#8E8E93', ff: FS, max: 600 });
    T(c, 'ZZAMTIGER', W - 80, 1800, { size: 22, w: 800, color: 'rgba(60,60,67,.32)', align: 'right', ls: 6, ff: FS });
  }

  /* ---------- 감성 1) 시네마 : 영화 한 장면 + 자막 ---------- */
  async function cCinema(c, D) {
    const gd = D.kind === 'gd', t = md(), g = c.createLinearGradient(0, 0, 0, H);
    (gd ? [[0, '#2A2D5A'], [.34, '#C27BA8'], [.58, '#FFC3A6'], [.8, '#8A5A7C'], [1, '#2A1E2C']] : [[0, '#23345A'], [.34, '#C9806E'], [.58, '#FFC98E'], [.8, '#7A5242'], [1, '#221A14']]).forEach(([p, col]) => g.addColorStop(p, col));
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    glow(c, 330, 1080, 560, gd ? '#FFE1D2' : '#FFE3A8', .85); glow(c, 330, 1080, 200, '#FFFFFF', .55);
    const Rs = rnd(19); c.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 40; i++) { const x = Rs() * W, y = 250 + Rs() * 330, r = .8 + Rs() * 1.8; c.globalAlpha = .25 + Rs() * .6; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); } c.globalAlpha = 1;
    [[180, 690, 260, 16, .22], [620, 760, 340, 14, .18], [880, 640, 220, 12, .16], [420, 900, 300, 12, .14]].forEach(([x, y, w, h, a]) => { const cg = c.createRadialGradient(x, y, 0, x, y, w); cg.addColorStop(0, `rgba(255,236,220,${a})`); cg.addColorStop(1, 'rgba(255,236,220,0)'); c.save(); c.translate(x, y); c.scale(1, h / w); c.translate(-x, -y); c.fillStyle = cg; c.beginPath(); c.arc(x, y, w, 0, Math.PI * 2); c.fill(); c.restore(); });
    c.save(); c.strokeStyle = 'rgba(40,25,30,.55)'; c.lineWidth = 3.2; c.lineCap = 'round'; [[700, 520, 16], [752, 552, 12], [664, 566, 10], [812, 506, 9]].forEach(([x, y, w]) => { c.beginPath(); c.moveTo(x - w, y - w * .35); c.quadraticCurveTo(x - w * .4, y - w * .55, x, y); c.quadraticCurveTo(x + w * .4, y - w * .55, x + w, y - w * .35); c.stroke(); }); c.restore();
    c.fillStyle = gd ? 'rgba(80,45,85,.5)' : 'rgba(70,45,60,.5)'; c.beginPath(); c.moveTo(0, 1250); c.bezierCurveTo(240, 1160, 470, 1300, 720, 1215); c.bezierCurveTo(880, 1160, 980, 1190, W, 1150); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
    c.fillStyle = gd ? 'rgba(42,22,44,.9)' : 'rgba(36,24,30,.9)'; c.beginPath(); c.moveTo(0, 1440); c.bezierCurveTo(300, 1380, 560, 1470, 820, 1420); c.bezierCurveTo(940, 1400, 1010, 1410, W, 1395); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
    hero(c, D, 540, 880, 450, 590, { shc: 'rgba(0,0,0,.45)', shb: 40, shy: 18, ring: 'rgba(255,240,220,.9)', ay: 1 });
    c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = gd ? 'rgba(255,150,180,.38)' : 'rgba(255,170,90,.38)'; c.fillRect(0, 0, W, H); c.restore();
    const lk = c.createLinearGradient(0, 0, 420, 0); lk.addColorStop(0, gd ? 'rgba(255,120,160,.35)' : 'rgba(255,120,40,.35)'); lk.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = lk; c.fillRect(0, 0, 420, H);
    const v = c.createRadialGradient(W / 2, H / 2, 380, W / 2, H / 2, H * .72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
    grain(c, 9000, .05, rnd(91));
    const bt = 236, bb = H - 236; c.fillStyle = '#000'; c.fillRect(0, 0, W, bt); c.fillRect(0, bb, W, H - bb);
    T(c, 'ZZAMTIGER PICTURES', 70, 150, { size: 24, w: 700, color: 'rgba(255,255,255,.55)', ls: 6, ff: FS }); T(c, `SCENE #${D.sd}`, W - 70, 150, { size: 24, w: 700, color: 'rgba(255,255,255,.55)', align: 'right', ls: 4, ff: FS });
    const L = fin(D) ? ['드디어, ' + D.endWord + '.', `${D.td}일의 이야기가 끝났다.`] : gd ? [`곰신 탈출까지 ${D.left}일.`, '오늘도 너를 기다리는 중이다.'] : [`전역까지 ${D.left}일.`, '그래도 오늘을 잘 버텨냈다.'];
    L.forEach((s, i) => { const y = bb - 150 + i * 74; font(c, 48, 600, FS); c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = 'rgba(0,0,0,.75)'; c.strokeText(s, W / 2, y); T(c, s, W / 2, y, { size: 48, w: 600, color: '#FFFFFF', align: 'center', ff: FS, shadow: ['rgba(0,0,0,.6)', 8, 2] }); });
    const who = D.name || noEmo(D.rankLine); T(c, `주연  ${who}`, 70, bb + 104, { size: 25, w: 600, color: 'rgba(255,255,255,.6)', ff: FS, max: 440 }); T(c, '감독  국방부 시계', W - 70, bb + 104, { size: 25, w: 600, color: 'rgba(255,255,255,.6)', align: 'right', ff: FS });
    T(c, `${t.y}.${String(t.M).padStart(2, '0')}.${String(t.d).padStart(2, '0')}  ·  ${noEmo(D.rankLine)}`, W / 2, bb + 160, { size: 22, w: 500, color: 'rgba(255,255,255,.38)', align: 'center', ff: FS, max: 900 });
  }

  /* ---------- 감성 2) 매거진 커버 ---------- */
  const FD = 'Didot, "Bodoni 72", "Playfair Display", "Times New Roman", "Noto Serif", serif';
  async function cMagazine(c, D) {
    const gd = D.kind === 'gd', t = md(), ink = gd ? '#2E1520' : '#121212', red = gd ? '#C2185B' : '#C8102E', rk = noEmo(D.rankLine), sub = hexA(ink, .68);
    await need('700 120px "Playfair Display"', 'ZZAMTIGERDECVOL0123456789.DAYSTOGO%-');
    const bg = c.createRadialGradient(W / 2, 860, 100, W / 2, 960, 1250); bg.addColorStop(0, gd ? '#FBE1E7' : '#EEE8DC'); bg.addColorStop(1, gd ? '#EBB6C3' : '#CFC5B2'); c.fillStyle = bg; c.fillRect(0, 0, W, H); grain(c, 5000, .03, rnd(33));
    const MN = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    T(c, `VOL.${D.sd}  ·  ${MN[t.M - 1]} ${t.y}  ·  ${gd ? 'THE WAITING ISSUE' : 'THE SERVICE ISSUE'}`, W / 2, 140, { size: 24, w: 700, color: hexA(ink, .7), align: 'center', ls: 3, ff: FS, max: 960 });
    T(c, 'ZZAMTIGER', W / 2, 330, { size: 210, w: 700, color: ink, align: 'center', ff: FD, max: 1000 });
    const mm = /^D-(\d+)$/.exec(D.dday); T(c, mm ? mm[1] : '!', W / 2, 1215, { size: 520, w: 700, color: hexA(red, .88), align: 'center', ff: FD, max: 900 });
    hero(c, D, W / 2 - 290, 420, 580, 1220, { shc: 'rgba(0,0,0,.28)', shb: 50, shy: 24, ring: '#fff', ay: 1 });
    const L = 70, Rx = W - 70, MW = 240;
    T(c, 'SPECIAL', L, 470, { size: 24, w: 800, color: red, ls: 4, ff: FS });
    T(c, `${D.verb} ${D.sd}일째의`, L, 530, { size: 42, w: 800, color: ink, ff: FS, max: MW }); T(c, '기록', L, 584, { size: 42, w: 800, color: ink, ff: FS });
    T(c, fin(D) ? '축하해요' : D.until, Rx, 470, { size: 28, w: 800, color: red, align: 'right', ff: FS, max: MW }); T(c, D.dday, Rx, 580, { size: 100, w: 700, color: ink, align: 'right', ff: FD, max: MW + 30 });
    T(c, D.name ? rk : '오늘의 주인공', L, 1330, { size: 28, w: 600, color: sub, ff: FS, max: MW }); T(c, `${D.name || rk}의 하루`, L, 1380, { size: 40, w: 800, color: ink, ff: FS, max: 215 });
    T(c, noEmo(D.prL) || '다음 진급', L, 1470, { size: 26, w: 600, color: sub, ff: FS, max: MW }); T(c, D.prD || '-', L, 1545, { size: 74, w: 700, color: ink, ff: FD, max: MW });
    T(c, `${D.verb} 진행률`, Rx, 664, { size: 26, w: 600, color: sub, align: 'right', ff: FS }); T(c, pctS(D.pct, 1), Rx, 730, { size: 62, w: 700, color: ink, align: 'right', ff: FD, max: 230 });
    const vt = vacTxt(D); T(c, vt === '휴가중' ? '지금은' : '다음 휴가', Rx, 1470, { size: 26, w: 600, color: sub, align: 'right', ff: FS }); T(c, vt ? (vt === '휴가중' ? '휴가 중' : vt) : '미정', Rx, 1545, { size: 74, w: 700, color: ink, align: 'right', ff: FD, max: MW });
    c.fillStyle = ink; c.fillRect(L, 1680, W - L * 2, 3);
    T(c, `${D.enl} — ${D.dis}`, L, 1740, { size: 26, w: 600, color: hexA(ink, .75), ff: FS }); T(c, gd ? '기다림도 스타일이다' : '군생활도 스타일이다', L, 1790, { size: 30, w: 800, color: ink, ff: FS });
    const R = rnd(hash(D.dis + 'mag')); const bx = Rx - 170; c.fillStyle = '#fff'; c.fillRect(bx - 14, 1708, 184, 108); c.fillStyle = ink; let xx = bx; while (xx < Rx - 6) { const w = 2 + Math.floor(R() * 3) * 2; if (R() > .3) c.fillRect(xx, 1718, w, 66); xx += w + 2 + Math.floor(R() * 2) * 2; }
    T(c, `₩0  VOL.${D.sd}`, bx + 78, 1806, { size: 16, w: 700, color: ink, align: 'center', ff: FS });
  }

  /* ---------- 감성 3) 포스터 : 미니멀 타이포 ---------- */
  async function cPoster(c, D) {
    const gd = D.kind === 'gd', t = md(), ink = '#1A1A1A', sun = gd ? '#E58BA0' : '#D9603B';
    await need('700 120px "Playfair Display"', '0123456789daystogo'); await need('italic 400 60px "Playfair Display"', 'days to go.');
    c.fillStyle = gd ? '#F5E9E6' : '#EFE8DC'; c.fillRect(0, 0, W, H); grain(c, 7000, .035, rnd(55));
    T(c, 'ZZAMTIGER', 80, 170, { size: 26, w: 800, color: ink, ls: 6, ff: FS }); T(c, `${t.y} / ${String(t.M).padStart(2, '0')} / ${String(t.d).padStart(2, '0')}`, W - 80, 170, { size: 26, w: 600, color: ink, align: 'right', ff: FS });
    c.fillStyle = ink; c.fillRect(80, 200, W - 160, 2);
    c.beginPath(); c.arc(690, 1250, 300, 0, Math.PI * 2); c.fillStyle = sun; c.fill();
    hero(c, D, 470, 900, 440, 640, { shc: 'rgba(0,0,0,.18)', shb: 30, shy: 12, ring: '#fff', ay: 1 });
    const m = /^D-(\d+)$/.exec(D.dday), big = m ? m[1] : D.endWord;
    T(c, big, 62, 720, { size: m ? 470 : 260, w: 700, color: ink, ff: FD, max: 960 });
    T(c, m ? 'days to go.' : 'it\'s over.', 86, 820, { size: 64, w: 'italic 400', color: ink, ff: FD });
    T(c, m ? `${D.until} 남은 날` : `${D.td}일을 모두 지나왔어요`, 90, 884, { size: 30, w: 600, color: hexA(ink, .6), ff: FS });
    c.fillStyle = ink; c.fillRect(80, 1600, W - 160, 2);
    [[`${D.sd}`, `지나온 날`], [pctS(D.pct, 1), '진행률'], [D.prD || '-', noEmo(D.prL) || '다음 진급']].forEach(([v, l], i) => { const x = 80 + i * 320; T(c, v, x, 1690, { size: 58, w: 700, color: ink, ff: FD, max: 290 }); T(c, l, x, 1736, { size: 24, w: 600, color: hexA(ink, .6), ff: FS, max: 290 }); });
    T(c, [D.name, noEmo(D.rankLine)].filter(Boolean).join(' · '), 80, 1830, { size: 24, w: 600, color: hexA(ink, .7), ff: FS, max: 500 }); T(c, `${D.enl} — ${D.dis}`, W - 80, 1830, { size: 24, w: 600, color: hexA(ink, .7), align: 'right', ff: FS });
  }

  const CONCEPTS = [
    { k: 'as', g: '기본', n: () => '그대로', f: cAs },
    { k: 'dday', g: '기본', n: () => 'D-DAY', f: cDday },
    { k: 'dots', g: '기본', n: D => D.kind === 'gd' ? '기다림 달력' : '복무 달력', f: cDots },
    { k: 'qa', g: '질문', qa: true, n: () => '질문 화이트', f: cQA('white') },
    { k: 'qa_dark', g: '질문', qa: true, n: () => '질문 다크', f: cQA('dark') },
    { k: 'qa_glass', g: '질문', qa: true, n: () => '질문 글래스', f: cQA('glass') },
    { k: 'cinema', g: '감성', n: () => '시네마', f: cCinema },
    { k: 'magazine', g: '감성', n: () => '매거진', f: cMagazine },
    { k: 'poster', g: '감성', n: () => '포스터', f: cPoster },
    { k: 'aurora', g: '감성', n: () => '오로라', f: cAurora },
    { k: 'count', g: '감성', n: () => '카운트다운', f: cCount },
    { k: 'cut4', g: '감성', n: () => '포토부스', f: cCut4 },
    { k: 'music', g: '감성', n: () => '플레이리스트', f: cMusic },
    { k: 'wrap', g: '감성', n: () => `${new Date().getFullYear()} 결산`, f: cWrap },
    { k: 'receipt', g: '감성', n: () => '영수증', f: cReceipt },
    { k: 'polar', g: '감성', n: () => '폴라로이드', f: cPolar },
    { k: 'glass', g: '심플', n: () => '글래스', f: cGlass },
    { k: 'road', g: '심플', n: () => '로드맵', f: cRoad },
    { k: 'lock', g: '심플', n: () => '잠금화면', f: cLock },
    { k: 'widget', g: '심플', n: () => '위젯', f: cWidget },
    { k: 'product', g: '심플', n: () => '신제품', f: cProduct },
    { k: 'rings', g: '심플', n: () => '링', f: cRings },
    { k: 'keynote', g: '심플', n: () => '키노트', f: cKeynote },
    { k: 'battery', g: '재미', n: D => D.kind === 'gd' ? '탈출 충전' : '전역 충전', f: cBattery },
    { k: 'news', g: '재미', n: () => '짬타이거 일보', f: cNews },
    { k: 'exe', g: '재미', n: D => D.kind === 'gd' ? '곰신탈출.exe' : '전역.exe', f: cExe },
    { k: 'ticket', g: '재미', n: D => D.kind === 'gd' ? '곰신 탈출 티켓' : '전역 티켓', f: cTicket },
    { k: 'tag', g: '재미', n: () => '군번줄', f: cTag },
  ];

  /* ================= '그대로' : 화면 요소 → 캔버스 ================= */
  function splitTop(s) { const out = []; let d = 0, b = ''; for (const ch of String(s || '')) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && !d) { out.push(b.trim()); b = ''; } else b += ch; } if (b.trim()) out.push(b.trim()); return out; }
  const alpha = col => { const m = /rgba?\(([^)]+)\)/.exec(col || ''); if (!m) return col && col !== 'transparent' ? 1 : 0; const p = m[1].split(/[\s,/]+/).filter(Boolean); return p.length > 3 ? parseFloat(p[3]) * (p[3].includes('%') ? .01 : 1) : 1; };
  function rad(cs, w, h) { const m = Math.min(w, h) / 2, p = v => { const a = String(v || '0').split(' ')[0]; return a.endsWith('%') ? parseFloat(a) / 100 * Math.min(w, h) : parseFloat(a) || 0; }; return [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius].map(v => Math.min(m, p(v))); }
  function shp(v) { if (!v || v === 'none') return null; const s = splitTop(v)[0]; if (!s || /inset/.test(s)) return null; const col = (s.match(/rgba?\([^)]*\)|#[0-9a-f]{3,8}/i) || ['rgba(0,0,0,.25)'])[0], n = s.replace(col, '').trim().split(/\s+/).map(parseFloat).filter(x => !isNaN(x)); return { c: col, x: n[0] || 0, y: n[1] || 0, b: n[2] || 0 }; }
  const dropOf = f => { const m = /drop-shadow\((.*)\)/.exec(f || ''); return m ? shp(m[1]) : null; };
  const kw = v => ({ left: '0%', top: '0%', center: '50%', right: '100%', bottom: '100%' })[v] || v;
  function stops(c, g, parts, len) {
    const S = parts.map(p => { const m = /^((?:rgba?|hsla?|color)\([^)]*\)|#[0-9a-f]{3,8}|[a-z]+)\s*(.*)$/i.exec(p.trim()); if (!m) return null; const col = m[1] === 'transparent' ? 'rgba(0,0,0,0)' : m[1], q = (m[2] || '').split(/\s+/)[0]; return { col, pos: q ? (q.endsWith('%') ? parseFloat(q) / 100 : parseFloat(q) / (len || 1)) : null }; }).filter(Boolean);
    if (!S.length) return; if (S[0].pos == null) S[0].pos = 0; if (S[S.length - 1].pos == null) S[S.length - 1].pos = 1;
    for (let i = 1; i < S.length; i++) if (S[i].pos == null) { let j = i; while (S[j].pos == null) j++; for (let k2 = i; k2 < j; k2++) S[k2].pos = S[i - 1].pos + (S[j].pos - S[i - 1].pos) * (k2 - i + 1) / (j - i + 1); }
    let prev = 0; S.forEach(s => { const p = Math.min(1, Math.max(prev, s.pos)); prev = p; try { g.addColorStop(p, s.col); } catch (e) { } });
  }
  function linGrad(c, L, x, y, w, h) {
    const parts = splitTop(L.slice(L.indexOf('(') + 1, L.lastIndexOf(')'))); let ang = 180, i0 = 0; const f = parts[0];
    if (/^-?[\d.]+deg$/.test(f)) { ang = parseFloat(f); i0 = 1; } else if (/turn$/.test(f)) { ang = parseFloat(f) * 360; i0 = 1; } else if (/rad$/.test(f)) { ang = parseFloat(f) * 180 / Math.PI; i0 = 1; }
    else if (/^to /.test(f)) { const ws = f.slice(3).split(/\s+/); if (ws.length === 1) ang = { top: 0, right: 90, bottom: 180, left: 270 }[ws[0]]; else { const dx = ws.includes('right') ? 1 : -1, dy = ws.includes('bottom') ? 1 : -1; ang = (Math.atan2(dx * h, -dy * w) * 180 / Math.PI + 360) % 360; } i0 = 1; }
    const a = ang * Math.PI / 180, sx = Math.sin(a), sy = -Math.cos(a), len = Math.abs(w * sx) + Math.abs(h * sy), cx = x + w / 2, cy = y + h / 2;
    const g = c.createLinearGradient(cx - sx * len / 2, cy - sy * len / 2, cx + sx * len / 2, cy + sy * len / 2); stops(c, g, parts.slice(i0), len); return g;
  }
  function radGrad(c, L, x, y, w, h) {
    const parts = splitTop(L.slice(L.indexOf('(') + 1, L.lastIndexOf(')'))); let i0 = 0, cx = w / 2, cy = h / 2, rx = null, ry = null, circle = false; const f = parts[0];
    if (!/^(rgba?|hsla?|#|transparent|color\()/.test(f)) {
      i0 = 1; const [sz, at] = f.split(/\s*\bat\b\s*/); circle = /circle/.test(sz || '');
      if (at) { const p = at.trim().split(/\s+/).map(kw); const v = (s, L2) => s.endsWith('%') ? parseFloat(s) / 100 * L2 : parseFloat(s); cx = v(p[0] || '50%', w); cy = v(p[1] || '50%', h); }
      const n = (sz || '').replace(/circle|ellipse|farthest-corner|closest-side|closest-corner|farthest-side/g, '').trim().split(/\s+/).filter(Boolean);
      if (n.length) { const v = (s, L2) => s.endsWith('%') ? parseFloat(s) / 100 * L2 : parseFloat(s); rx = v(n[0], w); ry = n[1] ? v(n[1], h) : rx; }
    }
    if (rx == null) { const fx = Math.max(cx, w - cx), fy = Math.max(cy, h - cy); if (circle) rx = ry = Math.hypot(fx, fy); else { rx = fx * Math.SQRT2; ry = fy * Math.SQRT2; } }
    c.save(); c.translate(x + cx, y + cy); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); stops(c, g, parts.slice(i0), rx); c.fillStyle = g; c.fillRect(-cx, -cy * rx / ry, w, h * rx / ry); c.restore();
  }
  async function bgImg(c, cs, x, y, w, h, R) {
    const L = splitTop(cs.backgroundImage), SZ = splitTop(cs.backgroundSize), PS = splitTop(cs.backgroundPosition), RP = splitTop(cs.backgroundRepeat);
    c.save(); RR(c, x, y, w, h, R); c.clip();
    for (let i = L.length - 1; i >= 0; i--) {
      const l = L[i];
      if (/^url\(/.test(l)) {
        const im = await load(l.replace(/^url\(\s*["']?|["']?\s*\)$/g, '')); if (!im) continue;
        const sz = (SZ[i % SZ.length] || 'auto').trim(), ps = (PS[i % PS.length] || '0% 0%').trim().split(/\s+/).map(kw), rp = RP[i % RP.length] || 'repeat';
        let dw, dh; if (sz === 'cover' || sz === 'contain') { const k = (sz === 'cover' ? Math.max : Math.min)(w / iw(im), h / ih(im)); dw = iw(im) * k; dh = ih(im) * k; }
        else { const p = sz.split(/\s+/), v = (s, L2) => s === 'auto' ? null : s.endsWith('%') ? parseFloat(s) / 100 * L2 : parseFloat(s); dw = v(p[0], w); dh = v(p[1] || 'auto', h); if (dw == null && dh == null) { dw = iw(im); dh = ih(im); } else if (dw == null) dw = dh * iw(im) / ih(im); else if (dh == null) dh = dw * ih(im) / iw(im); }
        const pv = (s, free) => s.endsWith('%') ? free * parseFloat(s) / 100 : parseFloat(s) || 0, dx = pv(ps[0] || '0%', w - dw), dy = pv(ps[1] || '50%', h - dh);
        if (/no-repeat/.test(rp)) c.drawImage(im, x + dx, y + dy, dw, dh);
        else { let sx0 = dx % dw; if (sx0 > 0) sx0 -= dw; let sy0 = dy % dh; if (sy0 > 0) sy0 -= dh; for (let yy = sy0; yy < h; yy += dh) for (let xx = sx0; xx < w; xx += dw) c.drawImage(im, x + xx, y + yy, dw, dh); }
      } else if (/linear-gradient/.test(l)) { c.fillStyle = linGrad(c, l, x, y, w, h); c.fillRect(x, y, w, h); }
      else if (/radial-gradient/.test(l)) radGrad(c, l, x, y, w, h);
    }
    c.restore();
  }
  async function paint(c, el, ox, oy, skip, ds) {
    if (skip.has(el)) return; const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return;
    if (cs.display === 'contents') { for (const n of el.childNodes) await node(c, n, ox, oy, skip, el, cs, ds); return; }
    const op = parseFloat(cs.opacity); if (op === 0) return;
    const r = el.getBoundingClientRect(), x = r.left - ox, y = r.top - oy, w = r.width, h = r.height, R = rad(cs, w, h);
    c.save(); if (op < 1) c.globalAlpha *= op;
    const d2 = dropOf(cs.filter) || ds;
    if (w > 0 && h > 0) {
      const bc = cs.backgroundColor, hasBg = alpha(bc) > 0, hasImg = cs.backgroundImage && cs.backgroundImage !== 'none', bs = shp(cs.boxShadow);
      if (bs && (hasBg || hasImg)) { c.save(); shadow(c, bs.c, bs.b, bs.x, bs.y); RR(c, x, y, w, h, R); c.fillStyle = hasBg ? bc : '#fff'; c.fill(); c.restore(); }
      if (hasBg) { RR(c, x, y, w, h, R); c.fillStyle = bc; c.fill(); }
      if (hasImg) await bgImg(c, cs, x, y, w, h, R);
      const bw = parseFloat(cs.borderTopWidth) || 0; if (bw > 0 && cs.borderTopStyle !== 'none' && alpha(cs.borderTopColor) > 0) { RR(c, x + bw / 2, y + bw / 2, w - bw, h - bw, R.map(v => Math.max(0, v - bw / 2))); c.lineWidth = bw; c.strokeStyle = cs.borderTopColor; c.stroke(); }
    }
    const tag = el.tagName.toLowerCase();
    if (tag === 'img') {
      const im = await load(el.currentSrc || el.src);
      if (im && w > 0 && h > 0) {
        let dw = w, dh = h; const of = cs.objectFit; if (of === 'contain' || of === 'scale-down' || of === 'cover') { const k = (of === 'cover' ? Math.max : Math.min)(w / iw(im), h / ih(im)); dw = iw(im) * k; dh = ih(im) * k; } else if (of === 'none') { dw = iw(im); dh = ih(im); }
        const op2 = (cs.objectPosition || '50% 50%').split(/\s+/).map(kw), pv = (s, free) => s.endsWith('%') ? free * parseFloat(s) / 100 : parseFloat(s) || 0;
        c.save(); if (R.some(v => v > 0)) { RR(c, x, y, w, h, R); c.clip(); } if (d2) shadow(c, d2.c, d2.b, d2.x, d2.y); c.drawImage(im, x + pv(op2[0] || '50%', w - dw), y + pv(op2[1] || '50%', h - dh), dw, dh); c.restore();
      }
      c.restore(); return;
    }
    if (tag === 'svg') {
      if (w > 0 && h > 0) {
        const cl = el.cloneNode(true); cl.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); cl.setAttribute('width', w); cl.setAttribute('height', h);
        const src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(cl).replace(/currentColor/g, cs.color));
        const im = await new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
        if (im) { if (d2) shadow(c, d2.c, d2.b, d2.x, d2.y); c.drawImage(im, x, y, w, h); }
      }
      c.restore(); return;
    }
    if (tag === 'canvas') { try { c.drawImage(el, x, y, w, h); } catch (e) { } c.restore(); return; }
    if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') { RR(c, x, y, w, h, R); c.clip(); }
    for (const n of el.childNodes) await node(c, n, ox, oy, skip, el, cs, d2);
    c.restore();
  }
  async function node(c, n, ox, oy, skip, par, pcs, ds) {
    if (n.nodeType === 1) { if (!/^(script|style|template|br)$/i.test(n.tagName)) await paint(c, n, ox, oy, skip, ds); return; }
    if (n.nodeType !== 3 || !n.nodeValue.trim()) return;
    const cs = pcs || getComputedStyle(par), sz = parseFloat(cs.fontSize) || 16, t = n.nodeValue;
    c.save(); c.font = `${cs.fontStyle} ${cs.fontWeight} ${sz}px ${cs.fontFamily}`; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    const fill = cs.webkitTextFillColor && alpha(cs.webkitTextFillColor) > 0 ? cs.webkitTextFillColor : cs.color; c.fillStyle = fill;
    const ts = shp(cs.textShadow); if (ts) shadow(c, ts.c, ts.b, ts.x, ts.y);
    const m = c.measureText('가Hg'), asc = m.fontBoundingBoxAscent || sz * .9, dsc = m.fontBoundingBoxDescent || sz * .25, rg = document.createRange();
    for (let i = 0; i < t.length;) {
      const cp = t.codePointAt(i), L = cp > 0xFFFF ? 2 : 1, ch = t.substr(i, L); let j = i + L;
      while (j < t.length && /[\uFE0F\u200D]/.test(t[j])) j++; // 이모지 결합 문자
      if (!/\s/.test(ch)) { rg.setStart(n, i); rg.setEnd(n, j); const rr = rg.getClientRects()[0] || rg.getBoundingClientRect(); if (rr && rr.width) c.fillText(t.slice(i, j), rr.left - ox, rr.top - oy + (rr.height - (asc + dsc)) / 2 + asc); }
      i = j;
    }
    c.restore();
  }
  async function snap(el, s, skip) {
    const r = el.getBoundingClientRect(), cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(r.width * s)); cv.height = Math.max(1, Math.ceil(r.height * s));
    const c = cv.getContext('2d'), sk0 = SK; SK = s; c.__sk = s; c.scale(s, s);
    try { await paint(c, el, r.left, r.top, skip || new Set()); } finally { SK = sk0; }
    return { cv, cw: r.width, ch: r.height };
  }
  async function snaps(D) {
    const key = D.kind + (ST.hide ? 'h' : ''); if (ST.snaps[key]) return ST.snaps[key];
    const m = document.getElementById(D.kind === 'gd' ? 'modal-gd' : 'modal-sd'), body = m && m.querySelector('.overflow-y-auto'); if (!body) return [];
    const els = [...body.children].filter(e => e.tagName === 'DIV' && getComputedStyle(e).display !== 'none' && e.offsetHeight > 0).slice(0, 2);
    const skip = new Set(); if (ST.hide) { const n = document.getElementById(D.kind === 'gd' ? 'gd-name' : 'sd-name'); if (n) skip.add(n); }
    const out = []; for (const e of els) out.push(await snap(e, 3, skip));
    return (ST.snaps[key] = out);
  }

  /* ================= 데이터 ================= */
  async function data(kind) {
    const gd = kind === 'gd', S = typeof S_ === 'function' ? S_() : null, I = S && S.enlist_date && S.discharge_date ? milInfo(S) : null;
    const t = id => { const e = document.getElementById(id); return e ? e.innerText.trim() : ''; }, f = d => `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
    const now = new Date(), T0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const td = I ? Math.round((I.dis - I.e) / 864e5) + 1 : 0, sd = I ? Math.min(td, Math.max(0, Math.round((T0 - I.e) / 864e5) + 1)) : 0;
    const pct = I ? Math.min(100, Math.max(0, (now - I.e) / (I.dis.getTime() + 864e5 - I.e.getTime()) * 100)) : 0;
    const P = gd ? (typeof G_ === 'function' ? G_() : null) : S, photo = !!(P && typeof safeImg === 'function' && safeImg(P.avatar));
    const hEl = document.getElementById(gd ? 'gd-hero' : 'sd-hero'), img = hEl && hEl.querySelector('img'); let im = img ? await load(img.currentSrc || img.src) : null; if (im && !photo) im = trim(im);
    const pn = id => { const v = parseFloat(t(id)); return isFinite(v) ? Math.max(0, Math.min(100, v)) : null; };
    const Y0 = new Date(now.getFullYear(), 0, 1), Y1 = new Date(now.getFullYear() + 1, 0, 1);
    const yearDays = I ? Math.max(0, Math.round((Math.min(T0, I.dis) - Math.max(Y0, I.e)) / 864e5) + 1) : 0;
    let hoL = t(gd ? 'gf-an-label' : 'bf-ho-label'), hoP = pn(gd ? 'gf-an-pct' : 'bf-ho-pct'), hoD = t(gd ? 'gf-an-dday' : 'bf-ho-dday');
    if (hoP == null) { hoL = `${now.getFullYear()}년`; hoP = (now - Y0) / (Y1 - Y0) * 100; hoD = `D-${Math.round((Y1 - T0) / 864e5) - 1}`; }
    return {
      kind, ok: !!I, pageBg: getComputedStyle(document.getElementById(gd ? 'modal-gd' : 'modal-sd')).backgroundColor,
      name: ST.hide ? '' : t(gd ? 'gd-name' : 'sd-name'), rankLine: (t(gd ? 'gd-rank' : 'sd-rank') || '').replace(/\s+/g, ' '),
      org: gd ? '곰신' : '대한민국 ' + (I ? I.b.k : '육군'), until: gd ? '곰신 탈출까지' : '전역까지', endWord: gd ? '곰신 탈출' : '전역', verb: gd ? '기다림' : '복무',
      dday: I ? (sd >= td ? '전역!' : `D-${td - sd}`) : '-', td, sd, pct, enl: I ? f(I.e) : '', dis: I ? f(I.dis) : '', e: I ? I.e : now, promos: I ? [I.d1, I.d2, I.d3].filter(Boolean) : [],
      prL: t(gd ? 'gf-lv-label' : 'bf-pr-label'), prD: t(gd ? 'gf-lv-dday' : 'bf-pr-dday'), prP: pn(gd ? 'gf-lv-pct' : 'bf-pr-pct') || 0, hoL, hoP, hoD,
      vac: t(gd ? 'gst-vac' : 'st-vac'), today: f(now), left: Math.max(0, td - sd), yearDays, grad: I ? I.grad : null, disD: I ? I.dis : null,
      hero: { im, photo },
    };
  }

  /* ================= 화면 ================= */
  function css() {
    if (document.getElementById('st-css')) return; const s = document.createElement('style'); s.id = 'st-css'; s.textContent = `
.st-ov{position:fixed;inset:0;z-index:95;background:#0E120D;color:#fff;display:flex;flex-direction:column;opacity:0;transition:opacity .25s}.st-ov.in{opacity:1}
.st-hd{display:flex;align-items:center;gap:10px;padding:max(14px,env(safe-area-inset-top)) 16px 6px}.st-hd b{font-size:16px;font-weight:800;flex:1}
.st-x{width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.1);border:0;color:#fff;font-size:22px;font-weight:700;line-height:1}
.st-mid{flex:1;min-height:0;position:relative;display:flex}
.st-stage{flex:1;min-width:0;min-height:0;display:flex;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;scrollbar-width:none}
.st-qp{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);display:flex;align-items:center;gap:7px;height:40px;max-width:84%;padding:0 16px;border-radius:20px;border:1px solid rgba(255,255,255,.18);background:rgba(18,20,18,.72);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);color:#fff;font-size:13px;font-weight:700;box-shadow:0 8px 24px rgba(0,0,0,.35);white-space:nowrap}
.st-qp[hidden]{display:none}.st-qp span{overflow:hidden;text-overflow:ellipsis}.st-qp em{font-style:normal;font-size:11px;font-weight:800;background:rgba(255,255,255,.18);border-radius:9px;padding:2px 7px}
.st-dim{position:absolute;inset:0;background:rgba(0,0,0,.5);opacity:0;pointer-events:none;transition:opacity .2s;z-index:5}.st-dim.in{opacity:1;pointer-events:auto}
.st-sh{position:absolute;left:0;right:0;bottom:0;max-height:74%;display:flex;flex-direction:column;background:#1A1D19;border-radius:22px 22px 0 0;transform:translateY(102%);transition:transform .28s cubic-bezier(.2,.8,.2,1);z-index:6;padding-bottom:env(safe-area-inset-bottom)}.st-sh.in{transform:none}
.st-shh{display:flex;align-items:center;gap:8px;padding:16px 18px 10px}.st-shh b{font-size:16px;font-weight:800;flex:1}.st-shh span{font-size:12px;color:rgba(255,255,255,.5)}.st-shx{background:none;border:0;color:#fff;font-size:14px;font-weight:700;padding:6px}
.st-shl{overflow-y:auto;padding:4px 12px 16px;-webkit-overflow-scrolling:touch}
.st-qi{display:block;width:100%;text-align:left;background:rgba(255,255,255,.06);border:1.5px solid transparent;border-radius:16px;padding:12px 14px;margin-bottom:8px;color:#fff}.st-qi.on{border-color:#fff;background:rgba(255,255,255,.12)}
.st-qi small{display:block;font-size:11.5px;color:rgba(255,255,255,.55);font-weight:600}.st-qi b{display:block;font-size:14.5px;font-weight:800;margin-top:3px;line-height:1.35}.st-qi span{display:block;font-size:12.5px;color:rgba(255,255,255,.62);margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.st-stage::-webkit-scrollbar{display:none}
.st-sl{flex:0 0 100%;scroll-snap-align:center;display:flex;align-items:center;justify-content:center;padding:8px 0;position:relative}
.st-sl canvas{max-height:100%;max-width:82vw;width:auto;height:auto;border-radius:18px;box-shadow:0 14px 40px rgba(0,0,0,.5);background:#1A1F18}
.st-sl i{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:13px;color:rgba(255,255,255,.5)}
.st-gp{display:flex;justify-content:center;gap:22px;padding:10px 16px 0}.st-gp button{position:relative;background:none;border:0;padding:4px 2px 8px;color:rgba(255,255,255,.42);font-size:13.5px;font-weight:800;letter-spacing:-.2px}.st-gp button.on{color:#fff}.st-gp button.on::after{content:'';position:absolute;left:50%;bottom:0;width:5px;height:5px;margin-left:-2.5px;border-radius:50%;background:#fff}
.st-ch{display:flex;gap:8px;overflow-x:auto;padding:8px 16px 2px;scrollbar-width:none}.st-ch::-webkit-scrollbar{display:none}
.st-ch button{flex:none;height:36px;padding:0 15px;border-radius:18px;border:0;background:rgba(255,255,255,.1);color:rgba(255,255,255,.78);font-size:13.5px;font-weight:700}.st-ch button.on{background:#fff;color:#111}
.st-op{display:flex;align-items:center;justify-content:space-between;padding:12px 20px 0;font-size:13px;font-weight:600;color:rgba(255,255,255,.72)}
.st-sw{position:relative;width:46px;height:28px;border-radius:14px;background:rgba(255,255,255,.2);border:0;transition:background .2s}.st-sw::after{content:'';position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:transform .2s}.st-sw.on{background:#4CAF50}.st-sw.on::after{transform:translateX(18px)}
.st-bt{display:grid;grid-template-columns:1fr 1.7fr;gap:8px;padding:12px 16px 6px}
.st-bt button{height:54px;border-radius:16px;border:0;font-size:15.5px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:8px;color:#fff;transition:opacity .2s,transform .1s}.st-bt button:active{transform:scale(.97)}
.st-sv{background:rgba(255,255,255,.12)}.st-go{background:var(--mil-green,#6B7B5C)}.st-ov.gd .st-go{background:linear-gradient(135deg,#F4A0B9,#E8788F)}.st-bt button[disabled]{opacity:.45}
.st-tip{text-align:center;font-size:11.5px;color:rgba(255,255,255,.45);padding:0 16px calc(env(safe-area-inset-bottom) + 12px)}`; document.head.appendChild(s);
  }
  const IC_SAVE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0-4.5-4.5M12 15l4.5-4.5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>';
  const IC_SHARE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7.5 7.5 4.5-4.5 4.5 4.5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
  function ui() {
    css(); let ov = document.getElementById('st-ov'); if (ov) return ov;
    ov = document.createElement('div'); ov.id = 'st-ov'; ov.className = 'st-ov';
    ov.innerHTML = `<div class="st-hd"><button class="st-x" aria-label="닫기">‹</button><b>공유하기</b></div><div class="st-mid"><div class="st-stage"></div><button class="st-qp" hidden></button></div><div class="st-gp"></div><div class="st-ch"></div>
      <div class="st-op"><span>이름 넣기</span><button class="st-sw on" aria-label="이름 넣기"></button></div>
      <div class="st-bt"><button class="st-sv" disabled>${IC_SAVE}사진 저장</button><button class="st-go" disabled>${IC_SHARE}공유하기</button></div>
      <div class="st-tip">공유하기 → Instagram → 스토리를 고르면 스토리에 바로 올라가요</div>
      <div class="st-dim"></div><div class="st-sh"><div class="st-shh"><b>질문 고르기</b><span></span><button class="st-shx">닫기</button></div><div class="st-shl"></div></div>`;
    document.body.appendChild(ov);
    ov.querySelector('.st-x').onclick = close;
    const stg = ov.querySelector('.st-stage'); let tmr; stg.addEventListener('scroll', () => { clearTimeout(tmr); tmr = setTimeout(() => { const i = Math.round(stg.scrollLeft / Math.max(1, stg.clientWidth)); if (i !== ST.idx) pick(i, false); }, 90); }, { passive: true });
    ov.querySelector('.st-sw').onclick = e => { ST.hide = !ST.hide; e.currentTarget.classList.toggle('on', !ST.hide); refresh(); };
    ov.querySelector('.st-go').onclick = () => share(false); ov.querySelector('.st-sv').onclick = () => share(true);
    ov.querySelector('.st-qp').onclick = qaOpen; ov.querySelector('.st-dim').onclick = qaClose; ov.querySelector('.st-shx').onclick = qaClose;
    return ov;
  }
  function close() { const ov = document.getElementById('st-ov'); if (!ov) return; ov.classList.remove('in'); setTimeout(() => ov.remove(), 250); ST.job++; ST.pjob++; ST.file = null; freeGC(); }
  function freeGC() { Object.values(ST.gc || {}).forEach(g => { freeCv(g.wp); freeCv(g.blur); }); ST.gc = {}; }
  /* 질문 고르기 */
  function qaSync() {
    const ov = document.getElementById('st-ov'); if (!ov) return; const b = ov.querySelector('.st-qp'), cur = ST.list[ST.idx];
    if (!cur || !cur.qa) { b.hidden = true; return; } b.hidden = false;
    const IC = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/></svg>';
    b.innerHTML = QA.list.length ? `${IC}<span>질문 고르기</span><em>${QA.list.length}</em>` : `${IC}<span>아직 답한 질문이 없어요</span>`;
  }
  function qaOpen() {
    const ov = document.getElementById('st-ov'); if (!ov) return;
    if (!QA.list.length) { if (typeof zpToast === 'function') zpToast('Q&A → 군생활 일기에서 답을 남기면 골라서 공유할 수 있어요'); return; }
    const e = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
    ov.querySelector('.st-shh span').textContent = `답한 질문 ${QA.list.length}개`;
    const L = ov.querySelector('.st-shl'); L.innerHTML = QA.list.map((x, i) => `<button class="st-qi${i === QA.idx ? ' on' : ''}" data-i="${i}"><small>Day ${x.day} · ${x.date.getMonth() + 1}월 ${x.date.getDate()}일${x.per ? ' · ' + e(x.per) : ''}</small><b>${e(x.q)}</b><span>${e(x.a.replace(/\s+/g, ' '))}</span></button>`).join('');
    L.querySelectorAll('.st-qi').forEach(b => b.onclick = () => qaPick(+b.dataset.i));
    ov.querySelector('.st-dim').classList.add('in'); ov.querySelector('.st-sh').classList.add('in');
    const on = L.querySelector('.on'); if (on) setTimeout(() => on.scrollIntoView({ block: 'nearest' }), 60);
  }
  function qaClose() { const ov = document.getElementById('st-ov'); if (!ov) return; ov.querySelector('.st-dim').classList.remove('in'); ov.querySelector('.st-sh').classList.remove('in'); }
  async function qaPick(i) {
    QA.idx = i; qaClose(); const ov = document.getElementById('st-ov'); if (!ov) return; const cvs = ov.querySelectorAll('.st-sl canvas');
    const cur = ST.list[ST.idx]; if (cur && cur.qa) prepare();
    for (let n = 0; n < ST.list.length; n++) if (ST.list[n].qa) await render(cvs[n], n, .5);
  }
  async function render(cv, k, s) {
    const c = cv.getContext('2d'), sk0 = SK; SK = s; c.__sk = s; c.setTransform(s, 0, 0, s, 0, 0); c.clearRect(0, 0, W, H);
    try { await ST.list[k].f(c, ST.D); } catch (e) { console.warn('[story]', e); c.fillStyle = '#222'; c.fillRect(0, 0, W, H); } finally { SK = sk0; }
  }
  async function previews() {
    const ov = document.getElementById('st-ov'), cvs = ov.querySelectorAll('.st-sl canvas'), job = ++ST.pjob;
    const order = ST.list.map((_, i) => i).sort((a, b) => Math.abs(a - ST.idx) - Math.abs(b - ST.idx) || a - b);
    for (const i of order) { if (job !== ST.pjob) return; await render(cvs[i], i, .5); const ld = cvs[i].parentNode.querySelector('i'); if (ld) ld.remove(); }
  }
  async function prepare() {
    const job = ++ST.job, ov = document.getElementById('st-ov'); ST.file = null; ov.querySelectorAll('.st-bt button').forEach(b => b.disabled = true);
    const cur = ST.list[ST.idx]; if (cur && cur.qa && !QA.list.length) return;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; await render(cv, ST.idx, 1); if (job !== ST.job) return;
    const blob = await new Promise(res => { try { cv.toBlob(res, 'image/png'); } catch (e) { res(null); } }); if (job !== ST.job) return;
    if (!blob) { if (typeof zpToast === 'function') zpToast('이미지를 만들지 못했어요'); return; }
    ST.file = new File([blob], `zzamtiger-${ST.list[ST.idx].k}.png`, { type: 'image/png' });
    ov.querySelectorAll('.st-bt button').forEach(b => b.disabled = false);
  }
  function pick(i, scroll) {
    const ov = document.getElementById('st-ov'); if (!ov) return; ST.idx = Math.max(0, Math.min(ST.list.length - 1, i));
    ov.querySelectorAll('.st-ch button').forEach((b, n) => b.classList.toggle('on', n === ST.idx));
    const g = ST.list[ST.idx] && ST.list[ST.idx].g; ov.querySelectorAll('.st-gp button').forEach(b => b.classList.toggle('on', b.dataset.g === g)); qaSync();
    const cb = ov.querySelectorAll('.st-ch button')[ST.idx]; if (cb) cb.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    if (scroll) { const stg = ov.querySelector('.st-stage'); stg.scrollTo({ left: ST.idx * stg.clientWidth, behavior: 'smooth' }); }
    prepare();
  }
  async function refresh() { ST.snaps = {}; ST.D = await data(ST.kind); previews(); prepare(); }
  async function share(save) {
    const f = ST.file; if (!f) return;
    const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if ((!save || ios) && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    const u = URL.createObjectURL(f), a = document.createElement('a'); a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000);
    if (typeof zpToast === 'function') zpToast('사진을 저장했어요');
  }
  window.openStory = async function (kind) {
    ST.kind = kind === 'gd' ? 'gd' : 'sd'; ST.idx = 0; ST.snaps = {};
    const ov = ui(); ov.classList.toggle('gd', ST.kind === 'gd'); requestAnimationFrame(() => ov.classList.add('in')); webFonts();
    ov.querySelector('.st-sw').classList.toggle('on', !ST.hide);
    try { await Promise.all(['900', '800', '700', '600'].map(w => document.fonts && document.fonts.load(`${w} 40px Pretendard`))); } catch (e) { }
    const [D0] = await Promise.all([data(ST.kind), ST.kind === 'sd' ? loadQA() : (QA.list = [], QA.ok = false)]); ST.D = D0;
    ST.list = ST.D.ok ? CONCEPTS.filter(x => !x.qa || (ST.kind === 'sd' && QA.ok)) : CONCEPTS.slice(0, 1);
    ov.querySelector('.st-stage').innerHTML = ST.list.map(() => `<div class="st-sl"><canvas width="${W / 2}" height="${H / 2}"></canvas><i>만드는 중…</i></div>`).join('');
    ov.querySelector('.st-ch').innerHTML = ST.list.map((x, i) => `<button class="${i === ST.idx ? 'on' : ''}">${x.n(ST.D)}</button>`).join('');
    ov.querySelectorAll('.st-ch button').forEach((b, i) => b.onclick = () => pick(i, true));
    const gs = [...new Set(ST.list.map(x => x.g))], gp = ov.querySelector('.st-gp'); gp.style.display = gs.length > 1 ? '' : 'none';
    gp.innerHTML = gs.map(g => `<button data-g="${g}" class="${g === ST.list[ST.idx].g ? 'on' : ''}">${g}</button>`).join('');
    gp.querySelectorAll('button').forEach(b => b.onclick = () => pick(ST.list.findIndex(x => x.g === b.dataset.g), true));
    qaSync();
    previews(); prepare();
  };
  window.storyCloseIfOpen = close;
})();
