/* =====================================================================
   daily.js — 일상 공유
   · 1시간마다 사진 · 움짤 · 글을 올리면 연인과 고른 친구의 홈 프로필에 그 시간의 일상이 보여요
   · 홈 프로필에 보이는 방식 : 반으로 접기 / 전체 / 위아래로 넘기기 (연인 · 친구 따로, 설정 → 일상 공유)
   · 프로필 왼쪽 위 픽토그램 : 커플 ↔ 친구 ↔ 그룹
   · 그룹 : 친구 여러 명을 초대해 서로의 일상을 같이 봐요. 홈에서는 사람 수만큼 똑같이 나눠진 그룹 프로필, 누르면 전체화면
   · 그 시간에 안 올렸으면 빈 화면에 시간만 보여요 (반쪽 · 전체 · 넘기기 · 전체화면 모두). 공유를 켰으면 내 프로필도 같아요
   · 올리기 : 내 빈 화면의 '눌러서 올리기', 이미 올린 시간에는 프로필 사진 옆 +
   · 누르면 전체화면 : 나 + 그룹 사람들의 일상을 1시간 단위로 같이 보기
     연인 : 두 칸, 시간마다 색이 바뀌는 무광 파스텔. 같은 시간에 둘 다 올리면 하트
     친구 : 사람마다 자기 색, 가로로 긴 칸. 캐릭터가 아무 데서나 튀어나오고, 날짜 옆 점은 이 시간 출석
   · 하루 브이로그 : 인원수만큼 똑같은 크기로 나눠 화면을 꽉 채운 영상 (vlog)
   · 앱 접근권한 안내 화면도 여기에 있어요
   · 서버 : schema_plus45.sql, 그룹은 schema_plus46.sql · 카메라/저장은 memory.js 를 같이 써요
   ===================================================================== */
(function () {
  'use strict';
  const Z = window.ZTM; if (!Z) return;
  const { IC, svg, E, FF, KO, ymdL, pdL, hm, sleep, toast, alertX, errHTML, ME, PT, who, vacOn, onBase } = Z;
  const $ = id => document.getElementById(id);
  const D = window.ZTD = { ok: false, tried: false, uid: null, set: { couple: false, friends: false }, inc: [], from: [], partner: false, rows: {}, mode: 'c', v: 0, groups: [], people: {}, gv: null, _gv: null };
  const LG = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, LSet = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } };
  const T = () => ymdL(new Date()), HH = () => new Date().getHours(), calm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const FL = () => { try { return (typeof friends !== 'undefined' && Array.isArray(friends) ? friends : []).filter(x => x.direction === 'friend'); } catch (e) { return []; } };
  const VIEWS = { half: '반으로 접기', full: '전체 화면', flip: '위아래로 넘기기' }, viewOf = g => { const v = LG('zt_dy_view:' + (g === 'c' ? 'c' : 'f')); return VIEWS[v] ? v : 'half'; };

  /* ================= 서버 ================= */
  function take(d) { D.ok = true; D.set = { couple: !!d.couple, friends: !!d.friends }; D.inc = d.inc || []; D.partner = !!d.partner; D.from = d.from || []; D.v = d.v || 45; D._gv = d.gv || null; }
  async function boot() {
    const r = await sb.rpc('daily_boot'); if (r.error) { if (/PGRST202|42883|could not find|does not exist/i.test(`${r.error.code} ${r.error.message}`)) { D.ok = false; D.tried = true; } return; }
    if (r.data && r.data.v >= 45) { take(r.data); if (D.v >= 46) { listenG(); if (D._gv !== D.gv) await loadG(); } } D.tried = true;
  }
  async function loadDay(day) {
    const t0 = performance.now(), { data, error } = await sb.from('memories').select('id,user_id,day,taken_at,caption,path,thumb,clip,txt,bg,to_couple,to_friends,kind' + (D.v >= 46 ? ',to_groups' : '')).eq('day', day).order('taken_at', { ascending: true }).limit(1000);
    if (error) throw error; D.rows[day] = data || []; if (day === T()) D.at = t0; return D.rows[day];
  }
  async function save(u) {
    const s = Object.assign({}, D.set, u), r = await sb.rpc('daily_save', { p_couple: !!s.couple, p_friends: !!s.friends, p_inc: u.inc || null }); if (r.error) throw r.error; take(r.data); Z.refreshHome(); return true;
  }
  let busy = null, again = 0;
  function refresh(full) {
    if (busy) { again = Math.max(again, full ? 2 : 1); return busy; }
    return (busy = (async () => {
      try { if (full || !D.ok) await boot(); if (D.ok && (D.on() || D.partner || D.from.length || joined().length || D.rows[T()] || vacOn(T()))) await loadDay(T()); } catch (e) { console.warn('daily', e); }
    })().finally(() => { busy = null; Z.refreshHome(); if (D.onData) D.onData(); setTimeout(askInv, 700); if (again) { const f = again > 1; again = 0; refresh(f); } }));
  }
  let pt = 0; window.dailyPing = () => { clearTimeout(pt); pt = setTimeout(() => { if (D.uid) refresh(false); }, 300); };   // 새 일상이 올라왔다는 신호(실시간)
  let lastH = -1, lastR = 0, timed = false;
  function timers() {
    if (timed) return; timed = true; lastH = HH();
    setInterval(() => { if (document.hidden || !D.uid) return; askInv(); if (HH() !== lastH) { lastH = HH(); Z.refreshHome(); if (D.onHour) D.onHour(); if (D.ok) refresh(false); } else if (Date.now() - lastR > 180e3) { lastR = Date.now(); refresh(true); } }, 10000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && D.uid) { lastR = Date.now(); refresh(true); if (mode() === 'f') freshF(); } });
  }

  /* ---------- 그룹 (서버 : daily_group_*) ---------- */
  const isG = g => !!g && g !== 'c' && g !== 'f', GR = id => D.groups.find(g => g.id === id) || null, joined = () => D.groups.filter(g => g.status === 'joined'), invites = () => D.groups.filter(g => g.status === 'invited');
  D.groupsOn = joined;
  const person = uid => { const m = ME(), p = PT(); if (m && m.id === uid) return m; if (p && p.id === uid) return p; const f = FL().find(x => x.uid === uid), q = D.people[uid]; return f || (q ? Object.assign({ uid }, q) : null); };   // 친구가 아닌 그룹 사람은 이름 · 사진만 알아요
  const inGroup = (g, st) => (g ? g.members : []).filter(x => x.status === (st || 'joined')).map(x => person(x.uid)).filter(Boolean);
  function takeG(x) { D.groups = (x && x.groups) || []; D.people = (x && x.people) || {}; Z.refreshHome(); if (D.onData) D.onData(); gHook.forEach(f => f()); }
  async function loadG() { const want = D._gv, r = await sb.rpc('daily_group_list'); if (r.error) { console.warn('group', r.error); return; } takeG(r.data); D.gv = want; }
  async function callG(fn, a) { const r = await sb.rpc(fn, a); if (r.error) throw r.error; takeG(r.data); refresh(true); return r.data; }
  const gHook = new Set(), GE = { GROUP_FULL: '한 그룹에는 12명까지 들어올 수 있어요.', GROUP_MAX: '그룹은 10개까지 들어갈 수 있어요.<br>안 쓰는 그룹에서 나간 뒤 다시 해 주세요.', GROUP_GONE: '이 그룹은 없어졌거나 초대가 취소됐어요.', GROUP_OWNER: '그룹을 만든 사람만 할 수 있어요.', GROUP_NAME: '그룹 이름을 적어주세요.' };
  function gErr(e) { const k = Object.keys(GE).find(x => String((e && e.message) || e).includes(x)); alertX('그룹', k ? GE[k] : errHTML(e)); if (k) loadG(); }
  /* 초대 · 수락을 상대 화면에도 바로 알려요 (안 닿아도 3분 안에, 또는 앱을 다시 열 때 보여요) */
  let gCh = null, gT = 0, gAt = 0; function listenG() { const m = ME(); if (gCh === (m && m.id) || !m) return; gCh = m.id; try { sb.channel('zt-grp-' + m.id).on('broadcast', { event: 'g' }, () => { clearTimeout(gT); gT = setTimeout(() => { gAt = Date.now(); if (D.uid) refresh(true); }, Math.max(350, 4000 - (Date.now() - gAt))); }).subscribe(); } catch (e) { } }
  function pingG(uids) { const m = ME(); [...new Set(uids)].filter(u => m && u !== m.id).slice(0, 12).forEach(u => { try { const c = sb.channel('zt-grp-' + u), end = () => { try { sb.removeChannel(c); } catch (e) { } }; Promise.resolve(c.send({ type: 'broadcast', event: 'g', payload: {} })).then(end, end); } catch (e) { } }); }
  const mates = g => (g ? g.members : []).map(x => x.uid);

  /* ---------- 누가 · 언제 ---------- */
  const rowsOf = (uid, day, h, g) => (D.rows[day] || []).filter(x => x.user_id === uid && (h == null || new Date(x.taken_at).getHours() === h) && (!g || g === 'g' ? true : g === 'c' ? x.to_couple !== false : g === 'f' ? !!x.to_friends : (x.to_groups || []).includes(g)));
  const shares = (uid, g) => { const p = PT(); return g === 'c' ? !!(p && p.id === uid && D.partner) : isG(g) ? true : D.from.includes(uid); };
  D.nFriends = () => FL().length;
  D.on = () => !!((D.set.couple && PT()) || (D.set.friends && D.inc.length) || joined().length);
  D.postedNow = () => { const m = ME(); return !!m && rowsOf(m.id, T(), HH()).length > 0; };
  D.invite = () => { const m = ME(); return !!(D.ok && m && !D.on() && (PT() || FL().length) && !LG('zt_dy_hide:' + m.id)); };
  D.dismiss = () => { const m = ME(); if (m) LSet('zt_dy_hide:' + m.id, '1'); toast('설정 → 일상 공유에서 언제든 켤 수 있어요'); };
  const hasF = () => D.ok && FL().length > 0 && (D.set.friends || D.from.length > 0);
  const hasG = () => D.ok && D.v >= 46 && (D.groups.length > 0 || (FL().length > 0 && (D.on() || hasF())));
  const modes = () => [PT() && 'c', hasF() && 'f', hasG() && 'g'].filter(Boolean), mode = () => { const L = modes(); return L.includes(D.mode) ? D.mode : L[0] || 'c'; };
  const aud = () => { const g = mode(); return g !== 'g' ? g : joined().length ? joined()[0].id : PT() ? 'c' : hasF() ? 'f' : 'c'; };   // 전체화면을 그냥 열었을 때
  /* 올릴 때 처음 켜져 있는 그룹 : 지난번에 끈 그룹만 빼고 모두 (id 는 지금 보고 있던 그룹) */
  const gOffKey = () => 'zt_dy_goff:' + (ME() || {}).id;
  D.gDef = id => { let off = []; try { off = JSON.parse(LG(gOffKey()) || '[]'); } catch (e) { } return joined().map(g => g.id).filter(x => x === id || !off.includes(x)); };
  /* memory.js 가 저장 · 삭제 · 공개범위 변경 뒤에 알려줘요 */
  const order = L => L.sort((a, b) => (a.taken_at < b.taken_at ? -1 : 1));
  D.added = x => { order((D.rows[x.day] = D.rows[x.day] || [])).push(x); order(D.rows[x.day]); if (D.onData) D.onData(); };
  D.gone = id => { Object.keys(D.rows).forEach(k => { D.rows[k] = D.rows[k].filter(x => x.id !== id); }); if (D.onData) D.onData(); };
  D.changed = (id, u) => { Object.values(D.rows).forEach(L => L.forEach(x => { if (x.id === id) Object.assign(x, u); })); if (D.onData) D.onData(); };
  D.posted = (vis, v) => { if (D.v >= 46 && joined().length) LSet(gOffKey(), JSON.stringify(joined().map(g => g.id).filter(x => !(vis.g || []).includes(x)))); if (!v && vis.c && PT() && !D.set.couple) save({ couple: true }).catch(() => { }); };

  /* ================= 우리 이모티콘 (직접 그린 그림) : 쿨쿨 / 열심히 ================= */
  function emo(kind, st) {
    const O = '#22262B', W = 3, sleep = st === 'z', girl = kind === 'bear' || kind === 'cat', cap = girl ? '#F4A0B9' : '#6B7B5C';
    const S = `fill="none" stroke="${O}" stroke-width="${W}" stroke-linecap="round" stroke-linejoin="round"`, F = c => `fill="${c}" stroke="${O}" stroke-width="${W}" stroke-linejoin="round"`;
    const skin = { tiger: '#FFFFFF', gamja: '#ECCB86', bear: '#B98159', cat: '#4D4C55' }[kind];
    const ears = {
      tiger: `<circle cx="37" cy="36" r="9.5" ${F(skin)}/><circle cx="83" cy="36" r="9.5" ${F(skin)}/><circle cx="37" cy="37" r="4.4" fill="#D7DBE0"/><circle cx="83" cy="37" r="4.4" fill="#D7DBE0"/>`,
      gamja: '',
      bear: `<circle cx="37" cy="36" r="10" ${F(skin)}/><circle cx="83" cy="36" r="10" ${F(skin)}/><circle cx="37" cy="37" r="4.8" fill="#EBBE9C"/><circle cx="83" cy="37" r="4.8" fill="#EBBE9C"/>`,
      cat: `<path d="M33 48 31 23q0-3 3-1.4L52 33z" ${F(skin)}/><path d="M87 48l2-25q0-3-3-1.4L68 33z" ${F(skin)}/><path d="m36 39-1-10 8 5z" fill="#F2A0AE"/><path d="m84 39 1-10-8 5z" fill="#F2A0AE"/>`
    }[kind];
    const head = kind === 'gamja' ? `<path d="M60 27c18 0 31 13 31 32 0 20-13 32-31 32S29 79 29 59c0-19 13-32 31-32z" ${F(skin)}/>` : `<path d="M60 29c19 0 33 12 33 31 0 18-14 30-33 30S27 78 27 60c0-19 14-31 33-31z" ${F(skin)}/>`;
    const mark = {
      tiger: `<g ${S} stroke-width="3.6"><path d="M29.5 59h7M30.5 67.5l6.5-1.2M90.5 59h-7M89.5 67.5l-6.5-1.2"/></g>`,
      gamja: `<g fill="#CFA45A"><ellipse cx="38" cy="50" rx="2.4" ry="1.8"/><ellipse cx="82" cy="73" rx="2.8" ry="2"/><ellipse cx="44" cy="80" rx="1.9" ry="1.5"/><ellipse cx="77" cy="45" rx="1.8" ry="1.4"/></g>`,
      bear: `<ellipse cx="60" cy="71" rx="13" ry="9.6" fill="#F3D9C0"/>`,
      cat: `<path d="M60 31c3.4 8 5 15 8.6 21 5 7 13.4 8 18.4 12.4C84 80 74 88.4 60 88.4S36 80 33 64.4C38 60 46.4 59 51.4 52 55 46 56.6 39 60 31z" fill="#FFF7EE"/>`
    }[kind];
    const ey = kind === 'cat' ? '#22262B' : O, eyes = sleep ? `<g fill="none" stroke="${ey}" stroke-width="3.3" stroke-linecap="round"><path d="M42.5 61.5q5 5.4 10 0M67.5 61.5q5 5.4 10 0"/></g>`
      : `<g fill="${ey}"><ellipse cx="47.5" cy="60" rx="3.5" ry="4.3"/><ellipse cx="72.5" cy="60" rx="3.5" ry="4.3"/></g><g fill="#fff"><circle cx="48.8" cy="58.4" r="1.2"/><circle cx="73.8" cy="58.4" r="1.2"/></g><g fill="none" stroke="${ey}" stroke-width="2.6" stroke-linecap="round"><path d="M43 52.6l6.2 .7M77 52.6l-6.2 .7"/></g>`;
    const nose = kind === 'gamja' ? '' : `<path d="M56.2 66.4h7.6q1.3 0 .6 1.2l-3.2 3q-1.2 1-2.4 0l-3.2-3q-.7-1.2.6-1.2z" fill="${kind === 'cat' ? '#F08FA2' : O}"/>`;
    const mouth = sleep ? (kind === 'gamja' ? `<ellipse cx="60" cy="72" rx="3" ry="3.6" fill="${O}"/>` : `<ellipse cx="60" cy="77" rx="3" ry="3.4" fill="${O}"/>`)
      : kind === 'gamja' ? `<path d="M53.5 69.5q6.5 8 13 0z" fill="${O}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>` : `<path d="M54 73.4q6 7.4 12 0z" fill="${O}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>`;
    const cheek = `<g fill="#F58FA6" opacity="${kind === 'tiger' ? .5 : .62}"><ellipse cx="39.5" cy="69.5" rx="4.8" ry="3"/><ellipse cx="80.5" cy="69.5" rx="4.8" ry="3"/></g>`;
    if (sleep) {
      const night = `<path d="M29.5 49C31 32 44 21 61 21c13 0 23 5 31.5 14 6 6.4 12 11 16.6 13.6-6 2.6-13.6 1.2-19.4-3.4-1 1.6-1 2.4-.6 4.4-18-8.4-41-8.8-59.6-.6z" ${F(cap)}/><path d="M27.6 53.5c-2-4 .2-7.6 4-9C49 38 72 38 88.6 44.6c3.8 1.5 5.8 5 3.8 9-19.6-9-45.2-9-64.8-.1z" ${F('#FFFFFF')}/><circle cx="109.5" cy="49.5" r="6" ${F('#FFFFFF')}/>`;
      const z = (x, y, s, c) => `<path class="z" d="M${x} ${y}h${s}l-${s} ${s * 1.06}h${s}" fill="none" stroke="#FFFFFF" stroke-width="${s * .62}" stroke-linecap="round" stroke-linejoin="round"/><path class="z" d="M${x} ${y}h${s}l-${s} ${s * 1.06}h${s}" fill="none" stroke="${c}" stroke-width="${s * .3}" stroke-linecap="round" stroke-linejoin="round"/>`;
      return `<svg viewBox="0 0 132 120" class="emo z" aria-hidden="true"><rect x="8" y="60" width="104" height="42" rx="19" ${F('#EEF2FA')}/><g class="hd">${ears}${head}${mark}${cheek}${eyes}${nose}${mouth}${night}</g><g class="bb"><circle cx="68.5" cy="${kind === 'gamja' ? 69 : 74}" r="6" fill="rgba(190,222,255,.75)" stroke="#8DB8EA" stroke-width="1.8"/></g><path d="M4 95c10-7 24-8 34-3.5 9 4 16 4 24 0 9-4.5 20-4.5 28-.5 9 4.5 18 3 26-1v23a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" ${F(cap)}/><path d="M4 95c10-7 24-8 34-3.5 9 4 16 4 24 0 9-4.5 20-4.5 28-.5 9 4.5 18 3 26-1v8c-8 4-17 5.5-26 1-8-4-19-4-28 .5-8 4-15 4-24 0-10-4.5-24-3.5-34 3.5z" ${F('#FFFFFF')}/><g class="zs">${z(94, 26, 8, '#5F7FE0')}${z(106, 11, 11.5, '#5F7FE0')}${z(90, 7, 5.5, '#5F7FE0')}</g></svg>`;
    }
    const bc = girl ? '#EE7E9B' : '#7C8C6B', sc = girl ? '#F9BECD' : '#6B7B5C';
    const band = `<path d="M91 45.5l12.5-7.5M91 47l14.5 3" ${S} stroke-width="8.6"/><path d="M91 45.5l12.5-7.5M91 47l14.5 3" fill="none" stroke="${bc}" stroke-width="3.2" stroke-linecap="round"/><path d="M28.6 52C31 45 35 40.5 40 37.5c12-5.5 28-5.5 40 0 5 3 9 7.5 11.4 14.5-19-7.6-44-7.6-62.8 0z" ${F(bc)}/><path d="M38 43.8c13-5.8 31-5.8 44 0" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.2" stroke-linecap="round"/>`;
    const arm = (a, b, x, y, f) => `<g class="fs${f}"><path d="M${a} ${b}Q${f === 1 ? x - 1 : x + 1} ${b - 1} ${x} ${y}" fill="none" stroke="${O}" stroke-width="16" stroke-linecap="round"/><path d="M${a} ${b}Q${f === 1 ? x - 1 : x + 1} ${b - 1} ${x} ${y}" fill="none" stroke="${sc}" stroke-width="10" stroke-linecap="round"/><circle cx="${x}" cy="${y - 5}" r="8.8" ${F(kind === 'cat' ? '#FFF7EE' : skin)}/><path d="M${x - 3} ${y - 9.5}v4M${x + 2} ${y - 9.5}v4" ${S} stroke-width="2.2"/></g>`;
    return `<svg viewBox="0 0 132 120" class="emo d" aria-hidden="true"><path d="M34 120c0-22 10-34 26-34s26 12 26 34z" ${F(sc)}/>${arm(40, 111, 20, 92, 1)}${arm(80, 111, 100, 92, 2)}<g class="hd">${ears}${head}${mark}${cheek}${eyes}${nose}${mouth}${band}</g><g class="sp" fill="none" stroke="#F2B53C" stroke-width="3.4" stroke-linecap="round"><path d="M15 42l-7-3.5M18 29l-5-6.5M108 24l4.5-6.5M116 68l7.5 .8"/></g><g class="sw" fill="#8FC4F5" stroke="#5E9FE0" stroke-width="1.6"><path d="M19 57c2.6 3.4 3.8 5.2 3.8 7a3.8 3.8 0 0 1-7.6 0c0-1.8 1.2-3.6 3.8-7z"/></g></svg>`;
  }
  const kindEmo = P => P.gender === 'F' ? (P.gf_theme === 'cat' ? 'cat' : 'bear') : P.bf_theme === 'gamja' ? 'gamja' : 'tiger';
  /* 안 올린 시간 : 빈 화면에 시간만 (내 것이면 아래에 올리기 버튼) */
  const blank = (h, add) => `<div class="dy-no"><b>${String(h).padStart(2, '0')}:00</b>${add ? '<button type="button" class="dy-go">눌러서 올리기</button>' : ''}</div>`;
  const media = (x, big) => !x.path ? Z.txHTML(x) : `<img data-p="${E(big || x.clip ? x.path : x.thumb || x.path)}" alt="">${x.clip ? `<video muted loop playsinline webkit-playsinline preload="none" data-c="${E(x.clip)}"></video>` : ''}`;
  const ava = P => { try { return frAvatar(P); } catch (e) { return ''; } };
  const nameOf = P => P.nickname || (P.gender === 'F' ? (P.gf_theme === 'cat' ? '꽃냥이' : '곰신 베어') : P.gender === 'M' ? '군인' : '친구');

  /* ================= 스타일 ================= */
  function css() {
    if ($('dy-css')) return; Z.css(); const st = document.createElement('style'); st.id = 'dy-css'; st.textContent = `
/* 커플 · 친구 픽토그램 */
#dy-grp{position:absolute;left:22px;bottom:15px;z-index:2;display:flex;gap:2px;padding:2px;border:1px solid #E5E8EB;border-radius:999px;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.04)}
#dy-grp button{position:relative;width:36px;height:24px;border:0;border-radius:999px;background:none;color:#B0B8C1;display:flex;align-items:center;justify-content:center;padding:0;transition:background .18s,color .18s;-webkit-tap-highlight-color:transparent}
#dy-grp button::before{content:'';position:absolute;inset:-9px 0}#dy-grp button.on{background:var(--mil-green);color:#fff}#dy-grp svg{display:block}
#dy-grp u{position:absolute;right:4px;top:-1px;width:7px;height:7px;border-radius:50%;background:#F04452;border:1.5px solid #fff}
body.dy-g #zp-coin-row{min-height:30px;align-items:center}body:has(#tab-home.hidden) #dy-grp{display:none}
/* 친구 프로필 넘기기 */
#profile-container.dy-f #heart-divider{display:none!important}#profile-container.dy-f.me-M #gf-profile-card,#profile-container.dy-f.me-F #soldier-card{display:none!important}
.dy-fp{position:relative;margin-left:20px}.dy-fp>.pcard{position:absolute!important;inset:0;height:auto}
#dy-dots{display:flex;justify-content:center;align-items:center;gap:6px;margin-top:-6px!important;min-height:8px}#dy-dots i{width:8px;height:8px;border-radius:50%;background:#D5D9DE;transition:background .2s}#dy-dots i.on{background:var(--mil-green)}#dy-dots span{font:700 12px ${FF};color:#8B95A1;font-variant-numeric:tabular-nums}
/* 그룹 프로필 : 사람 수만큼 똑같은 크기로 */
.dy-fp>.pcard.gc{padding:0;background:#fff;color:#1D1D1F;overflow:hidden;cursor:pointer;justify-content:flex-start;box-shadow:inset 0 0 0 1px #E9ECEF;-webkit-tap-highlight-color:transparent}
.gc-h{flex:none;display:flex;align-items:center;gap:7px;height:46px;padding:0 18px 0 20px}.gc-h b{font-size:17px;font-weight:700;letter-spacing:-.4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gc-h small{flex:none;font-size:13px;font-weight:600;color:#8B95A1}.gc-h span{flex:none;margin-left:auto;font-size:12.5px;font-weight:600;color:#6E6E73}
.gc-g{flex:1;min-height:0;display:grid;grid-auto-rows:minmax(0,1fr)}.gt{position:relative;overflow:hidden;min-width:0;background:var(--b,#DDE3EA);color:var(--n);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--gg,8px)}
.gt .pf{position:relative;width:var(--a);height:var(--a);flex:none}.gt .av{display:flex;align-items:center;justify-content:center;width:100%;height:100%;border-radius:50%;overflow:hidden;background:rgba(255,255,255,.82)}.gt>b{max-width:calc(100% - 14px);font-size:var(--gf,13px);font-weight:600;letter-spacing:-.2px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gt>img,.gt>video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;max-width:none;pointer-events:none}.gt img[data-p]{opacity:0;transition:opacity .22s}.gt img[data-p].ok{opacity:1}.gt>video{opacity:0;transition:opacity .22s}.gt>video.on{opacity:1}
.gt.ph::after{content:'';position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,0) 48%,rgba(0,0,0,.46))}.gt.ph>b,.gt.tx>b{position:absolute;z-index:2;left:11px;bottom:8px;max-width:calc(100% - 20px)}.gt.ph>b{color:#fff;text-shadow:0 0 7px rgba(0,0,0,.55)}.gt.tx>b{color:var(--fg)}.gt .mm-tx{box-sizing:border-box;padding:7px 0 24px}.gt .mm-tx p{width:86%;line-height:1.34;font-size:clamp(11.5px,min(calc(var(--k)*108cqw),calc(var(--k)*108cqh)),22px);display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:var(--lc,3);overflow:hidden}.gt .hh{font:700 21px/1 ui-rounded,"SF Pro Rounded",${FF};color:#A7AFB8;letter-spacing:-.4px}.gt.sp{background:#F1F3F5;color:#8B95A1}
.gt .dy-add{width:21px;height:21px;right:-4px;bottom:-3px}
.gc.nw{align-items:center;text-align:center;background:#EAF0F6!important;box-shadow:none!important}.gc.nw h3{margin:26px 0 0;font-size:19px;font-weight:700;letter-spacing:-.5px;max-width:86%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gc.nw p{margin:5px 0 0;font-size:13.5px;line-height:1.5;font-weight:500;color:#5B6672;max-width:86%;word-break:keep-all}.gc.nw .bt{display:flex;gap:8px;margin-top:15px;position:relative;z-index:3}.gc.nw button{height:40px;padding:0 20px;border:0;border-radius:20px;background:#fff;color:#1D1D1F;font:600 14.5px ${FF};letter-spacing:-.2px;transition:transform .12s;-webkit-tap-highlight-color:transparent}.gc.nw button.p{background:#1D1D1F;color:#fff}.gc.nw button:active{transform:scale(.95)}
.gc.nw .dv-cr{right:auto!important;height:54px;z-index:1}.gc.nw .dv-cr:nth-of-type(1){left:10%}.gc.nw .dv-cr:nth-of-type(2){left:calc(50% - 35px)}.gc.nw .dv-cr:nth-of-type(3){left:auto!important;right:10%!important}.gc.nw.iv{background:#F5EBD3!important}
/* 카드 위에 얹는 일상 (카드 크기는 그대로) */
.dy{position:absolute;inset:0;z-index:8;border-radius:inherit;overflow:hidden;background:inherit;color:inherit;font-family:${FF};-webkit-tap-highlight-color:transparent}
.dy.flip{background:none}.dy.pre{visibility:hidden;pointer-events:none}.dy.pre .emo *{animation-play-state:paused}.dy img,.dy video,.dv-t img,.dv-t video,.dv-m img,.dv-m video{pointer-events:none;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}.dy *{box-sizing:border-box}
.dy .l{position:absolute;left:0;top:0;width:50%;height:100%;padding:12px 10px 12px 18px;display:flex;flex-direction:column;justify-content:center;cursor:pointer;overflow:hidden}
.dy .l .av{width:52px;height:52px;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;flex:none;background:#E1E1E1;box-shadow:0 0 0 2px rgba(255,255,255,.28)}.dy .l .av.f{background:rgba(255,255,255,.45);box-shadow:0 0 0 2px rgba(255,255,255,.7)}
.dy .l .s{margin-top:9px;font-size:11.5px;font-weight:700;opacity:.8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:flex;align-items:center;gap:5px;min-height:15px}
.dy .l .n{font-size:20px;font-weight:800;letter-spacing:-.4px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dy .l .p{height:6px;border-radius:3px;background:var(--ztrk,rgba(255,255,255,.18));margin-top:8px;overflow:hidden}.dy .l .p i{display:block;height:100%;border-radius:3px;background:var(--zbar,var(--mil-t1,#9CAEA4))}
.dy .l .d{display:flex;align-items:baseline;justify-content:space-between;gap:6px;margin-top:5px;font-size:11px;font-weight:700;opacity:.9;font-variant-numeric:tabular-nums}.dy .l .d b{font-size:15px;font-weight:900;white-space:nowrap}
.dy .l .m{margin-top:6px;font-size:11px;font-weight:700;opacity:.72}
.dy .r,.dy .pane{position:absolute;top:0;bottom:0;right:0;overflow:hidden;cursor:pointer;background:#1A1F18;color:#fff}.dy .r{width:50%}.dy .pane{left:0}
.dy .r>img,.dy .r>video,.dy .pane>img,.dy .pane>video,.dv-t>img,.dv-t>video,.dv-m>img,.dv-m>video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;max-width:none}
.dy img[data-p]{opacity:0;transition:opacity .22s}.dy img[data-p].ok{opacity:1}.dy video,.dv-t>video,.dv-m>video{opacity:0;transition:opacity .22s}.dy video.on,.dv-t>video.on,.dv-m>video.on{opacity:1}
.dy.half::after{content:'';position:absolute;left:50%;top:0;bottom:0;width:36px;margin-left:-18px;pointer-events:none;z-index:4;background:linear-gradient(90deg,rgba(0,0,0,0),rgba(0,0,0,.13) 46%,rgba(0,0,0,.36) 50%,rgba(255,255,255,.22) 51.5%,rgba(255,255,255,0) 78%)}
.dy-hc{position:absolute;left:10px;top:10px;z-index:3;height:24px;padding:0 9px;border-radius:999px;background:rgba(18,22,16,.58);color:#fff;font:800 12px ${FF};display:flex;align-items:center;gap:5px;pointer-events:none}.dy-hc small{font-size:10.5px;font-weight:700;opacity:.75}
.dy-cp{position:absolute;left:0;right:0;bottom:0;z-index:2;padding:26px 12px 11px;font-size:13px;font-weight:700;color:#fff;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.58));white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none}
.dy-who{display:flex;min-width:0;align-items:center;gap:8px;height:36px;padding:0 14px 0 4px;border-radius:999px;background:rgba(18,22,16,.55);color:#fff;font-size:14px;font-weight:800}.dy-who .av{width:28px;height:28px;border-radius:50%;overflow:hidden;background:#E1E1E1;flex:none;display:flex;align-items:center;justify-content:center}.dy-who b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dy.half:not(.fd),.dy.full{overflow:visible}.dy.half .r{top:-.6px;bottom:-.6px;right:-.6px;width:calc(50% + .6px)}.dy.full .pane{inset:-.6px}.dy .r::after,.dy .pane::after{content:'';position:absolute;inset:0;z-index:1;border-radius:inherit;box-shadow:inset 0 0 0 1px rgba(25,31,40,.07);pointer-events:none}
.dy .pane .dy-hc{left:auto;right:12px;top:18px}.dy.half .dy-cp{padding-left:23px}
.dy-no{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:13px;background:#ECEEF0;color:#BCC3CA;text-shadow:none}.dy .lt{background:none}.dy-no b{font:900 30px/1 ${FF};letter-spacing:-.8px;font-variant-numeric:tabular-nums}.pane .dy-no b{font-size:38px}
.dy-go{position:relative;height:34px;padding:0 15px;border:0;border-radius:999px;background:#fff;color:#333D4B;font:800 13px/1 ${FF};letter-spacing:-.2px;white-space:nowrap;box-shadow:0 1px 4px rgba(25,31,40,.07);-webkit-tap-highlight-color:transparent;transition:transform .12s}.dy-go::before{content:'';position:absolute;inset:-9px}.dy-go:active{transform:scale(.95)}.pane .dy-go{height:38px;padding:0 18px;font-size:14px}
.dy .r{border-radius:0 26.6px 26.6px 0}.dy .pane{border-radius:26px}.dy.full .pane{border-radius:26.6px}
.emo{overflow:visible}.emo .hd,.emo .zs path,.emo .bb,.emo .sp,.emo .sw,.emo .fs1,.emo .fs2{transform-box:fill-box;transform-origin:50% 100%}
.emo.z .hd{animation:dyBr 3.4s ease-in-out infinite}.emo.z .bb{transform-origin:0 100%;animation:dyBb 3.4s ease-in-out infinite}.emo .zs path{animation:dyZ 3.4s ease-in-out infinite}.emo .zs path:nth-child(3),.emo .zs path:nth-child(4){animation-delay:.35s}.emo .zs path:nth-child(5),.emo .zs path:nth-child(6){animation-delay:.7s}
.emo.d .hd{animation:dyNod 1.5s ease-in-out infinite}.emo.d .fs1,.emo.d .fs2{animation:dyFs 1.5s ease-in-out infinite}.emo.d .fs2{animation-delay:.18s}.emo.d .sp{animation:dySp 1.5s ease-in-out infinite}.emo.d .sw{animation:dySw 1.5s ease-in infinite}
@keyframes dyBr{50%{transform:scale(1.02,1.035)}}@keyframes dyBb{0%,100%{transform:scale(.55)}50%{transform:scale(1.18)}}@keyframes dyZ{0%,100%{transform:translate(0,3px);opacity:.35}50%{transform:translate(2px,-3px);opacity:1}}
@keyframes dyNod{50%{transform:translateY(-2.5px)}}@keyframes dyFs{50%{transform:translateY(-5px)}}@keyframes dySp{0%,100%{opacity:.25}50%{opacity:1}}@keyframes dySw{0%{opacity:0;transform:translateY(-4px)}30%{opacity:1}100%{opacity:0;transform:translateY(9px)}}
/* 접었다 펴는 버튼 */
.dy-tg{position:absolute;z-index:9;width:26px;height:26px;border:0;border-radius:50%;padding:0;background:rgba(18,22,16,.5);color:#fff;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent;transition:background .2s}.dy-tg::before{content:'';position:absolute;inset:-10px}
.dy-tg.on{background:rgba(255,255,255,.2);-webkit-backdrop-filter:none;backdrop-filter:none}.pk>.dy-tg.on{background:rgba(255,255,255,.36)}.zp-lt>.dy-tg.on{background:rgba(0,0,0,.075);color:inherit}
.dy-tg.mid{left:50%;bottom:11px;margin-left:-13px}.dy-tg.cor{right:15px;bottom:14px;width:28px;height:28px}.zp-hasemb>.dy-tg.cor{right:auto;left:15px}.dy-tg.side{right:0;top:50%;margin-top:-41px;width:16px;height:38px;border-radius:10px 0 0 10px}.dy-tg.side svg{width:12px;height:12px}.dy-tg.side::before{inset:-12px -2px -12px -18px}
/* 내 프로필 사진 옆 + */
.dy-add{position:absolute;z-index:3;right:-5px;bottom:-4px;width:22px;height:22px;border:2px solid #fff;border-radius:50%;padding:0;background:var(--mil-green);color:#fff;display:flex;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent;transition:transform .12s}.dy-add::before{content:'';position:absolute;inset:-11px}.dy-add:active{transform:scale(.88)}
.dy-add.c{left:49px;right:auto;top:calc(50% + 12px);bottom:auto;width:26px;height:26px;border-width:2.5px}.pk .dy-add{background:#E8718F}.dy .l .aw{position:relative;width:52px;flex:none}.dy .l .cw{position:absolute;bottom:calc(100% + 5px);transform:translateX(-50%);display:flex;align-items:flex-end;gap:2px;pointer-events:none;filter:drop-shadow(0 1px 2px rgba(0,0,0,.4))}.dy .l .cw i{display:block;flex:none}
.dy-wr{position:absolute;left:12px;top:12px;z-index:3;display:flex;align-items:center;gap:6px;max-width:72%}.dy-add.p{position:relative;right:auto;bottom:auto;flex:none;width:36px;height:36px;border:0;background:rgba(18,22,16,.55)}.dy-add.p::before{inset:-6px}
/* 접히는 종이 */
.dy-st{position:absolute;inset:0;z-index:6;perspective:1300px;perspective-origin:50% 50%}.dy-st .hl{z-index:0;position:absolute;left:0;top:0;width:50%;height:100%;overflow:hidden}
.dy-st .fl{z-index:1;position:absolute;left:50%;top:0;width:50%;height:100%;transform-style:preserve-3d;transform-origin:0 50%;will-change:transform}
.dy-st .fa,.dy-st .fb{position:absolute;inset:0;overflow:hidden;-webkit-backface-visibility:hidden;backface-visibility:hidden}.dy-st .fb{transform:rotateY(180deg)}
.dy-st .sh{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none}.dy-st .cl{position:absolute!important;top:0;margin:0!important;pointer-events:none}
@media (prefers-reduced-motion:reduce){.emo *{animation:none!important}}
`; document.head.appendChild(st);
  }

  /* ================= 홈 : 커플 · 친구 픽토그램 ================= */
  function pictos(L, md) {
    let g = $('dy-grp'); const show = L.length > 1, key = L.join(''); document.body.classList.toggle('dy-g', show); if (g && (!show || g._k !== key)) { g.remove(); g = null; } if (!show) return;
    const hd = document.querySelector('header'); if (!hd) return; const m = ME(), at = `${T()}-${HH()}-`, now = x => idOf(x.P) !== m.id && rowsOf(idOf(x.P), T(), HH(), x.g).length > 0;
    const nw = { f: FL().filter(f => D.from.includes(f.uid) && rowsOf(f.uid, T(), HH(), 'f').length).length, g: invites().length * 100 + joined().reduce((a, x) => a + inGroup(x).filter(P => now({ P, g: x.id })).length, 0) }, SK = { f: 'zt_dy_seen', g: 'zt_dy_seen:g' };
    if (!g) { const B = { c: [IC.cp(17), '연인 프로필 보기'], f: [IC.fr(17), '친구 프로필 보기'], g: [IC.gr(18), '그룹 보기'] }; g = document.createElement('div'); g.id = 'dy-grp'; g._k = key; g.innerHTML = L.map(k => `<button data-g="${k}" aria-label="${B[k][1]}">${B[k][0]}${k === 'c' ? '' : '<u hidden></u>'}</button>`).join(''); hd.appendChild(g); g.querySelectorAll('button').forEach(b => b.onclick = () => setMode(b.dataset.g)); }
    g.querySelectorAll('button').forEach(b => { const k = b.dataset.g, u = b.querySelector('u'), on = k === md; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); if (!u) return; if (on && nw[k]) LSet(SK[k], at + nw[k]); u.hidden = !(nw[k] && !on && LG(SK[k]) !== at + nw[k]); });
  }
  let fAt = Date.now(); function freshF() { if (typeof loadFriends !== 'function' || Date.now() - fAt < 60e3) return; fAt = Date.now(); loadFriends().then(() => Z.refreshHome(), () => { }); }
  function setMode(g) {
    if (g === 'f') freshF();
    const m = ME(), pc = $('profile-container'); if (!m || !pc) return; const same = mode() === g; D.mode = g; LSet('zt_dy_mode:' + m.id, g); paint();
    const pgs = pages(pc); if (g === 'c') { if (!same) pc.scrollLeft = 0; else pc.scrollTo({ left: 0, behavior: 'smooth' }); settle(); return; }
    if (pgs[1]) { if (!same) pc.scrollLeft = 0; requestAnimationFrame(() => pc.scrollTo({ left: pgs[1].offsetLeft - pgs[0].offsetLeft, behavior: 'smooth' })); }   // 친구를 누르면 첫 친구 프로필로
  }
  const pages = pc => [...pc.querySelectorAll('.pg')].filter(p => p.offsetWidth);
  function current(pc) { const r = pc.getBoundingClientRect(), mid = r.left + r.width / 2; let best = null; pages(pc).forEach(p => { const b = p.getBoundingClientRect(), d = Math.abs(b.left + b.width / 2 - mid); if (!best || d < best.d) best = { p, d }; }); return best ? best.p : null; }

  /* ================= 홈 : 친구 프로필 카드 ================= */
  function info(P) {
    const sol = P.gender === 'M' && P.enlist_date && P.discharge_date;
    if (sol) {
      const now = new Date(), I = milInfo(P), h = hoInfo(P, now), rk = rankOf(P, now).r, T0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()), td = Math.round((I.dis - I.e) / 864e5) + 1, sd = Math.min(td, Math.max(0, Math.round((T0 - I.e) / 864e5) + 1));
      return { sol, rk, ho: rk === '전역' ? '' : `${h.n}호봉`, k: I.b.k, e: I.e, dis: I.dis, dd: sd >= td ? '전역!' : `D-${td - sd}`, pct: Math.min(100, Math.max(0, (now - I.e) / (I.dis.getTime() + 864e5 - I.e.getTime()) * 100)) };
    }
    const m = ME(), p = PT(), mine = m && (P.id === m.id || (p && P.id === p.id)), ld = mine && ((m && m.love_date) || (p && p.love_date)); let love = ''; if (ld) { const n = Math.floor((pdL(T()) - pdL(ld)) / 864e5) + 1; love = n >= 1 ? `${n}일째` : `D-${1 - n}`; }
    const g = mine && $('gf-rank-name'); return { sol: false, sub: P.gender === 'F' ? (g ? `${$('gf-rank-icon').textContent} 곰신 ${g.textContent}` : '곰신') : '친구', love };
  }
  const GRAD = P => P.gender === 'M' && P.enlist_date ? 'linear-gradient(155deg,var(--mil-dark) 0%,var(--mil-dark2) 100%)' : P.gender === 'F' ? 'linear-gradient(155deg,#F9BBCD 0%,#F4A0B9 55%,#EE8AA9 100%)' : 'linear-gradient(155deg,#5B6475,#3E4656)';
  const dt = d => `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
  function friendCard(P) {
    const i = info(P), s = i.sol; let pal = ''; try { pal = s ? frPal(P.branch) : ''; } catch (e) { }
    return `<div class="pcard${P.gender === 'F' ? ' pk' : ''}"${P.gender === 'F' ? ' data-hr="1"' : ''} style="${pal};background:${GRAD(P)}"><div class="flex items-center gap-3.5"><div class="w-[72px] h-[72px] rounded-full overflow-hidden flex items-center justify-center flex-shrink-0" style="background:${P.gender === 'F' ? 'rgba(255,255,255,.4);box-shadow:0 0 0 2px rgba(255,255,255,.7)' : '#E1E1E1;box-shadow:0 0 0 2px rgba(255,255,255,.25)'}">${ava(P)}</div><div class="flex-1 min-w-0"><div class="text-[11px] font-semibold opacity-70 truncate">${s ? `대한민국 ${i.k}` : '친구'}</div><div class="flex items-center gap-1.5 text-[13px] font-bold mt-0.5">${s ? `${rankMark(i.rk)}<span>${i.rk}</span><span class="opacity-70 font-semibold">${i.ho}</span>` : `<span>${P.gender === 'F' ? '곰신' : '짬타이거 친구'}</span>`}</div><div class="text-[25px] font-extrabold leading-tight tracking-tight truncate">${E(nameOf(P))}</div></div></div>
     <div>${s ? `<div class="flex justify-between items-end mt-4 mb-1.5 text-[12px]"><span class="opacity-70 truncate">입대 <b class="text-white">${dt(i.e)}</b> · 전역 <b class="text-white">${dt(i.dis)}</b></span><b class="text-[16px] font-black">${i.dd}</b></div><div class="pbar"><div class="absolute inset-y-0 left-0" style="background:var(--mil-green);width:${i.pct}%"></div><div class="relative px-3.5 h-full flex items-center text-[17px] font-black tabular-nums">${i.pct.toFixed(4)}%</div></div>` : ''}<button class="w-full mt-3 text-[12px] font-bold opacity-80 flex items-center justify-center gap-1">자세히 보기 <span>›</span></button></div></div>`;
  }
  function openFriend(uid, card) {
    if (typeof openFd !== 'function') return; openFd(uid, card); const t = setInterval(() => { const m = $('modal-fd'); if (!m || m.classList.contains('hidden')) return clearInterval(t); try { frTick(); } catch (e) { } }, 100);
  }
  /* 친구 순서 : 지금 올린 친구 → 일상을 보여주는 친구 → 나머지 */
  const friendList = () => FL().map((f, i) => ({ f, i, s: D.from.includes(f.uid) ? 1 + rowsOf(f.uid, T(), null, 'f').length : 0 })).sort((a, b) => (b.s > 0) - (a.s > 0) || a.i - b.i).map(x => x.f);
  const page = (cls, html) => { const e = document.createElement('div'); e.className = 'pg dy-fp ' + cls; e.innerHTML = html; return e; };
  const fPage = P => { const e = page('', friendCard(P)), c = e.firstElementChild; e.dataset.u = P.uid; c.onclick = ev => { if (!ev.target.closest('.dy,.dy-tg')) openFriend(P.uid, c); }; return e; };
  /* ---------- 그룹 프로필 : 사람 수만큼 똑같이 나눠요. 이 시간에 올린 사람 칸에는 그 일상이, 아니면 프로필이 보여요 ---------- */
  const freeG = e => { const o = e._go; if (!o) return; e._go = null; if (o.io) o.io.disconnect(); if (o.il) o.il.disconnect(); setTimeout(o.bag.free, 400); };
  function gPage(g) { const e = page('dy-gp', '<div class="pcard gc" role="button"></div>'); e.dataset.g = g.id; e.firstElementChild.onclick = () => view_({ g: g.id }); return e; }
  function gPaint(e) {
    const g = GR(e.dataset.g), c = e.firstElementChild, m = ME(); if (!g || !m) return; const h = HH(), P = people(g.id), n = P.length, L = P.map(q => { const r = rowsOf(idOf(q), T(), h, g.id); return { q, x: r[r.length - 1] }; }), wait = g.members.length - n;
    const sig = [g.name, h, wait, ...L.map(y => [idOf(y.q), nameOf(y.q), y.q.avatar && y.q.avatar.length, y.q.bf_theme, y.q.gf_theme, y.q.gender, y.x ? y.x.id : ''].join())].join('|'); if (e._s === sig) return; e._s = sig; freeG(e);
    const k = Math.max(2, n), cols = k <= 3 ? k : k === 4 ? 2 : k <= 6 ? 3 : k <= 8 ? 4 : k <= 10 ? 5 : 4, rows = Math.ceil(k / cols), a = rows === 1 ? (k === 2 ? 64 : 56) : rows === 2 ? (cols > 3 ? 38 : 42) : 26;
    c.setAttribute('aria-label', `${g.name} 그룹 일상 보기`);
    c.innerHTML = `<div class="gc-h"><b>${E(g.name)}</b><small>${n}명</small><span>자세히 보기 ›</span></div><div class="gc-g" style="grid-template-columns:repeat(${cols},minmax(0,1fr));--a:${a}px;--gf:${rows === 1 ? 13.5 : rows === 2 ? 12 : 11}px;--gg:${rows === 1 ? 9 : rows === 2 ? 5 : 3}px;--lc:${rows === 1 ? 7 : rows === 2 ? 4 : 2}">${L.map(({ q, x }) => { const mine = q.id === m.id, t = hueOf(q, g.id), nm = `<b>${E(mine ? '나' : nameOf(q))}</b>`; return x ? `<div class="gt ${x.path ? 'ph' : 'tx'}" style="--b:${t.b};--fg:${x.path ? '#fff' : Z.bgOf(x.bg).fg}">${n > 6 ? media(x).replace(/<video[^]*<\/video>/, '') : media(x)}${nm}</div>` : `<div class="gt" style="--b:${t.b};--n:${t.n}"><div class="pf"><span class="av">${ava(q)}</span>${mine ? `<button type="button" class="dy-add" aria-label="${E(g.name)} 그룹에 일상 올리기">${PLUS(10)}</button>` : ''}</div>${nm}</div>`; }).join('')}${cols * rows > n ? (n < 2 ? `<div class="gt sp"><b style="white-space:normal;text-align:center;line-height:1.5;font-weight:600">${wait ? `초대한 ${wait}명을<br>기다리고 있어요` : '친구를<br>초대해 보세요'}</b></div>` : `<div class="gt sp"><span class="hh">${String(h).padStart(2, '0')}:00</span></div>`) : ''}</div>`;
    c.querySelectorAll('.gt.tx').forEach(t => fitTx(t, 8, 25, 11.5, rows === 1 ? 24 : rows === 2 ? 19 : 15)); const ad = c.querySelector('.dy-add'); if (ad) ad.onclick = ev => { ev.stopPropagation(); Z.postNow(() => Z.refreshHome(), { g: g.id }); };
    const bag = Z.bag(); e._go = { bag, il: Z.lazy(c, bag, null), io: Z.playVisible(c, bag, null) };
  }
  const three = () => ['tiger', 'bear', 'cat'].map(k => `<svg class="dv-cr" viewBox="0 0 120 92" aria-hidden="true"><g class="fc">${face(k, false)}</g></svg>`).join('');
  function nPage() { const e = page('', `<div class="pcard gc nw"><h3>${joined().length ? '새 그룹 만들기' : '친구들과 그룹 만들기'}</h3><p>여러 명의 하루를 한 화면에서 같이 봐요</p><div class="bt"><button type="button" class="p">그룹 만들기</button></div>${three()}</div>`); e.querySelector('.p').onclick = () => D.newGroup(); return e; }
  function iPage(g) { const by = person(g.by), e = page('', `<div class="pcard gc nw iv"><h3>${E(g.name)}</h3><p>${by ? E(nameOf(by)) + '님이 그룹에 초대했어요' : '그룹에 초대받았어요'}</p><div class="bt"><button type="button" class="p">들어가기</button><button type="button">거절</button></div>${three()}</div>`), B = e.querySelectorAll('button'); B[0].onclick = () => replyG(g, true); B[1].onclick = () => replyG(g, false); return e; }
  function group(pc, md) {
    const m = ME(), on = md !== 'c'; pc.classList.toggle('me-M', m.gender === 'M'); pc.classList.toggle('me-F', m.gender === 'F');
    const L = md === 'f' ? friendList().map(P => ({ k: 'f', P, s: [P.uid, P.nickname, P.avatar && P.avatar.length, P.bf_theme, P.gf_theme, P.branch, P.enlist_date, P.discharge_date, P.promo_early, T()].join() })) : md === 'g' ? [...invites().map(g => ({ k: 'i', g, s: 'i' + g.id + g.name })), ...joined().map(g => ({ k: 'g', g, s: 'g' + g.id })), { k: 'n', s: 'n' }] : [], sig = L.map(x => x.s).join('|'); if (md === 'g') css2();
    if (on && (!pc.classList.contains('dy-f') || !pc._minh) && pc.offsetHeight) { pc.classList.remove('dy-f'); pc.style.minHeight = ''; pc._minh = Math.max(pc.offsetHeight, 262); pc.style.minHeight = pc._minh + 'px'; }   // 커플일 때 높이 그대로 (내 카드가 낮아도 친구 카드가 안 잘리게)
    if (!on && pc._minh) { pc.style.minHeight = ''; pc._minh = 0; } pc.classList.toggle('dy-f', on);
    if (pc._sig !== sig) { pc._sig = sig; pc.querySelectorAll('.dy-fp').forEach(e => { const o = e.querySelector('.dy'); if (o) kill(o); freeG(e); e.remove(); }); L.forEach(x => pc.appendChild(x.k === 'f' ? fPage(x.P) : x.k === 'g' ? gPage(x.g) : x.k === 'i' ? iPage(x.g) : nPage())); }
    let d = $('dy-dots'); const n = L.length + 1, pd = $('pager-dots');
    if (!on || n < 2) { if (d) d.remove(); if (pd) pd.style.display = on ? 'none' : ''; } else { if (!d) { d = document.createElement('div'); d.id = 'dy-dots'; pd.after(d); } pd.style.display = 'none'; dots(pc); }
  }
  function dots(pc) { const d = $('dy-dots'); if (!d) return; const L = pages(pc), i = Math.max(0, L.indexOf(current(pc))), h = L.length <= 8 ? L.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('') : `<span>${i + 1} / ${L.length}</span>`; if (d._h !== h) { d._h = h; d.innerHTML = h; } }

  /* ================= 홈 : 내 프로필 사진 옆 + (일상 올리기) ================= */
  const PLUS = n => svg(n, 3.1, '<path d="M12 5.2v13.6M5.2 12h13.6"/>');
  const canAdd = () => D.ok && (D.on() || !!vacOn(T()));   // 지금 올릴 수 있는 날 (공유를 켰거나 휴가 · 외박 · 외출)
  function tapAdd(e) { e.stopPropagation(); if (canAdd()) Z.postNow(() => Z.refreshHome()); else D.settings(); }
  function addBtn(card) {
    let b = card.querySelector('.dy-add.c'); if (!(D.on() || (D.invite() && !vacOn(T())))) { if (b) b.remove(); return; }
    const im = card.querySelector('#bf-img-container,#gf-img-container'), row = im && (im.id === 'gf-img-container' ? im.parentNode : im).parentNode; if (!row) return;
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'dy-add c'; b.innerHTML = PLUS(13); b.onclick = tapAdd; } if (b.parentNode !== row) { row.style.position = 'relative'; row.appendChild(b); }
    b.setAttribute('aria-label', D.on() ? `${HH()}시 일상 올리기` : '일상 공유하기');
    if (D.on() && viewOf(mode()) === 'flip' && !vacOn(T()) && !LG('zt_dy_tip')) { LSet('zt_dy_tip', '1'); setTimeout(() => toast('프로필 사진 옆 + 로 일상을 올릴 수 있어요'), 1500); }
  }

  /* ================= 홈 : 카드 위에 일상 얹기 ================= */
  const TI = {
    open: svg(14, 2.4, '<path d="m9 6-6 6 6 6"/><path d="m15 6 6 6-6 6"/>'), pic: svg(15, 2.2, '<rect x="3.5" y="4.5" width="17" height="15" rx="3.5"/><path d="m4 16.5 4.5-4.5 4 4 2.5-2.5 5 4.5"/><circle cx="15.5" cy="9.2" r="1.3"/>'),
    per: svg(15, 2.2, '<circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>'), ud: svg(15, 2.4, '<path d="m7.5 9 4.5-4.5L16.5 9"/><path d="m7.5 15 4.5 4.5 4.5-4.5"/>')
  };
  /* 접힌 프로필에도 사진 위 배지를 그대로 (가운데 → 왼쪽 → 오른쪽 순서) */
  const crownOf = P => { try { return typeof zpCrownOf === 'function' && P.equip ? zpCrownOf(P.equip) : []; } catch (e) { return []; } }, crownSig = P => { const L = crownOf(P); return L.length ? L.join('.') + ['g', 'u', 'w'].map(k => zp.spr[k] ? k : '').join('') : ''; };
  function crown(P) {
    const L = crownOf(P); if (!L.length) return ''; const R = [3, 1, 0, 2, 4].filter(i => i < L.length).map(i => { const q = ZP_SPR[ZP_ITEMS[L[i]].pin], r = (q && q.m[L[i]]) || [0, 0, 1, 1]; return [L[i], r[2] / r[3]]; }), sum = R.reduce((a, r) => a + r[1], 0), gap = 2 * (R.length - 1), H = Math.min(15, (138 - gap) / sum), W = sum * H + gap;
    return `<span class="cw" style="left:${Math.max(26, W / 2 - 8).toFixed(1)}px">${R.map(([id, a]) => `<i style="height:${H.toFixed(1)}px;width:${(H * a).toFixed(1)}px">${zpPinArt(id)}</i>`).join('')}</span>`;
  }
  function mini(P, plus) {
    const i = info(P), av = `<div class="aw">${crown(P)}<div class="av${i.sol ? '' : ' f'}">${ava(P)}</div>${plus ? `<button type="button" class="dy-add" aria-label="일상 올리기">${PLUS(11)}</button>` : ''}</div>`;
    return i.sol ? `${av}<div class="s">${rankMark(i.rk)}<span>${i.rk} ${i.ho}</span></div><div class="n">${E(nameOf(P))}</div><div class="p"><i style="width:${i.pct}%"></i></div><div class="d"><b>${i.dd}</b><span>${i.pct.toFixed(2)}%</span></div><div class="m">자세히 보기 ›</div>`
      : `${av}<div class="s"><span>${E(i.sub)}</span></div><div class="n">${E(nameOf(P))}</div>${i.love ? `<div class="d"><b>${i.love}</b></div>` : ''}<div class="m">자세히 보기 ›</div>`;
  }
  function detail(P, card) { const m = ME(), p = PT(); if ((m && P.id === m.id) || (p && P.id === p.id)) { if (P.gender === 'M') openSd(); else openGd(); } else openFriend(P.uid, card); }
  function kill(o) { if (o._io) o._io.disconnect(); if (o._il) o._il.disconnect(); if (o._bag) o._bag.free(); o.remove(); }
  function undress(card) { const o = card._dy; if (o) kill(o); if (card._tg) card._tg.remove(); card._dy = card._tg = null; card._off = card._shown = false; card.style.touchAction = ''; }
  function dress(card, P, g, self) {
    const uid = P.id || P.uid, h = HH(), L = rowsOf(uid, T(), h, self ? '' : g), x = L[L.length - 1], view = viewOf(g); let o = card._dy;
    if (!(self ? !!x || D.on() : shares(uid, g))) { if (o) undress(card); return; }   // 나 : 공유를 켰으면 안 올린 시간에도 빈 화면
    const sig = [view, h, self && canAdd(), x ? x.id + x.caption : '-', L.length, nameOf(P), P.avatar && P.avatar.length, P.bf_theme, P.gf_theme, crownSig(P), card.offsetHeight > 0].join('|'); if (o && o._sig === sig && o.isConnected) return;
    const had = !!o && o._view === view, was = had && !o.classList.contains('pre'), same = had && o._x === (x ? x.id : '') && o._h === h; if (o) kill(o); if (card._tg) card._tg.remove();
    if (!same) card._off = false; card.style.position = 'relative'; o = card._dy = document.createElement('div'); o.className = 'dy ' + view; o._sig = sig; o._view = view; o._x = x ? x.id : ''; o._h = h; o._bag = Z.bag(); o._P = P;
    const add = self && canAdd(), body = x ? media(x) + `<span class="dy-hc">${h}시${L.length > 1 ? `<small>${L.length}개</small>` : ''}</span>` + (x.caption ? `<div class="dy-cp">${E(x.caption)}</div>` : '') : blank(h, add), lt = x && x.path ? '' : ' lt';   // lt : 밝은 화면 (모서리에 어두운 바탕이 비치지 않게)
    if (view === 'half') o.innerHTML = `<div class="l">${mini(P, add && !!x)}</div><div class="r${lt}" role="button" aria-label="일상 크게 보기">${body}</div>`;
    else o.innerHTML = `<div class="pane${lt}" role="button" aria-label="일상 크게 보기"><div class="dy-wr"><div class="dy-who"><span class="av">${ava(P)}</span><b>${E(nameOf(P))}</b></div>${add && x ? `<button type="button" class="dy-add p" aria-label="일상 올리기">${PLUS(15)}</button>` : ''}</div>${body}</div>`;
    card.appendChild(o); const go = e => { e.stopPropagation(); view_({ g: g === 'g' ? '' : g, day: T(), h, uid }); }, l = o.querySelector('.l'), w = o.querySelector('.dy-who'), ad = o.querySelector('.dy-add,.dy-go'); if (ad) ad.onclick = tapAdd; (o.querySelector('.r') || o.querySelector('.pane')).onclick = go;
    if (l) l.onclick = e => { e.stopPropagation(); detail(P, card); }; if (w) w.onclick = e => { e.stopPropagation(); detail(P, card); };
    o._il = Z.lazy(o, o._bag, null); o._io = Z.playVisible(o, o._bag, null);
    const t = card._tg = document.createElement('button'); t.type = 'button'; t.className = 'dy-tg'; t.onclick = e => { e.stopPropagation(); toggle(card); }; card.appendChild(t);
    if (view === 'flip') { o._open = was && !card._off; wireFlip(card); place(o, o._open ? 0 : 1, false); } else if (view === 'half') { if (!was || card._off) o.classList.add('pre'); } else if (card._off) o.classList.add('pre');
    tag(card);
  }
  /* 버튼 자리 : 접힌 선 가운데(펼치기) / 오른쪽 아래(일상 보기) / 오른쪽 옆(위아래로) */
  function tag(card) {
    const o = card._dy, t = card._tg; if (!o || !t) return; const pre = o.classList.contains('pre');
    if (o._view === 'flip') { t.className = 'dy-tg side' + (o._open ? '' : ' on'); t.innerHTML = TI.ud; t.setAttribute('aria-label', '프로필과 일상 넘기기'); t.hidden = false; return; }
    t.className = 'dy-tg ' + (pre ? 'cor on' : o._view === 'half' ? 'mid' : 'cor'); t.innerHTML = pre ? TI.pic : o._view === 'half' ? TI.open : TI.per; t.setAttribute('aria-label', pre ? '일상 보기' : '프로필 보기'); t.hidden = pre && !card._off;
  }
  function toggle(card) {
    const o = card._dy; if (!o || o._busy) return; if (o._view === 'flip') { o._open = !o._open; tag(card); if (o._open) place(o, 1, false); requestAnimationFrame(() => requestAnimationFrame(() => place(o, o._open ? 0 : 1, true))); return; }
    if (o.classList.contains('pre')) { card._off = false; if (o._view === 'half') fold(card, false); else { o.classList.remove('pre'); fadeIn(o); tag(card); } } else { card._off = true; if (o._view === 'half') fold(card, true); else { o.classList.add('pre'); tag(card); } }
  }
  const fadeIn = o => { if (o.animate && !calm()) o.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220 }); };

  /* 종이처럼 반으로 접기 : 오른쪽 절반이 왼쪽으로 넘어가면서 그 자리에 일상이 보여요 */
  function snap(card, W, H) {
    const c = card.cloneNode(true); c.querySelectorAll('.dy,.dy-tg,video').forEach(e => e.remove()); c.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); c.removeAttribute('onclick'); c.classList.add('cl'); c.style.width = W + 'px'; c.style.height = H + 'px'; c.style.visibility = 'visible'; c.style.borderRadius = '0'; return c;
  }
  function fold(card, open) {
    const o = card._dy; if (!o || o._busy) return; const fin = () => { o._busy = false; o.classList.remove('fd'); o.classList.toggle('pre', !!open); card._shown = !open; tag(card); };
    if (!card.animate || calm() || !card.offsetWidth) return fin(); o._busy = true; o.classList.add('fd'); card._tg.hidden = true;
    const W = card.offsetWidth, H = card.offsetHeight, st = document.createElement('div'); st.className = 'dy-st'; st.innerHTML = '<div class="hl"></div><div class="fl"><div class="fa"></div><div class="fb"></div></div>';
    const a = snap(card, W, H), b = snap(card, W, H), l = o.querySelector('.l').cloneNode(true), fl = st.querySelector('.fl'); a.style.left = '0'; b.style.left = `${-W / 2}px`; l.style.width = '100%'; const bk = document.createElement('div'); bk.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px`; bk.style.background = getComputedStyle(card).background;
    st.querySelector('.hl').appendChild(a); const fa = st.querySelector('.fa'), fb = st.querySelector('.fb'), s1 = document.createElement('div'), s2 = s1.cloneNode(); s1.className = s2.className = 'sh'; fa.append(b, s1); fb.append(bk, l, s2); o.appendChild(st); o.classList.remove('pre'); const v = o.querySelector('.r video'); if (v && v._run && !open) v._run(true);
    const D1 = open ? 520 : 720, K = [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-180deg)' }], opt = { duration: D1, easing: 'cubic-bezier(.5,.05,.2,1)', fill: 'both' }; if (open) K.reverse();
    const an = fl.animate(K, opt); s1.animate(open ? [{ opacity: .35 }, { opacity: .35, offset: .5 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: .35, offset: .5 }, { opacity: .35 }], opt); s2.animate(open ? [{ opacity: 0 }, { opacity: .3, offset: .5 }, { opacity: .3 }] : [{ opacity: .3 }, { opacity: .3, offset: .4 }, { opacity: 0 }], opt);
    let end = false; const done = () => { if (end) return; end = true; if (open) o.classList.add('pre'); st.remove(); fin(); }; an.finished.then(done, done); setTimeout(done, D1 + 400);
  }

  /* 위아래로 넘기기 : 손가락을 따라 일상 화면이 카드 위로 올라와요 (at : 0 = 다 보임, 1 = 아래로 숨음, -1 = 위로 숨음) */
  function place(o, at, anim) { const p = o.querySelector('.pane'); if (!p) return; p.style.transition = anim && !calm() ? 'transform .32s cubic-bezier(.2,.8,.2,1)' : 'none'; p.style.transform = `translate3d(0,${at * 101}%,0)`; o.style.pointerEvents = at ? 'none' : ''; clearTimeout(o._pt); const hide = () => { p.style.visibility = 'hidden'; }; if (at) { if (Math.abs(at) === 1) o._pt = setTimeout(hide, anim ? 330 : 0); } else p.style.visibility = ''; if (Math.abs(at) < 1) p.style.visibility = ''; }
  function wireFlip(card) {
    card.style.touchAction = 'pan-x'; if (card._fl) return; card._fl = true; let s = null; const on = () => card._dy && card._dy._view === 'flip';
    card.addEventListener('touchstart', e => { s = on() && e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now(), a: '', d: 0 } : null; }, { passive: true });
    card.addEventListener('touchmove', e => {
      if (!s || !on()) return; const t = e.touches[0], dx = t.clientX - s.x, dy = t.clientY - s.y; if (!s.a) { if (Math.abs(dx) < 7 && Math.abs(dy) < 7) return; s.a = Math.abs(dy) > Math.abs(dx) ? 'y' : 'x'; } if (s.a !== 'y') return; if (e.cancelable) e.preventDefault();
      s.d = dy; const H = card.offsetHeight || 1, o = card._dy; place(o, o._open ? dy / H : dy < 0 ? Math.max(0, 1 + dy / H) : Math.min(0, -1 + dy / H), false);
    }, { passive: false });
    const up = () => { if (!s || s.a !== 'y' || !on()) { s = null; return; } const o = card._dy, d = s.d, far = Math.abs(d) > 46 || (Math.abs(d) > 18 && Date.now() - s.t < 220); s = null; if (o._open) { if (far) { o._open = false; place(o, d < 0 ? -1 : 1, true); } else place(o, 0, true); } else if (far) { o._open = true; place(o, 0, true); } else place(o, d < 0 ? 1 : -1, true); tag(card); };
    card.addEventListener('touchend', up); card.addEventListener('touchcancel', up);
  }

  /* 넘기던 게 멈추면 : 지금 보이는 카드는 접고, 지나간 카드는 다시 펼쳐 둬요 */
  let sT = 0, fT = 0; function settle(wait) {
    const pc = $('profile-container'); if (!pc) return; dots(pc); clearTimeout(fT);
    fT = setTimeout(() => {
      const cur = current(pc); if (!cur || !pc.offsetWidth) return;
      pages(pc).forEach(p => { const c = p.querySelector('.pcard'), o = c && c._dy; if (!o) return; if (p !== cur) { card_reset(c, o); return; } if (o._view === 'half' && o.classList.contains('pre') && !c._off && !o._busy) fold(c, false); });
    }, wait || 0);
  }
  function card_reset(c, o) { if (o._busy) return; c._off = false; if (o._view === 'half') o.classList.add('pre'); else if (o._view === 'flip') { if (o._open) { o._open = false; place(o, 1, false); } } else o.classList.remove('pre'); tag(c); }

  function paint() {
    const m = ME(), pc = $('profile-container'); if (!m || !pc) return; frBtn(); if (m.gender !== 'M' && m.gender !== 'F') return;
    if (!D.ok) { if (pc._sig) group(pc, 'c'); pictos([]); return; } css();
    const p = PT(), md = mode(); pictos(modes(), md); group(pc, md); if (md === 'g') pc.querySelectorAll('.dy-gp').forEach(gPaint);
    const own = document.querySelector(m.gender === 'M' ? '#soldier-card .pcard' : '#gf-profile-card .pcard'), oth = document.querySelector(m.gender === 'M' ? '#gf-profile-card .pcard' : '#soldier-card .pcard'); if (own && !own.closest('.cl')) { addBtn(own); dress(own, m, md, true); } if (oth) { if (p && md === 'c') dress(oth, p, 'c', false); else if (oth._dy) undress(oth); }
    if (md === 'f') pc.querySelectorAll('.dy-fp').forEach(e => { const P = FL().find(f => f.uid === e.dataset.u); if (!P) return; if (typeof zpFrCard === 'function') zpFrCard(e.firstElementChild, P); dress(e.firstElementChild, P, 'f', false); });
    if (!pc._dyS) { pc._dyS = true; pc.addEventListener('scroll', () => { clearTimeout(sT); sT = setTimeout(() => settle(), 120); dots(pc); }, { passive: true }); window.addEventListener('resize', () => { if (pc._minh) { pc._minh = 0; paint(); } }); if (window.IntersectionObserver) new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { if (pc.classList.contains('dy-f') && !pc._minh) paint(); settle(160); } }, { threshold: .2 }).observe(pc); }
    settle(own && own._dy && !own._shown ? 650 : 60);
  }
  D.home = function () {
    const m = ME(); if (!m) return;
    if (D.uid !== m.id) { D.uid = m.id; D.ok = D.tried = false; D.rows = {}; D.from = []; D.inc = []; D.groups = []; D.people = {}; D.gv = D._gv = null; { const q = LG('zt_dy_mode:' + m.id); D.mode = q === 'f' || q === 'g' ? q : 'c'; } lastR = Date.now(); refresh(true); timers(); }
    paint();
  };
  /* 친구 화면 : '친구들 일상 보기' */
  function frBtn() {
    const q = $('fr-group'); if (q) { const on = D.ok && D.v >= 46 && (FL().length > 0 || D.groups.length > 0), t = q.querySelector('[data-t]'), I = invites().length, J = joined(); q.classList.toggle('hidden', !on); if (on && t) t.textContent = I ? `받은 초대 ${I}개가 있어요` : J.length ? J.map(g => g.name).join(', ') : '친구 여러 명의 하루를 한 화면에서 봐요'; }
    const b = $('fr-daily'); if (!b) return; const show = D.ok && FL().length > 0; b.classList.toggle('hidden', !show); if (!show) return; const n = new Set((D.rows[T()] || []).filter(x => D.from.includes(x.user_id) && x.to_friends).map(x => x.user_id)).size, t = b.querySelector('[data-t]'); if (t) t.textContent = n ? `오늘 친구 ${n}명이 올렸어요` : D.from.length ? '친구들이 지금 뭐 하는지 시간별로 봐요' : '친구와 일상을 공유해 보세요'; }
  D.fromFriends = () => { if (D.from.length || D.set.friends) view_({ g: 'f' }); else D.settings(); };

  /* ================= 전체화면 : 1시간 단위로 같이 보기 ================= */
  function css2() {
    if ($('dv-css')) return; const st = document.createElement('style'); st.id = 'dv-css'; st.textContent = `
/* 밝은 화면 : 위쪽 상태 표시줄(#F3F4F6)과 이어지는 색 */
.mm-ov.dv{background:#F3F4F6;color:#1D1D1F}
.dv-hd{flex:none;display:grid;grid-template-columns:94px minmax(0,1fr) 94px;align-items:start;padding:max(10px,env(safe-area-inset-top)) 14px 11px}
.mm-ov .dv-gb,.dv-gp{height:44px;border:0;border-radius:22px;background:#fff;color:#1D1D1F;box-shadow:0 4px 18px rgba(30,40,60,.06)}.mm-ov .dv-gb{width:44px;padding:0;display:flex;align-items:center;justify-content:center;transition:transform .12s}.mm-ov .dv-gb:active{transform:scale(.92)}
.dv-gl{display:flex;gap:6px}.dv-gp{display:flex;padding:0 2px}.mm-ov .dv-gp button{flex:1;border:0;background:none;padding:0;display:flex;align-items:center;justify-content:center;transition:opacity .12s}.mm-ov .dv-gp button:active{opacity:.4}
.dv-mid{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:0;min-height:44px;text-align:center}.dv-mid>b{display:block;font-size:17px;font-weight:600;letter-spacing:-.3px;line-height:1.3}.dv-dt{display:block;margin-top:1px;font-size:12.5px;font-weight:500;color:#6E6E73;white-space:nowrap}
.dv-seg{display:inline-flex;margin-top:3px;padding:3px;border-radius:999px;background:#E5E7EB}.mm-ov .dv-seg button{height:32px;padding:0 18px;border:0;border-radius:999px;background:none;font-size:14px;font-weight:500;color:#6E6E73;transition:background .18s,color .18s}.mm-ov .dv-seg button.on{background:#fff;color:#1D1D1F;font-weight:600;box-shadow:0 1px 4px rgba(30,40,60,.1)}.dv-seg+.dv-dt{margin-top:4px}
.dv-bd{position:relative;flex:1;min-height:0;overflow-y:auto;padding:0 14px;scrollbar-width:none;-webkit-overflow-scrolling:touch}.dv-bd::-webkit-scrollbar{display:none}
.dv-g{position:relative;z-index:1;display:grid;gap:10px;height:100%;max-width:560px;margin:0 auto;grid-template-columns:minmax(0,1fr);grid-auto-rows:minmax(0,1fr)}.dv-g.n3,.dv-g.n4{grid-template-columns:repeat(2,minmax(0,1fr))}.dv-g.n3>:first-child{grid-column:1/3}
.dv-bd.sc{-webkit-mask-image:linear-gradient(#000 calc(100% - 26px),transparent);mask-image:linear-gradient(#000 calc(100% - 26px),transparent)}.dv-g.nx{grid-template-columns:repeat(2,minmax(0,1fr));height:auto;grid-auto-rows:auto;padding-bottom:26px}.dv-g.nx .dv-t{aspect-ratio:4/5}.dv-g.old{position:absolute;z-index:0;left:14px;right:14px;top:0;pointer-events:none}.dv-g.old .dv-cr,.dv-g.old .dv-ct{opacity:0;transition:opacity .1s}
.dv-t{position:relative;isolation:isolate;border-radius:36px;overflow:hidden;background:var(--b,#DDE3EA);min-height:0;transition:transform .16s;-webkit-tap-highlight-color:transparent}.dv-t[data-u],.dv-t[data-add],.dv-t[data-set]{cursor:pointer}.dv-t[data-u]:active,.dv-t[data-add]:active,.dv-t[data-set]:active{transform:scale(.985)}
.dv-t.ph::before{content:'';position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(180deg,rgba(0,0,0,.34),rgba(0,0,0,0) 28%)}
/* 안 올린 칸 : 광택 없는 파스텔 한 가지 색 (--b 바탕, --d 숫자, --n 글씨) */
.dv-ct{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;padding:0 12px;pointer-events:none}.dv-ct button{pointer-events:auto}.dv-ct b{font:700 56px/1 ui-rounded,"SF Pro Rounded",${FF};letter-spacing:-1px;font-variant-numeric:tabular-nums;color:var(--d)}.dv-ct p{margin:0;font-size:16px;font-weight:600;line-height:1.45;letter-spacing:-.3px;word-break:keep-all;color:var(--n)}
.mm-ov .dv-go{height:42px;padding:0 20px;border:0;border-radius:21px;background:#fff;color:#1D1D1F;font-size:15px;font-weight:600;letter-spacing:-.2px;white-space:nowrap;transition:transform .12s}.mm-ov .dv-go:active{transform:scale(.95)}.mm-ov .dv-go.gl{background:rgba(255,255,255,.55);color:var(--n)}
.dv-g.n3>:not(:first-child) .dv-ct,.dv-g.n4 .dv-ct,.dv-g.nx .dv-ct{gap:12px}.dv-g.n3>:not(:first-child) .dv-ct b,.dv-g.n4 .dv-ct b,.dv-g.nx .dv-ct b{font-size:38px;letter-spacing:-.6px}.dv-g.n3>:not(:first-child) .dv-go,.dv-g.n4 .dv-go,.dv-g.nx .dv-go{height:36px;padding:0 15px;font-size:13.5px}
/* 아래에서 빼꼼 보는 캐릭터 (누르면 폴짝) */
.dv-cr{position:absolute;bottom:0;right:13%;height:26%;overflow:visible;pointer-events:none;transform-origin:50% 100%}.dv-t:nth-child(even) .dv-cr{right:auto;left:13%}.dv-cr path,.dv-cr circle,.dv-cr ellipse{pointer-events:auto;cursor:pointer}
.dv-cr .ey{transform-box:fill-box;transform-origin:50% 50%;animation:dvBl 5.6s linear infinite}.dv-t:nth-child(even) .ey{animation-delay:-2.3s}@keyframes dvBl{0%,95.6%,100%{transform:scaleY(1)}97.8%{transform:scaleY(.08)}}.dv-cr.z .fc{animation:dvBr 4.4s ease-in-out infinite}@keyframes dvBr{50%{transform:translateY(2.2px)}}
.dv-n{position:absolute;left:14px;top:14px;z-index:3;display:flex;align-items:center;gap:9px;color:#fff;font-size:15px;font-weight:600;letter-spacing:-.2px;max-width:calc(100% - 28px);pointer-events:none;text-shadow:0 0 10px rgba(0,0,0,.3)}.dv-n .av{width:34px;height:34px;border-radius:50%;overflow:hidden;background:rgba(255,255,255,.8);flex:none;display:flex;align-items:center;justify-content:center}.dv-n b{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:12px 14px;margin:-12px -14px}.dv-n small{font-size:13px;font-weight:500;opacity:.86;font-variant-numeric:tabular-nums;flex:none}.dv-t.tx .dv-n{color:var(--fg,#fff);text-shadow:none}.dv-t.bl .dv-n{color:var(--n);text-shadow:none}
.dv-c{position:absolute;left:0;right:0;bottom:0;z-index:2;padding:40px 20px 18px;font-size:15.5px;font-weight:600;color:#fff;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.46));word-break:keep-all}
.dv-k{position:absolute;right:14px;top:19px;z-index:3;height:25px;padding:0 10px;border-radius:999px;background:rgba(20,24,31,.34);color:#fff;font-size:12px;font-weight:600;display:flex;align-items:center;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
/* 연인 : 같은 시간에 둘 다 올리면 두 칸 사이에 하트 */
.dv-ht{position:absolute;left:50%;top:50%;z-index:4;width:48px;height:48px;margin:-24px 0 0 -24px;border-radius:50%;background:#F3F4F6;color:#EB7F96;display:flex;align-items:center;justify-content:center;pointer-events:none}
/* 친구 : 사람마다 자기 색, 가로로 긴 칸 */
.dv-g.fr{grid-template-columns:minmax(0,1fr);gap:8px}.dv-g.fr.n3>:first-child{grid-column:auto}.dv-g.fr .dv-t{border-radius:30px}.dv-g.fr.nx{height:auto;grid-auto-rows:120px;padding-bottom:26px}.dv-g.fr.nx .dv-t{aspect-ratio:auto}
.dv-g.fr .dv-t .dv-ct{gap:10px}.dv-g.fr .dv-t .dv-ct b{font-size:var(--fs);letter-spacing:-.6px}.dv-g.fr .dv-t .dv-go{height:34px;padding:0 15px;border-radius:17px;font-size:13.5px}.dv-g.fr .dv-n{left:13px;top:12px;font-size:14.5px}.dv-g.fr .dv-n .av{width:31px;height:31px}.dv-g.fr .dv-k{right:12px;top:15px}.dv-g.fr .dv-c{padding:30px 17px 13px;font-size:14.5px}
.dv-g.fr .dv-t .dv-cr{left:auto;right:auto;height:var(--ch)}.dv-g.fr .dv-t .dv-cr.b1{right:8%}.dv-g.fr .dv-t .dv-cr.b2{left:7%}.dv-g.fr .dv-t .dv-cr.r{right:0;bottom:auto;top:calc(50% - var(--ch)*.652);height:calc(var(--ch)*1.304);transform-origin:100% 50%}.dv-g.fr .dv-t .dv-cr.t{right:12%;bottom:auto;top:0;transform-origin:50% 0}
.dv-at{display:inline-flex;gap:4px;margin-left:7px;vertical-align:1px}.dv-at i{width:7px;height:7px;border-radius:50%;background:#D3D7DD;transition:background .25s}.dv-dt em{font-style:normal;font-weight:600;color:#1D1D1F;margin-left:7px}
/* 밝은 사진 위에서도 이름이 잘 읽히게 */
.dv-g.fr .dv-t.ph::before{background:linear-gradient(180deg,rgba(0,0,0,.44),rgba(0,0,0,.24) 34px,rgba(0,0,0,0) 74px)}
/* 사람이 많으면 두 줄 : 시간은 이름 아래 왼쪽, 캐릭터는 오른쪽 */
.dv-g.fr.tw{grid-template-columns:repeat(2,minmax(0,1fr))}.dv-g.fr.tw .dv-t{border-radius:25px}.dv-g.fr.tw .dv-t:last-child:nth-child(odd){grid-column:1/-1}
.dv-g.fr.tw .dv-t .dv-ct{align-items:flex-start;justify-content:flex-start;gap:9px;padding:51px 15px 0;text-align:left}.dv-g.fr.tw .dv-t.sm .dv-ct b:not(:last-child){display:none}.dv-g.fr.tw .dv-t.wd .dv-ct{flex-direction:row;align-items:center;gap:14px;padding:44px 16px 10px}.dv-g.fr.tw .dv-t .dv-go{height:32px;padding:0 12px;border-radius:16px;font-size:12.5px}
.dv-g.fr.tw .dv-n{left:12px;top:11px;gap:8px;font-size:14px;max-width:calc(100% - 24px)}.dv-g.fr.tw .dv-n .av{width:30px;height:30px}.dv-g.fr.tw .dv-n small{font-size:12px}
.dv-g.fr.tw .dv-k{top:auto;right:10px;bottom:10px;height:23px;padding:0 9px;font-size:11.5px}.dv-g.fr.tw .dv-c{padding:26px 15px 11px;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dv-g.fr.tw .dv-k+.dv-c{padding-right:58px}
/* 그룹 : 제목을 누르면 다른 그룹으로 */
.mm-ov .dv-tt{display:inline-flex;align-items:center;gap:3px;max-width:100%;border:0;background:none;padding:4px 2px 0;color:#1D1D1F}.dv-tt b{font-size:17px;font-weight:600;letter-spacing:-.3px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dv-tt svg{flex:none;color:#8B95A1}.dv-dt .gn{display:inline-block;max-width:9.5em;margin-right:6px;font-style:normal;font-weight:600;color:#1D1D1F;overflow:hidden;text-overflow:ellipsis;vertical-align:bottom}
.mm-ov .gm-l button{height:60px}.gm-l .st{display:grid;grid-template-columns:1fr 1fr;width:36px;height:36px;border-radius:12px;overflow:hidden;flex:none}.gm-l .st i:last-child:nth-child(odd){grid-column:1/-1}.gm-l .tx{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.gm-l small{display:block;font-size:12.5px;font-weight:500;color:#8B95A1;margin-top:1px;overflow:hidden;text-overflow:ellipsis}.gm-l .ck{flex:none;color:var(--mil-green)}.gm-l hr{border:0;border-top:1px solid #F2F4F6;margin:6px 12px}.gm-l .ic{width:36px;height:36px;border-radius:12px;background:#F2F4F6;color:#4E5968;display:flex;align-items:center;justify-content:center;flex:none}
/* 그룹 만들기 · 초대 · 관리 */
.gi-in{display:block;width:100%;height:54px;box-sizing:border-box;border:0;border-radius:16px;background:#F2F4F6;padding:0 18px;font:600 16px ${FF};color:#191F28;outline:none;-webkit-appearance:none;appearance:none}.gi-in::placeholder{color:#A6AEB7;font-weight:500}.gi-in:focus{box-shadow:inset 0 0 0 2px var(--mil-green)}.gi-n{margin:8px 4px 12px;font-size:12.5px;line-height:1.5;color:#8B95A1;font-weight:500}
.gi-av{display:flex;gap:14px;overflow-x:auto;scrollbar-width:none;margin:2px -22px 20px;padding:2px 22px}.gi-av span{flex:none;width:58px;text-align:center;font-size:12.5px;font-weight:600;color:#4E5968;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gi-av i{display:flex;align-items:center;justify-content:center;width:54px;height:54px;margin:0 auto 6px;border-radius:50%;overflow:hidden;background:#F2F4F6}.mm-ask .no.rj{color:#B0B8C1;font-size:13px;margin-top:-6px}
.gi-top{text-align:center;padding:14px 0 4px}.gi-top .ss{display:flex;justify-content:center;margin-bottom:12px}.gi-top .ss i{width:52px;height:52px;border-radius:50%;overflow:hidden;background:#fff;box-shadow:0 0 0 3px #F7F8FA;display:flex;align-items:center;justify-content:center;margin-left:-12px}.gi-top .ss i:first-child{margin-left:0}.gi-top h2{margin:0;font-size:23px;font-weight:700;letter-spacing:-.6px}.gi-top p{margin:4px 0 0;font-size:14px;font-weight:500;color:#6B7684}
.ds-r .pa{width:42px;height:42px;border-radius:50%;overflow:hidden;background:#F2F4F6;display:flex;align-items:center;justify-content:center;flex:none}.ds-r .pa.w{opacity:.5}.mm-ov .gi-b{flex:none;height:34px;padding:0 13px;border:0;border-radius:17px;background:#F2F4F6;color:#4E5968;font-size:13px;font-weight:600}.mm-ov .gi-b.p{background:var(--mil-green);color:#fff}.gi-b+.gi-b{margin-left:-6px}.ds-r .ar{color:#B0B8C1;font-size:17px;font-weight:500}.mm-ov .ds-r.ln{min-height:56px;font-weight:600}.mm-ov .ds-r.rd{color:#E5484D}.ds-r .tx>span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* 하루 브이로그 */
.mm-ov .dv-tip{position:absolute;z-index:6;left:14px;top:calc(max(10px,env(safe-area-inset-top)) + 55px);padding:11px 16px 12px;border:0;border-radius:16px;background:#1D1D1F;color:#fff;font-size:14px;font-weight:500;letter-spacing:-.2px;box-shadow:0 10px 26px rgba(30,40,60,.2)}.dv-tip::before{content:'';position:absolute;left:66px;top:-4px;width:12px;height:12px;border-radius:3px;background:inherit;transform:rotate(45deg)}
.vl-st{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;margin:2px 14px 0}.vl-b{position:relative;border-radius:28px;overflow:hidden;background:#E4E7EB;box-shadow:0 16px 40px rgba(30,40,60,.13);isolation:isolate}.vl-b canvas,.vl-b video{position:absolute;inset:0;width:100%;height:100%;display:block}.vl-b video[hidden]{display:none}
.vl-in{flex:none;width:100%;max-width:448px;margin:0 auto;box-sizing:border-box;padding:14px 20px 0;text-align:center}.vl-ms{height:42px;display:flex;align-items:center;justify-content:center;font-size:14px;line-height:1.5;font-weight:500;color:#55555A;word-break:keep-all}.vl-pr{height:4px;border-radius:2px;background:#E1E4E8;overflow:hidden;margin:0 auto 6px;max-width:220px}.vl-pr i{display:block;height:100%;width:0;border-radius:2px;background:#1D1D1F}.vl-pr.done{visibility:hidden}
.vl-pp{display:flex;justify-content:safe center;gap:12px;margin-top:4px;overflow-x:auto;scrollbar-width:none}.mm-ov .vl-pp button{flex:none;width:46px;height:46px;padding:0;border:0;border-radius:50%;background:#fff;overflow:hidden;display:flex;align-items:center;justify-content:center;opacity:.35;transition:opacity .18s,box-shadow .18s}.mm-ov .vl-pp button.on{opacity:1;box-shadow:0 0 0 2.5px #F3F4F6,0 0 0 4.3px #1D1D1F}.vl-pp{padding:5px}
.vl-in .dv-seg{margin-top:10px}.mm-ov .vl-in .dv-seg button{padding:0 15px;font-size:13.5px}
.vl-ft{flex:none;display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;max-width:448px;margin:0 auto;box-sizing:border-box;padding:14px 20px calc(14px + env(safe-area-inset-bottom))}.mm-ov .vl-ft button{height:52px;border:0;border-radius:26px;font-size:16px;font-weight:600;letter-spacing:-.2px;background:#fff;color:#1D1D1F;transition:opacity .2s,transform .12s}.mm-ov .vl-ft button.p{background:#1D1D1F;color:#fff}.mm-ov .vl-ft button:disabled{opacity:.38}.mm-ov .vl-ft button:not(:disabled):active{transform:scale(.97)}
/* 아래 띠 : 하루의 색 (위 칸 색 / 아래 칸 색). 올린 시간에는 그 사진이 들어가요 (연인은 위가 상대, 아래가 나) */
.dv-hs{flex:none;display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:15px 14px calc(10px + env(safe-area-inset-bottom));-webkit-overflow-scrolling:touch}.dv-hs::-webkit-scrollbar{display:none}
.mm-ov .dv-hs button{flex:none;width:44px;border:0;background:none;padding:0;font-size:12px;font-weight:500;color:#6E6E73;text-align:center;font-variant-numeric:tabular-nums;-webkit-tap-highlight-color:transparent}.dv-hs button>i{position:relative;display:block;height:54px;margin-bottom:7px;border-radius:15px;overflow:hidden;transition:box-shadow .2s}
.mm-ov .dv-hs button.on{color:#1D1D1F;font-weight:600}.dv-hs button.on>i{box-shadow:0 0 0 2.5px #F3F4F6,0 0 0 4.3px #1D1D1F}.mm-ov .dv-hs button:disabled{color:#C4C7CC;cursor:default}.dv-hs button:disabled>i{opacity:.4}
.dv-hs i>span{position:absolute;left:0;right:0;overflow:hidden}.dv-hs i>.a{top:0;bottom:0}.dv-hs i>.u{top:0;height:50%}.dv-hs i>.d{bottom:0;height:50%}.dv-hs i>.u+.d{box-shadow:0 -1.5px 0 #F3F4F6}.dv-hs img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;max-width:none;opacity:0;transition:opacity .22s}.dv-hs img.ok{opacity:1}.dv-hs .mm-tx p{display:none}
.mm-ov .dv-hs .dd>i{display:flex;align-items:center;justify-content:center;background:#fff;color:#55555A}
.mm-ov.dv button:focus-visible{outline:2.5px solid #3182F6;outline-offset:2px}
@media (max-height:700px){.dv-ct{gap:12px}.dv-ct b{font-size:52px}}
@media (prefers-reduced-motion:reduce){.dv-cr .ey,.dv-cr.z .fc{animation:none!important}}
/* 하나 크게 보기 */
.dv-sg{flex:none;display:flex;gap:5px;padding:max(10px,env(safe-area-inset-top)) 18px 0}.dv-sg:empty{padding-bottom:0}.dv-sg i{flex:1;height:3.5px;border-radius:2px;background:#DBDFE4}.dv-sg i.on{background:#1D1D1F}
.dv-oh{flex:none;display:flex;align-items:center;gap:10px;padding:10px 14px 12px}.dv-oh .av{width:44px;height:44px;border-radius:50%;overflow:hidden;background:#fff;display:flex;align-items:center;justify-content:center;flex:none}.dv-oh>div{flex:1;min-width:0}.dv-oh b{display:block;font-size:17px;font-weight:600;letter-spacing:-.3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dv-oh small{display:block;font-size:12.5px;font-weight:500;color:#6E6E73;margin-top:1px}
.dv-ob{flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;padding:0 14px calc(26px + env(safe-area-inset-bottom))}.dv-m{position:relative;isolation:isolate;width:min(100%,520px,calc((100vh - 230px)*.8));width:min(100%,520px,calc((100dvh - 230px)*.8));flex:none;aspect-ratio:4/5;border-radius:36px;overflow:hidden;background:#DDE3EA;box-shadow:0 18px 44px rgba(30,40,60,.1)}
.dv-oc{flex:none;min-height:27px;padding:0 10px;text-align:center;font-size:17px;line-height:1.5;font-weight:600;letter-spacing:-.3px;word-break:keep-all}
/* 설정 */
.ds{padding:4px 18px calc(30px + env(safe-area-inset-bottom))}.ds h4{margin:24px 4px 10px;font-size:14px;font-weight:800;color:#4E5968}.ds-c{background:#fff;border:1px solid #EEF0F2;border-radius:22px;overflow:hidden}
.ds-r{display:flex;align-items:center;gap:13px;width:100%;min-height:70px;padding:12px 16px;border:0;background:none;text-align:left;font-size:16px;font-weight:800}.ds-r+.ds-r,.ds-r+.ds-s,.ds-s+.ds-r{border-top:1px solid #F2F4F6}.ds-r .ic{width:42px;height:42px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:var(--mil-soft);color:var(--mil-green);flex:none}.ds-r .ic.p{background:#FFF0F4;color:#E9718F}.ds-r .tx{flex:1;min-width:0}.ds-r small{display:block;margin-top:2px;font-size:12.5px;font-weight:600;color:#8B95A1;word-break:keep-all}
.sw{position:relative;width:50px;height:30px;border-radius:15px;background:#D8DCE1;flex:none;transition:background .2s}.sw::after{content:'';position:absolute;left:3px;top:3px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transition:transform .2s}.sw.on{background:var(--mil-green)}.sw.on::after{transform:translateX(20px)}
.ds-s{display:flex;align-items:center;justify-content:space-between;width:100%;height:50px;padding:0 16px 0 71px;border:0;background:none;font-size:14px;font-weight:700;color:#4E5968}
.ds-v{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}.ds-v button{border:2px solid #E8EBEE;border-radius:18px;background:#fff;padding:9px 7px 11px;font-size:12.5px;font-weight:800;color:#6B7684;letter-spacing:-.3px}.ds-v button.on{border-color:var(--mil-green);color:#191F28}.ds-v svg{display:block;width:100%;height:auto;margin-bottom:8px}
.ds p.n{margin:14px 6px 0;font-size:12.5px;line-height:1.65;color:#8B95A1;font-weight:500;word-break:keep-all}.ds p.n b{color:#4E5968}.ds-h{display:block;margin:22px auto 0;padding:9px 14px;border:0;background:none;font-size:13px;font-weight:700;color:#8B95A1;text-decoration:underline;text-underline-offset:3px}
.pk-l{max-height:46vh;overflow-y:auto;margin:6px -6px 0}.pk-l button{display:flex;align-items:center;gap:12px;width:100%;padding:9px 6px;border:0;background:none;text-align:left;font-size:15px;font-weight:800}.pk-l .av{width:44px;height:44px;border-radius:50%;overflow:hidden;background:#F2F4F6;display:flex;align-items:center;justify-content:center;flex:none}.pk-l span.t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pk-l small{display:block;font-size:12px;font-weight:600;color:#8B95A1}.pk-l i{width:26px;height:26px;border-radius:50%;border:2px solid #D8DCE1;flex:none;display:flex;align-items:center;justify-content:center;color:transparent}.pk-l .on i{background:var(--mil-green);border-color:var(--mil-green);color:#fff}
.pm{position:fixed;inset:0;z-index:141;background:#fff;color:#191F28;font-family:${FF};display:flex;flex-direction:column;opacity:0;transition:opacity .2s}.pm.in{opacity:1}.pm .bd{flex:1;min-height:0;overflow-y:auto;width:100%;max-width:448px;margin:0 auto;box-sizing:border-box;padding:max(46px,calc(env(safe-area-inset-top) + 30px)) 24px 16px}.pm h3{margin:0;font-size:26px;font-weight:900;letter-spacing:-.7px;line-height:1.3}.pm .sb{margin:10px 0 22px;font-size:14.5px;line-height:1.6;color:#6B7684;font-weight:500;word-break:keep-all}
.pm .it{display:flex;gap:14px;align-items:center;padding:13px 0;border-top:1px solid #F2F4F6}.pm .it:first-of-type{border:0}.pm .ic{width:46px;height:46px;border-radius:16px;background:var(--mil-soft);color:var(--mil-green);display:flex;align-items:center;justify-content:center;flex:none}.pm .it b{font-size:16px;font-weight:800}.pm .it em{font-style:normal;font-size:11px;font-weight:800;color:#6B7684;background:#F2F4F6;border-radius:7px;padding:3px 7px;margin-left:6px;vertical-align:1px}.pm .it p{margin:3px 0 0;font-size:13px;line-height:1.5;color:#6B7684;font-weight:500;word-break:keep-all}
.pm .nt{margin:16px 0 0;padding:14px 16px;border-radius:16px;background:#F7F8F9;font-size:12.5px;line-height:1.65;color:#6B7684;font-weight:500;word-break:keep-all}.pm .ft{flex:none;width:100%;max-width:448px;margin:0 auto;box-sizing:border-box;padding:10px 20px calc(16px + env(safe-area-inset-bottom))}.pm .ft button{width:100%;height:56px;border:0;border-radius:18px;background:#191F28;color:#fff;font:800 16px ${FF}}
`; document.head.appendChild(st);
  }
  const idOf = P => P.id || P.uid;
  function people(g) { const m = ME(), p = PT(); if (g === 'c') return [p, m].filter(Boolean); if (isG(g)) return inGroup(GR(g)).filter(x => idOf(x) !== m.id).concat([m]); return friendList().filter(f => D.from.includes(f.uid)).concat([m]); }
  /* 시간마다 다른 무광 파스텔 [위 칸, 아래 칸]. 밝기 · 진하기 · 색상(OKLCH) 으로 정해서 24가지가 고르게 보여요 : 밤 = 라벤더, 해 뜰 때 = 복숭아, 낮 = 하늘 · 민트, 해 질 때 = 살구 */
  const HUE = [[.835, .042, 277, .855, .038, 300], [.838, .041, 281, .858, .038, 304], [.842, .04, 286, .862, .038, 310], [.846, .04, 291, .867, .038, 318], [.852, .039, 298, .875, .037, 332], [.86, .038, 308, .886, .038, 352], [.87, .037, 326, .898, .04, 18], [.88, .036, 352, .908, .042, 50],
    [.893, .034, 24, .921, .044, 80], [.897, .03, 234, .926, .044, 90], [.892, .033, 237, .926, .042, 94], [.888, .035, 240, .918, .036, 152], [.884, .037, 242, .913, .034, 190], [.883, .038, 244, .912, .034, 202], [.886, .036, 242, .915, .034, 172], [.89, .034, 240, .925, .038, 98],
    [.892, .033, 264, .923, .043, 82], [.88, .037, 304, .906, .046, 58], [.868, .04, 320, .891, .048, 30], [.858, .041, 307, .879, .045, 6], [.85, .041, 295, .869, .042, 340], [.842, .042, 286, .861, .04, 318], [.836, .042, 281, .856, .039, 306], [.834, .042, 278, .854, .038, 302]];
  function rgb(L, a, b) {
    const l = Math.pow(L + .3963377774 * a + .2158037573 * b, 3), m = Math.pow(L - .1055613458 * a - .0638541728 * b, 3), s = Math.pow(L - .0894841775 * a - 1.291485548 * b, 3);
    return `rgb(${[4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, 1.2684380046 * -l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(v => Math.round(255 * (v <= .0031308 ? 12.92 * Math.max(0, v) : 1.055 * Math.pow(Math.min(1, v), 1 / 2.4) - .055))).join()})`;
  }
  const inks = {}, lab3 = (L, C, h) => [L, C * Math.cos(h * Math.PI / 180), C * Math.sin(h * Math.PI / 180)];
  /* 바탕색 하나에서 숫자(d) · 글씨(n) · 진한 색(s) 을 만들어요. 노란 칸의 글씨는 국방색이 되지 않게 살짝 주황 쪽으로 */
  function ink(m) { const q = Math.atan2(m[2], m[1]), w = q > 1.2 && q < 2.1 ? q - .42 : q, to = (L, C) => rgb(L, Math.cos(w) * C, Math.sin(w) * C); return { b: rgb(m[0], m[1], m[2]), d: to(m[0] - .325, .08), n: to(.4, .055), s: rgb(m[0] - .075, m[1] * 1.7, m[2] * 1.7), p: rgb(.94, m[1] * .4, m[2] * .4) }; }
  function hue(h, t) {   // t = 0 맨 위 칸 … 1 맨 아래 칸
    const k = h + '/' + t; if (inks[k]) return inks[k]; const v = HUE[h], A = lab3(v[0], v[1], v[2]), B = lab3(v[3], v[4], v[5]); return inks[k] = ink(A.map((x, i) => x + (B[i] - x) * t));
  }
  /* 친구마다 정해진 색 (나는 올리브빛) */
  const PAL = [[.9, .05, 160], [.925, .056, 88], [.885, .05, 306], [.9, .056, 34], [.893, .045, 240], [.897, .05, 2], [.905, .042, 200], [.915, .056, 62], [.872, .048, 278], [.92, .05, 118], [.888, .052, 334], [.845, .038, 68]];
  function hueOf(P, g) { const m = ME(), L = isG(g) ? mates(GR(g)).filter(u => m && u !== m.id) : FL().map(f => f.uid), i = P && m && P.id === m.id ? -1 : Math.max(0, L.sort().indexOf(idOf(P))), k = 'p' + i; return inks[k] || (inks[k] = ink(lab3(...(i < 0 ? [.905, .04, 122] : PAL[i % PAL.length])))); }
  function fitTx(t, top, bot, lo = 13, hi = 26) {   // 글 크기 : 칸에 들어가는 가장 큰 크기. 그래도 넘치면 … 로 줄여요
    const w = t.querySelector('.mm-tx'), p = w && w.firstElementChild, H = t.clientHeight - top - bot; if (!p || H <= 0) return; w.style.boxSizing = 'border-box'; w.style.padding = `${top}px 0 ${bot}px`;
    const LH = 1.36, ok = f => { p.style.cssText = `display:block;overflow:visible;line-height:${LH};font-size:${f}px`; return p.offsetHeight <= H + 1; };
    if (!ok(lo)) { p.style.cssText = `display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:${Math.max(1, Math.floor((H + 1) / (lo * LH)))};overflow:hidden;line-height:${LH};font-size:${lo}px`; return; } while (hi - lo > .5) { const c = (lo + hi) / 2; if (ok(c)) lo = c; else hi = c; } ok(lo);
  }
  const duo = h => `linear-gradient(${hue(h, 0).b} 50%,${hue(h, 1).b} 50%)`;
  /* 빼꼼 캐릭터 : 외곽선 없이 납작한 얼굴. zz = 눈 감고 자는 모습 */
  function face(k, zz) {
    const [b, d, s] = { tiger: ['#FFFFFF', '#33363D', '#E8EAED'], bear: ['#CDA686', '#4A372E', '#EDD9C8'], cat: ['#6A6D78', '#3A3C45', '#FFFFFF'], gamja: ['#E8CB98', '#473A2A', '#CFAA6E'] }[k], W = k === 'bear' ? 20 : k === 'gamja' ? 17 : 18, y = k === 'cat' ? 62 : 60;
    const ln = (p, w) => `<path d="${p}" fill="none" stroke="${d}" stroke-width="${w}" stroke-linecap="round"/>`, two = (cx, cy, r, f) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}"/><circle cx="${120 - cx}" cy="${cy}" r="${r}" fill="${f}"/>`, hd = '<path d="M60 13c30 0 49 18 49 47 0 32-20 52-49 52S11 92 11 60c0-29 19-47 49-47z" fill="' + b + '"/>';
    const eyes = [60 - W, 60 + W].map(x => zz ? ln(`M${x - 6} ${y}c1.6 4.6 10.4 4.6 12 0`, 3.4) : `<ellipse class="ey" cx="${x}" cy="${y}" rx="4.3" ry="5.2" fill="${d}"/>`).join(''), nose = `<path d="M55.400 67.800h9.200c1.600 0 2.400 1.900 1.200 3l-4.200 4.200c-.9.9-2.300.9-3.200 0l-4.200-4.200c-1.200-1.100-.4-3 1.200-3z" fill="${d}"/>` + ln('M60 76c-.2 4.400-6.400 5.400-9 2M60 76c.2 4.400 6.400 5.400 9 2', 2.7);
    if (k === 'tiger') return two(25, 27, 15.5, b) + two(25, 27, 7.6, s) + hd + ln('M60 21.500v11.500M48 24l2.600 7.400M72 24l-2.600 7.400M15.500 56l9.500 1.800M16.500 68.500l9-.6M104.500 56l-9.500 1.800M103.500 68.500l-9-.6', 4.8) + eyes + nose;
    if (k === 'bear') return two(26, 26, 15.5, b) + two(26, 26, 7.8, s) + hd + `<ellipse cx="60" cy="76" rx="19" ry="14.500" fill="${s}"/>` + eyes + `<ellipse cx="60" cy="69.500" rx="6" ry="4.300" fill="${d}"/>` + ln('M60 74c-.2 5-6 6-8.600 2.800M60 74c.2 5 6 6 8.600 2.800', 2.7);
    if (k === 'cat') return `<path d="M10.500 56 13.500 9.500c.3-5 4.900-7.100 8.500-3.700L54 35zM109.500 56l-3-46.500c-.3-5-4.900-7.100-8.500-3.700L66 35z" fill="${b}"/><path d="M19 40l1.700-24.500L43 35zM101 40l-1.700-24.500L77 35z" fill="#EFB4BA"/>` + hd + `<path d="M60 30c2.500 14 9 17.500 20 20.500 14 3.800 20 11.500 20 24.500 0 24-16 38-40 38S20 99 20 75c0-13 6-20.700 20-24.500C51 47.500 57.500 44 60 30z" fill="${s}"/>` + eyes + `<g transform="translate(0 1)">${nose}</g>`;
    return `<path d="M62 11c27 0 43 17 46.500 43C112 82 96 114 60 114S8 84 12 55C15.500 29 35 11 62 11z" fill="${b}"/><g fill="${s}"><ellipse cx="34" cy="34" rx="4.600" ry="3" transform="rotate(-24 34 34)"/><ellipse cx="88" cy="38" rx="3.600" ry="2.500" transform="rotate(20 88 38)"/><ellipse cx="22" cy="72" rx="3.200" ry="2.400"/><ellipse cx="97" cy="74" rx="4" ry="2.700" transform="rotate(-16 97 74)"/><ellipse cx="62" cy="25" rx="2.800" ry="2"/></g>` + eyes + ln('M52.500 70.500c2.200 5.400 12.800 5.400 15 0', 3);
  }
  const napping = (P, h) => P.gender === 'M' ? h >= 22 || h < 6 : h < 7;   // 군인은 22시 취침 · 6시 기상
  /* 자세 : 아래(b) · 오른쪽 옆(r) · 위에서 거꾸로(t). 연인 화면은 항상 아래, 친구 화면은 시간마다 바뀌어요 */
  const POSE = { b1: ['0 0 120 92', 'rotate(-7 60 98)'], b2: ['0 0 120 92', 'rotate(8 60 98)'], r: ['0 0 92 120', 'translate(0 120) rotate(-90)'], t: ['0 0 120 92', 'rotate(180 60 46)'] }, poseAt = (i, h) => ['b1', 'r', 'b2', 't'][(i + h) % 4];
  const crit = (P, zz, ps) => { const k = P ? kindEmo(P) : 'bear', [vb, tf] = POSE[ps] || ['0 0 120 92', '']; return `<svg class="dv-cr${ps ? ' ' + ps : ''}${zz ? ' z' : ''}" data-k="${k}" viewBox="${vb}" aria-hidden="true"><g transform="${tf}"><g class="fc">${face(k, zz)}</g></g></svg>`; };
  function hop(c) {   // 누르면 폴짝. 자고 있었으면 잠깐 눈을 떠요
    if (c.classList.contains('z') && !c._wk) { const g = c.querySelector('.fc'); c._wk = 1; g.innerHTML = face(c.dataset.k, false); setTimeout(() => { c._wk = 0; g.innerHTML = face(c.dataset.k, true); }, 1500); }
    const X = c.classList.contains('r'), s = c.classList.contains('t') ? -1 : 1, k = (v, a, b) => `translate${X ? 'X' : 'Y'}(${v * s}px) scale(${X ? `${b},${a}` : `${a},${b}`})`;
    if (c.animate && !calm()) c.animate([{ transform: 'none' }, { transform: k(4, 1.05, .93), offset: .2 }, { transform: k(-13, .98, 1.04), offset: .5 }, { transform: k(2, 1.03, .97), offset: .78 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
  }
  /* 아직 안 켠 상대에게 말하기 (카카오톡 · 문자 등 공유 창) */
  async function askOn(g) {
    const url = location.origin + location.pathname, text = g === 'c' ? '우리 일상 공유하자! 1시간마다 서로 뭐 하는지 볼 수 있어.\n짬타이거 → 설정 → 일상 공유에서 ‘연인’을 켜줘' : '우리 서로 일상 공유하자! 1시간마다 뭐 하는지 볼 수 있어.\n짬타이거 → 설정 → 일상 공유에서 ‘친구’를 켜고 나를 골라줘';
    try { if (navigator.share) return await navigator.share({ text, url }); await navigator.clipboard.writeText(text + '\n' + url); toast('문구를 복사했어요. 붙여넣어 보내세요'); } catch (e) { if (!e || e.name !== 'AbortError') toast('공유 창을 열지 못했어요'); }
  }
  function view_(opt) {
    opt = opt || {}; const m = ME(); if (!m) return; css(); css2();
    const o = Z.ov('dv'), hc = !!PT(), hf = hasF(), S = { g: isG(opt.g) && !(GR(opt.g) && GR(opt.g).status === 'joined') ? aud() : opt.g || aud(), day: opt.day || T(), h: opt.h == null ? HH() : opt.h, live: opt.h == null || opt.h === HH(), dir: 0 }; if (S.g === 'f' && !hf) S.g = 'c'; if (S.g === 'c' && !hc && hf) S.g = 'f';
    let B = null, io = null, il = null, sig = '', hB = null, hl = null, hsig = '';
    o.innerHTML = `<div class="dv-hd"><div class="dv-gl"><button class="mm-bk dv-gb" aria-label="닫기">${IC.x(19)}</button><button class="dv-gb" data-x="vlog" aria-label="하루 브이로그 만들기">${svg(21, 2, '<rect x="3.2" y="5" width="17.6" height="14" rx="4.2"/><path d="M10.4 9.3v5.4l4.5-2.7z" fill="currentColor" stroke-linejoin="round"/>')}</button></div><div class="dv-mid"></div><div class="dv-gp"><button data-x="cal" aria-label="지난 추억 보기">${svg(20, 2, '<rect x="3.5" y="5" width="17" height="15.5" rx="4"/><path d="M8 3v4M16 3v4M3.5 10.2h17"/>')}</button><button data-x="set" aria-label="일상 공유 설정">${svg(20, 2, '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>')}</button></div></div>
      <div class="dv-bd"></div><div class="dv-hs"></div>`;
    const bd = o.querySelector('.dv-bd'), hs = o.querySelector('.dv-hs'), mid = o.querySelector('.dv-mid'), drop = b => { if (b) setTimeout(b.free, 600); }, clean = () => { if (io) io.disconnect(); if (il) il.disconnect(); drop(B); io = il = B = null; };
    let dt = null, mk = ''; function head() {   // 제목 : 연인 · 친구는 고르기 단추, 그룹은 이름 (누르면 다른 그룹 · 사람 관리)
      const G = isG(S.g) ? GR(S.g) : null, k = G ? 'g' + G.id + G.name : 'cf'; if (mk !== k) {
        mk = k; mid.innerHTML = (G ? `<button type="button" class="dv-tt" aria-haspopup="menu"><b>${E(G.name)}</b>${svg(17, 2.6, '<path d="m7 10 5 5 5-5"/>')}</button>` : hc && hf ? '<div class="dv-seg"><button data-g="c">연인</button><button data-g="f">친구</button></div>' : `<b>${hf && !hc ? '친구들의 일상' : '우리의 일상'}</b>`) + '<span class="dv-dt"></span>'; dt = mid.querySelector('.dv-dt');
        const t = mid.querySelector('.dv-tt'); if (t) t.onclick = () => gMenu(o, S.g, id => { S.g = id; paintV(); }); mid.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { S.g = b.dataset.g; if (PT() && hasF()) setMode_(S.g); paintV(); });
      } mid.querySelectorAll('[data-g]').forEach(b => b.classList.toggle('on', b.dataset.g === S.g)); o.querySelector('[data-x=set]').setAttribute('aria-label', G ? '그룹 사람 관리' : '일상 공유 설정');
    }
    const last = () => S.day === T() ? HH() : 23, nowOn = () => S.day === T() && S.h === HH(), canPost = () => nowOn() && (isG(S.g) || (S.g === 'f' ? D.set.friends && D.inc.length > 0 : D.set.couple || !!vacOn(T())));
    async function go(h, day) {
      if (day && day > T()) return; const was = S.day + String(S.h).padStart(2, '0'); if (day) S.day = day; S.h = Math.max(0, Math.min(last(), h)); S.live = nowOn(); const to = S.day + String(S.h).padStart(2, '0'); S.dir = to > was ? 1 : to < was ? -1 : 0; paintV();
      const k = S.day; if (D.rows[k]) return; try { await loadDay(k); } catch (e) { if (!o._closed) alertX('불러오지 못했어요', errHTML(e)); return; } if (!o._closed && S.day === k) { S.dir = 0; paintV(); }
    }
    const step = n => { const d = pdL(S.day); if (n < 0 && S.h === 0) { d.setDate(d.getDate() - 1); return go(23, ymdL(d)); } if (n > 0 && S.h >= last()) { if (S.day >= T()) return; d.setDate(d.getDate() + 1); return go(0, ymdL(d)); } go(S.h + n); };
    /* 한 칸 : 올렸으면 사진 · 움짤 · 글, 안 올렸으면 그 시간의 파스텔 색에 시간만 */
    function tile(P, i, n, tw) {
      const fr = S.g !== 'c', c = fr && P ? hueOf(P, S.g) : hue(S.h, n < 2 ? 0 : i / (n - 1)), time = `<b>${String(S.h).padStart(2, '0')}:00</b>`, open = (ct, a, nm, off) => `<div class="dv-t bl" style="--b:${c.b};--d:${c.d};--n:${c.n}"${a || ''}>${crit(P, off || !P || napping(P, S.h), fr ? !P ? 'b1' : tw ? (i + S.h) % 3 === 0 || (P.id === m.id && nowOn() && n % 2 === 0) ? 'r' : 'b1' : poseAt(i, S.h) : '')}<div class="dv-ct">${ct}</div>${nm}</div>`;
      if (!P && isG(S.g)) { const G = GR(S.g), w = inGroup(G, 'invited'); return open(`<p>${w.length ? `${E(w.slice(0, 3).map(nameOf).join(', '))}${w.length > 3 ? ` 외 ${w.length - 3}명` : ''}님을<br>기다리고 있어요` : '아직 그룹에 나만 있어요'}</p>${G && G.owner === m.id ? '<button type="button" class="dv-go gl" data-ask="g">친구 더 초대하기</button>' : ''}`, '', ''); }
      if (!P) return open(`<p>아직 일상을 보여주는 친구가 없어요</p><button type="button" class="dv-go gl" data-ask="f">같이 하자고 하기</button>`, '', '');
      const mine = P.id === m.id, u = idOf(P), L = rowsOf(u, S.day, S.h, S.g), x = L[L.length - 1], nm = `<div class="dv-n"><span class="av">${ava(P)}</span><b>${E(mine ? '나' : nameOf(P))}</b>${x ? `<small>${hm(new Date(x.taken_at))}</small>` : ''}</div>`;
      if (x) return `<div class="dv-t ${x.path ? 'ph' : 'tx'}" style="${x.path ? '' : `--fg:${Z.bgOf(x.bg).fg}`}" data-u="${u}">${media(x)}${nm}${L.length > 1 ? `<span class="dv-k">${L.length}개</span>` : ''}${x.caption ? `<div class="dv-c">${E(x.caption)}</div>` : ''}</div>`;
      if (mine && nowOn()) return canPost() ? open(time + '<button type="button" class="dv-go">눌러서 올리기</button>', ' data-add="1"', nm) : open(time + '<button type="button" class="dv-go">나도 공유 켜기</button>', ' data-set="1"', nm);
      if (!mine && D.rows[S.day] && !shares(u, S.g) && !D.rows[S.day].some(y => y.user_id === u)) return open(time + `<button type="button" class="dv-go gl" data-ask="${S.g}">공유 켜달라고 하기</button>`, '', nm, true);
      return open(time, '', nm);
    }
    /* 아래 띠 : 하루의 색 */
    function strip(P, df) {
      const ids = P.filter(Boolean).map(idOf), n = last(), two = S.g === 'c' && ids.length === 2, fr = S.g !== 'c' && ids.length > 1, H = fr ? P.map(q => hueOf(q, S.g)) : [], bars = h => `linear-gradient(${ids.map((u, j) => `${rowsOf(u, S.day, h, S.g).length ? H[j].s : H[j].p} ${j / ids.length * 100}% ${(j + 1) / ids.length * 100}%`).join()})`, at = Array.from({ length: n + 1 }, (_, h) => ids.map(u => { const L = rowsOf(u, S.day, h, S.g); return L.length ? { u, x: L[L.length - 1] } : null; }).filter(Boolean).slice(0, fr ? 99 : 2)), k = [S.g, S.day, n, ids.join(), at.map(a => a.map(y => y.x.id).join('.')).join()].join('|'), fresh = k !== hsig;
      if (fresh) {
        hsig = k; if (hl) hl.disconnect(); drop(hB); hB = Z.bag(); const pic = (y, c) => `<span class="${c}">${y.x.path ? `<img data-p="${E(y.x.clip ? y.x.path : y.x.thumb || y.x.path)}" alt="">` : Z.txHTML(y.x)}</span>`, ch = d => svg(16, 2.6, d < 0 ? '<path d="m14.5 6-6 6 6 6"/>' : '<path d="m9.5 6 6 6-6 6"/>');
        hs.innerHTML = `<button type="button" class="dd" data-dd="-1"><i>${ch(-1)}</i>${df === 0 ? '어제' : '전날'}</button>${Array.from({ length: 24 }, (_, h) => { const a = at[h] || [], off = h > n; return `<button type="button" data-h="${h}"${off ? ' disabled' : ''} aria-label="${h}시${a.length ? ' 올라온 일상 있음' : ''}"><i style="background:${fr ? bars(h) : duo(h)}">${fr ? '' : a.map((y, i) => pic(y, two ? (y.u === ids[0] ? 'u' : 'd') : a.length > 1 ? (i ? 'd' : 'u') : 'a')).join('')}</i>${df === 0 && h === n ? '지금' : h}</button>`; }).join('')}${df > 0 ? `<button type="button" class="dd" data-dd="1"><i>${ch(1)}</i>${df === 1 ? '오늘' : '다음날'}</button>` : ''}`;
        hs.querySelectorAll('[data-h]').forEach(b => b.onclick = () => go(+b.dataset.h)); hs.querySelectorAll('[data-dd]').forEach(b => b.onclick = () => { const q = pdL(S.day); q.setDate(q.getDate() + +b.dataset.dd); const d = ymdL(q); go(d >= T() ? HH() : 23, d); }); hl = Z.lazy(hs, hB, hs);
      }
      let on = null; hs.querySelectorAll('[data-h]').forEach(b => { const y = +b.dataset.h === S.h; b.classList.toggle('on', y); if (y) { on = b; b.setAttribute('aria-current', 'true'); } else b.removeAttribute('aria-current'); });
      if (on) { const left = on.offsetLeft - hs.clientWidth / 2 + on.offsetWidth / 2; if (fresh || calm() || !hs.scrollTo) hs.scrollLeft = left; else hs.scrollTo({ left, behavior: 'smooth' }); }
    }
    function paintV() {
      if (o._closed) return; if (S.live && (S.day !== T() || S.h !== HH())) { S.day = T(); S.h = HH(); S.dir = 1; } if (isG(S.g) && !(GR(S.g) && GR(S.g).status === 'joined')) { toast('이 그룹은 이제 볼 수 없어요'); return Z.closeOv(o); } head(); let P = people(S.g); if (S.g !== 'c' && P.length === 1) P = [null].concat(P); const n = P.length, d = pdL(S.day), df = Math.round((pdL(T()) - d) / 864e5);
      const fr = S.g !== 'c' && !!P[0], here = P.map(q => !!q && rowsOf(idOf(q), S.day, S.h, S.g).length > 0), full = here.every(Boolean);
      const md = `${d.getMonth() + 1}월 ${d.getDate()}일`, D1 = `${df === 1 ? '어제 ' : ''}${md} ${KO[d.getDay()]}요일`, up = here.filter(Boolean).length, dots = !fr ? '' : full ? '<em>전원 출석!</em>' : `<span class="dv-at" role="img" aria-label="이 시간에 ${n}명 중 ${up}명이 올렸어요">${P.map((q, i) => `<i${here[i] ? ` style="background:${hueOf(q, S.g).s}"` : ''}></i>`).join('')}</span>`;
      for (const t of [D1 + dots, md + dots, md + (up ? `<em>${up}명 올림</em>` : '')]) { dt.innerHTML = t; if (dt.offsetWidth <= mid.clientWidth - 12) break; }   // 사람이 많으면 점 대신 몇 명인지로
      strip(P, df);
      const s = [S.g, S.day, S.h, !D.rows[S.day], nowOn(), canPost(), ...P.map(q => { if (!q) return '-'; const L = rowsOf(idOf(q), S.day, S.h, S.g); return idOf(q) + L.map(x => x.id).join('.') + shares(idOf(q), S.g); })].join('|'); if (s === sig) return; const old = bd.querySelector('.dv-g:not(.old)'), had = !!old && !calm(), dir = S.dir; S.dir = 0; sig = s; clean(); B = Z.bag(); bd.querySelectorAll('.old').forEach(e => e.remove());
      const g = document.createElement('div'), mn = S.g !== 'c', BH = bd.clientHeight, tw = mn && n > 3 && (n > 5 || (BH - 8 * (n - 1)) / n < 104), rn = tw ? Math.ceil(n / 2) : n, hb = (BH - 8 * (rn - 1)) / rn, long = mn ? tw && hb < 92 : n > 4, rh = long ? 120 : hb; g.className = 'dv-g ' + (long ? 'nx' : 'n' + n) + (mn ? ' fr' : '') + (tw ? ' tw' : ''); g.innerHTML = P.map((q, i) => tile(q, i, n, tw)).join('');
      if (S.g !== 'c') { g.style.setProperty('--fs', Math.round(Math.max(30, Math.min(54, rh * .25))) + 'px'); g.style.setProperty('--ch', Math.round(rh > 190 ? Math.min(104, rh * .355) : Math.min(64, rh * .46)) + 'px'); }
      if (tw) [...g.children].forEach((t, i) => {   // 좁은 칸 : 캐릭터가 시간 · 버튼을 안 가리는 크기로
        const wide = i === n - 1 && n % 2 === 1, W = (bd.clientWidth - 28 - (wide ? 0 : 8)) / (wide ? 1 : 2), bt = !!t.querySelector('.dv-go'), sm = bt && !wide && rh < 168, side = !!t.querySelector('.dv-cr.r'), fs = Math.round(Math.max(28, Math.min(38, rh * .22))), low = 51 + (sm ? 0 : fs) + (bt ? sm ? 32 : 41 : 0), right = wide ? 16 + fs * 2.7 + (bt ? 122 : 0) : 15 + Math.max(sm ? 0 : fs * 2.7, bt ? 104 : 0);
        t.classList.toggle('sm', sm); t.classList.toggle('wd', wide); t.style.setProperty('--fs', fs + 'px'); t.style.setProperty('--ch', Math.round(Math.max(26, side ? Math.min(rh * .46, 64, W - right - 8) : Math.max(wide ? 0 : Math.min(rh * .42, 84, rh - low - 6), Math.min(rh * .46, 64, (W * .92 - right - 6) / 1.304)))) + 'px');
      });
      if (S.g === 'c' && n === 2 && full) g.insertAdjacentHTML('beforeend', `<span class="dv-ht">${svg(25, 0, '<path fill="currentColor" d="M12 20.3C5.600 16.200 3 12.700 3 9.200 3 6.500 5.100 4.500 7.600 4.500c1.800 0 3.400 1 4.400 2.600 1-1.600 2.600-2.600 4.400-2.600C18.900 4.500 21 6.500 21 9.200c0 3.500-2.600 7-9 11.100z"/>')}</span>`);
      if (had && !long) { old.classList.add('old'); setTimeout(() => old.remove(), 340); } else if (old) old.remove(); bd.appendChild(g); bd.classList.toggle('sc', long); if (mn) g.querySelectorAll('.dv-t.tx').forEach(t => fitTx(t, 44, t.querySelector('.dv-k') && tw ? 36 : rh < 190 ? 10 : 44));
      il = Z.lazy(bd, B, bd); io = Z.playVisible(bd, B, bd); if (had && g.animate) { g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' }); if (dir) g.querySelectorAll('.dv-ct b').forEach(b => b.animate([{ transform: `translate3d(${dir * 34}px,0,0)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' })); }
      if (!calm() && g.animate && (!had || dir)) g.querySelectorAll('.dv-cr').forEach((c, i) => c.animate([{ transform: `translate${c.classList.contains('r') ? 'X' : 'Y'}(${(c.classList.contains('t') ? -1 : 1) * (had ? 48 : 112)}%)` }, { transform: 'none' }], { duration: had ? 420 : 620, delay: had ? i * 50 : 160 + i * 90, easing: 'cubic-bezier(.2,1.3,.36,1)', fill: 'backwards' }));
      const ht = g.querySelector('.dv-ht'); if (ht && ht.animate && !calm()) ht.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.18)', offset: .6 }, { transform: 'none' }], { duration: 460, delay: had ? 60 : 320, easing: 'ease-out', fill: 'backwards' });
      g.querySelectorAll('.dv-t').forEach(t => t.onclick = e => { const cr = e.target.closest('.dv-cr'); if (cr) return hop(cr); const a = e.target.closest('[data-ask]'); if (a) return a.dataset.ask === 'g' ? D.addTo(S.g) : askOn(a.dataset.ask); if (t.dataset.add) return Z.postNow(() => paintV(), { g: isG(S.g) ? S.g : null }); if (t.dataset.set) return S.g === 'f' && FL().length ? askName().then(ok => { if (ok) D.pickFriends(() => paintV()); }) : D.settings(); if (!t.dataset.u) return; const q = P.find(y => y && idOf(y) === t.dataset.u), L = rowsOf(t.dataset.u, S.day, S.h, S.g); if (L.length) one(L, L.length - 1, q, () => paintV()); });
    }
    let tx = null; bd.addEventListener('touchstart', e => { tx = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true }); bd.addEventListener('touchend', e => { if (!tx) return; const t = e.changedTouches[0], dx = t.clientX - tx.x, dy = t.clientY - tx.y; tx = null; if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.6) step(dx < 0 ? 1 : -1); }, { passive: true });
    o.querySelector('.mm-bk').onclick = () => Z.closeOv(o); o.querySelector('[data-x=set]').onclick = () => isG(S.g) ? D.groupInfo(S.g) : D.settings(); o.querySelector('[data-x=cal]').onclick = () => window.openMemories();
    const tip = () => { const b = o.querySelector('.dv-tip'); if (b) b.remove(); LSet('zt_vlog_tip', '1'); }; o.querySelector('[data-x=vlog]').onclick = () => { tip(); D.vlog({ day: S.day, g: S.g }); };
    if (!LG('zt_vlog_tip')) { const b = document.createElement('button'); b.type = 'button'; b.className = 'dv-tip'; b.textContent = '하루를 영상 하나로 만들어요'; b.onclick = tip; o.appendChild(b); }
    /* 친구 · 그룹 화면 : 깨어 있는 캐릭터가 가끔 혼자 폴짝 */
    const idle = setInterval(() => { if (S.g === 'c' || document.hidden || calm() || [...document.querySelectorAll('.mm-ov')].pop() !== o) return; const L = bd.querySelectorAll('.dv-g:not(.old) .dv-cr:not(.z)'); if (L.length) hop(L[Math.floor(Math.random() * L.length)]); }, 4600);
    D.onData = D.onHour = () => paintV(); o._onClose = () => { clearInterval(idle); clean(); if (hl) hl.disconnect(); drop(hB); if (document.querySelectorAll('.mm-ov.dv:not(.dv1)').length <= 1) D.onData = D.onHour = null; }; paintV(); refresh(false); return o;
  }
  /* ================= 하루 브이로그 =================
     사람 수만큼 똑같은 크기로 나눠 화면을 꽉 채워요 (여백 · 테두리 없음). 누군가 올린 시간만 차례로 이어 붙이고,
     그 시간에 안 올린 사람 칸은 앱과 같은 파스텔 색에 캐릭터가 나와요. 영상은 이 폰 안에서 만들고, 이름은 넣지 않아요 */
  const VR = { phone: () => { const a = Math.min(screen.width, screen.height), b = Math.max(screen.width, screen.height), r = a / b; return r > .42 && r < .6 ? r : .4615; }, story: () => 9 / 16 };
  const FCV = {}; function faceCv(k, zz) { const y = k + (zz ? 1 : 0); return FCV[y] || (FCV[y] = new Promise((res, rej) => { const im = new Image(); im.onload = () => { const c = Z.mk(480, 440); c.getContext('2d').drawImage(im, 0, 0, 480, 440); res(c); }; im.onerror = () => { delete FCV[y]; rej(new Error('face')); }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 110" width="480" height="440">${face(k, zz)}</svg>`); })); }
  D.vlog = async function (opt) {
    opt = opt || {}; const m = ME(); if (!m) return; css(); css2(); if (!Z.canVideo()) return alertX('하루 브이로그', '이 브라우저에서는 영상 만들기를 지원하지 않아요.<br>사파리나 크롬을 최신 버전으로 업데이트해 주세요.');
    const g = opt.g || 'c', day = opt.day || T(), dt = pdL(day), v = vacOn(day), RF = `ui-rounded,"SF Pro Rounded",${FF}`; let rows = opt.rows; if (!rows) try { rows = D.rows[day] || await loadDay(day); } catch (e) { return alertX('불러오지 못했어요', errHTML(e)); }
    const all = (opt.rows ? [PT(), ...FL(), m].filter(Boolean) : people(g)).map(P => ({ P, L: opt.rows ? rows.filter(x => x.user_id === idOf(P)) : rowsOf(idOf(P), day, null, g) })).filter(q => q.L.length);
    if (!all.length) return toast(day === T() ? '오늘 올린 일상이 하나라도 있으면 만들 수 있어요' : '이날은 올린 일상이 없어요');
    const o = Z.ov('dv vl mm-mk'); o.innerHTML = `<div class="dv-hd"><button class="mm-bk dv-gb" aria-label="닫기">${IC.x(19)}</button><div class="dv-mid"><b>하루 브이로그</b><span class="dv-dt">${isG(g) && GR(g) ? `<i class="gn">${E(GR(g).name)}</i>` : ''}${dt.getMonth() + 1}월 ${dt.getDate()}일 ${KO[dt.getDay()]}요일</span></div><span></span></div><div class="vl-st"><div class="vl-b"><canvas></canvas><video playsinline muted loop hidden></video></div></div>
      <div class="vl-in"><div class="vl-pr"><i></i></div><div class="vl-ms" aria-live="polite"></div>${all.length > 1 ? `<div class="vl-pp">${all.map((q, i) => `<button type="button" class="on" data-i="${i}" aria-pressed="true" aria-label="${E(q.P.id === m.id ? '나' : nameOf(q.P))}">${ava(q.P)}</button>`).join('')}</div>` : ''}<div class="dv-seg"><button type="button" data-r="phone">폰 화면에 꽉 차게</button><button type="button" data-r="story">인스타 9:16</button></div></div>
      <div class="vl-ft mm-ft"><button type="button" data-x="save" disabled>저장</button><button type="button" class="p" data-x="share" disabled>공유하기</button></div>`;
    const cv = o.querySelector('canvas'), vid = o.querySelector('video'), box = o.querySelector('.vl-b'), st = o.querySelector('.vl-st'), pr = o.querySelector('.vl-pr'), ms = o.querySelector('.vl-ms'), off = new Set(); let job = 0, ratio = LG('zt_vlog_r') === 'story' ? 'story' : 'phone', wait = 0;
    const fit = () => { const r = VR[ratio](), W = st.clientWidth, H = st.clientHeight, h = Math.min(H, W / r); box.style.height = h + 'px'; box.style.width = h * r + 'px'; }, shutV = () => { try { vid.pause(); } catch (e) { } if (vid.src) { const u = vid.src; vid.removeAttribute('src'); setTimeout(() => URL.revokeObjectURL(u), 800); } vid.hidden = true; };
    async function build() {
      const my = ++job, gone = () => my !== job || o._closed, ps = all.filter((_, i) => !off.has(i)), n = ps.length, cap = window.VideoEncoder ? 1920 : 1280, HT = cap, WD = 2 * Math.round(HT * VR[ratio]() / 2), cols = n > 5 ? 2 : 1, rn = Math.ceil(n / cols), u1 = WD / 1080;
      o.querySelectorAll('[data-r]').forEach(b => b.classList.toggle('on', b.dataset.r === ratio)); fit(); shutV(); o.querySelectorAll('.mm-ft button').forEach(b => { b.disabled = true; }); pr.classList.remove('done'); pr.firstChild.style.width = '0'; ms.textContent = '영상을 만들고 있어요. 화면을 켜 둔 채로 잠깐만요'; cv.width = WD; cv.height = HT;
      /* 시간표 : 한 시간에 여러 개 올렸으면 그만큼 길게, 사람마다 자기 것을 나눠 보여줘요 */
      const HR = {}; ps.forEach((q, i) => q.L.forEach(x => { const h = new Date(x.taken_at).getHours(); (HR[h] = HR[h] || ps.map(() => []))[i].push(x); })); const hs = Object.keys(HR).map(Number).sort((a, b) => a - b);
      hs.forEach(h => { HR[h] = HR[h].map(a => a.length > 4 ? [0, 1, 2, 3].map(j => a[Math.round(j * (a.length - 1) / 3)]) : a); }); const cnt = h => Math.max(...HR[h].map(a => a.length)), sum = hs.reduce((a, h) => a + cnt(h), 0), IN = 1500, one = Math.max(900, Math.min(2400, 57000 / sum)); let t0 = IN;
      const SG = hs.map(h => { const d = cnt(h) * one, s = { h, t0, d, by: HR[h].map(a => a.map((x, j) => ({ x, t0: t0 + d * j / a.length, d: d / a.length }))) }; t0 += d; return s; }), total = t0, at = t => { let k = null; for (const s of SG) if (t >= s.t0) k = s; return k; }, cur = (L, t) => { let p = L[0] || null; for (const q of L) if (t >= q.t0) p = q; return p; };
      const cell = i => { const c = i % cols, r = Math.floor(i / cols), x = Math.round(c * WD / cols), y = Math.round(r * HT / rn); return [x, y, Math.round((c + 1) * WD / cols) - x, Math.round((r + 1) * HT / rn) - y]; }, tone = (i, h) => g !== 'c' ? hueOf(ps[i].P, g) : hue(h, n < 2 ? 0 : i / (n - 1));
      const IM = {}, FA = {}, CF = {}, VD = {}, LY = {}, ease = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.pow(1 - k, 3), back = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
      try {
        await Z.fontsFor('월요짬타이거' + ps.map(q => q.L.map(x => (x.caption || '') + (x.txt || '')).join('')).join('')); if (gone()) return;
        await Promise.all([...ps.flatMap(q => q.L.flatMap(x => [x.path, x.clip]).filter(Boolean).map(p => Z.fileOf(p).catch(() => null))), ...ps.map(async q => { const k = kindEmo(q.P); FA[k] = [await faceCv(k, false), await faceCv(k, true)]; })]); if (gone()) return;
        const put = (c, s, x, y, font, col, sh) => { c.font = font; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; if (sh) { c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = sh; c.shadowOffsetY = sh / 10; } c.fillStyle = col; c.fillText(s, x, y); c.shadowColor = 'transparent'; c.shadowBlur = c.shadowOffsetY = 0; };
        /* 칸 가운데 글자 : 시간 + 한 줄. 글만 올린 칸은 글을 크게 */
        const layer = (i, h, x) => {
          const key = [i, h, x ? x.id : ''].join('/'); if (LY[key]) return LY[key]; const [, , w, ht] = cell(i), L = Z.mk(w, ht), c = L.getContext('2d'), tx = x && !x.path, tn = tone(i, h), T0 = Math.min(ht * .2, w * .125, 118 * u1), col = !x ? tn.d : tx ? Z.bgOf(x.bg).fg : '#fff', sh = x && !tx ? 30 * u1 : 0, words = x ? (tx ? x.txt : x.caption) || '' : '';
          if (tx) Z.paintBg(c, x.bg, 0, 0, w, ht); else if (!x) { c.fillStyle = tn.b; c.fillRect(0, 0, w, ht); } else { c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(0, 0, w, ht); }
          const TT = tx ? T0 * .62 : T0; let f = tx ? Math.min(ht * .16, w * .108) : T0 * .47, ls = []; if (words) for (; f > 14; f *= .93) { c.font = `${tx ? 700 : 600} ${f}px ${FF}`; ls = Z.wrap(c, words, w * .84); if (ls.length <= (tx ? 9 : 2) && ls.length * f * 1.36 + TT * 1.2 <= ht * (tx ? .8 : .66)) break; }
          const gap = ls.length ? TT * .34 : 0, H = TT * .73 + gap + ls.length * f * 1.36, y = (ht - H) / 2 + TT * .73; if (tx) c.globalAlpha = .72; put(c, `${String(h).padStart(2, '0')}:00`, w / 2, y, `700 ${TT}px ${RF}`, col, sh); c.globalAlpha = 1; ls.forEach((l, j) => put(c, l, w / 2, y + gap + f * (1.36 * j + 1.02), `${tx ? 700 : 600} ${f}px ${FF}`, col, sh)); return LY[key] = L;
        };
        const drawFace = (c, i, h, ps0, ch, u, up) => { const [X, Y, w, ht] = cell(i), P = ps[i].P, k = kindEmo(P), zz = h != null && napping(P, h), im = FA[k][zz || (u % 2900 > 2790) ? 1 : 0], cw = ch * 120 / 92, bob = Math.sin(u / 1000 * (zz ? 1.5 : 2.6)) * ch * .02 + (1 - up) * ch * 1.15; c.save(); c.beginPath(); c.rect(X, Y, w, ht); c.clip(); if (ps0 === 'r') { c.translate(X + w + bob, Y + ht / 2); c.rotate(-Math.PI / 2); } else if (ps0 === 't') { c.translate(X + w * .8, Y - bob); c.rotate(Math.PI); } else { c.translate(X + w * ({ b2: .2, b1: .8, c2: .27, c1: .73, w2: .24, w1: .765 }[ps0] || .5), Y + ht + bob); if (g !== 'c' && ps0 !== 'm') c.rotate(/2/.test(ps0) ? .13 : -.12); } c.drawImage(im, -cw / 2, -ch, cw, ch * 110 / 92); c.restore(); };
        const tileAt = (c, i, s, t, rt) => {
          const [X, Y, w, ht] = cell(i), p = cur(s.by[i], t); if (!p) { c.drawImage(layer(i, s.h), X, Y); return drawFace(c, i, s.h, g !== 'c' ? poseAt(i, s.h) : i % 2 ? 'b2' : 'b1', Math.min(ht * (ht > w * .9 ? .27 : .46), w * .3), t - s.t0 + i * 700, back((t - s.t0 - i * 50) / 420)); }
          const x = p.x, u = t - p.t0; if (!x.path) return c.drawImage(layer(i, s.h, x), X, Y); c.save(); c.beginPath(); c.rect(X, Y, w, ht); c.clip(); const f = CF[x.id], rv = rt && VD[x.id];
          if (rv && rv.readyState >= 2) Z.coverImg(c, rv, X, Y, w, ht); else if (f && f.length) Z.coverImg(c, f[Z.loopAt(Math.floor(u / 1000 * Z.FPS), f.length)] || f[0], X, Y, w, ht); else Z.coverImg(c, IM[x.id], X, Y, w, ht, 1.01 + .055 * (i % 2 ? 1 - u / p.d : u / p.d), .45);
          const a = ease(u / 220); c.globalAlpha = .15 + .85 * a; c.drawImage(layer(i, s.h, x), X, Y + (1 - a) * 14 * u1); c.restore();
        };
        /* 첫 장면 : 다 같이 빼꼼 + 날짜 */
        const cover = (c, t) => { for (let i = 0; i < n; i++) { const [X, Y, w, ht] = cell(i), tn = tone(i, hs[0]), wide = ht <= w * .9, D0 = Math.min(ht * .25, w * (wide ? .155 : .17), 170 * u1), f = Math.min(D0 * .36, 46 * u1), cx = X + w * (wide ? .33 : .5); c.fillStyle = tn.b; c.fillRect(X, Y, w, ht); drawFace(c, i, null, n === 1 ? 'm' : (wide ? 'w' : 'c') + (i % 2 ? 2 : 1), wide ? Math.min(w * .36, ht * .62) : Math.min(w * .42, (ht / 2 - D0 * .16 - f * 1.75) * .94), t + i * 500, .62 + .38 * back((t - i * 70) / 460)); if (i) continue; put(c, `${dt.getMonth() + 1}.${dt.getDate()}`, cx, Y + ht / 2 + D0 * .16, `700 ${D0}px ${RF}`, tn.d); put(c, v ? Z.vacLabel(v, day) : `${KO[dt.getDay()]}요일`, cx, Y + ht / 2 + D0 * .16 + f * 1.75, `600 ${f}px ${FF}`, tn.n); } spare(c, null); };
        const spare = (c, s) => { if (n >= cols * rn) return; const [X, Y, w, ht] = cell(n), f = Math.min(ht * .2, w * .16); c.fillStyle = '#E9ECEF'; c.fillRect(X, Y, w, ht); put(c, s ? `${String(s.h).padStart(2, '0')}:00` : '짬타이거', X + w / 2, Y + ht / 2 + f * .1, `700 ${s ? f : f * .7}px ${s ? RF : FF}`, '#7A828C'); put(c, `${dt.getMonth() + 1}월 ${dt.getDate()}일`, X + w / 2, Y + ht / 2 + f * .85, `600 ${f * .42}px ${FF}`, '#8E959E'); };
        const free = im => { if (im && im.src) { const u = im.src; im.src = ''; URL.revokeObjectURL(u); } }, pic = async x => { const im = new Image(); try { im.src = URL.createObjectURL(await Z.fileOf(x.path)); await im.decode(); } catch (e) { } IM[x.id] = im; };
        /* 지금 나오는 사진 · 움짤만 풀어 두고, 지나간 건 바로 비워요 (사람이 많아도 폰이 버겁지 않게) */
        const ensure = async t => { const s = at(t), need = {}, seen = {}; if (s) s.by.forEach((L, i) => { const p = cur(L, t); if (p && p.x.clip) need[p.x.id] = [p.x, i]; if (p && p.x.path) seen[p.x.id] = p.x; }); Object.keys(CF).forEach(k => { if (!need[k]) { Z.drop(CF[k]); delete CF[k]; } }); Object.keys(LY).forEach(k => { if (!s || +k.split('/')[1] !== s.h) { Z.drop([LY[k]]); delete LY[k]; } }); Object.keys(IM).forEach(k => { if (!seen[k]) { free(IM[k]); delete IM[k]; } });
          await Promise.all(Object.keys(need).filter(k => !CF[k]).map(async k => { const [x, i] = need[k], [, , w, ht] = cell(i), z = Math.max(1, w / Z.CW, ht / Z.CH); let f = []; try { f = await Z.clipFrames(await Z.fileOf(x.clip), w / z, ht / z, Z.isHalf(x.clip)) || []; } catch (e) { } CF[k] = f; }));
          await Promise.all(Object.keys(seen).filter(k => !IM[k] && !(CF[k] && CF[k].length)).map(k => pic(seen[k]))); };
        const prepRT = async () => { for (const q of ps) for (const x of q.L) { if (x.path) await pic(x); if (x.clip) try { const b = VD[x.id] = await Z.openVid(await Z.loopOf(x.clip)); b.loop = true; } catch (e) { } } }; let rs = null;
        const frame = (c, t, rt) => { const s = at(t); if (rt && s !== rs) { rs = s; Object.values(VD).forEach(b => b.pause()); if (s) s.by.forEach(L => L.forEach(p => { const b = VD[p.x.id]; if (b) { try { b.currentTime = 0; } catch (e) { } b.play().catch(() => { }); } })); } if (!s) return cover(c, t); for (let i = 0; i < n; i++) tileAt(c, i, s, t, rt); spare(c, s); };
        const fps = 30, b = await Z.encode({ cv, w: WD, h: HT, fps, n: Math.round(total / 1000 * fps), bitrate: cap > 1300 ? 7e6 : 4e6, prepRT, cancel: gone, onp: p => { if (!gone()) pr.firstChild.style.width = `${p * 100}%`; }, draw: async (i, c, rt) => { const t = i * 1000 / fps; if (!rt) await ensure(t); if (!gone()) frame(c, Math.min(t, total - 1), rt); } });
        if (!b || gone()) return; vid.src = URL.createObjectURL(b); vid.hidden = false; vid.muted = true; vid.play().catch(() => { }); pr.classList.add('done'); ms.textContent = ps.some(q => idOf(q.P) !== m.id && !(PT() && PT().id === idOf(q.P))) ? `${Math.round(total / 1000)}초 영상이 완성됐어요. 친구가 나온 영상은 다른 곳에 올리기 전에 꼭 물어봐 주세요` : `${Math.round(total / 1000)}초 영상이 완성됐어요`;
        Z.wireOut(o, new File([b], `zzamtiger_vlog_${day.replace(/-/g, '')}.${Z.extOf(b)}`, { type: b.type }));
      } catch (e) { if (!gone()) { console.warn('vlog', e); ms.textContent = '영상을 만들지 못했어요'; alertX('하루 브이로그', `영상을 만들지 못했어요.<br>${E(e.message || e)}`); } } finally { Object.values(CF).forEach(Z.drop); Object.values(LY).forEach(x => Z.drop([x])); Object.values(VD).forEach(Z.shutVid); Object.values(IM).forEach(im => { if (im && im.src) URL.revokeObjectURL(im.src); }); }
    }
    const later = () => { clearTimeout(wait); job++; wait = setTimeout(build, 260); };
    o.querySelectorAll('.vl-pp button').forEach(b => b.onclick = () => { const i = +b.dataset.i; if (off.has(i)) off.delete(i); else if (off.size < all.length - 1) off.add(i); else return toast('한 명은 있어야 해요'); b.classList.toggle('on', !off.has(i)); b.setAttribute('aria-pressed', String(!off.has(i))); later(); });
    o.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { if (b.dataset.r === ratio) return; ratio = b.dataset.r; LSet('zt_vlog_r', ratio); later(); }); window.addEventListener('resize', fit); o.querySelector('.mm-bk').onclick = () => Z.closeOv(o); o._onClose = () => { job++; clearTimeout(wait); window.removeEventListener('resize', fit); shutV(); setTimeout(Z.freeBlobs, 900); }; build(); return o;
  };

  const setMode_ = g => { const m = ME(); D.mode = g; if (m) LSet('zt_dy_mode:' + m.id, g); paint(); };
  D.hold = on => document.querySelectorAll('.dy video').forEach(v => { try { if (on) v.pause(); else if (v._on && v.src) v.play().catch(() => { }); } catch (e) { } });   // 전체화면이 떠 있는 동안 홈 움짤은 멈춰요
  D.open = view_;

  /* 하나 크게 보기 */
  function one(L, i, P, done) {
    const o = Z.ov('dv dv1'), m = ME(), mine = P.id === m.id; let B = null, io = null, il = null; const clean = () => { if (io) io.disconnect(); if (il) il.disconnect(); if (B) { const x = B; setTimeout(x.free, 400); } };
    o.innerHTML = `<div class="dv-sg"></div><div class="dv-oh"><span class="av">${ava(P)}</span><div><b>${E(mine ? '나' : nameOf(P))}</b><small></small></div><button class="mm-bk dv-gb" data-x="more" aria-label="더보기">${svg(20, 3.2, '<path d="M5.5 12h.01M12 12h.01M18.5 12h.01"/>')}</button><button class="mm-bk dv-gb" data-x="x" aria-label="닫기">${IC.x(19)}</button></div><div class="dv-ob"><div class="dv-m"></div><div class="dv-oc"></div></div>`;
    const mb = o.querySelector('.dv-m'), more = o.querySelector('[data-x=more]'); if (!mine && !(PT() && PT().id === idOf(P))) more.style.visibility = 'hidden';   // 친구 · 그룹 사람의 사진은 여기서 따로 저장하지 않아요
    const draw = () => { const x = L[i], t = new Date(x.taken_at), d = pdL(x.day); clean(); B = Z.bag(); o.querySelector('.dv-sg').innerHTML = L.length > 1 ? L.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('') : ''; o.querySelector('small').textContent = `${d.getMonth() + 1}월 ${d.getDate()}일 ${KO[d.getDay()]}요일 ${hm(t)}`; mb.innerHTML = media(x, true); o.querySelector('.dv-oc').textContent = x.caption || ''; il = Z.lazy(mb, B, null); io = Z.playVisible(mb, B, null); };
    mb.onclick = e => { const r = mb.getBoundingClientRect(), n = e.clientX < r.left + r.width * .35 ? -1 : 1; if (L.length < 2) return; const k = i + n; if (k < 0) return; if (k >= L.length) return Z.closeOv(o); i = k; draw(); };
    more.onclick = () => Z.moreMenu(o, L[i], gone => { if (gone) { L = L.filter((_, k) => k !== i); if (!L.length) return Z.closeOv(o); i = Math.min(i, L.length - 1); draw(); } }); o.querySelector('[data-x=x]').onclick = () => Z.closeOv(o); o._onClose = () => { clean(); if (done) done(); }; draw();
  }

  /* ================= 그룹 : 만들기 · 초대 · 관리 ================= */
  const plusI = svg(21, 2.3, '<path d="M12 5v14M5 12h14"/>'), pplI = svg(20, 2, '<circle cx="9" cy="8" r="3.4"/><path d="M2.8 19.2a6.2 6.2 0 0 1 12.4 0"/><path d="M15.6 4.9a3.4 3.4 0 0 1 0 6.200M17.600 14a6.200 6.200 0 0 1 3.600 5.200"/>');
  function showG(id) {   // 홈에서 그 그룹 프로필로
    const m = ME(), pc = $('profile-container'); D.mode = 'g'; if (m) LSet('zt_dy_mode:' + m.id, 'g'); paint(); if (!pc) return; const e = pc.querySelector(`.dy-gp[data-g="${id}"]`), f = pages(pc)[0]; if (e && e.offsetWidth && f) requestAnimationFrame(() => pc.scrollTo({ left: e.offsetLeft - f.offsetLeft, behavior: 'smooth' }));
  }
  async function replyG(g, yes) {
    if (yes && !(await askName())) return false; if (!yes && typeof zConfirm === 'function' && !(await zConfirm(`‘${g.name}’ 초대를 거절할까요?`, { ok: '거절' }))) return false; const to = mates(g).concat(g.by ? [g.by] : []);
    try { await callG('daily_group_reply', { p_id: g.id, p_ok: yes }); } catch (e) { gErr(e); return false; } LSet('zt_gi:' + g.id, null); pingG(to); if (yes) { toast(`‘${g.name}’ 그룹에 들어왔어요`); showG(g.id); } else toast('초대를 거절했어요'); return true;
  }
  /* 초대가 오면 홈에서 한 번 물어봐요 ('나중에' 를 누르면 다음 날 다시) */
  let ivT = 0; function askInv() {
    clearTimeout(ivT); const g = invites().find(x => LG('zt_gi:' + x.id) !== T()), pc = $('profile-container'); if (!g || document.hidden || !pc) return;
    const mn = pc.closest('main'), hd = document.querySelector('header'), free = pc.offsetWidth && [.1, .3, .5].every(y => { const e = document.elementFromPoint(innerWidth / 2, innerHeight * y); return !e || e.contains(mn) || mn.contains(e) || hd.contains(e); });
    if (!free) { ivT = setTimeout(askInv, 1500); return; }   // 시작 화면이나 다른 창이 홈을 가리고 있으면 닫힌 다음에
    LSet('zt_gi:' + g.id, T()); css(); css2(); const by = person(g.by), L = inGroup(g), d = document.createElement('div'); d.className = 'mm-ask';
    d.innerHTML = `<div role="dialog" aria-modal="true"><h3>${by ? E(nameOf(by)) + '님이 그룹에 초대했어요' : '그룹에 초대받았어요'}</h3><p class="sb">‘${E(g.name)}’에 들어가면 그룹에 올린 일상을 서로 볼 수 있어요. 그룹 사람들에게 내 이름과 프로필 사진이 보여요.</p><div class="gi-av">${L.map(P => `<span><i>${ava(P)}</i>${E(nameOf(P))}</span>`).join('')}</div><button class="ok">들어가기</button><button class="no">나중에</button><button class="no rj">초대 거절하기</button></div>`;
    document.body.appendChild(d); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('in'))); const shut = () => { d.classList.remove('in'); setTimeout(() => d.remove(), 240); }, B = d.querySelectorAll('button');
    d.onclick = e => { if (e.target === d) shut(); }; B[0].onclick = async () => { B[0].disabled = true; if (await replyG(g, true)) shut(); else B[0].disabled = false; }; B[1].onclick = shut; B[2].onclick = async () => { if (await replyG(g, false)) shut(); };
  }
  /* 초대할 수 있는 사람 : 연인 + 친구 */
  const INV = () => { const p = PT(), F = FL(); return (p && !F.some(f => f.uid === p.id) ? [Object.assign({ uid: p.id, lover: true }, p)] : []).concat(F); };
  /* 친구 고르는 창 (그룹 만들기 · 더 초대하기) */
  function pickSheet(t) {
    css(); css2(); const sel = new Set(), base = ME() && ME().gender === 'M', d = document.createElement('div'); d.className = 'mm-ask';
    d.innerHTML = `<div role="dialog" aria-modal="true"><h3>${t.title}</h3><p class="sb" style="margin-bottom:14px">${t.sub}</p>${t.input ? `<input class="gi-in" maxlength="16" placeholder="그룹 이름 (예: 동기들)" aria-label="그룹 이름" autocomplete="off" enterkeyhint="done">${base ? '<p class="gi-n">부대 이름은 보안을 위해 넣지 말아 주세요</p>' : ''}` : ''}<div class="pk-l">${t.list.map(f => `<button type="button" data-u="${E(f.uid)}"><span class="av">${ava(f)}</span><span class="t">${E(nameOf(f))}<small>${f.lover ? '연인' : f.gender === 'F' ? '곰신' : f.gender === 'M' ? '군인' : '팬'}</small></span><i>${svg(15, 3.2, '<path d="m5 12.5 4.5 4.5L19 7.5"/>')}</i></button>`).join('') || `<div style="text-align:center;padding:26px 0;color:#8B95A1;font-size:14px;line-height:1.6">${t.none}</div>`}</div><button class="ok"></button><button class="no">닫기</button></div>`;
    document.body.appendChild(d); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('in'))); const ok = d.querySelector('.ok'), inp = d.querySelector('.gi-in'), nm = () => inp ? inp.value.trim().replace(/\s+/g, ' ') : '', shut = () => { d.classList.remove('in'); setTimeout(() => d.remove(), 240); };
    const draw = () => { d.querySelectorAll('[data-u]').forEach(b => { const y = sel.has(b.dataset.u); b.classList.toggle('on', y); b.setAttribute('aria-pressed', String(y)); }); const miss = inp && !nm() ? '그룹 이름을 적어주세요' : !t.list.length ? '초대할 친구가 없어요' : !sel.size ? '초대할 친구를 골라주세요' : ''; ok.disabled = !!miss; ok.style.opacity = miss ? .4 : ''; ok.textContent = miss || `${sel.size}명 ${t.ok}`; };
    d.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { const u = b.dataset.u; if (sel.has(u)) sel.delete(u); else if (sel.size >= t.max) return toast('한 그룹에는 12명까지 들어올 수 있어요'); else sel.add(u); draw(); }); if (inp) { inp.oninput = draw; inp.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) inp.blur(); }; } d.onclick = e => { if (e.target === d && !(inp && inp.value)) shut(); }; d.querySelector('.no').onclick = shut;
    ok.onclick = async () => { ok.disabled = true; ok.textContent = '잠깐만요…'; try { await t.go([...sel], nm()); shut(); } catch (e) { gErr(e); draw(); } }; draw();
  }
  const noSql = () => { if (D.v >= 46) return false; alertX('그룹', errHTML({ message: 'daily_group' })); return true; };
  D.newGroup = async function () {
    if (noSql()) return; if (!FL().length) { if (await zConfirm('먼저 친구를 추가해 주세요\n친구가 있어야 그룹에 초대할 수 있어요', { ok: '친구 추가하기' })) { document.querySelectorAll('.mm-ov').forEach(o => Z.closeOv(o)); try { openFriends(); frTab('add'); } catch (e) { } } return; } if (joined().length >= 10) return gErr('GROUP_MAX'); if (!(await askName())) return;
    pickSheet({ title: '그룹 만들기', sub: '초대를 수락한 친구들과 서로의 일상을 같이 봐요. 서로 친구가 아니어도 그룹 안에서는 보여요.', input: true, max: 11, list: INV(), ok: '초대하고 만들기', go: async (ids, nm) => { const r = await callG('daily_group_create', { p_name: nm, p_ids: ids }); pingG(ids); toast(`‘${nm}’ 그룹을 만들고 ${ids.length}명을 초대했어요`); showG(r.id); } });
  };
  D.addTo = function (id) {
    const g = GR(id); if (!g) return; const has = mates(g); if (has.length >= 12) return gErr('GROUP_FULL');
    pickSheet({ title: '친구 더 초대하기', sub: `‘${E(g.name)}’에 초대할 친구를 골라주세요.`, max: 12 - has.length, list: INV().filter(f => !has.includes(f.uid)), none: '초대할 수 있는 친구가 더 없어요.<br>친구를 추가하면 여기에 나와요.', ok: '초대하기', go: async ids => { await callG('daily_group_edit', { p_id: id, p_name: null, p_add: ids, p_del: null }); pingG(ids.concat(has)); toast(`${ids.length}명을 초대했어요`); } });
  };
  /* 전체화면 제목을 누르면 : 다른 그룹 · 사람 관리 · 새 그룹 */
  const mosaic = g => { const L = people(g.id).slice(0, 4).map(P => hueOf(P, g.id).s); return `<span class="st">${L.map(c => `<i style="background:${c}"></i>`).join('')}</span>`; }, names = g => { const m = ME(), L = inGroup(g).filter(P => idOf(P) !== m.id).map(nameOf), w = g.members.length - inGroup(g).length; return (L.length ? L.slice(0, 3).join(', ') + (L.length > 3 ? ` 외 ${L.length - 3}명` : '') : '아직 나만 있어요') + (w ? ` · 초대 중 ${w}명` : ''); };
  function gMenu(o, cur, pick) {
    const d = document.createElement('div'); d.className = 'mm-dim'; d.innerHTML = `<div class="mm-sheet gm-l" role="menu">${joined().map(g => `<button type="button" data-id="${E(g.id)}">${mosaic(g)}<span class="tx">${E(g.name)}<small>${E(names(g))}</small></span>${g.id === cur ? `<span class="ck">${svg(20, 2.8, '<path d="m5 12.5 4.5 4.5L19 7.5"/>')}</span>` : ''}</button>`).join('')}<hr><button type="button" data-a="i"><span class="ic">${pplI}</span>사람 관리 · 그룹 설정</button><button type="button" data-a="n"><span class="ic">${plusI}</span>새 그룹 만들기</button></div>`;
    o.appendChild(d); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('in'))); const shut = () => { d.classList.remove('in'); setTimeout(() => d.remove(), 260); }; d.onclick = e => { if (e.target === d) shut(); };
    d.querySelectorAll('[data-id]').forEach(b => b.onclick = () => { shut(); pick(b.dataset.id); }); d.querySelector('[data-a=i]').onclick = () => { shut(); D.groupInfo(cur); }; d.querySelector('[data-a=n]').onclick = () => { shut(); D.newGroup(); };
  }
  function gOv(title, draw) {
    css(); css2(); const o = Z.ov('ds-o'); o.innerHTML = `<div class="mm-hd"><button class="mm-bk" aria-label="뒤로">‹</button><div class="mm-ht">${title}</div><span style="width:40px;flex:none"></span></div><div class="mm-bd" style="padding:0"><div class="ds"></div></div>`; o.querySelector('.mm-bk').onclick = () => Z.closeOv(o);
    const bx = o.querySelector('.ds'), f = () => { if (o.isConnected && !o._closed) draw(o, bx); }; gHook.add(f); o._onClose = () => { gHook.delete(f); Z.refreshHome(); if (D._draw) D._draw(); }; f(); return o;
  }
  D.groupsPage = function () {
    if (noSql()) return; refresh(true); return gOv('그룹', (o, bx) => {
      const I = invites(), J = joined();
      bx.innerHTML = `${I.length ? `<h4>받은 초대</h4><div class="ds-c">${I.map(g => { const by = person(g.by); return `<div class="ds-r">${by ? `<span class="pa">${ava(by)}</span>` : `<span class="ic">${IC.gr(22)}</span>`}<span class="tx"><span>${E(g.name)}</span><small>${by ? E(nameOf(by)) + '님이 초대했어요' : '초대받았어요'}</small></span><button type="button" class="gi-b p" data-y="${E(g.id)}">들어가기</button><button type="button" class="gi-b" data-n="${E(g.id)}">거절</button></div>`; }).join('')}</div>` : ''}
        <h4>내 그룹</h4><div class="ds-c gm-l">${J.map(g => `<button type="button" class="ds-r" data-id="${E(g.id)}">${mosaic(g)}<span class="tx"><span>${E(g.name)}</span><small>${E(names(g))}</small></span><span class="ar">›</span></button>`).join('')}<button type="button" class="ds-r" data-new="1"><span class="ic">${plusI}</span><span class="tx">새 그룹 만들기<small>친구 여러 명을 한 번에 초대해요</small></span></button></div>
        <p class="n">· 그룹에 들어온 사람끼리 서로의 일상을 봐요.<br>· 올릴 때마다 어느 그룹에 보여줄지 고를 수 있어요.<br>· 한 그룹에 12명까지, 그룹은 10개까지 들어갈 수 있어요.</p>`;
      bx.querySelectorAll('[data-y]').forEach(b => b.onclick = () => replyG(GR(b.dataset.y), true)); bx.querySelectorAll('[data-n]').forEach(b => b.onclick = () => replyG(GR(b.dataset.n), false)); bx.querySelectorAll('[data-id]').forEach(b => b.onclick = () => D.groupInfo(b.dataset.id)); bx.querySelector('[data-new]').onclick = () => D.newGroup();
    });
  };
  D.groupInfo = function (id) {
    return gOv('그룹 정보', (o, bx) => {
      const g = GR(id), m = ME(); if (!g || g.status !== 'joined') return Z.closeOv(o); const own = g.owner === m.id, L = g.members.map(x => ({ x, P: person(x.uid) })).filter(y => y.P), J = L.filter(y => y.x.status === 'joined');
      bx.innerHTML = `<div class="gi-top"><div class="ss">${J.slice(0, 6).map(y => `<i>${ava(y.P)}</i>`).join('')}</div><h2>${E(g.name)}</h2><p>${J.length}명이 함께해요</p></div>
        <h4>사람들</h4><div class="ds-c">${L.map(({ x, P }) => `<div class="ds-r"><span class="pa${x.status === 'joined' ? '' : ' w'}">${ava(P)}</span><span class="tx"><span>${E(x.uid === m.id ? `${nameOf(P)} (나)` : nameOf(P))}</span>${x.uid === g.owner ? '<small>그룹을 만든 사람</small>' : x.status !== 'joined' ? '<small>초대를 수락하길 기다리고 있어요</small>' : ''}</span>${own && x.uid !== m.id ? `<button type="button" class="gi-b" data-del="${E(x.uid)}">${x.status === 'joined' ? '내보내기' : '초대 취소'}</button>` : ''}</div>`).join('')}${own ? `<button type="button" class="ds-r" data-a="add"><span class="ic">${plusI}</span><span class="tx">친구 더 초대하기</span></button>` : ''}</div>
        <div class="ds-c" style="margin-top:14px">${own ? '<button type="button" class="ds-r ln" data-a="name"><span class="tx">그룹 이름 바꾸기</span><span class="ar">›</span></button>' : ''}<button type="button" class="ds-r ln" data-a="bye"><span class="tx">그룹 나가기</span></button>${own ? '<button type="button" class="ds-r ln rd" data-a="drop"><span class="tx">그룹 없애기</span></button>' : ''}</div>
        <p class="n">· 그룹에 공개한 일상만 서로 보여요.<br>· 나중에 들어온 사람은 <b>들어온 날부터</b> 올라온 일상만 볼 수 있어요.<br>· 그룹 사람에게는 친구가 아니어도 내 이름과 프로필 사진이 보여요.<br>· 나가면 내가 올린 일상도 그룹에서 바로 안 보여요.</p>`;
      const run = async (fn, a, msg, to) => { try { await callG(fn, a); pingG(to || mates(g)); toast(msg); return true; } catch (e) { gErr(e); return false; } }, edit = u => Object.assign({ p_id: id, p_name: null, p_add: null, p_del: null }, u);
      bx.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { const P = person(b.dataset.del), w = g.members.find(x => x.uid === b.dataset.del); if (!P || !w) return; if (await zConfirm(w.status === 'joined' ? `${nameOf(P)}님을 내보낼까요?\n서로의 일상이 그룹에서 바로 안 보여요` : `${nameOf(P)}님 초대를 취소할까요?`, { ok: w.status === 'joined' ? '내보내기' : '초대 취소', danger: true })) run('daily_group_edit', edit({ p_del: b.dataset.del }), w.status === 'joined' ? '내보냈어요' : '초대를 취소했어요'); });
      bx.querySelectorAll('[data-a]').forEach(b => b.onclick = async () => {
        const a = b.dataset.a; if (a === 'add') return D.addTo(id);
        if (a === 'name') { const v = (await zPrompt('그룹 이름을 바꿔요' + (m.gender === 'M' ? '\n부대 이름은 보안을 위해 넣지 말아 주세요' : ''), g.name, { ok: '저장', max: 16 }) || '').trim(); if (v && v !== g.name) run('daily_group_edit', edit({ p_name: v }), '이름을 바꿨어요'); return; }
        if (a === 'bye') { if (await zConfirm(`‘${g.name}’ 그룹에서 나갈까요?\n${J.length < 2 ? '나밖에 없어서 그룹도 같이 없어져요' : own ? '그룹은 남고, 먼저 들어온 사람이 관리하게 돼요' : '내가 올린 일상도 그룹에서 안 보여요'}`, { ok: '나가기', danger: true })) run('daily_group_leave', { p_id: id, p_all: false }, '그룹에서 나왔어요'); return; }
        if (a === 'drop' && await zConfirm(`‘${g.name}’ 그룹을 없앨까요?\n모두에게서 그룹이 사라져요. 각자 올린 일상은 지워지지 않아요`, { ok: '없애기', danger: true })) run('daily_group_leave', { p_id: id, p_all: true }, '그룹을 없앴어요');
      });
    });
  };

  /* ================= 설정 → 일상 공유 ================= */
  const VP = {   // 어떻게 보이는지 그림으로
    half: `<rect x="1" y="1" width="98" height="58" rx="12" fill="var(--mil-dark)"/><path d="M50 1h37a12 12 0 0 1 12 12v34a12 12 0 0 1-12 12H50z" fill="#F6C9D5"/><circle cx="24" cy="21" r="9" fill="#fff" fill-opacity=".85"/><rect x="11" y="36" width="26" height="4.6" rx="2.3" fill="#fff" fill-opacity=".8"/><rect x="11" y="45" width="18" height="4.6" rx="2.3" fill="#fff" fill-opacity=".4"/><path d="m54 50 12-14 8 9 6-6 12 11z" fill="#E9718F"/><circle cx="82" cy="20" r="5.5" fill="#fff"/><path d="M50 1v58" stroke="#000" stroke-opacity=".28" stroke-width="2"/>`,
    full: `<rect x="1" y="1" width="98" height="58" rx="12" fill="#F6C9D5"/><path d="m8 52 24-27 16 18 11-12 32 21q-2 7-6 7H15q-6 0-7-7z" fill="#E9718F"/><circle cx="78" cy="17" r="7" fill="#fff"/><rect x="7" y="7" width="30" height="13" rx="6.5" fill="#191F28" fill-opacity=".6"/><circle cx="13.5" cy="13.5" r="4.5" fill="#fff"/><rect x="21" y="11.5" width="11" height="4" rx="2" fill="#fff" fill-opacity=".85"/>`,
    flip: `<rect x="1" y="1" width="98" height="58" rx="12" fill="var(--mil-dark)"/><circle cx="19" cy="17" r="8" fill="#fff" fill-opacity=".85"/><rect x="33" y="10" width="30" height="4.6" rx="2.3" fill="#fff" fill-opacity=".8"/><rect x="33" y="19" width="20" height="4.6" rx="2.3" fill="#fff" fill-opacity=".4"/><path d="M1 34h98v13a12 12 0 0 1-12 12H13A12 12 0 0 1 1 47z" fill="#F6C9D5"/><path d="m16 56 14-13 9 8 6-5 13 10z" fill="#E9718F"/><circle cx="84" cy="31" r="11" fill="#fff" stroke="var(--mil-green)" stroke-width="2"/><path d="m80 28.5 4-4 4 4M80 33.5l4 4 4-4" fill="none" stroke="var(--mil-green)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`
  };
  async function askName() {   // 친구에게 '이름 없음' 으로 보이지 않게
    const m = ME(); if (!m || m.nickname || typeof zPrompt !== 'function') return true; const v = (await zPrompt('이름을 적어주세요\n연인과 친구에게 이 이름으로 보여요', '', { ok: '저장', ph: '예) 백충인, 감자돌이', max: 12 }) || '').trim().slice(0, 12); if (!v) return false;
    const r = await sb.from('profiles').update({ nickname: v }).eq('id', m.id); if (r.error) { alertX('저장하지 못했어요', E(r.error.message)); return false; } m.nickname = v; try { render(false); } catch (e) { } return true;
  }
  D.label = () => { const a = []; if (D.set.couple && PT()) a.push('연인'); if (D.set.friends && D.inc.length) a.push(`친구 ${D.inc.length}명`); if (joined().length) a.push(`그룹 ${joined().length}개`); return a.join(' · ') || '꺼짐'; };
  D.settings = function () {
    if (!D.ok) return alertX('일상 공유', errHTML({ message: 'daily_boot' })); css(); css2(); const o = Z.ov('ds-o'); let vg = mode() === 'c' ? 'c' : 'f';
    o.innerHTML = `<div class="mm-hd"><button class="mm-bk" aria-label="뒤로">‹</button><div class="mm-ht">일상 공유</div><span style="width:40px;flex:none"></span></div><div class="mm-bd" style="padding:0"><div class="ds"></div></div>`; o.querySelector('.mm-bk').onclick = () => Z.closeOv(o); const bx = o.querySelector('.ds');
    async function set(u, msg) { try { await save(u); if (msg) toast(msg); } catch (e) { alertX('바꾸지 못했어요', errHTML(e)); } draw(); }
    function draw() {
      const p = PT(), n = FL().length, c = D.set.couple && !!p, f = D.set.friends && D.inc.length > 0, vh = viewOf(vg), base = ME() && ME().gender === 'M';
      bx.innerHTML = `<div class="mm-hero" style="min-height:128px"><h2 style="margin-top:0">1시간마다<br>서로의 일상을 봐요</h2><p>내 프로필에서 바로<br>사진 · 움짤 · 글을 올려요</p><div style="position:absolute;right:14px;bottom:8px;width:118px">${emo(kindEmo(ME() || {}), 'd')}</div></div>
        <h4>누구에게 보여줄까요?</h4><div class="ds-c"><button class="ds-r" data-a="c"><span class="ic p">${IC.cp(22)}</span><span class="tx">연인<small>${!p ? '커플 연동을 먼저 해주세요' : c ? `${E(nameOf(p))}님에게 내 일상이 보여요` : `${E(nameOf(p))}님에게 내 일상 보여주기`}</small></span><span class="sw${c ? ' on' : ''}" role="switch" aria-checked="${c}"></span></button><button class="ds-r" data-a="f"><span class="ic">${IC.fr(22)}</span><span class="tx">친구<small>${!n ? '친구를 먼저 추가해 주세요' : f ? `고른 친구 ${D.inc.length}명에게만 보여요` : '보여줄 친구를 골라요'}</small></span><span class="sw${f ? ' on' : ''}" role="switch" aria-checked="${f}"></span></button>${f ? `<button class="ds-s" data-a="pick"><span>보여줄 친구 고르기</span><span style="color:#B0B8C1">›</span></button>` : ''}<button class="ds-r" data-a="g"><span class="ic">${IC.gr(22)}</span><span class="tx">그룹<small>${invites().length ? `받은 초대 ${invites().length}개가 있어요` : joined().length ? E(joined().map(x => x.name).join(', ')) : '친구 여러 명이 서로의 일상을 같이 봐요'}</small></span><span class="ar">›</span></button></div>
        <h4>프로필에 어떻게 보일까요?</h4><div class="mm-seg" style="width:max-content"><button data-g="c" class="${vg === 'c' ? 'on' : ''}">연인</button><button data-g="f" class="${vg === 'f' ? 'on' : ''}">친구 · 그룹</button></div><div class="ds-v">${Object.keys(VIEWS).map(k => `<button data-v="${k}" class="${k === vh ? 'on' : ''}"><svg viewBox="0 0 100 60" aria-hidden="true">${VP[k]}</svg>${VIEWS[k]}</button>`).join('')}</div>
        <p class="n">${{ half: '프로필을 넘기면 반으로 접히면서 절반에 일상이 보여요.', full: '프로필 자리 전체에 일상이 크게 보여요.', flip: '평소엔 프로필이 보이고, 위나 아래로 넘기면 일상이 나와요.' }[vh]} 내 프로필도 똑같이 보이고, 안 올린 시간에는 빈 화면에 시간만 나와요.</p>
        <p class="n">· 올린 일상은 <b>자동으로 지워지지 않고</b> 캘린더에 날짜별로 남아요.<br>· 올릴 때마다 연인 · 친구 · 그룹 · 나만 보기 중에 고를 수 있어요.<br>· 새로 넣은 친구는 전에 ‘친구’ 공개로 올린 일상도 볼 수 있어요.<br>· 내가 공유한 일상은 연인 · 친구 · 그룹 사람이 만드는 <b>하루 브이로그</b>에도 같이 들어가요.${base ? '<br>· 휴가 · 외박 · 외출이 아닌 날에는 부대 안 촬영이 안 돼서 <b>글로만</b> 올릴 수 있어요.' : ''}</p>${D.invite() ? '<button type="button" class="ds-h" data-a="hide">안 쓸래요 · 홈 프로필의 + 숨기기</button>' : ''}`;
      bx.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { vg = b.dataset.g; draw(); }); bx.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { LSet('zt_dy_view:' + vg, b.dataset.v); document.querySelectorAll('.pcard').forEach(c => { if (c._dy) undress(c); }); draw(); paint(); });
      bx.querySelectorAll('[data-a]').forEach(b => b.onclick = async () => {
        const a = b.dataset.a; if (a === 'g') return D.groupsPage(); if (a === 'hide') { D.dismiss(); Z.refreshHome(); return draw(); } if (a === 'c') { if (!p) { Z.closeOv(o); try { openSettings(); setGo('couple'); } catch (e) { } return; } if (!c && !(await askName())) return; return set({ couple: !c }, !c ? `이제 ${nameOf(p)}님에게 내 일상이 보여요` : '연인에게 공유를 껐어요'); }
        if (a === 'f' && !n) { Z.closeOv(o); try { closeModal('modal-settings'); openFriends(); } catch (e) { } return; } if (a === 'f' && f) return set({ friends: false }, '친구에게 공유를 껐어요'); if (!(await askName())) return; D.pickFriends(() => draw());
      });
    }
    D._draw = () => { if (o.isConnected && !o._closed) draw(); }; o._onClose = () => { D._draw = null; Z.refreshHome(); try { if (!$('modal-settings').classList.contains('hidden')) renderSetRows(); } catch (e) { } }; draw(); refresh(true).then(() => { if (D._draw) D._draw(); }); return o;
  };
  /* 보여줄 친구 고르기 */
  D.pickFriends = function (cb) {
    css(); css2(); const L = FL(), sel = new Set(D.inc.filter(u => L.some(f => f.uid === u))), d = document.createElement('div'); d.className = 'mm-ask';
    d.innerHTML = `<div role="dialog" aria-modal="true"><h3>보여줄 친구 고르기</h3><p class="sb" style="margin-bottom:8px">고른 친구만 내 일상을 보고, 하루 브이로그에 같이 담을 수 있어요.</p><div class="pk-l">${L.map(f => `<button data-u="${E(f.uid)}"><span class="av">${ava(f)}</span><span class="t">${E(nameOf(f))}<small>${f.gender === 'F' ? '곰신' : f.gender === 'M' ? '군인' : '팬'}</small></span><i>${svg(15, 3.2, '<path d="m5 12.5 4.5 4.5L19 7.5"/>')}</i></button>`).join('') || '<div style="text-align:center;padding:26px 0;color:#8B95A1;font-size:14px">아직 친구가 없어요</div>'}</div><button class="ok"></button><button class="no">닫기</button></div>`; document.body.appendChild(d); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('in')));
    const ok = d.querySelector('.ok'), shut = v => { d.classList.remove('in'); setTimeout(() => d.remove(), 240); if (cb) cb(v); }, draw = () => { d.querySelectorAll('[data-u]').forEach(b => { b.classList.toggle('on', sel.has(b.dataset.u)); b.setAttribute('aria-pressed', sel.has(b.dataset.u)); }); const off = !sel.size && !(D.set.friends && D.inc.length); ok.disabled = off; ok.style.opacity = off ? .4 : ''; ok.textContent = sel.size ? `${sel.size}명에게 보여주기` : off ? '보여줄 친구를 골라주세요' : '친구에게 공유 끄기'; };
    d.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { const u = b.dataset.u; if (sel.has(u)) sel.delete(u); else sel.add(u); draw(); }); d.onclick = e => { if (e.target === d) shut(false); }; d.querySelector('.no').onclick = () => shut(false);
    ok.onclick = async () => { ok.disabled = true; try { await save({ friends: sel.size > 0, inc: [...sel] }); toast(sel.size ? `친구 ${sel.size}명에게 일상이 보여요` : '친구에게 공유를 껐어요'); shut(sel.size > 0); } catch (e) { ok.disabled = false; alertX('저장하지 못했어요', errHTML(e)); } }; draw();
  };

  /* ================= 앱 접근권한 안내 (모두 선택 · 그 기능을 쓸 때만 물어봐요) ================= */
  window.ztPerm = function (cb) {
    css2(); if (document.querySelector('.pm')) return; const d = document.createElement('div'); d.className = 'pm'; d.setAttribute('role', 'dialog');
    const L = [[IC.cam(23), '카메라', '추억 · 일상을 찍을 때'], [IC.pics(23), '사진', '앨범에서 사진 · 영상을 고르거나 프로필 사진을 바꿀 때'], [svg(23, 2, '<path d="M20 10c0 6.5-8 12-8 12s-8-5.5-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="2.9"/>'), '위치', '집으로 가기 길찾기, 가까운 곳 찾기, 친구 위치 공유를 켰을 때']];
    d.innerHTML = `<div class="bd"><h3>앱 접근권한 안내</h3><p class="sb">꼭 허용해야 하는 권한은 없어요.<br>아래 권한은 그 기능을 쓸 때만 물어봐요.</p>${L.map(x => `<div class="it"><span class="ic">${x[0]}</span><div><b>${x[1]}</b><em>선택</em><p>${x[2]}</p></div></div>`).join('')}<p class="nt">허용하지 않아도 앱을 쓸 수 있고, 그 기능만 쓸 수 없어요. 마이크(소리)는 쓰지 않아요.<br>허용한 권한은 휴대폰 설정이나 브라우저 설정에서 언제든 바꿀 수 있어요.</p></div><div class="ft"><button>확인</button></div>`;
    document.body.appendChild(d); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('in'))); d.querySelector('.ft button').onclick = () => { d.classList.remove('in'); setTimeout(() => d.remove(), 220); if (typeof cb === 'function') cb(); };
  };
  /* 설정 → 계정 : 사진 · 영상 동의 상태 · 철회 */
  D.account = function () {
    const b = $('set-media'); if (!b) return; const on = Z.mediaOK(), at = ME() && ME().agree_media_at;
    b.innerHTML = `<div class="bg-[#F5F6F8] rounded-xl p-4 mb-3 flex items-center gap-3"><div class="flex-1 min-w-0"><div class="text-[14px] font-bold">사진 · 영상 저장 동의 <span class="text-[11px] text-[#8B95A1]">(선택)</span></div><div class="text-[12px] text-[#8B95A1] mt-0.5">${on ? `동의함${at ? ' · ' + dt(new Date(at)) : ''}` : '아직 동의하지 않았어요 · 처음 올릴 때 물어봐요'}</div></div>${on ? '<button data-x="off" class="text-[12px] font-bold bg-white border border-[#E5E8EB] rounded-full px-3.5 py-1.5">철회</button>' : ''}</div><button data-x="perm" class="w-full bg-[#F5F6F8] rounded-xl p-4 mb-5 flex items-center justify-between text-[14px] font-bold"><span>앱 접근권한 안내</span><span class="text-[#B0B8C1]">›</span></button>`;
    b.querySelector('[data-x=perm]').onclick = () => window.ztPerm(); const off = b.querySelector('[data-x=off]');
    if (off) off.onclick = async () => { if (!(await zConfirm('동의를 철회할까요?\n지금까지 올린 추억과 일상(사진 · 움짤 · 글)이 모두 지워지고 되돌릴 수 없어요.', { ok: '지우고 철회', danger: true }))) return; off.disabled = true; try { await window.memWipe(); await Z.setMedia(false); D.rows = {}; toast('동의를 철회하고 모두 지웠어요'); Z.refreshHome(); } catch (e) { alertX('지우지 못했어요', errHTML(e)); } D.account(); };
  };
})();
