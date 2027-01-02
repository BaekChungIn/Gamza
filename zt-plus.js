/* 짬타이거 플러스 — 무궁화(코인) · 출석체크 · 상점 · 포토카드 · 떡밥 자판기 · 최애 부대 날씨
   무궁화 숫자는 서버(Supabase 함수)에서만 바뀌어요. 이 파일은 화면만 그려요. */

/* ---------- 상점 상품 (모양) — 가격은 서버 shop_items 에서 가져와요 ---------- */
const ZP_ITEMS = {
  th_night: { n: '밤하늘', k: 'theme', aud: 'mil', bg: 'radial-gradient(circle at 80% 15%,rgba(255,255,255,.18) 0 1px,transparent 2px) 0 0/22px 22px,radial-gradient(circle at 30% 60%,rgba(255,255,255,.12) 0 1px,transparent 2px) 0 0/31px 31px,linear-gradient(155deg,#1B2440 0%,#3A2F5B 55%,#0E1428 100%)' },
  th_sakura: { n: '벚꽃', k: 'theme', aud: 'mil', bg: 'radial-gradient(circle at 15% 20%,rgba(255,255,255,.35) 0 3px,transparent 4px) 0 0/38px 38px,linear-gradient(155deg,#F7C6D3 0%,#E89AB3 55%,#C9799B 100%)' },
  th_camo: { n: '디지털 위장', k: 'theme', aud: 'mil', bg: 'linear-gradient(90deg,rgba(0,0,0,.14) 50%,transparent 50%) 0 0/12px 12px,linear-gradient(rgba(255,255,255,.07) 50%,transparent 50%) 0 0/18px 18px,linear-gradient(155deg,#4E5B3A 0%,#3B4630 55%,#2C3424 100%)' },
  th_ocean: { n: '깊은 바다', k: 'theme', aud: 'mil', bg: 'radial-gradient(120% 60% at 50% 120%,rgba(120,200,255,.35),transparent 60%),linear-gradient(155deg,#2B6CB0 0%,#1E4E79 55%,#12355A 100%)' },
  th_gold: { n: '골드 에디션', k: 'theme', aud: 'mil', bg: 'linear-gradient(115deg,transparent 30%,rgba(255,255,255,.22) 45%,transparent 60%),linear-gradient(155deg,#2A220F 0%,#7A5C1C 45%,#C9A24C 72%,#5E4714 100%)' },
  pt_elite: { n: '특급전사', k: 'patch', aud: 'mil', d: 'tab', w: 56 },
  pt_shooter: { n: '특등사수', k: 'patch', aud: 'mil', d: 'tab', w: 56 },
  pt_flag: { n: '태극기', k: 'patch', aud: 'mil', c: ['#FFFFFF', '#1D3B8B', '#C8102E'], t: 'flag' },
  pt_flag2: { n: '태극기 (직사각형)', k: 'patch', aud: 'mil', spr2: 1 },
  br_driver: { n: '수송 (운전병)', k: 'patch', aud: 'mil', spr2: 1, cat: 'branch' },
  br_adjutant: { n: '부관', k: 'patch', aud: 'mil', spr2: 1, cat: 'branch' },
  br_qm: { n: '병참', k: 'patch', aud: 'mil', spr2: 1, cat: 'branch' },
  br_infantry: { n: '보병', k: 'patch', aud: 'mil', spr2: 1, cat: 'branch' },
  br_engineer: { n: '공병', k: 'patch', aud: 'mil', spr2: 1, cat: 'branch' },
  br_legal: { n: '법무', k: 'patch', aud: 'mil', spr2: 1, cat: 'branch' },
  br_medadmin: { n: '의정', k: 'patch', aud: 'mil', spr2: 1, cat: 'branch' },
  br_mp: { n: '헌병', k: 'patch', aud: 'mil', spr2: 1, cat: 'branch' },
  br_artillery: { n: '포병', k: 'patch', aud: 'mil', spr2: 1, cat: 'branch' },
  br_vet: { n: '수의', k: 'patch', aud: 'mil', spr2: 1, cat: 'branch' },
  br_dental: { n: '치의', k: 'patch', aud: 'mil', spr2: 1, cat: 'branch' },
  br_signal: { n: '통신', k: 'patch', aud: 'mil', spr2: 1, cat: 'branch' },
  br_finance: { n: '경리', k: 'patch', aud: 'mil', spr2: 1, cat: 'branch' },
  br_aviation: { n: '항공', k: 'patch', aud: 'mil', spr2: 1, cat: 'branch' },
  br_nurse: { n: '간호', k: 'patch', aud: 'mil', spr2: 1, cat: 'branch' },
  br_medic: { n: '군의', k: 'patch', aud: 'mil', spr2: 1, cat: 'branch' },
  br_ordnance: { n: '병기', k: 'patch', aud: 'mil', spr2: 1, cat: 'branch' },
  br_armor: { n: '기갑', k: 'patch', aud: 'mil', spr2: 1, cat: 'branch' },
  br_intel: { n: '정보', k: 'patch', aud: 'mil', spr2: 1, cat: 'branch' },
  br_chem: { n: '화학', k: 'patch', aud: 'mil', spr2: 1, cat: 'branch' },
  br_pi: { n: '정훈', k: 'patch', aud: 'mil', spr2: 1, cat: 'branch' },
  br_inspect: { n: '감찰', k: 'patch', aud: 'mil', spr2: 1, cat: 'branch' },
  br_band: { n: '군악', k: 'patch', aud: 'mil', spr2: 1, cat: 'branch' },
  br_chap_pr: { n: '군종 (기독교)', k: 'patch', aud: 'mil', spr2: 1, cat: 'branch' },
  br_chap_ca: { n: '군종 (천주교)', k: 'patch', aud: 'mil', spr2: 1, cat: 'branch' },
  br_chap_bu: { n: '군종 (불교)', k: 'patch', aud: 'mil', spr2: 1, cat: 'branch' },
  br_chap_wb: { n: '군종 (원불교)', k: 'patch', aud: 'mil', spr2: 1, cat: 'branch' },
  gs_kr_army: { n: '대한민국 육군 곰신', k: 'patch', aud: 'mil', spr2: 1, cat: 'gomsin' },
  gs_kr_af: { n: '대한민국 공군 곰신', k: 'patch', aud: 'mil', spr2: 1, cat: 'gomsin' },
  gs_kr_navy: { n: '대한민국 해군 곰신', k: 'patch', aud: 'mil', spr2: 1, cat: 'gomsin' },
  gs_kr_mc: { n: '대한민국 해병대 곰신', k: 'patch', aud: 'mil', spr2: 1, cat: 'gomsin' },
  gs_kkot: { n: '꽃신', k: 'patch', aud: 'mil', spr2: 1, cat: 'gomsin' },
  gs_tab1: { n: '특급곰신 탭', k: 'patch', aud: 'mil', spr2: 1, cat: 'gomsin' },
  gs_tab2: { n: '대한민국꽃신 탭', k: 'patch', aud: 'mil', spr2: 1, cat: 'gomsin' },
  gs_name: { n: '꽃신 이름표', k: 'patch', aud: 'mil', spr2: 1, cat: 'gomsin', nt: 1 },
  gs_rank: { n: '곰신 계급장', k: 'patch', aud: 'mil', spr2: 1, cat: 'gomsin' },
  gs_blossom: { n: '하트 꽃잎', k: 'patch', aud: 'mil', spr2: 1, cat: 'gomsin' },
  gs_flag: { n: '핑크 태극기', k: 'patch', aud: 'mil', spr2: 1, cat: 'gomsin' },
  gs_wings: { n: '하트 날개', k: 'patch', aud: 'mil', spr2: 1, cat: 'gomsin' },
  gs_bear: { n: '곰신베어', k: 'patch', aud: 'mil', spr2: 1, cat: 'gomsin' },
  gs_stamp: { n: '공식 곰신', k: 'patch', aud: 'mil', spr2: 1, cat: 'gomsin' },
  gs_letter: { n: '위문편지', k: 'patch', aud: 'mil', spr2: 1, cat: 'gomsin' },
  gs_tag: { n: '하트 군번줄', k: 'patch', aud: 'mil', spr2: 1, cat: 'gomsin' },
  gs_moon: { n: '기다릴게', k: 'patch', aud: 'mil', spr2: 1, cat: 'gomsin' },
  gs_dday: { n: '꽃신 신는 날', k: 'patch', aud: 'mil', spr2: 1, cat: 'gomsin' },
  cp_custom: { n: '커스텀 패치', k: 'patch', aud: 'mil', cat: 'fun', cp: 1, w: 144 },
  fn_tiger: { n: '짬타이거 원형', k: 'patch', aud: 'mil', spr2: 1, cat: 'fun' },
  fn_cat: { n: '꽃냥이 원형', k: 'patch', aud: 'mil', spr2: 1, cat: 'fun' },
  fn_wait: { n: '특급 기다림', k: 'patch', aud: 'mil', spr2: 1, cat: 'fun' },
  fn_zonbeo: { n: '전역까지 존버', k: 'patch', aud: 'mil', spr2: 1, cat: 'fun' },
  fn_vac: { n: '휴가 언제 나와?', k: 'patch', aud: 'mil', spr2: 1, cat: 'fun' },
  fn_love: { n: '사랑 보급 완료', k: 'patch', aud: 'mil', spr2: 1, cat: 'fun' },
  fn_visit: { n: '면회 대기중', k: 'patch', aud: 'mil', spr2: 1, cat: 'fun' },
  fn_salute: { n: '충성! 보고싶다', k: 'patch', aud: 'mil', spr2: 1, cat: 'fun' },
  fn_jjam: { n: '짬 만렙', k: 'patch', aud: 'mil', spr2: 1, cat: 'fun' },
  fn_sleep: { n: '오늘도 무사히 소등 완료', k: 'patch', aud: 'mil', spr2: 1, cat: 'fun' },
  nt_army: { n: '이름표', k: 'patch', aud: 'mil', spr2: 1, nt: 1 },
  pt_tiger: { n: '짬타이거', k: 'patch', aud: 'mil', c: ['#3B4630', '#F2BA49', '#FFFFFF'], t: 'TIGER' },
  pt_heart: { n: '곰신 하트', k: 'patch', aud: 'mil', c: ['#F4A0B9', '#FFFFFF', '#E5486F'], t: 'heart' },
  bd_wings: { n: '은빛 날개 휘장', k: 'patch', aud: 'mil', d: 'wings', w: 58 },
  bd_bolt: { n: '번개 방패', k: 'patch', aud: 'mil', d: 'bolt' },
  bd_eagle: { n: '독수리 원형장', k: 'patch', aud: 'mil', d: 'eagle', w: 40 },
  bd_tiger: { n: '호랑이 줄무늬', k: 'patch', aud: 'mil', d: 'tiger' },
  bd_trefoil: { n: '삼엽 별 휘장', k: 'patch', aud: 'mil', d: 'trefoil', w: 42 },
  bd_triangle: { n: '삼각 삼성장', k: 'patch', aud: 'mil', d: 'tri', w: 42 },
  bd_anchor: { n: '닻과 별', k: 'patch', aud: 'mil', d: 'anchor' },
  bd_compass: { n: '화살 나침장', k: 'patch', aud: 'mil', d: 'compass', w: 40 },
  gt_wine: { n: '와인 밀크', k: 'theme', aud: 'mil', cat: 'gtheme', bg: "linear-gradient(160deg,#A30A04 0%,#930400 55%,#7A0300 100%)", fg: '#FFF7E6', bar: 'linear-gradient(90deg,#95BAEB,#C9DCF5)', trk: 'rgba(255,247,230,.18)' },
  gt_milk: { n: '밀크 와인', k: 'theme', aud: 'mil', cat: 'gtheme', bg: "linear-gradient(160deg,#FFFBF0 0%,#FFF7E6 100%)", fg: '#930400', bar: 'linear-gradient(90deg,#930400,#B8231C)', trk: 'rgba(147,4,0,.10)' },
  gt_heavenly: { n: '헤븐리 블루', k: 'theme', aud: 'mil', cat: 'gtheme', bg: "linear-gradient(160deg,#A6C6EF 0%,#95BAEB 60%,#86ABE0 100%)", fg: '#FFF7E6', bar: 'linear-gradient(90deg,#FFF7E6,#FFFFFF)', trk: 'rgba(255,247,230,.28)' },
  gt_butter: { n: '버터 초코파이', k: 'theme', aud: 'mil', cat: 'gtheme', bg: "linear-gradient(160deg,#FFF3C8 0%,#FEEFB8 100%)", fg: '#432F2E', bar: 'linear-gradient(90deg,#432F2E,#6A4B48)', trk: 'rgba(67,47,46,.10)' },
  gt_blue: { n: '블루 초코파이', k: 'theme', aud: 'mil', cat: 'gtheme', bg: "linear-gradient(160deg,#D2E4EF 0%,#C4DAE8 100%)", fg: '#432F2E', bar: 'linear-gradient(90deg,#432F2E,#6A4B48)', trk: 'rgba(67,47,46,.10)' },
  gt_chocostar: { n: '초코 스타', k: 'theme', aud: 'mil', cat: 'gtheme', bg: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='34' height='34'%3E%3Cpath fill='%23F7E6A6' d='M8.5 2.0L10.2 6.1L14.7 6.5L11.3 9.4L12.3 13.8L8.5 11.4L4.7 13.8L5.7 9.4L2.3 6.5L6.8 6.1Z'/%3E%3Cpath fill='%23F7E6A6' d='M25.5 19.0L27.2 23.1L31.7 23.5L28.3 26.4L29.3 30.8L25.5 28.4L21.7 30.8L22.7 26.4L19.3 23.5L23.8 23.1Z'/%3E%3C/svg%3E\") 0 0/34px 34px,#432F2E", fg: '#FEEFB8', bar: 'linear-gradient(90deg,#F7E6A6,#FEEFB8)', trk: 'rgba(254,239,184,.16)' },
  gt_mintchoco: { n: '민트 초코', k: 'theme', aud: 'mil', cat: 'gtheme', bg: "linear-gradient(150deg,#D6E9ED 0%,#CCD6D6 100%)", fg: '#684F48', bar: 'linear-gradient(90deg,#684F48,#8A6E66)', trk: 'rgba(249,231,199,.9)' },
  gt_rose: { n: '메리스 로즈', k: 'theme', aud: 'mil', cat: 'gtheme', bg: "linear-gradient(160deg,#F9DCE0 0%,#F4CCD3 100%)", fg: '#7E4A55', bar: 'linear-gradient(90deg,#C17C8B,#E3A9B5)', trk: 'rgba(255,255,255,.55)' },
  gt_sky: { n: '엔드리스 스카이', k: 'theme', aud: 'mil', cat: 'gtheme', bg: "linear-gradient(160deg,#8EA2C3 0%,#7F96B9 100%)", fg: '#FFFFFF', bar: 'linear-gradient(90deg,#C1D7E6,#FFFFFF)', trk: 'rgba(255,255,255,.22)' },
  gt_gossamer: { n: '고사머 그린', k: 'theme', aud: 'mil', cat: 'gtheme', bg: "linear-gradient(160deg,#C2DBCC 0%,#B3D0C0 100%)", fg: '#3F5C4C', bar: 'linear-gradient(90deg,#5F8C74,#8DB59F)', trk: 'rgba(255,255,255,.5)' },
  gt_orchid: { n: '오키드 페탈', k: 'theme', aud: 'mil', cat: 'gtheme', bg: "linear-gradient(160deg,#CEC3DB 0%,#BEB2CE 100%)", fg: '#4F4366', bar: 'linear-gradient(90deg,#7E6C9C,#A796C2)', trk: 'rgba(255,255,255,.45)' },
  gt_violet: { n: '허쉬드 바이올렛', k: 'theme', aud: 'mil', cat: 'gtheme', bg: "linear-gradient(160deg,#DCC7CA 0%,#D1BDC0 100%)", fg: '#5E4A50', bar: 'linear-gradient(90deg,#8F737B,#B59AA1)', trk: 'rgba(255,255,255,.45)' },
  gt_yellow: { n: '파스텔 옐로', k: 'theme', aud: 'mil', cat: 'gtheme', bg: "linear-gradient(160deg,#F4EBB9 0%,#EFE3A8 100%)", fg: '#6B5D2A', bar: 'linear-gradient(90deg,#B49A3E,#D8C26A)', trk: 'rgba(255,255,255,.5)' },
  gt_bluestar: { n: '블루 스타', k: 'theme', aud: 'mil', cat: 'gtheme', bg: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Cpath fill='%238E9FB3' d='M10.0 0.0L12.6 6.4L19.5 6.9L14.3 11.4L15.9 18.1L10.0 14.5L4.1 18.1L5.7 11.4L0.5 6.9L7.4 6.4Z'/%3E%3Cpath fill='%238E9FB3' d='M30.0 20.0L32.6 26.4L39.5 26.9L34.3 31.4L35.9 38.1L30.0 34.5L24.1 38.1L25.7 31.4L20.5 26.9L27.4 26.4Z'/%3E%3C/svg%3E\") 0 0/40px 40px,#F4EFE8", fg: '#4E5E73', bar: 'linear-gradient(90deg,#8E9FB3,#B7C4D4)', trk: 'rgba(142,159,179,.18)' },
  gt_graystar: { n: '그레이 스타', k: 'theme', aud: 'mil', cat: 'gtheme', bg: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='38' height='38'%3E%3Cpath fill='%23CFCBC6' d='M9.5 0.5L11.9 6.2L18.1 6.7L13.4 10.8L14.8 16.8L9.5 13.6L4.2 16.8L5.6 10.8L0.9 6.7L7.1 6.2Z'/%3E%3Cpath fill='%23CFCBC6' d='M28.5 19.5L30.9 25.2L37.1 25.7L32.4 29.8L33.8 35.8L28.5 32.5L23.2 35.8L24.6 29.8L19.9 25.7L26.1 25.2Z'/%3E%3C/svg%3E\") 0 0/38px 38px,#F8F6F3", fg: '#5E5A56', bar: 'linear-gradient(90deg,#A8A39D,#CFCBC6)', trk: 'rgba(0,0,0,.06)' },
  gt_dots: { n: '핑크 도트', k: 'theme', aud: 'mil', cat: 'gtheme', bg: "radial-gradient(circle,#F6BFC0 0 3.2px,transparent 3.8px) 0 0/28px 28px,radial-gradient(circle,#F6BFC0 0 3.2px,transparent 3.8px) 14px 14px/28px 28px,#FFFBF4", fg: '#B4626A', bar: 'linear-gradient(90deg,#E99AA0,#F6BFC0)', trk: 'rgba(246,191,192,.25)' },
  gt_gingham: { n: '핑크 깅엄', k: 'theme', aud: 'mil', cat: 'gtheme', bg: "linear-gradient(90deg,rgba(247,190,214,.55) 50%,transparent 50%) 0 0/22px 22px,linear-gradient(rgba(247,190,214,.55) 50%,transparent 50%) 0 0/22px 22px,#FFFFFF", fg: '#B4567E', bar: 'linear-gradient(90deg,#E58AB2,#F7BED6)', trk: 'rgba(247,190,214,.35)' },
  gt_fuzzy: { n: '솜사탕 별', k: 'theme', aud: 'mil', cat: 'gtheme', bg: "linear-gradient(rgba(255,251,246,.42),rgba(255,251,246,.42)),url(gt_fuzzy.webp?v=1) 0 0/230px auto repeat,#FFF", fg: '#5D7FAE', bar: 'linear-gradient(90deg,#9DB8DD,#F3C3C9)', trk: 'rgba(157,184,221,.22)' },
  gt_plaid: { n: '로즈 플레이드', k: 'theme', aud: 'mil', cat: 'gtheme', bg: "linear-gradient(rgba(255,251,246,.42),rgba(255,251,246,.42)),url(gt_plaid.webp?v=1) center/cover,#FFF", fg: '#5E534F', bar: 'linear-gradient(90deg,#8C807B,#C8B6B9)', trk: 'rgba(255,255,255,.55)' },
  gt_wavy: { n: '로즈 그리드', k: 'theme', aud: 'mil', cat: 'gtheme', bg: "linear-gradient(rgba(255,251,246,.42),rgba(255,251,246,.42)),url(gt_wavy.webp?v=1) 0 0/300px auto repeat,#FFF", fg: '#A9565B', bar: 'linear-gradient(90deg,#C8737A,#E0A2A6)', trk: 'rgba(200,115,122,.14)' },
  gt_bluefl: { n: '블루 플로럴', k: 'theme', aud: 'mil', cat: 'gtheme', bg: "linear-gradient(rgba(255,251,246,.42),rgba(255,251,246,.42)),url(gt_bluefl.webp?v=1) 0 0/240px auto repeat,#FFF", fg: '#5466A3', bar: 'linear-gradient(90deg,#8C9AD6,#B6C1E8)', trk: 'rgba(140,154,214,.18)' },
  gt_sparkle: { n: '스파클 스타', k: 'theme', aud: 'mil', cat: 'gtheme', bg: "linear-gradient(rgba(255,251,246,.42),rgba(255,251,246,.42)),url(gt_sparkle.webp?v=1) 0 0/260px auto repeat,#FFF", fg: '#6E87AC', bar: 'linear-gradient(90deg,#A3B9D8,#C6D5EA)', trk: 'rgba(163,185,216,.2)' },
  gt_rosefl: { n: '로즈 플로럴', k: 'theme', aud: 'mil', cat: 'gtheme', bg: "linear-gradient(rgba(255,251,246,.42),rgba(255,251,246,.42)),url(gt_rosefl.webp?v=1) 0 0/240px auto repeat,#FFF", fg: '#9A5E6E', bar: 'linear-gradient(90deg,#D99AAA,#EBC2CB)', trk: 'rgba(217,154,170,.2)' },
  rk_1: { n: '이병 계급장', k: 'patch', aud: 'mil', spr2: 1, cat: 'rank' },
  rk_2: { n: '일병 계급장', k: 'patch', aud: 'mil', spr2: 1, cat: 'rank' },
  rk_3: { n: '상병 계급장', k: 'patch', aud: 'mil', spr2: 1, cat: 'rank' },
  rk_4: { n: '병장 계급장', k: 'patch', aud: 'mil', spr2: 1, cat: 'rank' },
  pc_none: { n: '사진만 (틀 없음)', k: 'frame', aud: 'fan', free: 1 },
  pc_basic: { n: '기본 화이트', k: 'frame', aud: 'fan' },
  pc_polaroid: { n: '폴라로이드', k: 'frame', aud: 'fan' },
  pc_holo: { n: '홀로그램', k: 'frame', aud: 'fan' },
  pc_army: { n: '군번줄', k: 'frame', aud: 'fan' },
  pc_star: { n: '별빛', k: 'frame', aud: 'fan' },
  pf_cat: { n: '블랙캣 스티커', k: 'frame', aud: 'fan', img: 1 },
  pf_jelly_sky: { n: '젤리 구름', k: 'frame', aud: 'fan', img: 1 },
  pf_jelly_pink: { n: '젤리 하트 핑크', k: 'frame', aud: 'fan', img: 1 },
  pf_jelly_mint: { n: '젤리 체리 민트', k: 'frame', aud: 'fan', img: 1 },
  pf_jelly_lilac: { n: '젤리 라일락', k: 'frame', aud: 'fan', img: 1 },
  pf_ging_peach: { n: '깅엄 피치', k: 'frame', aud: 'fan', img: 1 },
  pf_ging_blue: { n: '깅엄 블루', k: 'frame', aud: 'fan', img: 1 },
  pf_ging_lilac: { n: '깅엄 라일락', k: 'frame', aud: 'fan', img: 1 },
  pf_camera: { n: '실버 디카', k: 'frame', aud: 'fan', img: 1 },
  pf_vintage: { n: '빈티지 페이퍼', k: 'frame', aud: 'fan', img: 1 },
  pf_fabric: { n: '체크 패브릭', k: 'frame', aud: 'fan', img: 1 },
  pf_rhine_heart: { n: '큐빅 하트', k: 'frame', aud: 'fan', img: 1, gem: 1 },
  pf_rhine_crown: { n: '큐빅 크라운', k: 'frame', aud: 'fan', img: 1, gem: 1 },
  pf_crystal: { n: '크리스탈 나비', k: 'frame', aud: 'fan', img: 1, gem: 1 },
  pf_pearl_cream: { n: '진주 생크림', k: 'frame', aud: 'fan', img: 1, gem: 1 },
  pf_choco: { n: '초코 베어', k: 'frame', aud: 'fan', img: 1 },
  pf_berry: { n: '딸기 케이크', k: 'frame', aud: 'fan', img: 1, gem: 1 },
  pf_holo: { n: '홀로 보석', k: 'frame', aud: 'fan', img: 1, gem: 1 },
  pf_ocean: { n: '오션 레진', k: 'frame', aud: 'fan', img: 1, gem: 1 },
  pf_icefly: { n: '오로라 아이스 나비', k: 'frame', aud: 'fan', img: 1, gem: 1 },
  pf_amethyst: { n: '아메시스트 엔젤', k: 'frame', aud: 'fan', img: 1, gem: 1 },
  pf_gamer: { n: '게이머 펑크', k: 'frame', aud: 'fan', img: 1 },
  pf_antique: { n: '앤티크 골드', k: 'frame', aud: 'fan', img: 1, gem: 1 },
  pf_galaxy: { n: '네이비 갤럭시', k: 'frame', aud: 'fan', img: 1, gem: 1 },
  pf_gothic: { n: '고딕 로즈', k: 'frame', aud: 'fan', img: 1, gem: 1 },
  pf_clover: { n: '네잎클로버', k: 'frame', aud: 'fan', img: 1 },
  pf_ice: { n: '아이스 크리스탈', k: 'frame', aud: 'fan', img: 1, gem: 1 },
  pf_blackcat: { n: '블랙캣 데이지', k: 'frame', aud: 'fan', img: 1 },
  pf_candy: { n: '캔디 파스텔', k: 'frame', aud: 'fan', img: 1 },
  pf_cookie: { n: '초코 쿠키', k: 'frame', aud: 'fan', img: 1 },
  pf_rainbow: { n: '레인보우 보석', k: 'frame', aud: 'fan', img: 1, gem: 1 },
  pf_silverfly: { n: '실버 버터플라이', k: 'frame', aud: 'fan', img: 1, gem: 1 },
  pf_ribbon: { n: '핑크 큐빅 리본', k: 'frame', aud: 'fan', img: 1, gem: 1 },
  pf_silver: { n: '실버 참', k: 'frame', aud: 'fan', img: 1 },
  pf_seashell: { n: '블루 씨쉘', k: 'frame', aud: 'fan', img: 1 },
  pf_aqua: { n: '아쿠아 레진', k: 'frame', aud: 'fan', img: 1, gem: 1 },
  pf_opal: { n: '오팔 카메오', k: 'frame', aud: 'fan', img: 1, gem: 1 },
  pf_aurora: { n: '오로라 엔젤', k: 'frame', aud: 'fan', img: 1, gem: 1 },
  pf_mermaid: { n: '머메이드 드림', k: 'frame', aud: 'fan', img: 1, gem: 1 },
  pf_angelheart: { n: '엔젤 하트 크림', k: 'frame', aud: 'fan', img: 1, gem: 1 },
  pf_mint: { n: '민트 크리스탈', k: 'frame', aud: 'fan', img: 1, gem: 1 },
  sk_love: { n: '러브 스티커 팩', k: 'sticker', aud: 'fan' },
  sk_army: { n: '밀리터리 스티커 팩', k: 'sticker', aud: 'fan' }
};
const ZP_CATS = { fan: [['frame', '포토카드 틀'], ['sticker', '스티커']], mil: [['theme', '프로필 테마'], ['emb', '자수 테마'], ['gtheme', '곰신 테마'], ['patch', '패치 · 배지'], ['fun', '재미 패치'], ['weapon', '무기 배지'], ['rank', '계급장'], ['branch', '병과 패치'], ['pin', '병과 배지'], ['unitpin', '부대 배지'], ['gomsin', '곰신 에디션']] };
const ZP_FAN_TABS = [
  ['home', '홈', '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>'],
  ['drops', '떡밥', '<path d="M4 11a8 8 0 0 1 16 0"/><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="16" r="2.5"/><line x1="9" y1="6" x2="10.5" y2="7.5"/>'],
  ['shop', '상점', '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>'],
  ['qna', 'Q&A', '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>'],
  ['community', '커뮤니티', '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>']
];

/* ---------- 상태 ---------- */
const zp = { bal: null, checked: true, streak: 0, owned: new Set(), price: {}, shopOK: true, pcs: [], cat: null, booted: false };
const zpFan = () => !!(me && me.gender === 'S');
const zpAud = () => (zpFan() ? 'fan' : 'mil');
const zpTodayKST = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
const zpMug = (c) => `<span class="zp-mug ${c || ''}">${MUG_SVG}</span>`;
const zpFmt = n => Number(n || 0).toLocaleString();
function zpToast(t) { const d = document.createElement('div'); d.className = 'zp-toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.classList.add('out'), 1800); setTimeout(() => d.remove(), 2300); }

/* ---------- 스타일 ---------- */
(function () {
  const css = `
.zp-mug{display:inline-flex;width:18px;height:18px;flex-shrink:0}.zp-mug svg{width:100%;height:100%;filter:drop-shadow(0 1px 1.2px rgba(0,0,0,.22))}
.zp-mug.big{width:120px;height:120px}.zp-mug.md{width:28px;height:28px}
.zp-pill .zp-pill-shop{display:inline-flex;align-items:center;justify-content:center;margin-left:3px;padding-left:7px;border-left:1px solid #E5E8EB;color:#4E5968}.zp-pill{display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 9px 0 7px;border-radius:999px;background:#fff;border:1px solid #E5E8EB;font-size:13px;font-weight:800;color:#191F28;box-shadow:0 2px 8px rgba(0,0,0,.04)}
.zp-pill:active{transform:scale(.96)}.zp-pill.bump{animation:zpBump .6s cubic-bezier(.2,1.6,.4,1)}
@keyframes zpBump{0%{transform:scale(1)}40%{transform:scale(1.18)}100%{transform:scale(1)}}
.zp-toast{position:fixed;left:50%;bottom:110px;transform:translateX(-50%);background:#191F28;color:#fff;font-size:13px;font-weight:700;padding:11px 18px;border-radius:999px;z-index:300;transition:opacity .4s,transform .4s;white-space:nowrap}.zp-toast.out{opacity:0;transform:translate(-50%,8px)}
.zp-att{position:relative;overflow:hidden;border-radius:24px;padding:16px 16px 16px 14px;background:linear-gradient(135deg,#FFFFFF 0%,#F7F3FF 55%,#FFF3F6 100%);border:1px solid #EEE8F7;display:flex;align-items:center;gap:12px;width:100%;text-align:left}
.zp-att .zp-mug{width:44px;height:44px;animation:zpSpin 12s linear infinite}
@keyframes zpSpin{to{transform:rotate(360deg)}}
.zp-att b.go{margin-left:auto;flex-shrink:0;background:#191F28;color:#fff;font-size:13px;padding:9px 14px;border-radius:999px}
.zp-ov{position:fixed;inset:0;z-index:250;background:rgba(17,20,26,.62);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;flex-direction:column;color:#fff;text-align:center;padding:24px}
.zp-ov .burst{position:relative;width:200px;height:200px;display:flex;align-items:center;justify-content:center}
.zp-ov .burst .zp-mug{animation:zpPop .9s cubic-bezier(.2,1.5,.4,1) both,zpSpin 9s linear .9s infinite}
@keyframes zpPop{0%{transform:scale(.1) rotate(-120deg);opacity:0}100%{transform:scale(1) rotate(0);opacity:1}}
.zp-ov .rays{position:absolute;inset:-40px;border-radius:50%;background:repeating-conic-gradient(rgba(255,226,140,.0) 0 9deg,rgba(255,226,140,.28) 9deg 18deg);animation:zpSpin 14s linear infinite;mask:radial-gradient(circle,#000 30%,transparent 70%);-webkit-mask:radial-gradient(circle,#000 30%,transparent 70%)}
.zp-ov .amt{font-size:44px;font-weight:900;letter-spacing:-1px;margin-top:8px;font-variant-numeric:tabular-nums}
.zp-ov .amt.lucky{background:linear-gradient(90deg,#FFE69A,#F2BA49,#FFF6D6,#E3A72F);-webkit-background-clip:text;background-clip:text;color:transparent;animation:zpShine 1.6s linear infinite;background-size:200% 100%}
@keyframes zpShine{to{background-position:-200% 0}}
.zp-ov .petal{position:absolute;width:10px;height:14px;border-radius:50% 50% 50% 0;background:#F6D3DC;animation:zpPetal 1.6s ease-out forwards}
@keyframes zpPetal{0%{transform:translate(0,0) rotate(0);opacity:1}100%{transform:translate(var(--x),var(--y)) rotate(var(--r));opacity:0}}
.zp-ov button.ok{margin-top:26px;background:#fff;color:#191F28;font-weight:800;font-size:15px;padding:14px 40px;border-radius:999px}
.zp-card{background:#fff;border-radius:24px;border:1px solid #EEF0F2;padding:18px}
.zp-chips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none}.zp-chips::-webkit-scrollbar{display:none}
.zp-chips button{flex-shrink:0;height:36px;padding:0 15px;border-radius:999px;font-size:13px;font-weight:700;background:#fff;border:1px solid #E5E8EB;color:#4E5968}
.zp-chips button.on{background:#191F28;border-color:#191F28;color:#fff}
.zp-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px}
.zp-item{background:#fff;border:1px solid #EEF0F2;border-radius:22px;padding:12px;display:flex;flex-direction:column;gap:8px}
.zp-item .pv{height:120px;border-radius:16px;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#F5F6F8;position:relative}
.zp-item .nm{font-size:14px;font-weight:800}.zp-item .pr{display:flex;align-items:center;gap:4px;font-size:13px;font-weight:800;color:#4E5968}
.zp-item button{height:38px;border-radius:12px;font-size:13px;font-weight:800}
.zp-item .pv{border:0;width:100%;cursor:pointer}.zp-pvl{position:absolute;right:8px;bottom:8px;font-size:10px;font-weight:800;padding:3px 8px;border-radius:999px;background:rgba(255,255,255,.88);color:#191F28}
.zp-lt .text-white{color:inherit!important}.zp-lt [class*="text-white/"]{color:inherit!important;opacity:.75}.zp-th .pbar{background:var(--ztrk)!important}.zp-th .pbar>div:first-child{background:var(--zbar)!important}
.zp-th [class~="bg-white/10"]{background:var(--ztrk)!important}.zp-th [class~="bg-white/25"]{background:var(--zbar)!important;opacity:.85}
.zp-pvs .pcard{text-align:left}
.zp-embart.big{right:8px;bottom:4px;z-index:2}.zp-embart{position:absolute;right:14px;bottom:10px;z-index:2;pointer-events:none;display:block;filter:drop-shadow(0 2px 3px rgba(0,0,0,.3))}#gf-profile-card .zp-embart{bottom:12px}
.zp-patches{position:absolute;top:16px;right:16px;display:flex;flex-direction:column;align-items:flex-end;gap:5px;z-index:3;pointer-events:none}.zp-prow{display:flex;align-items:center;gap:4px}.zp-vnav{display:flex;align-items:center;gap:14px;margin-top:14px}.zp-vnav>button{width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.16);color:#fff;font-size:22px;font-weight:800}.zp-vnav>div{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:150px}.zp-vnav b{font-size:15px}.zp-vnav span{display:flex;gap:5px}.zp-vnav i{width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.35)}.zp-vnav i.on{background:#fff;width:16px;border-radius:3px}.zp-patches.h{flex-direction:row;align-items:center;top:12px;gap:4px;max-width:calc(100% - 32px);flex-wrap:nowrap}.zp-patches.h .zp-prow{display:contents}.zp-patches.in{position:static;flex:none;align-self:center}.pcard.zp-hasp>div:first-child:has(.zp-patches.in) .flex-1{padding-right:0}.pcard.zp-hrow>div:first-child{margin-top:20px}.pcard.zp-hrow.zp-hasp>div:first-child .flex-1{padding-right:0}
.pcard.zp-hasp>div:first-child .flex-1{padding-right:var(--pw,0)}
.zp-patch svg{width:100%;height:100%;display:block}
.zp-crown{position:absolute;width:0;height:0;z-index:4;pointer-events:none}.zp-pin{position:absolute;bottom:3px;display:block;transform:translateX(-50%);filter:drop-shadow(0 1px 2px rgba(0,0,0,.4));animation:zpPinIn .45s cubic-bezier(.2,1.5,.4,1) both}@keyframes zpPinIn{from{opacity:0;transform:translate(-50%,-8px) scale(.6)}to{opacity:1;transform:translateX(-50%)}}
.zp-hasc>div:first-child{margin-top:20px}
.zp-patch{display:block;filter:drop-shadow(0 3px 5px rgba(0,0,0,.3));animation:zpPatchIn .5s cubic-bezier(.2,1.5,.4,1)}
@keyframes zpPatchIn{0%{transform:scale(.3) rotate(-20deg);opacity:0}}
/* 포토카드 */
.pc2{position:relative;aspect-ratio:2/3;border-radius:14px;overflow:hidden;background:#fff;box-shadow:0 8px 20px rgba(17,20,26,.12);container-type:inline-size}
.pc2 .ph{position:absolute;inset:0;background:#E9ECEF center/cover no-repeat}
.pc2 .ph.empty{display:flex;align-items:center;justify-content:center;color:#B0B8C1;font-size:12px;font-weight:700}
.pc2 .lay{position:absolute;inset:0;pointer-events:none;z-index:3}
.zp-crop{position:fixed;inset:0;z-index:95;background:#0B0D10;display:flex;flex-direction:column;align-items:center;color:#fff;padding-top:max(12px,env(safe-area-inset-top));padding-bottom:max(16px,env(safe-area-inset-bottom))}
.zp-crop .top{width:100%;display:flex;align-items:center;justify-content:space-between;padding:6px 16px 14px}.zp-crop .top b{font-size:16px}
.zp-crop .b{height:38px;padding:0 14px;border-radius:999px;background:rgba(255,255,255,.12);font-size:14px;font-weight:700;color:#fff}.zp-crop .b.ok{background:#fff;color:#191F28}
.zp-crop .vp{position:relative;overflow:hidden;border-radius:14px;touch-action:none;background:#222;margin-top:auto;box-shadow:0 0 0 2px rgba(255,255,255,.85)}
.zp-crop .vp img{position:absolute;left:50%;top:50%;max-width:none;user-select:none;-webkit-user-drag:none;pointer-events:none}
.zp-crop .vp .g{position:absolute;inset:0;pointer-events:none;background:linear-gradient(rgba(255,255,255,.25),rgba(255,255,255,.25)) 33.33% 0/1px 100% no-repeat,linear-gradient(rgba(255,255,255,.25),rgba(255,255,255,.25)) 66.66% 0/1px 100% no-repeat,linear-gradient(90deg,rgba(255,255,255,.25),rgba(255,255,255,.25)) 0 33.33%/100% 1px no-repeat,linear-gradient(90deg,rgba(255,255,255,.25),rgba(255,255,255,.25)) 0 66.66%/100% 1px no-repeat}
.zp-crop .ctl{display:flex;align-items:center;gap:12px;width:min(82vw,340px);margin-top:18px;font-weight:800;opacity:.9}.zp-crop .ctl input{flex:1;accent-color:#fff}
.zp-crop .ctl2{display:flex;gap:8px;margin-top:12px}.zp-crop .ctl2 button{height:36px;padding:0 14px;border-radius:999px;background:rgba(255,255,255,.12);font-size:13px;font-weight:700;color:#fff}
.zp-crop .hint{font-size:12px;opacity:.55;margin:12px 0 auto;padding:0 20px;text-align:center}
.zp-slots{display:flex;flex-direction:column;gap:8px;margin-top:4px;text-align:left}
.zp-slot{display:flex;align-items:center;gap:12px;text-align:left;padding:13px 14px;border-radius:14px;border:1.5px solid #E5E8EB;background:#fff;width:100%}
.zp-slot .ic{display:flex;color:#191F28}.zp-slot .ic svg{width:22px!important;height:22px!important}.zp-slot .tx{flex:1;display:flex;flex-direction:column}.zp-slot b{font-size:15px;color:#191F28}.zp-slot small{font-size:12px;color:#8B95A1;margin-top:2px}
.zp-slot .ck{width:20px;height:20px;border-radius:50%;border:2px solid #D1D6DB}
.zp-slot.on{border-color:#191F28;background:#F9FAFB}.zp-slot.on .ck{border:6px solid #191F28}
.pc2 .fimg{position:absolute;inset:0;background:center/100% 100% no-repeat;pointer-events:none;z-index:2}
.pc2.pfi{background:#F4F5F7}.pc2.pfi.fit,.zp-pchome .face .pc2.pfi.fit,.zp-pcv .face .pc2.pfi.fit{background:transparent!important;box-shadow:none!important;border-radius:0}.pc2.pfi.fit .fimg{filter:drop-shadow(0 10px 18px rgba(17,20,26,.22))}.zp-pchome .face:has(.fit)::after,.zp-pcv .face:has(.fit)::after{display:none}.pc2.pfi .cap{z-index:4}
.pc2 .gl{position:absolute;inset:0;pointer-events:none;z-index:2;-webkit-mask-size:100% 100%;mask-size:100% 100%;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.0) 40%,rgba(255,255,255,.85) 48%,rgba(210,240,255,.6) 50%,rgba(255,220,250,.5) 52%,transparent 62%);background-size:300% 100%;animation:zpGl 3.6s ease-in-out infinite;mix-blend-mode:screen}
@keyframes zpGl{0%{background-position:120% 0}60%,100%{background-position:-60% 0}}
.pc2 .tw{position:absolute;width:7cqw;height:7cqw;margin:-3.5cqw;pointer-events:none;z-index:3;background:radial-gradient(circle,#fff 0 7%,transparent 9%),linear-gradient(#fff,#fff) center/8% 100% no-repeat,linear-gradient(90deg,#fff,#fff) center/100% 8% no-repeat;-webkit-mask:radial-gradient(circle,#000 20%,transparent 70%);mask:radial-gradient(circle,#000 20%,transparent 70%);filter:drop-shadow(0 0 2px #fff) drop-shadow(0 0 5px rgba(200,230,255,.9));animation:zpTwk 2.2s ease-in-out infinite;opacity:0}
@keyframes zpTwk{0%,100%{opacity:0;transform:scale(.3) rotate(0)}45%{opacity:1;transform:scale(1) rotate(45deg)}70%{opacity:0;transform:scale(.4) rotate(90deg)}}
@media (prefers-reduced-motion:reduce){.pc2 .gl,.pc2 .tw{animation:none!important;opacity:0}}
.pc2 .sk{position:absolute;width:18%;aspect-ratio:1;transform:translate(-50%,-50%) scale(var(--s,1));pointer-events:auto;touch-action:none}
.pc2 .sk svg{width:100%;height:100%;filter:drop-shadow(0 2px 3px rgba(0,0,0,.25))}
.pc2 .sk.sel{outline:2px dashed #fff;outline-offset:3px;border-radius:6px}
.pc2 .cap{position:absolute;left:0;right:0;bottom:0;padding:8% 7% 6%;font-weight:800;font-size:7.5cqw;color:#fff;text-shadow:0 1px 4px rgba(0,0,0,.45);line-height:1.2;word-break:keep-all}
.pcf-pc_basic{border:3.5cqw solid #fff}.pcf-pc_basic .ph{inset:0}
.pcf-pc_polaroid{background:#FBFAF7}.pcf-pc_polaroid .ph{inset:5cqw 5cqw 24cqw 5cqw;border-radius:2px}.pcf-pc_polaroid .cap{color:#3A3A3A;text-shadow:none;bottom:0;height:22cqw;display:flex;align-items:center;justify-content:center;padding:0 6%;font-family:'Nanum Pen Script',cursive,inherit;font-size:9cqw}
.pcf-pc_holo{padding:3cqw;background:conic-gradient(from var(--ha,0deg),#ffd6f5,#c5f1ff,#d8ffd1,#fff5bd,#ffd6f5);animation:zpHolo 5s linear infinite}
.pcf-pc_holo .ph{inset:3cqw;border-radius:10px}
.pcf-pc_holo::after{content:'';position:absolute;inset:0;background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.45) 48%,transparent 60%);background-size:250% 100%;animation:zpShine 3.2s linear infinite;pointer-events:none;mix-blend-mode:soft-light}
@property --ha{syntax:'<angle>';inherits:false;initial-value:0deg}
@keyframes zpHolo{to{--ha:360deg}}
.pcf-pc_army{background:#4E5B3A}.pcf-pc_army .ph{inset:12cqw 4cqw 4cqw 4cqw;border-radius:6px}
.pcf-pc_army::before{content:'ZZAMTIGER · ROKA';position:absolute;top:3.5cqw;left:0;right:0;text-align:center;font-size:5cqw;font-weight:900;letter-spacing:.3em;color:#E9E3C8;font-family:ui-monospace,monospace}
.pcf-pc_army .tag{position:absolute;top:1.5cqw;right:5cqw;width:16cqw;height:10cqw;border-radius:2.5cqw;background:linear-gradient(135deg,#E5E8EB,#9AA1A9);box-shadow:inset 0 0 0 .6cqw rgba(0,0,0,.15);z-index:2}
.pcf-pc_star{background:linear-gradient(160deg,#141B3A,#2C2A5C)}.pcf-pc_star .ph{inset:4cqw;border-radius:9px;box-shadow:0 0 0 .8cqw rgba(255,230,160,.6)}
.pcf-pc_star::after{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at 12% 8%,#FFE7A3 0 .8cqw,transparent 1.4cqw),radial-gradient(circle at 88% 15%,#fff 0 .6cqw,transparent 1.2cqw),radial-gradient(circle at 92% 90%,#FFE7A3 0 .9cqw,transparent 1.6cqw),radial-gradient(circle at 6% 85%,#fff 0 .5cqw,transparent 1.1cqw);animation:zpTw 2.4s ease-in-out infinite alternate}
@keyframes zpTw{to{opacity:.4}}
.zp-pcv .x{position:absolute;top:max(18px,env(safe-area-inset-top));right:18px;width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.16);color:#fff;font-size:24px;line-height:1}
.zp-pchome{display:flex;flex-direction:column;align-items:center;padding:6px 0 4px}
.zp-pchome .cw,.zp-pcv .cw{perspective:1100px;touch-action:pan-y;-webkit-box-reflect:below 12px linear-gradient(transparent 82%,rgba(255,255,255,.2));animation:zpPop .45s cubic-bezier(.2,1.4,.4,1)}
.zp-pchome .cube,.zp-pcv .cube{position:relative;width:100%;height:100%;transform-style:preserve-3d}
.zp-pchome .face,.zp-pcv .face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.zp-pchome .face .pc2,.zp-pcv .face .pc2{width:100%;height:100%;aspect-ratio:auto;box-shadow:0 24px 50px rgba(0,0,0,.35)}
.zp-pchome .face::after,.zp-pcv .face::after{content:'';position:absolute;inset:0;border-radius:14px;pointer-events:none;background:linear-gradient(105deg,rgba(255,255,255,.55) 0%,rgba(255,255,255,.08) 40%,rgba(0,0,0,.25) 100%);opacity:calc(var(--sh,0) * .9)}
.zp-pcv .nav{display:flex;align-items:center;gap:14px;margin-top:96px}
.zp-pcv .nav button{width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,.14);color:#fff;font-size:20px;font-weight:700}
.zp-pchome .cw{-webkit-box-reflect:below 10px linear-gradient(transparent 86%,rgba(255,255,255,.09))}
.zp-pchome .dots{display:flex;gap:6px;margin-top:52px;min-height:7px}.zp-pchome .dots i{width:7px;height:7px;border-radius:99px;background:#D5D9DE;transition:all .25s}.zp-pchome .dots i.on{width:18px;background:#191F28}.zp-pchome .dots i.add{background:transparent;box-shadow:inset 0 0 0 1.5px #B0B8C1}.zp-pchome .dots i.add.on{background:#B0B8C1}
.zp-pchome .face .pc2{box-shadow:0 18px 36px rgba(17,20,26,.22)}
.zp-pcv .dots{display:flex;gap:6px}.zp-pcv .dots i{width:7px;height:7px;border-radius:99px;background:rgba(255,255,255,.35);transition:all .25s}.zp-pcv .dots i.on{width:18px;background:#fff}
.zp-pc-add{width:100%;border:2px dashed #D1D6DB;border-radius:24px;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:#8B95A1;text-align:center;padding:22px}
.zp-pc-add .plus{width:56px;height:56px;border-radius:50%;background:#F2F3F5;display:flex;align-items:center;justify-content:center;font-size:30px;font-weight:300;color:#4E5968}
.zp-pcs{display:flex;gap:12px;overflow-x:auto;scrollbar-width:none;padding:4px 2px 14px;margin:0 -2px}.zp-pcs::-webkit-scrollbar{display:none}
.zp-pcs>*{flex:0 0 128px}
/* 날씨 */
.zp-wx{display:flex;align-items:center;gap:12px;background:#fff;border:1px solid #EEF0F2;border-radius:22px;padding:13px 15px;width:100%;text-align:left}
.zp-wx .ic{width:42px;height:42px;flex-shrink:0}.zp-wx .t{font-size:22px;font-weight:900;letter-spacing:-.5px}
#zp-wxc{position:fixed;inset:0;pointer-events:none;z-index:30}
/* 떡밥 자판기 */
.zp-gm{position:relative;width:230px;margin:6px auto 0;user-select:none}
.zp-gm .dome{position:relative;width:200px;height:200px;margin:0 auto;border-radius:50%;background:radial-gradient(circle at 32% 28%,rgba(255,255,255,.95) 0 8%,rgba(255,255,255,.25) 16%,rgba(230,240,255,.18) 60%,rgba(180,200,230,.35) 100%);border:4px solid #E4E8EE;box-shadow:inset 0 -10px 24px rgba(0,0,0,.08),0 10px 24px rgba(0,0,0,.08);overflow:hidden;z-index:2}
.zp-gm .balls{position:absolute;inset:0}
.zp-gm .ball{position:absolute;width:42px;height:42px;border-radius:50%;box-shadow:inset -5px -6px 0 rgba(0,0,0,.12),inset 4px 5px 0 rgba(255,255,255,.35)}
.zp-gm .ball::after{content:'';position:absolute;left:0;right:0;top:50%;height:2px;background:rgba(0,0,0,.12)}
.zp-gm.spin .balls{animation:zpMix .9s cubic-bezier(.45,.05,.55,.95) 2}
@keyframes zpMix{0%{transform:rotate(0)}50%{transform:rotate(200deg) scale(.96)}100%{transform:rotate(360deg)}}
.zp-gm .body{position:relative;width:230px;height:150px;margin:-34px auto 0;border-radius:26px 26px 30px 30px;background:linear-gradient(160deg,#2B3340,#191F28);box-shadow:0 14px 30px rgba(17,20,26,.22);z-index:1;display:flex;align-items:flex-end;justify-content:space-between;padding:0 20px 20px}
.zp-gm .lbl{position:absolute;top:44px;left:0;right:0;text-align:center;color:#E7C77A;font-weight:900;font-size:13px;letter-spacing:.12em}
.zp-gm .slot{width:62px;height:44px;border-radius:12px;background:#0E1218;box-shadow:inset 0 4px 10px rgba(0,0,0,.6);position:relative;overflow:visible}
.zp-gm .knob{width:58px;height:58px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#F6E7B0,#C9A24C 60%,#8C6B22);box-shadow:0 4px 10px rgba(0,0,0,.35);position:relative}
.zp-gm .knob::after{content:'';position:absolute;left:50%;top:6px;bottom:6px;width:10px;margin-left:-5px;border-radius:6px;background:rgba(80,60,20,.55)}
.zp-gm.spin .knob{animation:zpKnob 1.1s cubic-bezier(.5,0,.3,1)}
@keyframes zpKnob{to{transform:rotate(360deg)}}
.zp-gm .drop{position:absolute;left:28px;bottom:26px;width:38px;height:38px;border-radius:50%;opacity:0;z-index:3}
.zp-gm.out .drop{animation:zpDrop .7s cubic-bezier(.3,1.4,.5,1) forwards}
@keyframes zpDrop{0%{transform:translateY(-70px) scale(.6);opacity:0}60%{opacity:1}100%{transform:translateY(0) scale(1);opacity:1}}
.zp-pull{display:block;margin:18px auto 0;height:52px;padding:0 34px;border-radius:999px;background:#191F28;color:#fff;font-weight:900;font-size:16px;box-shadow:0 8px 18px rgba(17,20,26,.18)}
.zp-pull:active{transform:scale(.96)}.zp-pull:disabled{opacity:.6}
.zp-fc{position:fixed;inset:0;z-index:240;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(17,20,26,.55);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);padding:22px}
.zp-fc .cookie{position:relative;width:180px;height:120px}
.zp-fc .half{position:absolute;top:10px;width:96px;height:96px}
.zp-fc .half svg{width:100%;height:100%}
.zp-fc .l{left:0}.zp-fc .r{right:0}
.zp-fc .cookie.wob{animation:zpWob .55s ease-in-out 2}
@keyframes zpWob{25%{transform:rotate(-7deg)}75%{transform:rotate(7deg)}}
.zp-fc .cookie.crack .l{transition:transform .5s cubic-bezier(.3,1.4,.5,1);transform:translate(-34px,18px) rotate(-28deg)}
.zp-fc .cookie.crack .r{transition:transform .5s cubic-bezier(.3,1.4,.5,1);transform:translate(34px,18px) rotate(28deg)}
.zp-fc .slip{position:absolute;left:50%;top:46px;width:12px;height:40px;margin-left:-6px;background:#FFFDF6;border-radius:3px;opacity:0}
.zp-fc .cookie.crack .slip{animation:zpSlip .55s .25s cubic-bezier(.3,1.4,.5,1) forwards}
@keyframes zpSlip{0%{opacity:1;transform:translateY(0)}100%{opacity:1;transform:translateY(-70px) rotate(-8deg) scaleX(1.4)}}
.zp-fc .res{width:100%;max-width:340px;background:#FFFDF6;color:#191F28;border-radius:24px;padding:22px 20px 18px;margin-top:-10px;box-shadow:0 20px 40px rgba(0,0,0,.25);opacity:0;transform:translateY(20px) scale(.96);transition:all .45s cubic-bezier(.2,1.3,.4,1);position:relative;overflow:hidden}
.zp-fc .res.on{opacity:1;transform:none}
.zp-fc .res::before{content:'';position:absolute;inset:0;background:linear-gradient(115deg,transparent 35%,rgba(255,236,170,.55) 48%,transparent 60%);background-size:250% 100%;animation:zpShine 2.2s linear 1;pointer-events:none}
.zp-sp{position:fixed;width:8px;height:8px;z-index:245;pointer-events:none;background:#FFE69A;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);animation:zpSp 1s ease-out forwards}
@keyframes zpSp{0%{transform:translate(0,0) scale(.4);opacity:1}100%{transform:translate(var(--x),var(--y)) scale(1.4);opacity:0}}
.zp-lb{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:800;padding:5px 10px;border-radius:999px;background:#191F28;color:#F6E7B0}
.zp-stb{width:48px;height:48px;padding:8px;border-radius:16px;background:#fff;border:1px solid #E5E8EB;display:inline-flex}.zp-stb svg{width:100%;height:100%}
.zp-drop-row{display:flex;gap:10px;align-items:flex-start;padding:12px 0;border-top:1px solid #F2F3F5}
@media (prefers-reduced-motion:reduce){.zp-gm.spin .balls,.zp-gm.spin .knob,.pcf-pc_holo,.zp-att .zp-mug{animation:none!important}}
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
})();

/* ---------- 패치·스티커 그림 ---------- */
/* ---------- 패치(자수) · 배지(금속) 그림 ----------
   패치: 트윌 원단 결 + 새틴 실 결 + 메로우(오버로크) 테두리 실밥 + 천 질감 노이즈 + 두께 그림자
   배지: 크롬/금 그라디언트 + 빛 반사 엠보싱(베벨) + 에나멜 광택 */
const ZP_DEFS = `<defs>
<linearGradient id="zpAg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FBFCFD"/><stop offset=".18" stop-color="#9AA3AD"/><stop offset=".36" stop-color="#F2F4F6"/><stop offset=".55" stop-color="#6B737C"/><stop offset=".76" stop-color="#DCE0E4"/><stop offset="1" stop-color="#7F8790"/></linearGradient>
<linearGradient id="zpAu" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF6CF"/><stop offset=".2" stop-color="#C8952A"/><stop offset=".38" stop-color="#FFE28A"/><stop offset=".6" stop-color="#9A6B12"/><stop offset=".8" stop-color="#F3CF6B"/><stop offset="1" stop-color="#7D5A10"/></linearGradient>
<linearGradient id="zpGl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity=".08"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>
<pattern id="zpTw" width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2.4" height="2.4" fill="none"/><rect width="1.1" height="2.4" fill="rgba(0,0,0,.16)"/><rect x="1.2" width=".5" height="2.4" fill="rgba(255,255,255,.10)"/></pattern>
<pattern id="zpSat" width="1.3" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(68)"><rect width=".65" height="6" fill="rgba(255,255,255,.34)"/><rect x=".65" width=".65" height="6" fill="rgba(0,0,0,.22)"/></pattern>
<pattern id="zpSat2" width="1.3" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-25)"><rect width=".65" height="6" fill="rgba(255,255,255,.30)"/><rect x=".65" width=".65" height="6" fill="rgba(0,0,0,.2)"/></pattern>
<pattern id="zpSat3" width="1.1" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-25)"><rect width=".5" height="6" fill="rgba(255,255,255,.13)"/></pattern>
<filter id="zpFab" x="-15%" y="-15%" width="130%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="1.9" numOctaves="2" seed="7" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -.9 .62" result="na"/><feComposite in="na" in2="SourceAlpha" operator="in" result="nm"/><feMerge result="m"><feMergeNode in="SourceGraphic"/><feMergeNode in="nm"/></feMerge><feGaussianBlur in="SourceAlpha" stdDeviation="1.1" result="sb"/><feOffset in="sb" dy="1.6" result="so"/><feFlood flood-color="#000" flood-opacity=".42"/><feComposite in2="so" operator="in" result="sh"/><feMerge><feMergeNode in="sh"/><feMergeNode in="m"/></feMerge></filter>
<filter id="zpBev" x="-20%" y="-20%" width="140%" height="150%"><feGaussianBlur in="SourceAlpha" stdDeviation="1.1" result="b"/><feSpecularLighting in="b" surfaceScale="3.2" specularConstant="1" specularExponent="24" lighting-color="#ffffff" result="s"><fePointLight x="-25" y="-35" z="55"/></feSpecularLighting><feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/><feComposite in="SourceGraphic" in2="s2" operator="arithmetic" k1="0" k2="1" k3=".75" k4="0" result="lit"/><feGaussianBlur in="SourceAlpha" stdDeviation="1" result="db"/><feOffset in="db" dy="1.4" result="do"/><feFlood flood-color="#000" flood-opacity=".5"/><feComposite in2="do" operator="in" result="ds"/><feMerge><feMergeNode in="ds"/><feMergeNode in="lit"/></feMerge></filter>
</defs>`;
const zpStarD = (cx, cy, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .42 : r; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(2) + ' ' + (cy + Math.sin(a) * rr).toFixed(2); } return d + 'Z'; };
const zpStar = (cx, cy, r, f, st) => `<path d="${zpStarD(cx, cy, r)}" fill="${f}" ${st ? `stroke="${st}" stroke-width=".8"` : ''}/>`;
/* 실로 수놓은 모양: 색 + 새틴 결 */
const zpThread = (d, c, pat) => `<path d="${d}" fill="${c}"/><path d="${d}" fill="url(#${pat || 'zpSat'})"/>`;
const zpThreadT = (attrs, txt, c, pat) => `<text ${attrs} fill="${c}">${txt}</text><text ${attrs} fill="url(#${pat || 'zpSat2'})">${txt}</text>`;
/* 자수 패치 틀: 원단 + 결 + 내용 + 메로우 테두리(실밥) */
const zpEmb = (vb, shape, base, edge, inner) => `<svg viewBox="${vb}">${ZP_DEFS}<g filter="url(#zpFab)"><path d="${shape}" fill="${base}"/><path d="${shape}" fill="url(#zpTw)"/>${inner}<path d="${shape}" fill="none" stroke="${edge}" stroke-width="5" stroke-linejoin="round"/><path d="${shape}" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="4.2" stroke-dasharray=".7 .9" stroke-linejoin="round"/><path d="${shape}" fill="none" stroke="rgba(0,0,0,.35)" stroke-width=".6" stroke-linejoin="round"/></g></svg>`;
/* 금속 배지 틀 */
const zpMetal = (vb, inner) => `<svg viewBox="${vb}">${ZP_DEFS}<g filter="url(#zpBev)">${inner}</g></svg>`;
const zpEnamel = (d, c) => `<path d="${d}" fill="${c}"/><path d="${d}" fill="url(#zpGl)"/>`;
function zpPatchSVG(id) {
  const it = ZP_ITEMS[id]; if (!it) return '';
  const SH = 'M24 2 44 9v17c0 14-9 23-20 28C13 49 4 40 4 26V9z', SHi = 'M24 7 39.5 12.5v13.5c0 11-7 18.5-15.5 22.5C15.5 44.5 8.5 37 8.5 26V12.5z';
  const ARC = 'M4 50 Q60 -10 116 50 L100 67 Q60 22 20 67 Z';
  switch (id) {
    case 'pt_elite': return zpEmb('0 0 120 46', 'M5 5h110v36H5z', '#6E705A', '#17170F', `${zpThread(zpStarD(23, 23.5, 11), '#F5C518')}<path d="${zpStarD(23, 23.5, 11)}" fill="none" stroke="#8A6A00" stroke-width=".7"/>${zpThreadT('x="75" y="30" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="18"', '특급전사', '#17170F', 'zpSat3')}`);
    case 'pt_shooter': return zpEmb('0 0 120 46', 'M5 5h110v36H5z', '#6E705A', '#17170F', `<g stroke="#17170F" stroke-width="2.6" fill="none"><circle cx="23" cy="23" r="8.5"/><path d="M23 10v6.5M23 29.5V36M10 23h6.5M29.5 23H36"/></g><circle cx="23" cy="23" r="2.2" fill="#B3121F"/>${zpThreadT('x="75" y="30" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="18"', '특등사수', '#17170F', 'zpSat3')}`);
    case 'pt_flag': return zpEmb('0 0 48 58', SH, '#F7F5EE', '#1D3B8B', `${zpThread('M15 27a9 9 0 0 1 18 0 4.5 4.5 0 0 1-9 0 4.5 4.5 0 0 0-9 0z', '#C8102E')}${zpThread('M15 27a9 9 0 0 0 18 0 4.5 4.5 0 0 1-9 0 4.5 4.5 0 0 0-9 0z', '#1D3B8B')}` + [[13, 15, 45], [35, 15, -45], [13, 39, -45], [35, 39, 45]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">${[-2.6, 0, 2.6].map(o => zpThread(`M-4.5 ${o - .7}h9v1.4h-9z`, '#1A1A1A')).join('')}</g>`).join(''));
    case 'pt_tiger': return zpEmb('0 0 48 58', SH, '#3B4630', '#E3A72F', `${zpThread('M13 20l5-7 6 4.5 6-4.5 5 7-2.6 1.8L30 17l-6 4.4-6-4.4-3.4 4.8z', '#E3A72F')}${zpThreadT('x="24" y="37" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="9.5" letter-spacing=".3"', 'TIGER', '#F6E7B0')}`);
    case 'pt_heart': return zpEmb('0 0 48 58', SH, '#F4A9BF', '#FFFFFF', zpThread('M24 40C13.5 32.5 10.5 26 13.5 20.5c3-4.5 8.5-3.5 10.5.8 2-4.3 7.5-5.3 10.5-.8 3 5.5 0 12-10.5 19.5z', '#E5486F'));
    case 'bd_wings': return zpMetal('0 0 120 62', [0, 1, 2, 3].map(i => `<path d="M52 ${30 + i * 4} C ${40 - i * 6} ${24 + i * 5}, ${18 - i * 3} ${20 + i * 6}, ${4 + i * 4} ${18 + i * 8} C ${22 - i * 2} ${30 + i * 5}, ${38 - i * 3} ${34 + i * 4}, 52 ${38 + i * 3} Z" fill="url(#zpAg)" stroke="#5B636B" stroke-width=".7"/><path d="M68 ${30 + i * 4} C ${80 + i * 6} ${24 + i * 5}, ${102 + i * 3} ${20 + i * 6}, ${116 - i * 4} ${18 + i * 8} C ${98 + i * 2} ${30 + i * 5}, ${82 + i * 3} ${34 + i * 4}, 68 ${38 + i * 3} Z" fill="url(#zpAg)" stroke="#5B636B" stroke-width=".7"/>`).join('') + `<circle cx="60" cy="34" r="14.5" fill="url(#zpAg)" stroke="#5B636B" stroke-width=".8"/><path d="${zpStarD(60, 34.5, 12.5)}" fill="url(#zpAu)" stroke="#7D5A10" stroke-width=".7"/><path d="M60 22 L60 34.5 L71.9 30.6Z M60 34.5 L67.3 44.6 M60 34.5 L52.7 44.6 M60 34.5 L48.1 30.6" stroke="rgba(120,80,10,.45)" stroke-width=".6" fill="none"/>`);
    case 'bd_bolt': return zpMetal('0 0 48 58', `<path d="${SH}" fill="url(#zpAg)"/>${zpEnamel(SHi, '#1E3A6E')}<path d="M27 11 14 32h9l-4 16 15-24h-9l4-13z" fill="url(#zpAu)" stroke="#7D5A10" stroke-width=".7"/>${zpStar(13, 17, 3.2, 'url(#zpAg)')}${zpStar(35, 17, 3.2, 'url(#zpAg)')}`);
    case 'bd_eagle': return zpMetal('0 0 48 48', `<circle cx="24" cy="24" r="22.5" fill="url(#zpAg)"/><circle cx="24" cy="24" r="22.5" fill="none" stroke="#5B636B" stroke-width=".6"/>${zpEnamel('M24 5.5a18.5 18.5 0 1 0 .01 0z', '#17233D')}<path d="M24 13c2 0 3 1.5 3 3l-1.4 1.2 1.2 2.6c4-3 9-4.2 13-3.6-3 1.4-5 3-6.5 5 2-.3 4 0 5.5.8-3 .5-5.4 1.8-7 3.6l-2 6 1.6 3.4H25l-1-2-1 2h-5.4l1.6-3.4-2-6c-1.6-1.8-4-3.1-7-3.6 1.5-.8 3.5-1.1 5.5-.8-1.5-2-3.5-3.6-6.5-5 4-.6 9 .6 13 3.6l1.2-2.6L21 16c0-1.5 1-3 3-3z" fill="url(#zpAu)" stroke="#7D5A10" stroke-width=".5"/>${zpStar(24, 9.5, 2.4, 'url(#zpAg)')}`);
    case 'bd_tiger': return zpMetal('0 0 48 58', `<path d="${SH}" fill="url(#zpAu)"/>${zpEnamel(SHi, '#E07A1F')}<g fill="#17120E">${['M8.5 15C14 15 18 18 21 23C15 21 11 21 8.5 22Z', 'M8.5 28C13 28 17 32 19 37C13 35 10 35 8.5 36Z', 'M12 42C15 42 17.5 45 19 48.5C15 47 13 47 12.5 47.5Z'].map(d => `<path d="${d}"/><path d="${d}" transform="translate(48 0) scale(-1 1)"/>`).join('')}</g><path d="${zpStarD(24, 29, 7)}" fill="url(#zpAu)" stroke="#5A3D0C" stroke-width=".7"/>`);
    case 'bd_trefoil': return zpMetal('0 0 48 46', `<g fill="url(#zpAu)" stroke="#7D5A10" stroke-width=".7"><circle cx="24" cy="13" r="11.5"/><circle cx="12.5" cy="31" r="11.5"/><circle cx="35.5" cy="31" r="11.5"/></g>${zpEnamel('M24 15.5a9.5 9.5 0 1 0 .01 0z', '#1E2A55')}${zpEnamel(zpStarD(24, 25.5, 7.2), '#C8202C')}`);
    case 'bd_triangle': return zpMetal('0 0 48 44', `<path d="M24 1.5 46.5 41.5h-45z" fill="url(#zpAg)" stroke="#5B636B" stroke-width=".6" stroke-linejoin="round"/>${zpEnamel('M24 8.5 40.5 38h-33z', '#1E2A55')}${zpStar(24, 21, 4.8, 'url(#zpAg)')}${zpStar(17, 32, 4.2, 'url(#zpAg)')}${zpStar(31, 32, 4.2, 'url(#zpAg)')}`);
    case 'bd_anchor': return zpMetal('0 0 48 58', `<path d="${SH}" fill="url(#zpAu)"/>${zpEnamel(SHi, '#0F2A4A')}<g fill="none" stroke="url(#zpAg)" stroke-width="3.2" stroke-linecap="round"><circle cx="24" cy="15" r="3"/><path d="M24 18v24M17 24h14M12.5 33.5c2 6 7 9 11.5 9s9.5-3 11.5-9"/></g><path d="M10 31l3 3.5 2.6-3.2M38 31l-3 3.5-2.6-3.2" fill="none" stroke="url(#zpAg)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`);
    case 'bd_compass': return zpMetal('0 0 48 48', `<circle cx="24" cy="24" r="22.5" fill="url(#zpAg)"/>${zpEnamel('M24 5a19 19 0 1 0 .01 0z', '#222A36')}<path d="M24 6 29 24 24 42 19 24z" fill="url(#zpAg)" stroke="#5B636B" stroke-width=".5"/><path d="M6 24 24 19.5 42 24 24 28.5z" fill="url(#zpAu)" stroke="#7D5A10" stroke-width=".5"/><path d="M24 6 29 24h-10z" fill="#C8202C"/><circle cx="24" cy="24" r="3" fill="url(#zpAg)"/>`);
  }
  return '';
}
const ZP_STK = {
  heart: { p: '', s: '<path d="M12 21C5 16 2 12 3.5 8 5 4.5 9.5 4 12 7.5 14.5 4 19 4.5 20.5 8 22 12 19 16 12 21z" fill="#F2606F"/>' },
  star: { p: '', s: '<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" fill="#F2BA49"/>' },
  spark: { p: '', s: '<path d="M12 1l2 8 8 3-8 3-2 8-2-8-8-3 8-3z" fill="#FFE69A"/><path d="M19 2l.8 2.4L22 5l-2.2.8L19 8l-.8-2.2L16 5l2.2-.6z" fill="#fff"/>' },
  mug: { p: '', s: null },
  ribbon: { p: 'sk_love', s: '<path d="M12 11c-3-5-9-6-9-2s5 4 9 2zm0 0c3-5 9-6 9-2s-5 4-9 2z" fill="#F48FB1"/><path d="M12 11l-4 10 3-1 1 2 1-2 3 1z" fill="#EC6A97"/><circle cx="12" cy="11" r="2" fill="#D9487A"/>' },
  letter: { p: 'sk_love', s: '<rect x="2.5" y="6" width="19" height="13" rx="2" fill="#FFF6F8" stroke="#F2A1B5"/><path d="M3 7l9 6.5L21 7" fill="none" stroke="#F2A1B5" stroke-width="1.4"/><path d="M12 15.5c-1.6-1.2-2.4-2-2-3 .4-.8 1.5-.8 2 0 .5-.8 1.6-.8 2 0 .4 1-.4 1.8-2 3z" fill="#E5486F"/>' },
  crown: { p: 'sk_love', s: '<path d="M3 18l1.5-10 4.5 4 3-6 3 6 4.5-4L21 18z" fill="#F2BA49" stroke="#C9881E" stroke-width=".8"/><rect x="3" y="18" width="18" height="2.6" rx="1" fill="#C9881E"/>' },
  dogtag: { p: 'sk_army', s: '<rect x="6" y="5" width="12" height="16" rx="5" fill="#C9CED4" stroke="#8C939B"/><circle cx="12" cy="8.5" r="1.3" fill="#8C939B"/><path d="M8.5 13h7M8.5 15.5h5" stroke="#6B7280" stroke-width="1.2"/><path d="M12 1v6" stroke="#8C939B" stroke-dasharray="1 1"/>' },
  roka: { p: 'sk_army', s: '<rect x="1.5" y="7" width="21" height="10" rx="2" fill="#4E5B3A"/><text x="12" y="14.6" text-anchor="middle" font-size="6.6" font-weight="900" fill="#E9E3C8" font-family="sans-serif">ROKA</text>' },
  helmet: { p: 'sk_army', s: '<path d="M3 16c0-6 4-10 9-10s9 4 9 10z" fill="#5B6B45"/><rect x="2" y="15.5" width="20" height="3" rx="1.5" fill="#3B4630"/><path d="M8 9c1-1 2.5-1.6 4-1.6" stroke="#7E8F63" stroke-width="1.3" fill="none"/>' }
};
const zpStkSVG = k => k === 'mug' ? MUG_SVG.replace('<svg', '<svg') : `<svg viewBox="0 0 24 24">${(ZP_STK[k] || {}).s || ''}</svg>`;

const ZP_SPR = { c: { src: 'shop_patch3.webp', v: 9, W: 1700, H: 3247, m: {"gs_rank@r1": [6, 2300, 210, 210], "gs_rank@r2": [222, 2300, 210, 210], "gs_rank@r3": [438, 2300, 210, 210], "pt_flag": [0, 0, 200, 233], "pt_flag2": [206, 0, 300, 200], "br_driver": [512, 0, 210, 210], "br_adjutant": [728, 0, 210, 210], "br_qm": [944, 0, 210, 210], "br_infantry": [1160, 0, 210, 210], "br_engineer": [1376, 0, 210, 210], "br_legal": [0, 239, 210, 210], "br_medadmin": [216, 239, 210, 210], "br_mp": [432, 239, 210, 210], "br_artillery": [648, 239, 210, 210], "br_vet": [864, 239, 210, 210], "br_dental": [1080, 239, 210, 210], "br_signal": [1296, 239, 210, 210], "br_finance": [0, 455, 210, 210], "br_aviation": [216, 455, 210, 210], "br_nurse": [432, 455, 210, 210], "br_medic": [648, 455, 210, 210], "br_ordnance": [864, 455, 210, 210], "br_armor": [1080, 455, 210, 210], "br_intel": [1296, 455, 210, 210], "br_chem": [0, 671, 210, 210], "br_pi": [216, 671, 210, 210], "br_inspect": [432, 671, 210, 210], "br_band": [648, 671, 210, 210], "br_chap_pr": [864, 671, 210, 210], "br_chap_ca": [1080, 671, 210, 210], "br_chap_bu": [1296, 671, 210, 210], "br_chap_wb": [0, 887, 210, 210], "gs_kr_army": [216, 887, 480, 120], "gs_kr_af": [702, 887, 480, 120], "gs_kr_navy": [1188, 887, 480, 120], "gs_kr_mc": [0, 1103, 480, 120], "gs_kkot": [486, 1103, 400, 120], "gs_tab1": [660, 2303, 450, 120], "gs_tab2": [1120, 2303, 450, 120], "gs_name": [456, 1259, 432, 120], "nt_army": [894, 1259, 432, 120], "gs_rank": [1332, 1259, 210, 210], "gs_blossom": [0, 1475, 210, 210], "gs_flag": [216, 1475, 315, 210], "gs_wings": [537, 1475, 320, 200], "ntb_red": [0, 1691, 432, 120], "ntb_navy": [438, 1691, 432, 120], "ntb_digi": [876, 1691, 432, 120], "ntb_olive": [894, 1259, 432, 120], "ntb_black": [456, 1259, 432, 120], "pt_elite@af": [0, 1817, 300, 82], "pt_elite@army": [306, 1817, 300, 82], "pt_elite@mc": [612, 1817, 300, 82], "pt_elite@navy": [918, 1817, 300, 82], "pt_elite@spec": [1224, 1817, 300, 82], "pt_shooter@af": [0, 1903, 300, 82], "pt_shooter@army": [306, 1903, 300, 82], "pt_shooter@mc": [612, 1903, 300, 82], "pt_shooter@navy": [918, 1903, 300, 82], "pt_shooter@spec": [1224, 1903, 300, 82], "rk_1@af": [0, 1991, 150, 150], "rk_1@army": [156, 1991, 150, 150], "rk_1@mc": [312, 1991, 150, 150], "rk_1@navy": [468, 1991, 150, 150], "rk_1@spec": [624, 1991, 150, 150], "rk_2@af": [780, 1991, 150, 150], "rk_2@army": [936, 1991, 150, 150], "rk_2@mc": [1092, 1991, 150, 150], "rk_2@navy": [1248, 1991, 150, 150], "rk_2@spec": [1404, 1991, 150, 150], "rk_3@af": [0, 2147, 150, 150], "rk_3@army": [156, 2147, 150, 150], "rk_3@mc": [312, 2147, 150, 150], "rk_3@navy": [468, 2147, 150, 150], "rk_3@spec": [624, 2147, 150, 150], "rk_4@af": [780, 2147, 150, 150], "rk_4@army": [936, 2147, 150, 150], "rk_4@mc": [1092, 2147, 150, 150], "rk_4@navy": [1248, 2147, 150, 150], "rk_4@spec": [1404, 2147, 150, 150], "gs_bear": [6, 2520, 210, 210], "gs_tag": [224, 2520, 210, 210], "gs_moon": [442, 2520, 210, 210], "gs_stamp": [660, 2520, 210, 210], "gs_letter": [878, 2520, 300, 210], "gs_dday": [1186, 2520, 450, 120], "fn_tiger": [6, 2743, 210, 210], "fn_cat": [224, 2743, 210, 210], "fn_wait": [442, 2743, 450, 120], "fn_zonbeo": [900, 2743, 450, 120], "fn_vac": [442, 2869, 450, 120], "fn_love": [900, 2869, 450, 120], "fn_visit": [6, 2995, 450, 120], "fn_salute": [462, 2995, 450, 120], "fn_jjam": [918, 2995, 450, 120], "fn_sleep": [6, 3121, 450, 120]} }, b: { src: 'shop_badges.png', W: 1280, H: 768, m: {"pt_elite":[18,86,220,84],"pt_shooter":[274,86,220,84],"pt_flag":[549,18,182,220],"pt_tiger":[805,18,182,220],"pt_heart":[1061,18,182,220],"bd_wings":[18,327,220,114],"bd_bolt":[293,274,182,220],"bd_eagle":[530,274,220,220],"bd_tiger":[805,274,182,220],"bd_trefoil":[1042,279,220,211],"bd_triangle":[18,539,220,202],"bd_anchor":[293,530,182,220],"bd_compass":[530,530,220,220]} }, t: { src: 'shop_themes.png', W: 1440, H: 1392, m: {"th_night":[12,12,336,208],"th_sakura":[372,12,336,208],"th_camo":[732,12,336,208],"th_ocean":[1092,12,336,208],"th_gold":[12,244,336,208],"st_black_gold":[372,244,336,208],"st_black_silver":[732,244,336,208],"st_white_gold":[1092,244,336,208],"st_white_silver":[12,476,336,208],"st_khaki_gold":[372,476,336,208],"st_navy_silver":[732,476,336,208],"st_ivory_rose":[1092,476,336,208],"st_carbon_gold":[12,708,336,208],"st_matte_black":[372,708,336,208],"st_matte_white":[732,708,336,208],"st_army_dress":[1092,708,336,208],"st_airforce_dress":[12,940,336,208],"st_navy_dress":[372,940,336,208],"st_navy_summer":[732,940,336,208],"st_honor_guard":[1092,940,336,208],"st_ceremony_grey":[12,1172,336,208],"st_general_green":[372,1172,336,208]} } };
/* 병과 골드 배지(bg_) · 부대 배지(ub_) : 프로필 사진 위에 달아요. 골드 배지는 패치 자리에도 달 수 있어요 */
ZP_SPR.g = { src: 'shop_pins_gold.webp', v: 1, W: 1152, H: 768, m: {"bg_acct":[8,15,175,161],"bg_eng":[210,11,156,170],"bg_log":[411,9,138,173],"bg_sec":[582,20,180,151],"bg_armor":[778,10,171,171],"bg_ada":[968,9,176,173],"bg_ord":[16,199,159,178],"bg_qm":[198,205,180,166],"bg_inf":[394,201,172,174],"bg_trans":[582,209,180,158],"bg_med":[787,202,154,171],"bg_intel":[967,209,177,158],"bg_sig":[16,395,159,169],"bg_arty":[203,398,170,164],"bg_avn":[390,417,180,126],"bg_mp":[589,402,165,155],"bg_chem":[786,401,155,158],"bg_chapc":[993,398,125,163],"bg_chapp":[41,595,110,153],"bg_milpol":[204,585,167,173],"bg_pr":[407,582,145,180],"bg_wonb":[589,593,166,157],"bg_nurse":[782,582,164,179],"bg_jag":[968,582,176,180]} };
ZP_SPR.u = { src: 'shop_pins_unit.webp', v: 5, W: 1728, H: 1860, m: {"ub_c1":[33,8,126,176],"ub_c2":[201,8,174,176],"ub_c3":[392,8,176,176],"ub_c5":[584,8,176,176],"ub_c6":[776,16,176,159],"ub_c7":[968,9,176,174],"ub_c8":[1160,11,176,170],"ub_a1":[1352,9,176,174],"ub_a2":[1544,20,176,152],"ub_a3":[15,200,162,176],"ub_s1":[200,200,176,176],"ub_s2":[392,200,176,176],"ub_s3":[584,200,176,176],"ub_s5":[776,200,176,176],"ub_ab1":[983,200,145,176],"ub_ab2":[1176,200,144,176],"ub_ab3":[1367,200,145,176],"ub_ab5":[1560,200,143,176],"ub_lc":[8,399,176,162],"ub_hq":[200,401,176,157],"ub_kma":[393,392,174,176],"ub_cdc":[602,392,139,176],"ub_cmd":[791,392,145,176],"ub_b101":[978,392,156,176],"ub_ab102":[1173,392,150,176],"ub_sarm":[1352,397,176,166],"ub_sinf":[1545,392,174,176],"ub_ssig":[15,584,161,176],"ub_sart":[219,584,137,176],"ub_seng":[407,584,146,176],"ub_schm":[599,584,145,176],"ub_ccap":[790,587,147,170],"ub_d1":[979,584,154,176],"ub_d2":[1171,584,154,176],"ub_d3":[1352,595,176,153],"ub_d5":[1545,584,173,176],"ub_d6":[16,776,159,176],"ub_d7":[201,776,174,176],"ub_d8":[415,776,130,176],"ub_d9":[584,776,176,176],"ub_d11":[790,776,147,176],"ub_d12":[984,776,143,176],"ub_d15":[1160,777,176,174],"ub_d17":[1373,776,133,176],"ub_d20":[1544,776,176,176],"ub_d21":[9,968,174,176],"ub_d22":[212,968,151,176],"ub_d23":[407,968,146,176],"ub_d25":[584,972,176,167],"ub_d26":[776,968,176,176],"ub_d27":[980,968,151,176],"ub_d28":[1160,968,176,176],"ub_d30":[1369,968,141,176],"ub_d31":[1555,968,153,176],"ub_d32":[26,1160,139,176],"ub_d35":[200,1164,176,167],"ub_d36":[392,1164,176,168],"ub_d37":[584,1161,176,174],"ub_d39":[777,1160,174,176],"ub_d50":[968,1160,176,176],"ub_d51":[1174,1160,148,176],"ub_d52":[1363,1160,153,176],"ub_d53":[1544,1166,176,163],"ub_d55":[25,1352,141,176],"ub_d56":[214,1352,147,176],"ub_d60":[407,1352,146,176],"ub_d61":[595,1352,154,176],"ub_d65":[776,1363,176,154],"ub_d66":[981,1356,149,168],"ub_d72":[1179,1352,137,176],"ub_d75":[1353,1352,173,176],"ub_d76":[1556,1352,152,176],"wp_k2tank":[8,1544,187,150],"wp_kf21":[251,1544,420,139],"wp_ltv":[681,1544,245,150],"wp_k511":[936,1544,272,150],"wp_k2rifle":[1218,1544,420,147],"wp_sub":[8,1702,283,150],"wp_lah":[304,1702,292,150],"wp_k5mask":[606,1702,142,150],"wp_p96k":[758,1702,68,150],"wp_k413":[836,1702,138,150]} };
/* 새 무기 배지 (K911 · 군용 렉스턴) */
ZP_SPR.w = { src: 'shop_pins_wp2.webp', v: 1, W: 717, H: 252, m: {"wp_k911":[8,8,369,236],"wp_rexton":[385,8,324,236]} };
const ZP_PIN_N = { g: {"bg_acct":"경리","bg_eng":"공병","bg_log":"군수","bg_sec":"보안","bg_armor":"기갑","bg_ada":"방공","bg_ord":"병기","bg_qm":"병참","bg_inf":"보병","bg_trans":"수송","bg_med":"의무","bg_intel":"정보","bg_sig":"통신","bg_arty":"포병","bg_avn":"항공","bg_mp":"헌병","bg_chem":"화학","bg_chapc":"군종신부","bg_chapp":"군종목사","bg_milpol":"군사경찰","bg_pr":"정훈","bg_wonb":"원불교","bg_nurse":"간호","bg_jag":"법무"}, u: {"ub_c1":"1군단(광개토)","ub_c2":"2군단(쌍용)","ub_c3":"3군단(산악)","ub_c5":"5군단(승진)","ub_c6":"6군단(진군)","ub_c7":"7군단(북진)","ub_c8":"8군단(동해충용)","ub_a1":"1군사령부","ub_a2":"2군사령부","ub_a3":"3군사령부","ub_s1":"1군지사","ub_s2":"2군지사","ub_s3":"3군지사","ub_s5":"5군지사","ub_ab1":"1기갑여단","ub_ab2":"2기갑여단","ub_ab3":"3기갑여단","ub_ab5":"5기갑여단","ub_lc":"군수사령부 칠성대","ub_hq":"육군본부","ub_kma":"육군사관학교","ub_cdc":"수방사(방패)","ub_cmd":"수기사(맹호)","ub_b101":"101여단","ub_ab102":"102기갑여단(일출)","ub_sarm":"기갑학교","ub_sinf":"보병학교","ub_ssig":"통신학교","ub_sart":"포병학교","ub_seng":"공병학교","ub_schm":"화학학교","ub_ccap":"수도군단","ub_d1":"1사단(전진)","ub_d2":"2사단(노도)","ub_d3":"3사단(백골)","ub_d5":"5사단(열쇠)","ub_d6":"6사단(청성)","ub_d7":"7사단(칠성)","ub_d8":"8사단(오뚜기)","ub_d9":"9사단(백마)","ub_d11":"11사단(화랑)","ub_d12":"12사단(을지)","ub_d15":"15사단(승리)","ub_d17":"17사단(번개)","ub_d20":"20사단(결전)","ub_d21":"21사단(백두산)","ub_d22":"22사단(율곡)","ub_d23":"23사단(철벽)","ub_d25":"25사단(비룡)","ub_d26":"26사단(불무리)","ub_d27":"27사단(이기자)","ub_d28":"28사단(태풍)","ub_d30":"30사단(필승)","ub_d31":"31사단(충장)","ub_d32":"32사단(백룡)","ub_d35":"35사단(충경)","ub_d36":"36사단(백호)","ub_d37":"37사단(충용)","ub_d39":"39사단(파도)","ub_d50":"50사단(강철)","ub_d51":"51사단(전승)","ub_d52":"52사단(화살)","ub_d53":"53사단(진충)","ub_d55":"55사단(봉화)","ub_d56":"56사단(북한산)","ub_d60":"60사단(비호)","ub_d61":"61사단(상승)","ub_d65":"65사단(밀물)","ub_d66":"66사단(횃불)","ub_d72":"72사단(올림픽)","ub_d75":"75사단(철마)","ub_d76":"76사단(진격)"} };
Object.keys(ZP_PIN_N.g).forEach(id => { ZP_ITEMS[id] = { n: ZP_PIN_N.g[id] + ' 배지', k: 'patch', aud: 'mil', pin: 'g', spr2: 1, cat: 'pin' }; });
Object.keys(ZP_PIN_N.u).forEach(id => { ZP_ITEMS[id] = { n: ZP_PIN_N.u[id], k: 'patch', aud: 'mil', pin: 'u', spr2: 1, cat: 'unitpin' }; });
/* 무기 배지 (골드) */
[['wp_k2tank', 'K9 자주포'], ['wp_kf21', 'KF-21'], ['wp_ltv', '소형전술차량'], ['wp_k511', 'K511A1'], ['wp_k2rifle', 'K2 소총'], ['wp_sub', '장보고급 잠수함'], ['wp_lah', 'LAH-1 미르온'], ['wp_k5mask', 'K-5 방독면'], ['wp_p96k', 'P-96K'], ['wp_k413', 'K413 세열수류탄'], ['wp_k911', 'K911', 'w'], ['wp_rexton', '군용 렉스턴', 'w']].forEach(([id, n, pin]) => { ZP_ITEMS[id] = { n, k: 'patch', aud: 'mil', pin: pin || 'u', spr2: 1, cat: 'weapon' }; });
/* 자수 장비 테마: 사진을 실 자수로 바꾼 그림 + 고를 수 있는 바탕색 */
ZP_SPR.e = { src: 'shop_emb.webp', v: 3, W: 1300, H: 1444, m: {"em_k2tank":[6,6,368,180],"em_k9":[382,6,210,180],"em_k239":[600,6,183,180],"em_k511":[791,6,322,180],"em_ltv":[6,194,354,180],"em_lah":[368,194,359,180],"em_kf21":[735,194,420,121],"em_k2rifle":[6,382,420,121],"em_mask":[434,382,151,180],"ix_k2tank":[6,574,450,210],"ix_k9":[464,574,445,210],"ix_k239":[917,574,355,210],"ix_k511":[6,792,520,204],"ix_ltv":[534,792,423,210],"ix_lah":[6,1010,481,210],"ix_kf21":[495,1010,520,161],"ix_k2rifle":[6,1228,520,141],"ix_mask":[534,1228,178,210]} };
const ZP_EMB = [['em_k2tank', 'K2 흑표'], ['em_k9', 'K9 자주포'], ['em_k239', 'K239 천무'], ['em_k511', 'K511A1'], ['em_ltv', '소형전술차량'], ['em_lah', 'LAH-1 미르온'], ['em_kf21', 'KF-21 보라매'], ['em_k2rifle', 'K2 소총'], ['em_mask', 'K-5 방독면']];
/* 바탕색: [키, 이름, 바탕, 글자색, 진행바, 진행바 바탕] */
const ZP_EMBG = [['olive', '올리브', 'linear-gradient(155deg,#5A6842 0%,#454F33 60%,#353D27 100%)', '#FFFFFF', 'linear-gradient(90deg,#C9D2A8,#F1F4E2)', 'rgba(0,0,0,.25)'],
  ['navy', '네이비', 'linear-gradient(155deg,#26335A 0%,#1C2540 60%,#121A30 100%)', '#FFFFFF', 'linear-gradient(90deg,#8FA8E8,#DCE5FF)', 'rgba(255,255,255,.14)'],
  ['black', '블랙', 'linear-gradient(155deg,#2A2C31 0%,#1B1C20 60%,#121316 100%)', '#FFFFFF', 'linear-gradient(90deg,#D9B24A,#FFE7A0)', 'rgba(255,255,255,.12)'],
  ['khaki', '카키', 'linear-gradient(155deg,#7A6B4E 0%,#655841 60%,#4E4433 100%)', '#FFFFFF', 'linear-gradient(90deg,#E6D3A8,#FFF6E0)', 'rgba(0,0,0,.22)'],
  ['gray', '건메탈', 'linear-gradient(155deg,#6A7078 0%,#545A62 60%,#3F444B 100%)', '#FFFFFF', 'linear-gradient(90deg,#C8D0DA,#F2F5F8)', 'rgba(0,0,0,.22)'],
  ['sand', '샌드', 'linear-gradient(155deg,#E9DFC6 0%,#DCCFAE 60%,#CDBE98 100%)', '#2B2A24', 'linear-gradient(90deg,#6B7B4E,#9AA86F)', 'rgba(0,0,0,.12)'],
  ['white', '화이트', 'linear-gradient(155deg,#FFFFFF 0%,#F4F3EF 60%,#E9E7E0 100%)', '#191F28', 'linear-gradient(90deg,#4E5B3A,#7D8C5C)', 'rgba(0,0,0,.08)'],
  ['sky', '스카이', 'linear-gradient(155deg,#BFD8F2 0%,#A6C6EA 60%,#8EB3DF 100%)', '#14213D', 'linear-gradient(90deg,#2C4A85,#5B7FC4)', 'rgba(255,255,255,.35)']];
ZP_EMB.forEach(([id, n]) => { ZP_ITEMS[id] = { n: n + ' 자수', k: 'theme', aud: 'mil', emb: 1, cat: 'emb' }; });
/* 일러스트: 올린 그림 그대로 · 더 크게 */
const ZP_EMB2 = [['ix_k2tank', 'K2 흑표'], ['ix_k9', 'K9 자주포'], ['ix_k239', 'K239 천무'], ['ix_k511', 'K511A1'], ['ix_ltv', '소형전술차량'], ['ix_lah', 'LAH-1 미르온'], ['ix_kf21', 'KF-21 보라매'], ['ix_k2rifle', 'K2 소총'], ['ix_mask', 'K-5 방독면']];
ZP_EMB2.forEach(([id, n]) => { ZP_ITEMS[id] = { n: n + ' 일러스트', k: 'theme', aud: 'mil', emb: 2, cat: 'emb' }; });
/* 상점 그림(이미지) — 올라와 있으면 이미지로, 없으면 코드로 그린 그림으로 */
zp.spr = {};
['c', 'b', 't', 'g', 'u', 'w', 'e'].forEach(k => { const im = new Image(); im.onload = () => { zp.spr[k] = true; try { zpApplyEquip(); if (window.memHome) window.memHome(); zpFrList(); const el = zpShopEl(); if (el && el.querySelector('.zp-grid')) zpShopRender(el); } catch (e) { } }; im.src = ZP_SPR[k].src + '?v=' + (ZP_SPR[k].v || 2); });
function zpSpr(k, id, css) {
  const S = ZP_SPR[k], r = S.m[id]; if (!r || !zp.spr[k]) return '';
  const [x, y, w, h] = r;
  return `<span class="zp-spr" style="display:block;aspect-ratio:${w}/${h};background-image:url(${S.src}?v=${S.v || 2});background-repeat:no-repeat;background-size:${(S.W / w * 100).toFixed(3)}% ${(S.H / h * 100).toFixed(3)}%;background-position:${(x / (S.W - w) * 100).toFixed(3)}% ${(y / (S.H - h) * 100).toFixed(3)}%;${css || ''}"></span>`;
}
/* 같은 패치의 군별 색상 (미리보기에서 넘기며 골라요) */
const ZP_TABV = [['army', '육군'], ['af', '공군'], ['navy', '해군'], ['mc', '해병대'], ['spec', '특수부대 흑복']];
const ZP_VAR = {
  nt_army: [['army', '육군', 'ntb_olive', '#16181B', '#4A4E44'], ['af', '공군', 'ntb_olive', '#1F4FB8', '#7FA0E8'], ['navy', '해군', 'ntb_navy', '#F2C230', '#FFF0A8'], ['mc', '해병대', 'ntb_red', '#F6D23A', '#FFF2A0'], ['digi', '육군 디지털', 'ntb_digi', '#16181B', '#3A3E34'], ['spec', '특전사 · 707 흑복', 'ntb_black', '#6E7A52', '#9AA67C'], ['sdt', '군사경찰 SDT', 'ntb_black', '#8A8E94', '#C4C8CE'], ['udt', '해군 UDT · SSU', 'ntb_black', '#F2C230', '#FFF0A8'], ['vet', '전역 기념', 'ntb_olive', '#F4F4F0', '#FFFFFF']],
  pt_elite: [['base', '기본']].concat(ZP_TABV), pt_shooter: [['base', '기본']].concat(ZP_TABV), rk_1: ZP_TABV, rk_2: ZP_TABV, rk_3: ZP_TABV, rk_4: ZP_TABV,
  gs_rank: [['r1', '이병'], ['r2', '일병'], ['r3', '상병'], ['r4', '병장']]
};
ZP_EMB.concat(ZP_EMB2).forEach(([id]) => { ZP_VAR[id] = ZP_EMBG.map(g => [g[0], g[1]]); });
const ZP_BRV = { army: 'army', airforce: 'af', navy: 'navy', marine: 'mc' };
const zpVar = (id, eq) => { const L = ZP_VAR[id]; if (!L) return null; const v = (eq && eq.pv && eq.pv[id]) || (/^rk_/.test(id) || id === 'nt_army') && ZP_BRV[(eq && eq._br) || (me && me.gender === 'M' && me.branch)]; return L.find(x => x[0] === v) || (id === 'gs_rank' && L[3]) || L[0]; };
/* 그림 키: 군별 색상이 있으면 'pt_elite@navy' 같은 키 */
const zpKey = (id, eq) => { const V = zpVar(id, eq); if (!V) return id; if (ZP_ITEMS[id] && ZP_ITEMS[id].nt) return V[2]; const k = id + '@' + V[0]; return ZP_SPR.c.m[k] && zp.spr.c ? k : id; };
const zpNtOf = (id, eq) => { eq = eq || {}; return (eq.nts && eq.nts[id]) || eq.nt || {}; };
const zpIsLong = id => zpPAsp(id) > 2.2;
const zpPAsp = (id, eq) => { const r = ZP_SPR.c.m[zpKey(id, eq)] || ZP_SPR.c.m[id] || ZP_SPR.b.m[id] || ZP_SPR.g.m[id] || ZP_SPR.u.m[id] || ZP_SPR.w.m[id]; return r ? r[2] / r[3] : (ZP_ITEMS[id] && ZP_ITEMS[id].w || 34) / 40; };
/* 이름표: 바탕은 그림, 이름은 실 느낌 글자로 위에 얹어요 */
function zpNtArt(id, eq) {
  const g = id === 'gs_name', o = zpNtOf(id, eq), V = zpVar(id, eq), ko = [...String(o.ko || '').slice(0, 5)], en = String(o.en || '').toUpperCase().slice(0, 12);
  const K = ko.length ? ko : ['이', '름'], fg = g ? '#F2559C' : V ? V[3] : '#16181B', hi = g ? '#FFC2DD' : V ? V[4] : '#4A4E44', pid = 'zpnt' + fg.slice(1);
  /* 실제 이름표처럼 한글은 칸 전체에 고르게 띄우고, 영문 성은 아래 가운데 */
  const L = 62, R = 370, ky = en ? 70 : 82, kf = en ? 58 : 66, xs = K.length === 1 ? [216] : K.map((_, n) => L + (R - L) * n / (K.length - 1));
  const T = (x, y, t, fs, fam, sw) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${fs}" font-weight="900" font-family="${fam}" fill="url(#${pid})" stroke="${fg}" stroke-width="${sw}" filter="url(#${pid}f)">${esc(t)}</text>`;
  const kfam = "'Apple SD Gothic Neo','Noto Sans KR','Noto Sans CJK KR',sans-serif", efam = "'Times New Roman','Noto Serif',serif";
  return `<span style="position:relative;display:block;width:100%;height:100%">${zpSpr('c', zpKey(id, eq), 'width:100%;height:100%')}<svg viewBox="0 0 432 120" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"><defs><pattern id="${pid}" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(${g ? 70 : 80})"><rect width="4" height="4" fill="${fg}"/><rect width="1.1" height="4" fill="${hi}" opacity=".5"/></pattern><filter id="${pid}f"><feDropShadow dx="0.7" dy="1" stdDeviation="0.7" flood-opacity=".5"/></filter></defs>${K.map((c, n) => T(xs[n].toFixed(1), ky, c, kf, kfam, 1)).join('')}${en ? T(216, 110, en, 36, efam, .7) : ''}</svg></span>`;
}
const zpPatchArt = (id, eq) => { eq = eq || (me && me.equip) || {}; if (ZP_ITEMS[id] && ZP_ITEMS[id].cp) return zpCpArt(eq); return (ZP_ITEMS[id] && ZP_ITEMS[id].nt && zp.spr.c) ? zpNtArt(id, eq) : zpSpr('c', zpKey(id, eq), 'width:100%;height:100%') || zpSpr('b', id, 'width:100%;height:100%') || zpSpr('g', id, 'width:100%;height:100%') || zpSpr('u', id, 'width:100%;height:100%') || zpSpr('w', id, 'width:100%;height:100%') || (ZP_ITEMS[id] && ZP_ITEMS[id].spr2 ? '<span style="display:block;width:100%;height:100%"></span>' : zpPatchSVG(id)); };
/* ---------- 데이터 ---------- */
async function zpLoadWallet() {
  try {
    const { data, error } = await sb.from('coin_wallet').select('balance,last_check,streak').eq('user_id', me.id).maybeSingle();
    if (error) { zp.shopOK = false; zp.bal = null; zp.checked = true; return; }
    zp.bal = data ? data.balance : 0; zp.streak = data ? data.streak : 0; zp.checked = !!(data && data.last_check === zpTodayKST());
  } catch (e) { zp.shopOK = false; }
}
async function zpLoadItems() {
  try {
    let [a, b] = await Promise.all([sb.from('shop_items').select('id,price,active,reward'), sb.from('user_items').select('item_id').eq('user_id', me.id)]);
    if (a.error) a = await sb.from('shop_items').select('id,price,active'); // schema_plus27 전
    if (a.error) { zp.shopOK = false; return; }
    zp.price = {}; zp.reward = {}; (a.data || []).forEach(r => { if (r.active) { zp.price[r.id] = r.price; if (r.reward) zp.reward[r.id] = r.reward; } });
    zp.owned = new Set((b.data || []).map(r => r.item_id)); zp.owned.add('pc_none');
  } catch (e) { zp.shopOK = false; }
}
async function zpLoadPCs() {
  if (!zpFan()) return;
  try { const { data, error } = await sb.from('photocards').select('*').eq('user_id', me.id).order('created_at'); if (!error) zp.pcs = data || []; } catch (e) { }
}
async function zpBoot() {
  if (zp.booted) return; zp.booted = true;
  await Promise.all([zpLoadWallet(), zpLoadItems(), zpLoadPCs(), zpAttLoad()]);
  zpRender(); zpPayReturn(); setTimeout(zpRankCheck, 1500);
}

/* ---------- 화면 훅 (index.html 에서 불러요) ---------- */
function zpRender() {
  if (!me) return;
  if (!zp.booted) { zpBoot(); }
  zpHeader(); zpAttCard(); zpApplyEquip();
  if (typeof giftBox === 'function') try { giftBox(); } catch (e) { }
  if (zp.booted && zp.owned && !zp.rkBusy) setTimeout(zpRankCheck, 1200);
  const fan = zpFan(), rc = q('route-card'); if (rc) rc.classList.toggle('hidden', fan);
  let ph = q('zp-fan-home');
  if (fan) {
    if (!ph) { ph = document.createElement('div'); ph.id = 'zp-fan-home'; ph.className = 'space-y-4'; const sh = q('star-home'); sh.parentNode.insertBefore(ph, sh.nextSibling); }
    const sl = zpSlot(); ph.innerHTML = `<div id="zp-wx-home"></div><div id="${sl === 'q' ? 'zp-q-home' : 'zp-pc-home'}"></div>`; zpWxHome(); if (sl === 'q') zpQHome(); else zpPCHome();
  } else { if (ph) ph.remove(); zpMilWx(); }
}
/* 팬 홈 카드 자리: 포토카드 또는 오늘의 질문 (설정에서 골라요) */
const zpSlotKey = () => 'zt_homeslot:' + (me ? me.id : '');
function zpSlot() { try { return localStorage.getItem(zpSlotKey()) === 'q' ? 'q' : 'pc'; } catch (e) { return 'pc'; } }
async function zpSlotPick() {
  let v = zpSlot();
  const opt = (k, ic, t, d) => `<button type="button" data-k="${k}" class="zp-slot ${v === k ? 'on' : ''}"><span class="ic">${ic}</span><span class="tx"><b>${t}</b><small>${d}</small></span><span class="ck"></span></button>`;
  const svg = n => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[n]}</svg>`;
  const html = `<div class="zp-slots">${opt('pc', svg('image'), '포토카드', '꾸민 포토카드를 크게 보여줘요')}${opt('q', svg('msg'), '오늘의 질문', 'MY스타 질문 카드를 보여줘요')}</div>`;
  const p = zDialog({ title: '홈 화면 카드', html, ok: '저장' });
  setTimeout(() => document.querySelectorAll('.zp-slot').forEach(b => b.onclick = () => { v = b.dataset.k; document.querySelectorAll('.zp-slot').forEach(x => x.classList.toggle('on', x === b)); }), 0);
  if (!(await p)) return;
  try { localStorage.setItem(zpSlotKey(), v); } catch (e) { }
  if (typeof renderSetRows === 'function') renderSetRows(); zpToast(v === 'q' ? '홈에 오늘의 질문을 보여줘요' : '홈에 포토카드를 보여줘요'); zpRender();
}
function zpQHome() {
  const box = q('zp-q-home'); if (!box) return;
  const s = typeof sqStar === 'function' ? sqStar() : null;
  if (!s) { box.innerHTML = `<button class="zp-pc-add" style="min-height:160px" onclick="starFlow()"><span class="plus">+</span><b class="text-[15px] text-[#191F28]">MY스타를 등록하면 오늘의 질문이 열려요</b></button>`; return; }
  if (!(window.STARQ && window.STARQ.army)) { box.innerHTML = `<div class="toss-card text-center py-8 text-[13px] text-[#8B95A1]">오늘의 질문을 불러오는 중…</div>`; sqEnsure().then(() => { if (q('zp-q-home')) zpQHome(); }).catch(() => { box.innerHTML = ''; }); return; }
  const I = starInfo(s), Q = window.STARQ[sqBranch(s)] || window.STARQ.army, L = Q.length, nm = starCall(s), r = myRow(s.id), th = r ? r.theme : 'black_gold', TH = STAR_TH[th] || {};
  const go = `switchTab('qna');window.scrollTo(0,0)`;
  if (I.pre) { box.innerHTML = `<div class="stk ${TH.m ? 'mt' : ''} text-center" onclick="${go}" style="${thVars(th)};cursor:pointer"><div class="relative z-[1]"><span class="lb">${esc(callAs(nm, '의'))} 입대까지 D-${I.toEnlist}</span><h2 class="text-[18px] font-extrabold leading-snug mt-4">입대하는 날부터<br>하루 한 질문이 열려요</h2></div></div>`; return; }
  const d = sqMap(I, L), row = Q[d - 1] || [], sp = row[2] || '', rk = row[3] || '';
  box.innerHTML = `<div class="stk ${TH.m ? 'mt' : ''} text-center active:scale-[.99] transition-transform" onclick="${go}" style="${thVars(th)};cursor:pointer"><div class="relative z-[1]">
   <span class="lb">${I.done ? esc(callAs(nm, '의')) + ' 전역을 축하해요' : esc(callAs(nm, '를')) + ' 기다린 지 ' + I.served + '일째'}</span>
   <div class="flex items-center justify-center gap-1.5 mt-3 flex-wrap">${sp ? `<span class="px-2.5 py-1 rounded-full text-[11px] font-extrabold" style="background:var(--fg,#fff);color:var(--bg,#111)">${esc(sp)}</span>` : ''}<span class="px-2.5 py-1 rounded-full text-[11px] font-bold" style="background:rgba(127,127,127,.2)">Day ${d} / ${L}</span>${rk ? `<span class="px-2.5 py-1 rounded-full text-[11px] font-bold" style="background:rgba(127,127,127,.2)">${esc(rk)}</span>` : ''}</div>
   <h2 class="text-[18px] font-extrabold leading-snug mt-3 break-keep">“${esc(sqText(row[0], nm))}”</h2>
   <p class="text-[12px] opacity-60 mt-2">${esc(row[1] || '오늘의 질문')}</p><p class="text-[11px] font-medium mt-3" style="opacity:.45">터치하면 답을 적을 수 있어요</p></div></div>`;
}
/* 군인·곰신: 자대 날씨 */
function zpMilLine(S, w, mine) {
  const nm = (S.nickname || '').trim(), k = zpKind(w.code), t = w.tc, who = mine ? '' : (nm ? callAs(nm, '가') + ' ' : '그 사람이 ');
  const pick = a => a[(new Date().getDate()) % a.length];
  if (k === 'snow') return mine ? pick(['자대에 눈 소식… 제설 작전 대비 단단히!', '눈 오는 날, 넉가래보다 핫팩 먼저 챙기기']) : pick([`${who}있는 곳에 눈이 와요. 제설 안 하길 바라며…`, `눈 오는 자대… ${nm ? callAs(nm, '는') : '그는'} 따뜻하게 있길`]);
  if (k === 'rain' || k === 'storm') return mine ? '자대에 비가 와요. 우의 챙기고 미끄럼 조심!' : `${who}있는 곳은 비가 와요. 우산 챙겼으면`;
  if (t <= -10) return mine ? `영하 ${-t}도! 깔깔이에 핫팩까지 풀장착` : `자대는 영하 ${-t}도… ${who}핫팩 꼭 챙겼길`;
  if (t <= 0) return mine ? '쌀쌀한 날, 감기 조심하세요' : `영하권 날씨, ${who}감기 안 걸리길`;
  if (t >= 30) return mine ? `${t}도 폭염, 물 많이 마시기!` : `${t}도 폭염… ${who}물 많이 마시길`;
  if (k === 'fog') return '안개 낀 날, 오늘도 안전하게';
  if (k === 'cloud') return mine ? '흐리지만 오늘 하루도 무탈하게' : `흐린 날이지만 ${who}하루는 맑기를`;
  return mine ? '맑은 날! 오늘 하루도 화이팅' : `햇살 좋은 날, ${who}웃는 하루였으면`;
}
async function zpMilWx() {
  let box = q('zp-mil-wx'); const S = (typeof S_ === 'function') ? S_() : null;
  if (!zpWxOn() || zpFan() || !S) { if (box) box.remove(); zpWxAnim(null); return; }
  if (!box) { box = document.createElement('div'); box.id = 'zp-mil-wx'; const ref = q('menu-btn-row') || q('pager-dots') || q('profile-container'); ref.parentNode.insertBefore(box, ref.nextSibling); }
  const mine = S.id === me.id;
  /* 주소만 있고 좌표가 없으면 한 번 찾아서 채워요 (예전에 목록에서 안 고르고 저장한 경우) */
  if ((!S.unit_lat || !S.unit_lng) && S.unit_addr && typeof searchPlaces === 'function' && !zp.geoTried) {
    zp.geoTried = true;
    try { const r = await searchPlaces(S.unit_addr); if (r && r[0]) { S.unit_lat = r[0].lat; S.unit_lng = r[0].lng; if (mine) { try { await sb.from('profiles').update({ unit_lat: r[0].lat, unit_lng: r[0].lng }).eq('id', me.id); } catch (e) { } } } } catch (e) { }
    if (!q('zp-mil-wx')) return;
  }
  if (!S.unit_lat || !S.unit_lng) { const p1 = mine ? `<button class="zp-wx" onclick="openSettings();setGo('unit')"><span class="ic">${zpWxIcon('cloud', 1)}</span><div class="min-w-0"><div class="text-[14px] font-extrabold">자대 날씨</div><div class="text-[12px] text-[#8B95A1] mt-0.5">자대를 등록하면 매일 날씨를 알려드려요 ›</div></div></button>` : ''; const p2 = await zpGfWxPage(); if (!q('zp-mil-wx')) return; zpWxPager(box, [p1, p2].filter(Boolean)); zpWxAnim(null); return; }
  const w = await zpWx('unit_' + S.id, [S.unit_lat, S.unit_lng]); if (!w || !q('zp-mil-wx')) return;
  const k = zpKind(w.code);
  const p1 = `<button class="zp-wx w-full text-left" onclick="zpMilWxOpen()"><span class="ic">${zpWxIcon(k, w.day)}</span><div class="min-w-0 flex-1"><div class="flex items-baseline gap-2"><span class="t">${w.tc}°</span><span class="text-[13px] font-bold text-[#4E5968]">자대 · ${ZP_KN[k]} · 최고 ${w.hi}° 최저 ${w.lo}°</span></div><div class="text-[12.5px] text-[#4E5968] mt-0.5 truncate">${esc(zpMilLine(S, w, mine))}</div></div></button>`;
  const p2 = await zpGfWxPage();
  zpWxPager(box, p2 ? [p1, p2] : [p1]);
  zpWxAnim(k);
}
/* 날씨 칸을 옆으로 넘기면 → 여자친구(곰신)가 있는 지역 날씨 */
async function zpGfWxPage() {
  const G = me.gender === 'F' ? me : (partner && partner.gender === 'F' ? partner : null); if (!G) return '';
  const mineG = G.id === me.id, nm = mineG ? '내 지역' : (G.nickname || '여자친구');
  if (!G.home_lat || !G.home_lng) return mineG
    ? `<button class="zp-wx w-full text-left" onclick="openSettings();setGo('unit')"><span class="ic">${zpWxIcon('cloud', 1)}</span><div class="min-w-0"><div class="text-[14px] font-extrabold">내 지역 날씨</div><div class="text-[12px] text-[#8B95A1] mt-0.5">내 지역을 등록하면 남자친구도 볼 수 있어요 ›</div></div></button>`
    : `<div class="zp-wx w-full text-left"><span class="ic">${zpWxIcon('cloud', 1)}</span><div class="min-w-0"><div class="text-[14px] font-extrabold">${esc(nm)}님 지역 날씨</div><div class="text-[12px] text-[#8B95A1] mt-0.5">${esc(nm)}님이 설정에서 지역을 등록하면 떠요</div></div></div>`;
  const w = await zpWx('home_' + G.id, [G.home_lat, G.home_lng]); if (!w) return '';
  const k = zpKind(w.code), reg = typeof homeShort === 'function' ? homeShort(G.home_addr) : '', t = w.tc;
  const pick = a => a[(new Date().getDate() + (G.nickname || '').length) % a.length];
  const line = mineG
    ? (k === 'rain' || k === 'storm' ? '비 와요, 우산 챙기기!' : k === 'snow' ? '눈 와요, 미끄럼 조심!' : t <= 0 ? '영하권이에요, 따뜻하게 입기' : t >= 30 ? '더운 날, 물 많이 마시기' : '오늘도 기다림 화이팅!')
    : (k === 'rain' || k === 'storm' ? pick([`${nm}님 동네엔 비가 와요. 우산 챙겼는지 물어볼까요?`, `비 오는 날, ${nm}님한테 전화 한 통 어때요`])
      : k === 'snow' ? pick([`${nm}님 동네에 눈이 와요. 첫눈 같이 보고 싶다고 말해줘요`, `눈 오는 ${reg}, ${nm}님 미끄럼 조심!`])
      : t <= 0 ? pick([`${nm}님 동네 영하권이에요. 따뜻하게 입으라고 말해줘요`, `추운 ${reg}, ${nm}님 감기 조심!`])
      : t >= 30 ? `${nm}님 동네 ${t}도! 더위 조심하라고 연락해줘요`
      : pick([`${nm}님 동네는 ${ZP_KN[k]}, 오늘 하루 어땠는지 물어봐요`, `${reg}의 ${nm}님도 오늘 무탈하길`]));
  return `<button class="zp-wx w-full text-left" onclick="zpGfWxOpen()"><span class="ic">${zpWxIcon(k, w.day)}</span><div class="min-w-0 flex-1"><div class="flex items-baseline gap-2"><span class="t">${t}°</span><span class="text-[13px] font-bold text-[#4E5968] truncate">${esc(mineG ? reg || '내 지역' : nm + ' · ' + reg)} · ${ZP_KN[k]} · 최고 ${w.hi}° 최저 ${w.lo}°</span></div><div class="text-[12.5px] text-[#4E5968] mt-0.5 truncate">${esc(line)}</div></div></button>`;
}
function zpGfWxOpen() { const G = me.gender === 'F' ? me : partner; const w = G && zpWxCache['home_' + G.id]; if (!w) return; showAlert(`${esc(G.id === me.id ? '내 지역' : (G.nickname || '여자친구') + '님 지역')} 날씨`, `${esc(homeShort(G.home_addr))} · 지금 ${w.tc}° (체감 ${w.fl}°)<br>최고 ${w.hi}° · 최저 ${w.lo}° · 강수 ${w.pop ?? 0}%`); }
function zpWxPager(box, pages) {
  if (!q('zp-wxpg-css')) { const st = document.createElement('style'); st.id = 'zp-wxpg-css'; st.textContent = '.zp-wxpg{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;scrollbar-width:none;gap:12px;overscroll-behavior-x:contain}.zp-wxpg::-webkit-scrollbar{display:none}.zp-wxpg>*{flex:0 0 100%;scroll-snap-align:start}.zp-wxdots{display:flex;justify-content:center;gap:5px;margin-top:6px}.zp-wxdots i{width:5px;height:5px;border-radius:50%;background:#D1D6DB;transition:all .2s}.zp-wxdots i.on{background:#6B7684;width:12px;border-radius:3px}'; document.head.appendChild(st); }
  const prev = box.querySelector('.zp-wxpg'), at = prev ? Math.round(prev.scrollLeft / Math.max(1, prev.clientWidth)) : 0;
  if (pages.length < 2) { box.innerHTML = pages[0] || ''; return; }
  box.innerHTML = `<div class="zp-wxpg">${pages.join('')}</div><div class="zp-wxdots">${pages.map((_, i) => `<i class="${i === at ? 'on' : ''}"></i>`).join('')}</div>`;
  const pg = box.querySelector('.zp-wxpg'), D = box.querySelectorAll('.zp-wxdots i'); if (at) pg.scrollLeft = at * pg.clientWidth;
  pg.addEventListener('scroll', () => { const i = Math.round(pg.scrollLeft / Math.max(1, pg.clientWidth)); D.forEach((d, n) => d.classList.toggle('on', n === i)); }, { passive: true });
}
function zpHeader() {
  let row = q('zp-coin-row');
  if (!row) {
    const hd = document.querySelector('header'); if (!hd) return; hd.classList.add('flex-wrap');
    row = document.createElement('div'); row.id = 'zp-coin-row'; row.className = 'w-full flex justify-end'; row.style.marginTop = '2px'; hd.appendChild(row);
  }
  if (zp.bal === null && !zp.shopOK) { row.innerHTML = ''; return; }
  row.innerHTML = `<button id="zp-pill" class="zp-pill" onclick="zpOpenShop()" aria-label="무궁화 ${zpFmt(zp.bal)}개 · 상점">${zpMug()}<b id="zp-bal">${zp.bal === null ? '…' : zpFmt(zp.bal)}</b><span class="zp-pill-shop" aria-hidden="true"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg></span></button>`;
  /* 편지 아이콘 옆 출석 아이콘 · 오늘 아직 안 했으면 빨간 점 */
  let ab = q('btn-att'); const lt = q('btn-letters');
  if (!ab && lt) { ab = document.createElement('button'); ab.id = 'btn-att'; ab.className = 'relative w-10 h-10 flex items-center justify-center text-[#191F28] active:scale-95'; ab.setAttribute('aria-label', '출석체크'); ab.onclick = zpAttBtn;
    ab.innerHTML = '<svg class="w-[26px] h-[26px] sf-icon" viewBox="0 0 24 24"><rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M16 2.5v4M8 2.5v4M3 9.5h18"/><path d="m8.5 15 2.3 2.3 4.7-4.7"/></svg><span id="att-dot" class="absolute top-1.5 right-1 w-2.5 h-2.5 bg-red-500 border-2 border-[#F7F8F9] rounded-full" style="display:none"></span>';
    lt.parentNode.insertBefore(ab, lt); }
  const dot = q('att-dot'); if (dot) dot.style.display = zp.shopOK && zp.bal !== null && !zp.checked ? 'block' : 'none';
}
function zpSetBal(v, bump) { zp.bal = v; const b = q('zp-bal'); if (b) b.textContent = zpFmt(v); if (bump) { const p = q('zp-pill'); if (p) { p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); } } document.querySelectorAll('.zp-bal2').forEach(e => e.textContent = zpFmt(v)); }

/* ---------- 출석체크 ---------- */
function zpAttCard() {
  let c = q('zp-att'); const show = zp.shopOK && zp.bal !== null && !zp.checked;
  if (!show) { if (c) c.remove(); return; }
  if (!c) { c = document.createElement('button'); c.id = 'zp-att'; c.className = 'zp-att'; c.onclick = zpCheckin; const home = q('tab-home'); home.insertBefore(c, home.firstChild); }
  c.innerHTML = `${zpMug()}<div class="min-w-0"><div class="text-[15px] font-extrabold">오늘의 출석체크</div><div class="text-[12px] text-[#8B95A1] mt-0.5">무궁화 1~30개, 운 좋으면 <b class="text-[#C9881E]">100개</b>를 한 번에!${zp.streak ? ` · ${zp.streak}일 연속` : ''}${zp.att && zp.att.next && zp.att.next[0] ? `<br>${zp.att.next[0].day - zp.att.days === 1 ? '<b class="text-[#4E5B3A]">오늘 출석하면</b>' : `${zp.att.next[0].day - zp.att.days}일 뒤`} ${zpRwNames(zp.att.next[0])}` : ''}</div></div><b class="go">출석하기</b>`;
}
let zpCkBusy = false;
async function zpCheckin() {
  if (zpCkBusy) return; zpCkBusy = true;
  const { data, error } = await sb.rpc('daily_checkin'); zpCkBusy = false;
  if (error) { if (/already/.test(error.message)) { zp.checked = true; zpAttCard(); return zpToast('오늘은 이미 출석했어요'); } return showAlert('출석체크', '잠시 후 다시 시도해주세요.'); }
  zp.checked = true; zp.streak = data.streak; zpAttCard(); { const dt = q('att-dot'); if (dt) dt.style.display = 'none'; }
  const ov = document.createElement('div'); ov.className = 'zp-ov zp-ck-ov';
  ov.innerHTML = `<button class="zp-calbtn" style="opacity:0;pointer-events:none" onclick="zpCkCal(this.closest('.zp-ov'))">${ZP_RIC.cal}보급 달력 ›</button>
   <div class="zp-ck-main" style="display:flex;flex-direction:column;align-items:center"><div class="burst">${data.lucky ? '<div class="rays"></div>' : ''}${zpMug('big')}</div><div class="zp-ck-t text-[14px] font-bold opacity-80 mt-2">${data.lucky ? '대박! 행운의 무궁화' : '출석 완료'} · ${data.streak}일 연속</div><div class="amt ${data.lucky ? 'lucky' : ''}">+<span id="zp-cnt">0</span></div><div class="zp-ck-s text-[13px] opacity-70">무궁화를 받았어요</div></div>
   <button class="ok" onclick="this.closest('.zp-ov').remove()">확인</button>`;
  document.body.appendChild(ov);
  const burst = ov.querySelector('.burst'), petals = n => { for (let i = 0; i < n; i++) { const p = document.createElement('i'); p.className = 'petal'; const a = Math.random() * Math.PI * 2, R = 90 + Math.random() * 80; p.style.cssText = `left:95px;top:95px;--x:${Math.cos(a) * R}px;--y:${Math.sin(a) * R}px;--r:${Math.random() * 360}deg;animation-delay:${.2 + Math.random() * .3}s;background:${i % 3 ? '#F6D3DC' : '#E7C77A'}`; burst.appendChild(p); } };
  petals(data.lucky ? 26 : 14);
  const t0 = performance.now(), dur = data.lucky ? 1400 : 900; (function f(t) { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3), el = q('zp-cnt'); if (el) el.textContent = Math.round(data.amount * e); if (k < 1) requestAnimationFrame(f); })(t0);
  setTimeout(() => zpSetBal(data.balance, true), 700);
  const Ap = zpAttLoad(), got = data.got || [];
  if (got.length) zpLoadItems();
  await new Promise(r => setTimeout(r, data.lucky ? 2200 : 1700)); if (!ov.isConnected) return;
  /* 오늘 받는 보급이 있으면: 무궁화가 작아지며 사라지고, 그 자리에 보급 마크가 튀어나와요 */
  if (got.length) {
    const mug = burst.querySelector('.zp-mug'); if (mug) mug.classList.add('zp-out'); burst.querySelectorAll('.rays').forEach(e => e.remove());
    await new Promise(r => setTimeout(r, 420)); if (!ov.isConnected) return;
    const g0 = got[0];
    burst.innerHTML = `<div class="rays" style="animation-duration:18s"></div><div class="zp-in">${zpRwArt(g0, 150)}</div>`; petals(18);
    ov.querySelector('.zp-ck-t').textContent = `오늘의 보급 · 누적 ${data.days}일째`;
    const amt = ov.querySelector('.amt'); amt.className = 'amt zp-rwname'; amt.textContent = zpRwName(g0) + (got.length > 1 ? ` 외 ${got.length - 1}개` : '');
    ov.querySelector('.zp-ck-s').innerHTML = g0.dup ? `이미 있어서 무궁화 30개로 받았어요 · 출석 무궁화 +${data.amount}` : `${g0.t === 'ticket' ? '상점에서 원하는 마크를 골라 받아요' : '보관함에 들어갔어요'} · 출석 무궁화 +${data.amount}`;
    await new Promise(r => setTimeout(r, 500));
  }
  const A = await Ap; if (!A || !ov.isConnected) return;
  zp.calA = A; const cb = ov.querySelector('.zp-calbtn'); cb.style.opacity = ''; cb.style.pointerEvents = ''; cb.classList.add('show');
}
/* 출석 창에서 "보급 달력" → 화면에 달력만 */
function zpCkCal(ov) {
  const A = zp.calA || zp.att; if (!ov || !A) return;
  const now = new Date(Date.now() + 9 * 3600e3); zp.calY = now.getUTCFullYear(); zp.calM = now.getUTCMonth(); zp.calV = null;
  ov.className = 'zp-ov zp-cal-ov'; ov.onclick = e => { if (e.target === ov) ov.remove(); };
  ov.innerHTML = `<div class="text-[18px] font-black mt-2 zp-in2">보급 달력</div><div class="zp-in2" style="width:100%;display:flex;flex-direction:column;align-items:center">${zpCalBody(A)}</div><button class="ok" style="margin-bottom:24px" onclick="this.closest('.zp-ov').remove()">닫기</button>`;
  ov.scrollTop = 0;
}
window.zpCkCal = zpCkCal;

/* ---------- 프로필 꾸미기 (군인·곰신) ---------- */
/* MY스타 테마 17가지를 군인·곰신 프로필 테마로도 (이름은 색 이름 그대로) */
function zpEnsureSt() { if (zpEnsureSt.d || typeof STAR_TH === 'undefined') return; zpEnsureSt.d = 1; Object.keys(STAR_TH).forEach(k => { ZP_ITEMS['st_' + k] = { n: STAR_TH[k].n, k: 'theme', aud: 'mil', star: k }; }); }
function zpLum(hex) { const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim()); if (!m) return 1; const n = parseInt(m[1], 16); return (.299 * (n >> 16) + .587 * (n >> 8 & 255) + .114 * (n & 255)) / 255; }
const ZP_THBAR = { th_night: ['linear-gradient(90deg,#8C7BE0,#D9CCFF)', 'rgba(255,255,255,.14)'], th_sakura: ['linear-gradient(90deg,#FFFFFF,#FFE3EC)', 'rgba(255,255,255,.32)'], th_camo: ['linear-gradient(90deg,#9AA86F,#D7DFAE)', 'rgba(0,0,0,.22)'], th_ocean: ['linear-gradient(90deg,#4FB3E8,#BDE9FF)', 'rgba(255,255,255,.16)'], th_gold: ['linear-gradient(90deg,#B98A2B,#F6DE8E)', 'rgba(0,0,0,.28)'] };
function zpStyleCard(card, thId, ptId, nt) {
  const crown = nt && nt.crown;
  nt = nt && (nt.nt || nt.nts || nt.pv || nt._br || nt.cp) ? { nt: nt.nt, nts: nt.nts, pv: nt.pv, _br: nt._br, cp: nt.cp } : nt && nt.ko ? { nt } : {};
  const ntSig = JSON.stringify(Object.assign({}, nt, { cp: nt.cp ? [nt.cp.t, nt.cp.fg, nt.cp.bg, (nt.cp.pl || '').slice(-24), (nt.cp.pr || '').slice(-24)] : 0 }));
  zpEnsureSt(); if (card.dataset.bg0 === undefined) { card.dataset.bg0 = card.style.background; card.dataset.c0 = card.style.color; }
  card.classList.remove('zp-th', 'zp-lt'); card.style.removeProperty('--zbar'); card.style.removeProperty('--ztrk'); card.style.position = 'relative';
  const it = ZP_ITEMS[thId];
  if (it && (it.fg || (it.star && STAR_TH[it.star]))) { const t = it.fg ? it : STAR_TH[it.star]; card.style.background = t.bg; card.style.color = t.fg; card.classList.add('zp-th'); card.style.setProperty('--zbar', t.bar); card.style.setProperty('--ztrk', t.trk); if (zpLum(t.fg) < .5) card.classList.add('zp-lt'); }
  else if (it && it.emb) { const g = ZP_EMBG.find(x => x[0] === ((nt.pv && nt.pv[thId]) || 'olive')) || ZP_EMBG[0]; card.style.background = g[2]; card.style.color = g[3]; card.classList.add('zp-th'); card.style.setProperty('--zbar', g[4]); card.style.setProperty('--ztrk', g[5]); if (zpLum(g[3]) < .5) card.classList.add('zp-lt'); }
  else if (it && it.bg) { card.style.background = it.bg; card.style.color = card.dataset.c0 || ''; const B = ZP_THBAR[thId]; if (B) { card.classList.add('zp-th'); card.style.setProperty('--zbar', B[0]); card.style.setProperty('--ztrk', B[1]); } }
  else { card.style.background = card.dataset.bg0; card.style.color = card.dataset.c0 || ''; }
  { let ea = card.querySelector(':scope > .zp-embart'); const ei = it && it.emb && ZP_SPR.e.m[thId];
    if (!ei) { if (ea) ea.remove(); card.classList.remove('zp-hasemb', 'zp-embbig'); }
    else { if (!ea || ea.dataset.k !== thId + zp.spr.e) { if (ea) ea.remove(); ea = document.createElement('i'); ea.className = 'zp-embart' + (it.emb === 2 ? ' big' : ''); ea.dataset.k = thId + zp.spr.e; const a = ei[2] / ei[3]; ea.style.width = it.emb === 2 ? Math.round(Math.min(190, 74 * a)) + 'px' : Math.round(Math.min(124, (a < 1.7 ? 68 : 46) * a)) + 'px'; ea.innerHTML = zpSpr('e', thId, 'width:100%'); card.appendChild(ea); } card.classList.add('zp-hasemb'); card.classList.toggle('zp-embbig', it.emb === 2); } }
  zpCrown(card, crown);
  const all = (Array.isArray(ptId) ? ptId : ptId ? [ptId] : []).filter(x => ZP_ITEMS[x]), lng = all.filter(zpIsLong).slice(0, 3), sml = all.filter(x => !zpIsLong(x)).slice(0, 3), list = lng.concat(sml), sig = list.join(',');
  let box = card.querySelector('.zp-patches');
  if (!list.length) { if (box) box.remove(); card.classList.remove('zp-hasp', 'zp-hrow'); return; }
  if (box && box.dataset.sig === sig + (zp.spr.b ? 'i' : '') + (zp.spr.c ? 'c' : '') + (zp.spr.u ? 'u' : '') + (zp.spr.w ? 'w' : '') + ntSig) return;
  if (box) box.remove(); box = document.createElement('div'); box.className = 'zp-patches'; box.dataset.sig = sig + (zp.spr.b ? 'i' : '') + (zp.spr.c ? 'c' : '') + (zp.spr.u ? 'u' : '') + (zp.spr.w ? 'w' : '') + ntSig;
  /* 긴 패치(특급전사 · 특등사수)는 위에서부터 세로로, 방패 · 배지 패치는 그 아래 가로로 (각각 3개까지) */
  /* 긴 패치 3개 + 아래 줄까지 있으면 D-day 글자와 겹치지 않게 조금 작게 */
  const tight = lng.length >= 3 && sml.length > 0, ph = x => zpIsLong(x) ? (tight ? 21 : 25) : zpPAsp(x, nt) > 1.5 ? (tight ? 17 : 20) : (tight ? 23 : 27), pw = x => Math.round(ph(x) * zpPAsp(x, nt));
  const one = x => `<i class="zp-patch" title="${esc(ZP_ITEMS[x].n)}" style="height:${ph(x)}px;width:${pw(x)}px">${zpPatchArt(x, nt)}</i>`;
  box.innerHTML = lng.map(one).join('') + (sml.length ? `<div class="zp-prow">${sml.map(one).join('')}</div>` : '');
  const rowW = sml.reduce((t, x) => t + pw(x), 0) + Math.max(0, sml.length - 1) * 4;
  if (card.closest('#gf-profile-card') || card.dataset.hr) { box.classList.add('h'); card.classList.add('zp-hrow'); box.querySelectorAll('.zp-patch').forEach(e => { const w = parseFloat(e.style.width) / parseFloat(e.style.height); e.style.height = '20px'; e.style.width = Math.round(20 * w) + 'px'; }); } else card.classList.remove('zp-hrow');
  card.classList.add('zp-hasp'); card.style.setProperty('--pw', (Math.max(rowW, ...lng.map(pw), 0) + 8) + 'px');
  card.appendChild(box);
}
/* 프로필 사진 위 배지: 사진 가운데 위 → 왼쪽 → 오른쪽 → 더 왼쪽 → 더 오른쪽 (5개까지 · 패치 크기의 절반) */
const zpCrownOf = eq => (eq && Array.isArray(eq.crown) ? eq.crown : []).filter(x => ZP_ITEMS[x] && ZP_ITEMS[x].pin).slice(0, 5);
const zpPinArt = id => zpSpr('g', id, 'width:100%;height:100%') || zpSpr('u', id, 'width:100%;height:100%') || zpSpr('w', id, 'width:100%;height:100%');
function zpCrown(card, ids) {
  ids = zpCrownOf({ crown: ids }); const row = card.querySelector(':scope > div:first-child'); let box = card.querySelector('.zp-crown');
  const sig = ids.join(',') + (zp.spr.g ? 'g' : '') + (zp.spr.u ? 'u' : '') + (zp.spr.w ? 'w' : '');
  if (!ids.length || !row) { if (box) box.remove(); card.classList.remove('zp-hasc'); return; }
  card.classList.add('zp-hasc');
  // 프로필 사진 가운데 위. 사진이 없는 카드(상점 미리보기 등)는 첫 번째 칸(이름 쪽) 가운데 위
  const av = [...row.querySelectorAll('.rounded-full')].find(e => !e.closest('.zp-crown')) || row.firstElementChild;
  // 화면이 숨겨진 채(다른 탭에서 배지를 단 경우) 그려지면 크기가 0이라 왼쪽 끝에 붙었어요 → 크기가 생길 때마다 다시 맞춰요
  const place = () => { if (!av || !box.isConnected) return; const a = av.getBoundingClientRect(), b = row.getBoundingClientRect(); if (!a.width) return;
    box.style.left = (a.left - b.left + a.width / 2) + 'px'; box.style.top = (a.top - b.top) + 'px'; };
  if (box && box.dataset.sig === sig) { place(); return; } if (box) { if (box._ro) box._ro.disconnect(); box.remove(); }
  const H = 15, STEP = 18, pos = [0, -1, 1, -2, 2];
  box = document.createElement('div'); box.className = 'zp-crown'; box.dataset.sig = sig;
  /* 가운데 → 왼쪽 → 오른쪽 순서 · 넓은 배지(전차 · 전투기 등)도 겹치지 않게 실제 너비로 나란히 */
  const ws = ids.map(x => { const r = ZP_SPR[ZP_ITEMS[x].pin].m[x] || [0, 0, 1, 1]; return Math.round(H * r[2] / r[3]); }), cx = []; let L = 0, R = 0;
  ids.forEach((x, i) => { const w = ws[i]; if (i === 0) { cx[i] = 0; L = -w / 2; R = w / 2; } else if (pos[i] < 0) { cx[i] = L - 2 - w / 2; L -= w + 2; } else { cx[i] = R + 2 + w / 2; R += w + 2; } });
  const sh = Math.max(0, -48 - L);   // 왼쪽으로 넘치면 그만큼 오른쪽으로
  box.innerHTML = ids.map((x, i) => `<i class="zp-pin" title="${esc(ZP_ITEMS[x].n)}" style="left:${Math.round(cx[i] + sh)}px;height:${H}px;width:${ws[i]}px;z-index:${3 - Math.abs(pos[i])};animation-delay:${i * .06}s">${zpPinArt(x)}</i>`).join('');
  row.style.position = 'relative'; row.appendChild(box);
  place(); requestAnimationFrame(place);
  if (window.ResizeObserver && av) { box._ro = new ResizeObserver(place); box._ro.observe(av); box._ro.observe(row); }
}
const zpPatches = eq => { eq = eq || {}; return Array.isArray(eq.patches) ? eq.patches.slice(0, 6) : eq.patch ? [eq.patch] : []; };
/* ---------- 친구 프로필 : 친구가 꾸민 그대로 (서버 : friend_overview 의 equip) ---------- */
/* 아는 아이템 · 정해진 모양의 값만 받아요 : 이상한 값이 섞여 있어도 내 화면은 안 깨지게 */
function zpCleanEq(e) {
  if (!e || typeof e !== 'object') return null; zpEnsureSt(); const has = id => typeof id === 'string' && Object.prototype.hasOwnProperty.call(ZP_ITEMS, id), L = (a, n) => (Array.isArray(a) ? a : []).filter(has).slice(0, n), ob = v => v && typeof v === 'object' && !Array.isArray(v) ? v : null, o = { patches: L(Array.isArray(e.patches) ? e.patches : [e.patch], 6), crown: L(e.crown, 5) };
  if (has(e.theme)) o.theme = e.theme; if (ob(e.pv)) o.pv = e.pv; if (ob(e.nts)) o.nts = e.nts; if (ob(e.nt)) o.nt = e.nt; if (ob(e.cp)) o.cp = e.cp; return o;
}
const zpCpImg = u => typeof u === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(u) ? u : '';
function zpFrCard(card, P) {
  if (!card || !P) return; const eq = P.equip || {}; try { zpStyleCard(card, eq.theme, zpPatches(eq), Object.assign({}, eq, { _br: P.branch })); } catch (e) { console.warn('friend look', e); }
}
/* 친구 목록 카드는 낮아서, 패치를 이름 오른쪽 칸에 넣어 막대와 안 겹치게 해요 */
function zpFrList() {
  if (typeof friends === 'undefined') return; document.querySelectorAll('#fr-cards [data-fu]').forEach(c => {
    const P = friends.find(f => f.uid === c.dataset.fu); if (!P) return; zpFrCard(c, P); const b = c.querySelector('.zp-patches'), r = c.firstElementChild; if (b && !c.dataset.hr && r && b.parentNode !== r) { b.classList.add('in'); r.appendChild(b); }
  });
}
/* 자세히 보기(복무 현황 · 기다림 현황) 카드에도 같은 테마 · 패치 */
function zpHero(which) {
  if (!me || zpFan()) return; const h = q(which === 'gd' ? 'gd-hero' : 'sd-hero'); if (!h) return;
  const card = h.parentElement && h.parentElement.parentElement; if (!card) return;
  const P = which === 'gd' ? (typeof G_ === 'function' ? G_() : null) : (typeof S_ === 'function' ? S_() : null), eq = (P && P.equip) || {};
  card.style.position = 'relative'; zpStyleCard(card, eq.theme, zpPatches(eq), Object.assign({}, eq, { _br: P && P.branch }));
}
function zpApplyEquip() {
  if (!me || zpFan()) return;
  const sol = me.gender === 'M' ? me : (partner && partner.gender === 'M' ? partner : null), gom = me.gender === 'F' ? me : (partner && partner.gender === 'F' ? partner : null);
  [['soldier-card', sol], ['gf-profile-card', gom]].forEach(([id, P]) => { const card = document.querySelector('#' + id + ' .pcard'); if (!card) return; const eq = Object.assign({}, (P && P.equip) || {}, { _br: P && P.branch }); zpStyleCard(card, eq.theme, zpPatches(eq), eq); });
}

/* ---------- 상점 ---------- */
function zpItem(id) { zpEnsureSt(); return ZP_ITEMS[id] || null; }
function zpThLocked() { return false; }   // 팬 MY스타 테마는 모두 무료
async function zpThBuy(k, fn) { if (typeof window[fn] === 'function') window[fn](k); }
function zpOpenShop(cat) {
  if (cat) zp.cat = cat;
  if (zpFan()) { switchTab('shop'); window.scrollTo(0, 0); return; }
  let m = q('zp-shop-m');
  if (!m) { m = document.createElement('div'); m.id = 'zp-shop-m'; m.className = 'fixed inset-0 hidden flex-col'; m.style.cssText = 'z-index:70;background:var(--bg-main)'; m.innerHTML = `<div class="relative flex items-center justify-between px-4 pb-3" style="padding-top:max(14px,env(safe-area-inset-top))"><button onclick="closeModal('zp-shop-m')" class="w-10 h-10 rounded-full bg-white border border-[#E5E8EB] font-bold text-[18px]" aria-label="닫기">‹</button><div class="font-extrabold text-[17px]">무궁화 상점</div><div class="w-10"></div></div><div id="zp-shop-body" class="flex-1 overflow-y-auto px-4" style="padding-bottom:max(24px,env(safe-area-inset-bottom))"></div>`; document.body.appendChild(m); }
  openM('zp-shop-m'); zpShopRender(q('zp-shop-body'));
}
function zpShopTab() { zpShopRender(q('tab-shop')); }
const zpShopEl = () => (q('zp-shop-m') && !q('zp-shop-m').classList.contains('hidden')) ? q('zp-shop-body') : q('tab-shop');
function zpPV(id, it, big) {
  if (it.pin && zp.spr[it.pin] && ZP_SPR[it.pin].m[id]) { const r = ZP_SPR[it.pin].m[id], h = Math.min(78, 96 * r[3] / r[2]); return `<div style="height:${Math.round(h)}px;width:${Math.round(h * r[2] / r[3])}px">${zpSpr(it.pin, id, 'width:100%;height:100%')}</div>`; }
  if (it.emb) { const g = ZP_EMBG.find(x => x[0] === (((me && me.equip && me.equip.pv) || {})[id] || 'olive')) || ZP_EMBG[0]; return `<div style="position:absolute;inset:0;background:${g[2]}"></div><div class="relative" style="width:78%">${zpSpr('e', id, 'width:100%;filter:drop-shadow(0 3px 4px rgba(0,0,0,.35))')}</div>`; }
  if (it.k === 'theme' && zp.spr.t && ZP_SPR.t.m[id]) return `<div style="width:${big ? 100 : 96}%">${zpSpr('t', id, 'width:100%;border-radius:12px')}</div>`;
  if (it.k === 'patch' && ((zp.spr.c && ZP_SPR.c.m[id]) || (zp.spr.b && ZP_SPR.b.m[id]))) { const a = zpPAsp(id), h = Math.min(a > 1.5 ? 56 : 84, 140 / a); return `<div style="height:${Math.round(h)}px;width:${Math.round(h * a)}px">${zpPatchArt(id)}</div>`; }
  if (it.k === 'theme') { if (it.star || it.fg) { const t = it.fg ? it : STAR_TH[it.star]; return `<div style="position:absolute;inset:0;background:${t.bg}"></div><div class="relative" style="width:${big ? 86 : 78}%"><div class="text-[11px] font-extrabold" style="color:${t.fg}">${esc(t.n)}</div><div class="mt-2 rounded-full overflow-hidden" style="height:12px;background:${t.trk}"><i class="block h-full" style="width:64%;background:${t.bar}"></i></div></div>`; } return `<div style="position:absolute;inset:0;background:${it.bg}"></div><div class="relative text-white text-[12px] font-extrabold" style="text-shadow:0 1px 3px rgba(0,0,0,.4)">${esc(it.n)}</div>`; }
  if (it.cp) return `<div style="width:${big ? 220 : 150}px;height:${big ? 61 : 42}px">${zpCpArt((me && me.equip) || {})}</div>`;
  if (it.k === 'patch') return `<div style="width:58px;height:70px">${zpPatchArt(id)}</div>`;
  if (it.k === 'frame') return `<div style="width:54px;margin-bottom:14px">${zpPCHTML({ frame: id, photo: null, deco: { cap: '' } }, true)}</div>`;
  return `<div class="flex flex-wrap gap-1 justify-center" style="width:100px">${Object.keys(ZP_STK).filter(k => ZP_STK[k].p === id).map(k => `<span style="width:30px;height:30px;display:inline-block">${zpStkSVG(k)}</span>`).join('')}</div>`;
}
async function zpShopRender(el) {
  if (!el) return; if (!zp.booted) await zpBoot(); zpEnsureSt();
  if (!zp.shopOK) { el.innerHTML = `<div class="zp-card text-center py-10 mt-2"><div class="text-[16px] font-extrabold">상점을 준비하고 있어요</div><p class="text-[13px] text-[#8B95A1] mt-2">잠시 후 다시 열어주세요.</p></div>`; return; }
  const cats = ZP_CATS[zpAud()].concat([['inv', '보관함']]); if (!zp.cat || !cats.some(c => c[0] === zp.cat)) zp.cat = cats[0][0];
  const inv = zp.cat === 'inv', eq = (me && me.equip) || {};
  const list = Object.entries(ZP_ITEMS).filter(([id, it]) => it.aud === zpAud() && zp.price[id] !== undefined && (inv ? zp.owned.has(id) : (it.cat || it.k) === zp.cat));
  const cnt = Object.keys(ZP_ITEMS).filter(id => ZP_ITEMS[id].aud === zpAud() && !ZP_ITEMS[id].free && zp.owned.has(id)).length;
  const note = inv ? '산 아이템은 모두 여기 있어요. 테마와 패치는 여기서 바꿔 끼울 수 있어요' : zp.cat === 'frame' ? '틀을 사면 홈에서 원하는 사진으로 포토카드를 만들 수 있어요' : zp.cat === 'sticker' ? '포토카드를 꾸밀 때 쓸 수 있는 스티커예요' : zp.cat === 'rank' ? '계급장은 육군 · 공군 · 해군 · 해병대 · 특수부대 색상이 있어요 · 미리보기에서 넘겨서 골라요' : (zp.cat === 'theme' || zp.cat === 'gtheme') ? '홈 프로필 카드의 색이 바뀌어요. 연인에게도 보여요 · 눌러서 미리보기' : zp.cat === 'emb' ? '장비 자수 · 일러스트 프로필 테마예요 · 미리보기에서 옆으로 넘겨 바탕색을 골라요 (산 뒤에도 바꿀 수 있어요)' : zp.cat === 'weapon' ? '골드 무기 배지는 프로필 사진 위나 패치 자리에 달 수 있어요 · 사진 위에는 가운데 → 왼쪽 → 오른쪽 순서로 5개까지' : zp.cat === 'fun' ? '짬타이거 · 꽃냥이 · 곰신베어 재미 패치와, 사진 · 문구를 직접 넣는 커스텀 패치예요 · 패치 자리에 달아요' : zp.cat === 'pin' ? '병과 골드 배지는 프로필 사진 위나 패치 자리에 달 수 있어요 · 사진 위에는 가운데 → 왼쪽 → 오른쪽 순서로 5개까지' : zp.cat === 'unitpin' ? '부대 배지는 프로필 사진 위나 패치 자리에 달 수 있어요 · 사진 위에는 가운데 → 왼쪽 → 오른쪽 순서로 5개까지' : '프로필 카드 오른쪽 위에 붙어요. 연인에게도 보여요 · 눌러서 미리보기';
  el.innerHTML = `<div class="zp-card mt-2 flex items-center gap-3" style="background:linear-gradient(135deg,#191F28,#2B3340);color:#fff;border:0">${zpMug('md')}<div><div class="text-[12px] opacity-70">내 무궁화</div><div class="text-[24px] font-black tabular-nums zp-bal2">${zpFmt(zp.bal)}</div></div><div class="ml-auto flex flex-col items-end gap-1.5"><button onclick="zpCharge()" class="zp-chg-btn">+ 충전</button><div class="text-[10.5px] opacity-60">출석하면 매일 1~30개</div></div></div>
   <div class="zp-chips mt-4">${cats.map(([k, n]) => `<button class="${k === zp.cat ? 'on' : ''}" onclick="zp.cat='${k}';zpShopRender(zpShopEl())">${n}${k === 'inv' && cnt ? ` ${cnt}` : ''}</button>`).join('')}</div>
   <p class="text-[12px] text-[#8B95A1] mt-3 mb-3 px-1">${note}</p>
   ${!inv && list.some(([id]) => zp.reward && zp.reward[id]) ? zpRwBanner() : ''}
   <div class="zp-grid">${list.map(([id, it]) => {
    const own = zp.owned.has(id), onC = !!it.pin && zpCrownOf(eq).includes(id), onP = it.k === 'patch' && zpPatches(eq).includes(id), on = (it.k === 'theme' && eq.theme === id) || onP || onC;
    let btn;
    const rw = zp.reward && zp.reward[id];
    if (!inv) btn = own ? `<button disabled class="bg-[#F2F3F5] text-[#8B95A1]">${rw ? '받기 완료' : '구매 완료'}</button>` : rw === 'promo' ? `<button disabled class="bg-[#F2F3F5] text-[#8B95A1]">진급하면 받아요</button>` : rw ? (zpCanRedeem(id) ? `<button onclick="zpBuy('${id}')" class="text-white" style="background:var(--mil-green,#4E5B3A)">선택권으로 받기</button>` : `<button onclick="zpAttCal()" class="bg-[#F2F3F5] text-[#4E5968]">출석하면 받아요</button>`) : `<button onclick="zpBuy('${id}')" class="text-white" style="background:#191F28">구매하기</button>`;
    else if (it.pin) { const b = (f, a, t) => `<button onclick="${f}('${id}')" class="${a ? 'bg-[#F2F3F5] text-[#4E5968]' : 'text-white'}" ${a ? '' : 'style="background:var(--mil-green,#4E5B3A)"'}>${t}</button>`; btn = b('zpPinToggle', onC, onC ? '사진 위에서 떼기' : '사진 위에 달기') + (it.k === 'patch' ? b('zpPatchToggle', onP, onP ? '패치 자리에서 떼기' : '패치 자리에 달기') : ''); }
    else btn = it.k === 'patch' ? `<button onclick="zpPatchToggle('${id}')" class="${on ? 'bg-[#F2F3F5] text-[#4E5968]' : 'text-white'}" ${on ? '' : 'style="background:var(--mil-green,#4E5B3A)"'}>${on ? '떼기' : '달기'}</button>` : it.k === 'theme' ? `<button onclick="zpEquip('theme',${on ? 'null' : `'${id}'`})" class="${on ? 'bg-[#F2F3F5] text-[#4E5968]' : 'text-white'}" ${on ? '' : 'style="background:var(--mil-green,#4E5B3A)"'}>${on ? '착용 해제' : '착용하기'}</button>` : it.k === 'frame' ? `<button onclick="zpPCEdit(null,'${id}')" class="text-white" style="background:var(--mil-green,#4E5B3A)">포토카드 만들기</button>` : `<button disabled class="bg-[#F2F3F5] text-[#8B95A1]">꾸미기에서 사용</button>`;
    const tag = inv ? (on ? `<span class="text-[#3B8A5A]">${onC ? '사진 위에 다는 중' : it.k === 'patch' ? '프로필에 다는 중' : '착용 중'}</span>` : '<span class="text-[#8B95A1]">보관 중</span>') : own ? `<span class="text-[#3B8A5A]">${rw ? '받기 완료' : '구매 완료'}</span>` : rw === 'promo' ? `<span class="zp-rwtag">${ZP_RIC.gift}진급 보상</span>` : rw ? `<span class="zp-rwtag">${ZP_RIC.gift}출석 보상</span>` : zpMug() + zpFmt(zp.price[id]);
    return `<div class="zp-item"><button class="pv" onclick="zpPreview('${id}')">${zpPV(id, it)}<span class="zp-pvl">미리보기</span></button><div class="nm">${esc(it.n)}</div><div class="pr">${tag}</div>${btn}${it.cp && own ? `<a onclick="zpCpEdit()" style="display:block;text-align:center;margin-top:8px;font-size:12px;font-weight:700;color:#4E5968;text-decoration:underline;cursor:pointer">패치 꾸미기 · 사진 · 문구</a>` : ''}${it.nt && own ? `<a onclick="zpNtEdit('${id}')" style="display:block;text-align:center;margin-top:8px;font-size:12px;font-weight:700;color:#4E5968;text-decoration:underline;cursor:pointer">이름 바꾸기${zpNtOf(id, eq).ko ? ' · ' + esc(zpNtOf(id, eq).ko) : ''}</a>` : ''}${ZP_VAR[id] ? `<a onclick="zpPreview('${id}')" style="display:block;text-align:center;margin-top:6px;font-size:12px;font-weight:700;color:#4E5968;text-decoration:underline;cursor:pointer">색상 · ${esc(zpVar(id, eq)[1])} ›</a>` : ''}</div>`;
  }).join('') || `<div class="col-span-2 text-center text-[13px] text-[#8B95A1] py-10">${inv ? '아직 산 아이템이 없어요' : '곧 새 상품이 들어와요'}</div>`}</div><div class="h-6"></div>`;
}
/* 미리보기 */
function zpPreview(id) {
  const it = zpItem(id); if (!it) return; const own = zp.owned.has(id);
  const ov = document.createElement('div'); ov.className = 'zp-ov'; ov.onclick = e => { if (e.target === ov) ov.remove(); };
  let stage = '';
  if (it.k === 'theme' || it.k === 'patch' || it.pin) {
    const src = document.querySelector((me.gender === 'F' ? '#gf-profile-card' : '#soldier-card') + ' .pcard');
    stage = `<div class="zp-pvs" style="width:min(86vw,340px)"></div>`;
    setTimeout(() => {
      const box = ov.querySelector('.zp-pvs'); if (!box) return; let card;
      /* 홈 탭이 가려져 있어도 내 프로필 카드를 그대로 복사해서 보여줘요 (사진 위 배지 위치까지 똑같이) */
      if (src) { card = src.cloneNode(true); card.querySelectorAll('.dy,.dy-tg,video').forEach(e => e.remove()); card.querySelectorAll('.zp-crown').forEach(e => e.remove()); card.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); card.querySelectorAll('button,input').forEach(e => { e.disabled = true; e.style.pointerEvents = 'none'; }); delete card.dataset.bg0; delete card.dataset.c0; card.style.background = src.dataset.bg0 !== undefined ? src.dataset.bg0 : src.style.background; card.style.color = src.dataset.c0 || ''; }
      else { card = document.createElement('div'); card.className = 'pcard'; card.style.background = 'linear-gradient(155deg,var(--mil-dark,#3B4630) 0%,var(--mil-dark2,#2C3424) 100%)'; card.innerHTML = `<div class="text-[11px] font-semibold" style="opacity:.7">대한민국 육군</div><div class="text-[25px] font-extrabold mt-1">${esc(me.nickname || '이름')}</div><div class="pbar mt-4"><div style="position:absolute;inset:0 40% 0 0;background:var(--mil-green,#6B7B5C)"></div><div class="relative px-3.5 h-full flex items-center text-[17px] font-black">60%</div></div>`; }
      card.style.height = 'auto'; card.style.minHeight = '200px'; box.appendChild(card);
      let eq = (me && me.equip) || {}; const inP = zpPatches(eq).includes(id), pl = zpPatches(eq).filter(x => x !== id), cr = zpCrownOf(eq).filter(x => x !== id);
      /* 패치 자리에 달려 있는 배지는 미리보기도 패치 자리에 (전엔 늘 사진 위로 보여줬어요) */
      if (it.pin && !inP) { if (cr.length >= 5) cr.pop(); cr.push(id); eq = Object.assign({}, eq, { crown: cr }); } else if (inP) { pl.splice(0, pl.length, ...zpPatches(eq)); } else if (it.k === 'patch') { const L = zpIsLong(id), same = pl.filter(x => zpIsLong(x) === L); if (same.length >= 3) pl.splice(pl.indexOf(same[same.length - 1]), 1); pl.push(id); }
      const VL = ZP_VAR[id];
      if (!VL) { zpStyleCard(card, it.k === 'theme' ? id : eq.theme, pl, eq); return; }
      /* 군별 색상: 좌우로 넘기거나 ‹ › 로 골라요 */
      let vi = Math.max(0, VL.indexOf(zpVar(id, eq)));
      const nav = document.createElement('div'); nav.className = 'zp-vnav'; box.after(nav);
      const paint = () => {
        const e2 = Object.assign({}, eq, { pv: Object.assign({}, eq.pv || {}, { [id]: VL[vi][0] }) });
        if (it.nt && !zpNtOf(id, e2).ko) e2.nts = Object.assign({}, e2.nts || {}, { [id]: { ko: (me.nickname || '홍길동').replace(/[^가-힣]/g, '').slice(0, 3) || '홍길동', en: 'KIM' } });
        zpStyleCard(card, it.k === 'theme' ? id : eq.theme, pl, e2); ov.dataset.v = VL[vi][0];
        nav.innerHTML = `<button data-d="-1" aria-label="이전">‹</button><div><b>${esc(VL[vi][1])}</b><span>${VL.map((_, n) => `<i class="${n === vi ? 'on' : ''}"></i>`).join('')}</span></div><button data-d="1" aria-label="다음">›</button>`;
        const sb2 = ov.querySelector('.zp-vset'); if (sb2) { const cur = zpVar(id, eq)[0] === VL[vi][0]; sb2.disabled = cur; sb2.textContent = id === 'gs_rank' ? (cur ? '지금 다는 계급' : '이 계급으로 바꾸기') : it.emb ? (cur ? '지금 바탕색' : '이 바탕색으로 바꾸기') : cur ? '지금 다는 색상' : '이 색상으로 바꾸기'; sb2.style.opacity = cur ? .55 : 1; }
      };
      const step = d => { vi = (vi + d + VL.length) % VL.length; paint(); };
      nav.onclick = e => { const b = e.target.closest('[data-d]'); if (b) step(+b.dataset.d); };
      let sx = null; box.addEventListener('pointerdown', e => { sx = e.clientX; }); box.addEventListener('pointerup', e => { if (sx !== null && Math.abs(e.clientX - sx) > 40) step(e.clientX < sx ? 1 : -1); sx = null; });
      paint();
    }, 0);
  } else if (it.k === 'frame') stage = `<div style="width:min(62vw,240px)">${zpPCHTML({ frame: id, photo: null, deco: { cap: '미리보기' } })}</div>`;
  else stage = `<div class="flex flex-wrap gap-4 justify-center" style="max-width:280px">${Object.keys(ZP_STK).filter(k => ZP_STK[k].p === id).map(k => `<span style="width:72px;height:72px;display:inline-block">${zpStkSVG(k)}</span>`).join('')}</div>`;
  ov.innerHTML = `<div class="text-[13px] font-bold opacity-70 mb-3">미리보기</div>${stage}<div class="text-[20px] font-extrabold mt-5">${esc(it.n)}</div><div class="flex items-center gap-1.5 mt-1 text-[14px] font-bold opacity-80">${own ? '구매 완료' : zpMug() + zpFmt(zp.price[id])}</div>
   <div class="flex gap-2 mt-6">${own ? (ZP_VAR[id] ? `<button class="ok zp-vset" style="margin:0;padding:13px 24px" onclick="const o=this.closest('.zp-ov');zpSetVar('${id}',o.dataset.v);o.remove()">이 색상으로 바꾸기</button>` : `<button class="ok" style="margin:0;padding:13px 30px;opacity:.55" disabled>${zp.reward && zp.reward[id] ? '받기 완료' : '구매 완료'}</button>`) : `<button class="ok" style="margin:0;padding:13px 30px" onclick="const o=this.closest('.zp-ov'),v=o.dataset.v;o.remove();zpBuy('${id}').then(ok=>{if(ok&&v)zpSetVar('${id}',v,true)})">${zp.reward && zp.reward[id] ? (zpCanRedeem(id) ? '선택권으로 받기' : '출석하면 받아요') : '구매하기'}</button>`}<button class="ok" style="margin:0;padding:13px 24px;background:rgba(255,255,255,.16);color:#fff" onclick="this.closest('.zp-ov').remove()">닫기</button></div>`;
  document.body.appendChild(ov);
}
function zpUseTh() { const id = (typeof stSel !== 'undefined' && myRow(stSel)) ? stSel : (myStars[0] && myStars[0].id); if (!id) return zpToast('MY스타를 먼저 등록해주세요'); thSheet(id); }
/* 이름표 이름 정하기 */
/* 패치 색상(군별) 저장 */
async function zpSetVar(id, v, quiet) {
  if (!v || !ZP_VAR[id]) return; if (zpVar(id, me.equip)[0] === v) { if (!quiet) zpToast(id === 'gs_rank' ? '이미 이 계급이에요' : '이미 이 색상이에요'); return; }
  const { data, error } = await sb.rpc('set_patch_var', { item: id, v });
  if (error) return showAlert('오류', '잠시 후 다시 시도해주세요.');
  me.equip = data || me.equip; zpApplyEquip(); if (!quiet) zpToast(`${ZP_VAR[id].find(x => x[0] === v)[1]}${id === 'gs_rank' ? ' 계급장으로' : ZP_ITEMS[id] && ZP_ITEMS[id].emb ? ' 바탕으로' : ' 색상으로'} 바꿨어요`); const el = zpShopEl(); if (el && el.querySelector('.zp-grid')) zpShopRender(el);
}
async function zpNtEdit(id, afterBuy) {
  const g = id === 'gs_name', cur = zpNtOf(id, me.equip);
  const html = `<div class="text-left mt-1" style="padding:2px 4px 4px"><label class="text-[12px] font-bold text-[#4E5968]">한글 이름 (1~5자)</label><input id="zp-nt-ko" class="inp mt-1" maxlength="5" placeholder="예) 홍길동" value="${esc(cur.ko || '')}"><label class="text-[12px] font-bold text-[#4E5968] block mt-3">영문 성 (선택 · 12자까지)</label><input id="zp-nt-en" class="inp mt-1" maxlength="12" placeholder="예) KIM" value="${esc(cur.en || '')}" autocapitalize="characters" style="text-transform:uppercase"><p class="text-[11px] text-[#8B95A1] mt-2">이름표에 실로 수놓아져요. 나중에 보관함에서 바꿀 수 있어요.</p></div>`;
  for (;;) {
    const p = zDialog({ title: afterBuy ? '이름표에 넣을 이름' : '이름표 이름 바꾸기', html, ok: '저장' });
    let ko = '', en = ''; const grab = () => { const a = q('zp-nt-ko'), b = q('zp-nt-en'); if (a) ko = a.value.trim(); if (b) en = b.value.trim(); };
    setTimeout(() => { const a = q('zp-nt-ko'); if (a) { a.oninput = a.onchange = grab; } const b = q('zp-nt-en'); if (b) b.oninput = b.onchange = grab; }, 0);
    const ok = await p; grab(); if (!ok) return false;
    ko = ko.replace(/\s/g, ''); en = en.toUpperCase().replace(/[^A-Z ]/g, '').trim();
    if (!/^[가-힣]{1,5}$/.test(ko)) { await zDialog({ title: '이름을 확인해주세요', msg: '한글 1~5자로 적어주세요.', cancel: false }); continue; }
    const { data, error } = await sb.rpc('set_nametag2', { item: id, ko, en: en || null });
    if (error) { showAlert('오류', '잠시 후 다시 시도해주세요.'); return false; }
    me.equip = data || me.equip; zpApplyEquip(); zpToast('이름표에 이름을 넣었어요'); const el = zpShopEl(); if (el && el.querySelector('.zp-grid')) zpShopRender(el); return true;
  }
}
async function zpBuy(id, quiet) {
  const it = zpItem(id), p = zp.price[id]; if (!it || p === undefined) return false;
  if (zp.reward && zp.reward[id]) { if (!(await zpRedeem(id))) return false; }
  else {
  if ((zp.bal || 0) < p) { showAlert('무궁화가 부족해요', `${esc(it.n)}은(는) 무궁화 <b>${zpFmt(p)}</b>개가 필요해요.<br>지금 ${zpFmt(zp.bal)}개 · 매일 출석체크로 모을 수 있어요.`); return false; }
  if (!(await zConfirm(`${it.n}${hasBat(it.n) ? "을" : "를"} 살까요?\n무궁화 ${p}개가 사용돼요.`, { ok: '구매하기' }))) return false;
  const { data, error } = await sb.rpc('shop_buy', { item: id });
  if (error) { showAlert('구매 실패', /enough/.test(error.message) ? '무궁화가 부족해요.' : /owned/.test(error.message) ? '이미 가지고 있어요.' : '잠시 후 다시 시도해주세요.'); return false; }
  zp.owned.add(id); zpSetBal(data.balance, true); zpToast(`${it.n} 구매 완료!`);
  }
  if (quiet) return true;
  if (it.k === 'theme') { await zpEquip('theme', id, true); zpToast(`${it.n} 착용! 보관함에서 바꿀 수 있어요`); }
  if (it.pin) { if (zpCrownOf(me.equip).length < 5) { await zpEquip('crown', id, true); zpToast(`${it.n}${hasBat(it.n) ? '을' : '를'} 프로필 사진 위에 달았어요`); } else zpToast('사진 위 배지는 5개까지 · 보관함에서 바꿔 달 수 있어요'); }
  else if (it.k === 'patch') { if (it.nt) await zpNtEdit(id, true); if (it.cp) await zpCpEdit(true); if (zpPatches(me.equip).filter(x => zpIsLong(x) === zpIsLong(id)).length < 3) { await zpEquip('patch', id, true); zpToast(`${it.n}을(를) 프로필에 달았어요`.replace('을(를)', hasBat(it.n) ? '을' : '를')); } else zpToast('패치는 3개까지 · 보관함에서 바꿔 달 수 있어요'); }
  zpShopRender(zpShopEl());
  if (zpFan()) zpPCHome();
  return true;
}
async function zpPatchToggle(id) {
  const cur = zpPatches(me.equip), on = cur.includes(id), L = zpIsLong(id);
  if (!on && cur.filter(x => zpIsLong(x) === L).length >= 3) return showAlert(L ? '긴 패치는 3개까지' : '방패 · 배지 패치는 3개까지', L ? '이름표 · 특급전사 · 탭처럼 긴 패치는 3개까지 달 수 있어요.<br>달려 있는 것 중 하나를 먼저 떼주세요.' : '방패 · 배지 패치는 긴 패치 아래에 가로로 3개까지 달 수 있어요.<br>달려 있는 것 중 하나를 먼저 떼주세요.');
  if (!on && ZP_ITEMS[id] && ZP_ITEMS[id].nt && !zpNtOf(id, me.equip).ko) { if (!(await zpNtEdit(id, true))) return; }
  await zpEquip(on ? 'patch_off' : 'patch', id);
}
async function zpPinToggle(id) {
  const on = zpCrownOf(me.equip).includes(id);
  if (!on && zpCrownOf(me.equip).length >= 5) return showAlert('사진 위 배지는 5개까지', '프로필 사진 위에는 병과 배지 · 부대 배지를 합쳐 5개까지 달 수 있어요.<br>달려 있는 것 중 하나를 먼저 떼주세요.');
  await zpEquip(on ? 'crown_off' : 'crown', id);
}
async function zpEquip(slot, id, quiet) {
  const { data, error } = await sb.rpc('shop_equip', { slot, item: id });
  if (error) return showAlert('오류', '잠시 후 다시 시도해주세요.');
  me.equip = data || {}; zpApplyEquip(); if (window.memHome) window.memHome(); if (!quiet) zpToast(slot === 'crown' ? '프로필 사진 위에 달았어요' : slot === 'patch' ? '프로필에 달았어요' : /_off$/.test(slot) ? '뗐어요' : id ? '착용했어요' : '해제했어요');
  if (!quiet) zpShopRender(zpShopEl());
}

/* ---------- 포토카드 ---------- */
const ZP_INS = {"pf_amethyst": [9.8, 4.2, 9.8, 4.2], "pf_antique": [8.2, 2.3, 8.2, 2.3], "pf_blackcat": [6.6, 2.7, 6.6, 2.7], "pf_candy": [7.6, 3.0, 7.6, 3.0], "pf_clover": [5.6, 3.2, 5.6, 3.2], "pf_cookie": [7.8, 3.4, 7.8, 3.4], "pf_galaxy": [5.5, 1.8, 5.5, 1.8], "pf_gamer": [8.9, 5.0, 8.9, 5.0], "pf_gothic": [6.0, 3.7, 6.0, 3.7], "pf_ice": [18.9, 16.2, 18.9, 16.2], "pf_rainbow": [5.4, 0.5, 5.4, 0.5], "pf_ribbon": [6.6, 3.0, 6.6, 3.0], "pf_seashell": [6.3, 2.7, 6.3, 2.7], "pf_silver": [7.3, 4.7, 7.3, 4.7], "pf_silverfly": [7.7, 3.3, 7.7, 3.3], "pf_aqua": [7.2, 3.2, 7.2, 3.2], "pf_opal": [9.8, 5.1, 9.8, 5.1], "pf_aurora": [9.3, 4.7, 9.3, 4.7], "pf_mermaid": [6.9, 2.7, 6.9, 2.7], "pf_angelheart": [6.8, 2.7, 6.8, 2.7], "pf_mint": [8.7, 2.8, 8.7, 2.8], "pf_icefly": [9.9, 10.5, 9.9, 10.5]};
const ZP_TW = [[9, 6], [88, 9], [94, 42], [6, 58], [90, 88], [14, 93], [50, 4], [52, 96]];
function zpPCHTML(c, mini, edit) {
  const d = c.deco || {}, fr = ZP_ITEMS[c.frame] ? c.frame : 'pc_basic';
  const photo = c.photo && /^data:image\/jpeg;base64,/.test(c.photo) ? c.photo : '';
  const sk = (d.st || []).map((s, i) => `<div class="sk ${edit && edit.sel === i ? 'sel' : ''}" data-i="${i}" style="left:${+s[1] || 50}%;top:${+s[2] || 50}%;--s:${Math.min(2.2, Math.max(.5, +s[3] || 1))}">${zpStkSVG(String(s[0]))}</div>`).join('');
  const it = ZP_ITEMS[fr]; let ov = '';
  if (it.img) {
    const u = `${fr}.webp?v=5`; ov = `<i class="fimg" style="background-image:url('${u}')"></i>`;
    if (it.gem) ov += `<i class="gl" style="-webkit-mask-image:url('${u}');mask-image:url('${u}')"></i>` + ZP_TW.map(([x, y], i) => `<i class="tw" style="left:${x}%;top:${y}%;animation-delay:${(i * .37).toFixed(2)}s"></i>`).join('');
  }
  return `<div class="pc2 pcf-${fr}${it.img ? ' pfi' : ''}${ZP_INS[fr] ? ' fit' : ''}">${fr === 'pc_army' ? '<i class="tag"></i>' : ''}<div class="ph ${photo ? '' : 'empty'}" style="${ZP_INS[fr] ? `inset:${ZP_INS[fr][0]}% ${ZP_INS[fr][1]}% ${ZP_INS[fr][2]}% ${ZP_INS[fr][3]}%;border-radius:4cqw;` : ''}${photo ? `background-image:url('${photo}')` : ''}">${photo ? '' : (mini ? '' : '사진을 넣어주세요')}</div>${ov}<div class="lay">${sk}</div>${d.cap ? `<div class="cap">${esc(String(d.cap).slice(0, 24))}</div>` : ''}</div>`;
}
function zpPCHome() {
  const box = q('zp-pc-home'); if (!box) return;
  if (!zp.pcs.length) { box.innerHTML = `<button class="zp-pc-add" style="min-height:236px" onclick="zpPCNew()"><span class="plus">+</span><b class="text-[15px] text-[#191F28]">포토카드를 만들어 추가하세요</b><span class="text-[12px]">사진만 올려도 되고, 상점에서 틀을 사면 더 예쁘게 꾸밀 수 있어요</span></button>`; return; }
  /* 큰 포토카드 한 장 · 옆으로 밀면 큐브처럼 돌아가요 (마지막 면은 새 포토카드 추가) */
  const W = Math.min(innerWidth * .74, 300), n = zp.pcs.length + 1;
  zp.pcIdx = Math.min(zp.pcIdx || 0, n - 1);
  box.innerHTML = `<div class="zp-pchome"><div class="cw" style="width:${W}px;height:${W * 1.5}px"><div class="cube"><div class="face f0"></div><div class="face f1"></div></div></div><div class="dots"></div></div>`;
  const face = i => i < zp.pcs.length ? zpPCHTML(zp.pcs[i]) : `<div class="zp-pc-add" style="height:100%;border-radius:14px;padding:20px"><span class="plus">+</span><b class="text-[14px] text-[#191F28]">새 포토카드 만들기</b><span class="text-[11px]">사진만 올려도 돼요</span></div>`;
  zpCube(box.querySelector('.cw'), { n, idx: zp.pcIdx, face, onIndex: i => { zp.pcIdx = i; const d = box.querySelector('.dots'); if (d) d.innerHTML = n > 1 ? Array.from({ length: n }, (_, k) => `<i class="${k === i ? 'on' : ''} ${k === n - 1 ? 'add' : ''}"></i>`).join('') : ''; }, onTap: i => i < zp.pcs.length ? zpPCView(zp.pcs[i].id) : zpPCNew() });
}
function zpPCNew() {
  const fr = Object.keys(ZP_ITEMS).filter(k => ZP_ITEMS[k].k === 'frame' && k !== 'pc_none' && zp.owned.has(k));
  zpPCEdit(null, fr[0] || 'pc_none');
}
/* 포토카드 크게 보기 — 옆으로 밀면 큐브처럼 돌아가며 다음 카드로 */
/* 큐브 넘기기 (홈 · 크게 보기 공용) */
function zpCube(cw, o) {
  const cube = cw.querySelector('.cube'), f0 = cw.querySelector('.f0'), f1 = cw.querySelector('.f1'), W = cw.offsetWidth || parseFloat(cw.style.width), half = W / 2;
  let idx = o.idx || 0, busy = false;
  const setA = (a, anim) => { cube.style.transition = anim ? 'transform .55s cubic-bezier(.3,.9,.3,1)' : 'none'; cube.style.transform = `translateZ(${-half}px) rotateY(${a}deg)`; const k = Math.min(1, Math.abs(a) / 90); f0.style.setProperty('--sh', k.toFixed(3)); f1.style.setProperty('--sh', (1 - k).toFixed(3)); };
  const paint = () => { f0.innerHTML = o.face(idx); f0.style.transform = `rotateY(0deg) translateZ(${half}px)`; f1.style.visibility = 'hidden'; setA(0, false); o.onIndex && o.onIndex(idx); };
  const side = dir => { const j = idx + dir; if (j < 0 || j >= o.n) return false; f1.innerHTML = o.face(j); f1.style.transform = `rotateY(${dir * 90}deg) translateZ(${half}px)`; f1.style.visibility = 'visible'; return true; };
  const go = dir => { if (busy) return; if (!side(dir)) { setA(dir * -8, true); setTimeout(() => setA(0, true), 160); return; } busy = true; setA(-dir * 90, true); setTimeout(() => { idx += dir; paint(); busy = false; }, 560); };
  paint();
  let sx = null, sy = 0, dx = 0, dir = 0, ok = false, horiz = null;
  cw.addEventListener('pointerdown', e => { if (busy) return; sx = e.clientX; sy = e.clientY; dx = 0; dir = 0; horiz = null; });
  cw.addEventListener('pointermove', e => {
    if (sx === null) return; dx = e.clientX - sx; const dy = e.clientY - sy;
    if (horiz === null && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) { horiz = Math.abs(dx) > Math.abs(dy); if (horiz) try { cw.setPointerCapture(e.pointerId); } catch (x) { } }
    if (!horiz) return;
    const d = dx < 0 ? 1 : -1; if (d !== dir) { dir = d; ok = side(dir); }
    setA(ok ? Math.max(-90, Math.min(90, dx / W * 110)) : dx / W * 18, false);
  });
  const end = () => {
    if (sx === null) return; const was = horiz; sx = null;
    if (!was) { if (Math.abs(dx) < 6 && o.onTap) o.onTap(idx); return; }
    if (ok && Math.abs(dx) > W * .22) { busy = true; setA(-dir * 90, true); setTimeout(() => { idx += dir; paint(); busy = false; }, 560); } else setA(0, true);
  };
  cw.addEventListener('pointerup', end); cw.addEventListener('pointercancel', () => { sx = null; setA(0, true); });
  return { go, get idx() { return idx; } };
}
/* 포토카드 크게 보기 */
function zpPCView(id) {
  let idx = zp.pcs.findIndex(x => x.id === id); if (idx < 0) return;
  const ov = document.createElement('div'); ov.className = 'zp-ov zp-pcv';
  const W = Math.min(innerWidth * .72, 290);
  ov.innerHTML = `<button class="x" aria-label="닫기">×</button><div class="cw" style="width:${W}px;height:${W * 1.5}px"><div class="cube"><div class="face f0"></div><div class="face f1"></div></div></div>
   <div class="nav"><button class="pv" aria-label="이전">‹</button><div class="dots"></div><button class="nx" aria-label="다음">›</button></div>
   <div class="flex gap-2 mt-5"><button class="ok ed" style="margin:0;padding:13px 26px">꾸미기</button><button class="ok dl" style="margin:0;padding:13px 22px;background:rgba(255,255,255,.16);color:#fff">삭제</button></div>`;
  document.body.appendChild(ov);
  const C = zpCube(ov.querySelector('.cw'), { n: zp.pcs.length, idx, face: i => zpPCHTML(zp.pcs[i]), onIndex: i => { idx = i; ov.querySelector('.dots').innerHTML = zp.pcs.length > 1 ? zp.pcs.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('') : ''; ov.querySelector('.pv').style.opacity = i > 0 ? 1 : .25; ov.querySelector('.nx').style.opacity = i < zp.pcs.length - 1 ? 1 : .25; } });
  ov.querySelector('.pv').onclick = () => C.go(-1); ov.querySelector('.nx').onclick = () => C.go(1);
  ov.querySelector('.x').onclick = () => ov.remove(); ov.onclick = e => { if (e.target === ov) ov.remove(); };
  ov.querySelector('.ed').onclick = () => { const c = zp.pcs[idx]; ov.remove(); zpPCEdit(c.id); };
  ov.querySelector('.dl').onclick = e => zpPCDel(zp.pcs[idx].id, e.currentTarget);
}
async function zpPCDel(id, b) {
  if (!(await zConfirm('이 포토카드를 삭제할까요?', { ok: '삭제', danger: true }))) return;
  const { error } = await sb.from('photocards').delete().eq('id', id); if (error) return showAlert('오류', '삭제하지 못했어요.');
  zp.pcs = zp.pcs.filter(x => x.id !== id); b.closest('.zp-ov').remove(); zpPCHome();
}
let zpE = null;
function zpPCEdit(id, frame) {
  const c = id ? zp.pcs.find(x => x.id === id) : null;
  zpE = { id: id || null, frame: c ? c.frame : frame, photo: c ? c.photo : null, deco: JSON.parse(JSON.stringify((c && c.deco) || { cap: '', st: [] })), sel: -1, sid: c ? c.star_id : (myStars[0] && myStars[0].id) || null };
  zpE.deco.st = zpE.deco.st || [];
  let m = q('zp-pce');
  if (!m) { m = document.createElement('div'); m.id = 'zp-pce'; m.className = 'fixed inset-0 hidden flex-col'; m.style.cssText = 'z-index:80;background:var(--bg-main)'; document.body.appendChild(m); }
  if (q('zp-shop-m')) closeModal('zp-shop-m'); openM('zp-pce'); zpPCERender();
}
function zpPCERender() {
  const m = q('zp-pce'), E = zpE, frames = Object.keys(ZP_ITEMS).filter(k => ZP_ITEMS[k].k === 'frame'), stk = Object.keys(ZP_STK).filter(k => !ZP_STK[k].p || zp.owned.has(ZP_STK[k].p));
  m.innerHTML = `<div class="relative flex items-center justify-between px-4 pb-2" style="padding-top:max(14px,env(safe-area-inset-top))"><button onclick="closeModal('zp-pce')" class="w-10 h-10 rounded-full bg-white border border-[#E5E8EB] font-bold text-[18px]">‹</button><div class="font-extrabold text-[17px]">포토카드 꾸미기</div><button id="zp-pce-save" onclick="zpPCSave()" class="h-10 px-4 rounded-full bg-[#191F28] text-white text-[14px] font-bold">저장</button></div>
  <div class="flex-1 overflow-y-auto px-5" style="padding-bottom:max(24px,env(safe-area-inset-bottom))">
   <div id="zp-pce-card" style="width:min(62vw,250px);margin:8px auto 0">${zpPCHTML(E, false, E)}</div>
   <p class="text-center text-[11px] text-[#8B95A1] mt-2">스티커를 끌어서 옮기고, 눌러서 고를 수 있어요</p>
   <div class="flex gap-2 mt-4"><label class="flex-1 h-12 rounded-2xl bg-white border border-[#E5E8EB] text-[14px] font-bold flex items-center justify-center gap-2 cursor-pointer"><input type="file" accept="image/*" class="hidden" onchange="zpPCPhoto(this)">${E.photo ? '사진 바꾸기' : '사진 넣기'}</label>${E.photo ? `<button onclick="zpCrop()" class="flex-1 h-12 rounded-2xl bg-white border border-[#E5E8EB] text-[14px] font-bold">자르기 · 크기 조절</button>` : ''}</div>
   <div class="text-[13px] font-extrabold mt-5 mb-2">틀</div>
   <div class="zp-chips">${frames.map(k => { const own = zp.owned.has(k); return `<button class="${E.frame === k ? 'on' : ''}" onclick="${own ? `zpE.frame='${k}';zpPCERender()` : `zpOpenShop('frame')`}">${esc(ZP_ITEMS[k].n)}${own ? '' : ' · 잠김'}</button>`; }).join('')}</div>
   <div class="text-[13px] font-extrabold mt-5 mb-2">문구</div>
   <input id="zp-pce-cap" maxlength="24" value="${esc(E.deco.cap || '')}" oninput="zpE.deco.cap=this.value.replace(/[<>]/g,'');zpPCECard()" placeholder="예) 기다릴게, 무사히만 돌아와" class="inp">
   <div class="text-[13px] font-extrabold mt-5 mb-2">스티커 <span class="text-[11px] text-[#8B95A1] font-semibold">눌러서 붙이기 · 최대 12개</span></div>
   <div class="flex flex-wrap gap-2">${stk.map(k => `<button onclick="zpStkAdd('${k}')" class="zp-stb">${zpStkSVG(k)}</button>`).join('')}<button onclick="zpOpenShop('sticker')" class="h-12 px-3 rounded-2xl bg-[#F2F3F5] text-[12px] font-bold text-[#4E5968]">더 받기</button></div>
   <div id="zp-pce-tools" class="${E.sel >= 0 ? '' : 'hidden'} mt-4 flex items-center gap-3 bg-white border border-[#E5E8EB] rounded-2xl p-3"><span class="text-[12px] font-bold text-[#4E5968]">크기</span><input type="range" min="0.5" max="2.2" step="0.05" value="${E.sel >= 0 ? (E.deco.st[E.sel][3] || 1) : 1}" oninput="if(zpE.sel>=0){zpE.deco.st[zpE.sel][3]=+this.value;zpPCECard()}" class="flex-1"><button onclick="zpE.deco.st.splice(zpE.sel,1);zpE.sel=-1;zpPCERender()" class="text-[12px] font-bold text-[#E5484D]">지우기</button></div>
   ${E.id ? `<button onclick="zpPCDel(${E.id},{closest:()=>({remove(){closeModal('zp-pce')}})})" class="w-full mt-6 text-[13px] text-[#8B95A1] underline">이 포토카드 삭제</button>` : ''}
  </div>`;
  zpPCEBind();
}
/* 사진 자르기 · 크기 조절 (끌어서 옮기고, 두 손가락이나 막대로 확대) */
function zpCrop() {
  let im = zpE.src;
  if (!im) { if (!zpE.photo) return; im = new Image(); im.onload = () => { zpE.src = im; zpE.crop = null; zpCrop(); }; im.src = zpE.photo; return; }
  let m = q('zp-crop'); if (!m) { m = document.createElement('div'); m.id = 'zp-crop'; document.body.appendChild(m); }
  const VW = Math.min(innerWidth * .82, 340), VH = VW * 1.5, base = Math.max(VW / im.naturalWidth, VH / im.naturalHeight);
  let st = zpE.crop ? { ...zpE.crop } : { z: 1, x: 0, y: 0, r: 0 };
  m.className = 'zp-crop';
  m.innerHTML = `<div class="top"><button class="b" data-a="x">취소</button><b>자르기 · 크기 조절</b><button class="b ok" data-a="ok">완료</button></div>
   <div class="vp" style="width:${VW}px;height:${VH}px"><img src="${im.src}" draggable="false"><i class="g"></i></div>
   <div class="ctl"><span>－</span><input type="range" min="1" max="4" step="0.01" value="${st.z}"><span>＋</span></div>
   <div class="ctl2"><button data-a="rot">↻ 90° 돌리기</button><button data-a="reset">처음대로</button></div>
   <p class="hint">사진을 끌어서 옮기고, 두 손가락으로 벌려 크기를 바꿀 수 있어요</p>`;
  const vp = m.querySelector('.vp'), img = m.querySelector('img'), rng = m.querySelector('input');
  const dims = () => { const rot = st.r % 180 !== 0, iw = rot ? im.naturalHeight : im.naturalWidth, ih = rot ? im.naturalWidth : im.naturalHeight, b = Math.max(VW / iw, VH / ih); return { iw, ih, b }; };
  const clamp = () => { const { iw, ih, b } = dims(), s = b * st.z, mx = Math.max(0, (iw * s - VW) / 2), my = Math.max(0, (ih * s - VH) / 2); st.x = Math.max(-mx, Math.min(mx, st.x)); st.y = Math.max(-my, Math.min(my, st.y)); };
  const draw = () => { clamp(); const { b } = dims(), s = b * st.z; img.style.width = im.naturalWidth * s + 'px'; img.style.height = im.naturalHeight * s + 'px'; img.style.transform = `translate(-50%,-50%) translate(${st.x}px,${st.y}px) rotate(${st.r}deg)`; rng.value = st.z; };
  draw();
  const pts = new Map(); let last = null;
  vp.onpointerdown = e => { vp.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); last = null; };
  vp.onpointermove = e => {
    if (!pts.has(e.pointerId)) return; const prev = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 1) { st.x += e.clientX - prev[0]; st.y += e.clientY - prev[1]; }
    else { const [a, b2] = [...pts.values()], d = Math.hypot(a[0] - b2[0], a[1] - b2[1]); if (last) { const nz = Math.max(1, Math.min(4, st.z * d / last)); st.x *= nz / st.z; st.y *= nz / st.z; st.z = nz; } last = d; }
    draw();
  };
  vp.onpointerup = vp.onpointercancel = e => { pts.delete(e.pointerId); last = null; };
  vp.addEventListener('wheel', e => { e.preventDefault(); const nz = Math.max(1, Math.min(4, st.z * (e.deltaY < 0 ? 1.08 : .92))); st.x *= nz / st.z; st.y *= nz / st.z; st.z = nz; draw(); }, { passive: false });
  rng.oninput = () => { const nz = +rng.value; st.x *= nz / st.z; st.y *= nz / st.z; st.z = nz; draw(); };
  m.onclick = e => {
    const a = e.target.closest('[data-a]'); if (!a) return; const k = a.dataset.a;
    if (k === 'x') { m.className = 'hidden'; m.innerHTML = ''; if (!zpE.photo) zpE.src = null; return; }
    if (k === 'rot') { st.r = (st.r + 90) % 360; st.x = st.y = 0; draw(); return; }
    if (k === 'reset') { st = { z: 1, x: 0, y: 0, r: 0 }; draw(); return; }
    if (k === 'ok') {
      const W = 600, H = 900, k2 = W / VW, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), { b } = dims(), s = b * st.z * k2;
      g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.translate(W / 2 + st.x * k2, H / 2 + st.y * k2); g.rotate(st.r * Math.PI / 180); g.drawImage(im, -im.naturalWidth * s / 2, -im.naturalHeight * s / 2, im.naturalWidth * s, im.naturalHeight * s);
      let u = c.toDataURL('image/jpeg', .82); if (u.length > 560000) u = c.toDataURL('image/jpeg', .6);
      zpE.photo = u; zpE.crop = st; m.className = 'hidden'; m.innerHTML = ''; zpPCERender();
    }
  };
}
function zpPCECard() { const c = q('zp-pce-card'); if (c) { c.innerHTML = zpPCHTML(zpE, false, zpE); zpPCEBind(); } }
function zpStkAdd(k) { if (zpE.deco.st.length >= 12) return zpToast('스티커는 12개까지 붙일 수 있어요'); zpE.deco.st.push([k, 30 + Math.random() * 40, 25 + Math.random() * 45, 1]); zpE.sel = zpE.deco.st.length - 1; zpPCERender(); }
function zpPCEBind() {
  const card = document.querySelector('#zp-pce-card .pc2'); if (!card) return;
  card.querySelectorAll('.sk').forEach(el => {
    el.onpointerdown = ev => {
      ev.preventDefault(); const i = +el.dataset.i, r = card.getBoundingClientRect(); let moved = false; el.setPointerCapture(ev.pointerId);
      const mv = e => { moved = true; const x = Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100)), y = Math.max(0, Math.min(100, (e.clientY - r.top) / r.height * 100)); zpE.deco.st[i][1] = +x.toFixed(1); zpE.deco.st[i][2] = +y.toFixed(1); el.style.left = x + '%'; el.style.top = y + '%'; };
      const up = () => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); zpE.sel = i; if (!moved || zpE.sel !== i) zpPCERender(); else { card.querySelectorAll('.sk').forEach(s => s.classList.toggle('sel', +s.dataset.i === i)); const t = q('zp-pce-tools'); if (t) t.classList.remove('hidden'); } };
      el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    };
  });
}
function zpPCPhoto(inp) {
  const f = inp.files && inp.files[0]; inp.value = ''; if (!f || (typeof fileOK === 'function' && !fileOK(f, 'img'))) return;
  const url = URL.createObjectURL(f), im = new Image();
  im.onload = () => { zpE.src = im; zpE.crop = null; zpCrop(); };
  im.onerror = () => showAlert('알림', '사진을 열 수 없어요. 다른 사진을 골라주세요.'); im.src = url;
}
async function zpPCSave() {
  const b = q('zp-pce-save'); if (!zpE.photo) return showAlert('알림', '먼저 사진을 넣어주세요.'); b.disabled = true; b.innerText = '저장 중…';
  const deco = { cap: String(zpE.deco.cap || '').slice(0, 24), st: zpE.deco.st.slice(0, 12).map(s => [String(s[0]).slice(0, 10), +s[1] || 50, +s[2] || 50, +s[3] || 1]) };
  const { data, error } = await sb.rpc('photocard_save', { pid: zpE.id, frm: zpE.frame, pic: zpE.photo, dc: deco, sid: zpE.sid });
  b.disabled = false; b.innerText = '저장';
  if (error) return showAlert('저장 실패', /frame/.test(error.message) ? '이 틀을 먼저 상점에서 사주세요.' : /many/.test(error.message) ? '포토카드는 40장까지 만들 수 있어요.' : '잠시 후 다시 시도해주세요.');
  await zpLoadPCs(); closeModal('zp-pce'); zpPCHome(); zpToast('포토카드를 저장했어요');
  if (typeof curTab !== 'undefined' && curTab !== 'home') switchTab('home');
}

/* ---------- 날씨 켜기/끄기 (설정) ---------- */
const zpWxKey = () => 'zt_wx_on:' + (me ? me.id : '');
function zpWxOn() { try { return localStorage.getItem(zpWxKey()) !== '0'; } catch (e) { return true; } }
function zpWxToggle() { const on = !zpWxOn(); try { localStorage.setItem(zpWxKey(), on ? '1' : '0'); } catch (e) { } if (typeof renderSetRows === 'function') renderSetRows(); zpToast(on ? '날씨 표시를 켰어요' : '날씨 표시를 껐어요'); zpRender(); }

/* ---------- 최애 부대 날씨 ---------- */
const ZP_REG = { 철원: [38.146, 127.313], 연천: [38.096, 127.075], 포천: [37.894, 127.2], 파주: [37.76, 126.78], 화천: [38.106, 127.708], 양구: [38.11, 127.99], 인제: [38.069, 128.17], '고성(강원)': [38.38, 128.468], 춘천: [37.881, 127.73], 홍천: [37.697, 127.889], 횡성: [37.491, 127.985], 원주: [37.342, 127.92], 가평: [37.831, 127.51], 양주: [37.785, 127.046], 동두천: [37.904, 127.061], 의정부: [37.738, 127.034], 김포: [37.615, 126.716], 강화: [37.747, 126.488], 서울: [37.566, 126.978], 용산: [37.532, 126.99], 수원: [37.264, 127.029], 화성: [37.2, 126.831], 오산: [37.15, 127.077], 평택: [36.992, 127.113], 이천: [37.272, 127.435], '논산(육군훈련소)': [36.187, 127.099], 계룡: [36.275, 127.249], 대전: [36.351, 127.385], 청주: [36.642, 127.489], 서산: [36.785, 126.45], 익산: [36.948, 126.957], 강릉: [37.751, 128.876], 속초: [38.207, 128.591], 상주: [36.41, 128.159], 예천: [36.658, 128.452], 대구: [35.871, 128.601], '포항(해병대)': [36.019, 129.343], '진해(해군)': [35.133, 128.71], 창원: [35.228, 128.681], 김해: [35.228, 128.889], 부산: [35.18, 129.076], 사천: [35.004, 128.065], 진주: [35.18, 128.107], 목포: [34.812, 126.392], 광주: [35.16, 126.851], 제주: [33.499, 126.531], 백령도: [37.959, 124.665], 연평도: [37.665, 125.7], 울릉도: [37.484, 130.905] };
const zpRegKey = () => 'zt_wxreg:' + (me ? me.id : '');
function zpRegOf(id) { const r = myRow(id); if (r && r.region && ZP_REG[r.region]) return r.region; try { const v = JSON.parse(localStorage.getItem(zpRegKey()) || '{}')[id]; return ZP_REG[v] ? v : ''; } catch (e) { return ''; } }
async function zpSetReg(id, v) {
  if (v && !ZP_REG[v]) return; try { const m = JSON.parse(localStorage.getItem(zpRegKey()) || '{}'); if (v) m[id] = v; else delete m[id]; localStorage.setItem(zpRegKey(), JSON.stringify(m)); } catch (e) { }
  const r = myRow(id); if (r) r.region = v || null;
  try { await sb.from('star_fans').update({ region: v || null }).eq('user_id', me.id).eq('star_id', id); } catch (e) { }
  zpWxTab(); zpWxHome();
}
const zpWxCache = {};
async function zpWx(reg, ll) {
  const p = ll || ZP_REG[reg]; if (!p) return null; const k = 'zt_wx2:' + reg;
  if (zpWxCache[reg] && Date.now() - zpWxCache[reg].t < 20 * 60e3) return zpWxCache[reg];
  try { const c = JSON.parse(localStorage.getItem(k) || 'null'); if (c && Date.now() - c.t < 20 * 60e3) return (zpWxCache[reg] = c); } catch (e) { }
  try {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p[0]}&longitude=${p[1]}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,is_day&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&hourly=temperature_2m,weather_code,precipitation_probability&timezone=Asia%2FSeoul&forecast_days=7`);
    const j = await r.json(); if (!j.current) return null;
    const d = { t: Date.now(), tc: Math.round(j.current.temperature_2m), fl: Math.round(j.current.apparent_temperature), code: j.current.weather_code, wind: Math.round(j.current.wind_speed_10m), day: j.current.is_day, hi: Math.round(j.daily.temperature_2m_max[0]), lo: Math.round(j.daily.temperature_2m_min[0]), pop: j.daily.precipitation_probability_max[0], tm: { hi: Math.round(j.daily.temperature_2m_max[1]), lo: Math.round(j.daily.temperature_2m_min[1]), code: j.daily.weather_code[1] } };
    d.wk = j.daily.time.map((t, n) => ({ d: t, hi: Math.round(j.daily.temperature_2m_max[n]), lo: Math.round(j.daily.temperature_2m_min[n]), code: j.daily.weather_code[n], pop: j.daily.precipitation_probability_max[n] }));
    try { const h0 = new Date(); const H = j.hourly; d.hr = H.time.map((t, n) => ({ t, tc: Math.round(H.temperature_2m[n]), code: H.weather_code[n], pop: H.precipitation_probability[n] })).filter(x => new Date(x.t.replace(' ', 'T') + ':00+09:00') >= new Date(h0.getTime() - 3600e3)).slice(0, 24); } catch (e) { d.hr = []; }
    try { localStorage.setItem(k, JSON.stringify(d)); } catch (e) { } return (zpWxCache[reg] = d);
  } catch (e) { return null; }
}
const zpKind = c => c >= 95 ? 'storm' : (c >= 71 && c <= 77) || c === 85 || c === 86 ? 'snow' : (c >= 51 && c <= 67) || (c >= 80 && c <= 82) ? 'rain' : c === 45 || c === 48 ? 'fog' : c >= 2 ? 'cloud' : 'sun';
const ZP_KN = { sun: '맑음', cloud: '흐림', rain: '비', snow: '눈', storm: '뇌우', fog: '안개' };
function zpWxIcon(k, day) {
  const sun = '<circle cx="12" cy="12" r="4.5" fill="#F2BA49"/><g stroke="#F2BA49" stroke-width="1.8" stroke-linecap="round">' + [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<line x1="12" y1="2.5" x2="12" y2="4.6" transform="rotate(${a} 12 12)"/>`).join('') + '</g>';
  const moon = '<path d="M15.5 3.5A8.5 8.5 0 1 0 20.5 15 7 7 0 0 1 15.5 3.5z" fill="#F2D27A"/>';
  const cloud = (c = '#C9D1DA') => `<path d="M17.5 19H8a4.5 4.5 0 1 1 .8-8.9A5.5 5.5 0 0 1 19 11.8 3.6 3.6 0 0 1 17.5 19z" fill="${c}"/>`;
  const m = { sun: day === 0 ? moon : sun, cloud: `<g opacity=".9" transform="translate(.5 .5) scale(.68)">${day === 0 ? moon : sun}</g>` + cloud(), rain: cloud('#AEB8C4') + '<g stroke="#5B8FD9" stroke-width="1.6" stroke-linecap="round"><line x1="9" y1="20" x2="8" y2="23"/><line x1="13" y1="20" x2="12" y2="23"/><line x1="17" y1="20" x2="16" y2="23"/></g>', snow: cloud('#C3CCD6') + '<g fill="#8FB8E8"><circle cx="9" cy="21.5" r="1.2"/><circle cx="13" cy="22.5" r="1.2"/><circle cx="17" cy="21.5" r="1.2"/></g>', storm: cloud('#9AA4B1') + '<path d="M12.5 18l-2.5 4h2.5l-1.5 3 4-5h-2.5l1.5-2z" fill="#F2BA49"/>', fog: '<g stroke="#AEB8C4" stroke-width="2" stroke-linecap="round"><line x1="4" y1="9" x2="20" y2="9"/><line x1="2" y1="13" x2="18" y2="13"/><line x1="6" y1="17" x2="22" y2="17"/></g>' };
  return `<svg viewBox="-1 -1 26 26" style="overflow:visible;width:100%;height:100%">${m[k] || m.sun}</svg>`;
}
function zpWxLine(s, reg, w) {
  const nm = starCall(s), r = reg.replace(/\(.*\)/, ''), k = zpKind(w.code), t = w.tc, A = p => callAs(nm, p), pick = a => a[(new Date().getDate() + nm.length) % a.length];
  if (k === 'snow') return pick([`오늘 ${r}은 눈이 와요. ${A('가')} 제설 안 하길 바라며…`, `${r}에 눈 소식! ${A('의')} 넉가래가 바빠지지 않기를`, `눈 오는 ${r}… ${A('는')} 따뜻한 생활관에 있길`]);
  if (k === 'rain' || k === 'storm') return pick([`${r}에 비가 와요. ${A('가')} 우산 꼭 챙겼으면`, `비 오는 ${r}, 오늘은 ${A('의')} 실내 일과를 기원해요`, `${r} 빗소리 들으며 ${A('도')} 푹 쉬었으면`]);
  if (t <= -10) return pick([`${r} 영하 ${-t}도… ${A('가')} 핫팩 꼭 챙겼길`, `${r}은 오늘 매서운 추위! ${A('의')} 내복 출동`]);
  if (t <= 0) return pick([`쌀쌀한 ${r}, ${A('가')} 감기 안 걸리길`, `${r}은 영하권이에요. 따뜻하게 입었겠지?`]);
  if (t >= 30) return pick([`${r} ${t}도 폭염! ${A('가')} 물 많이 마시길`, `더운 ${r}… ${A('의')} 그늘진 하루를 응원해요`]);
  if (k === 'fog') return `안개 낀 ${r}, ${A('가')} 오늘도 안전하게`;
  if (k === 'cloud') return pick([`흐린 ${r}이지만 ${A('의')} 하루는 맑기를`, `구름 많은 ${r}, ${A('도')} 무탈하게`]);
  return pick([`맑은 ${r}! ${A('가')} 웃는 하루였으면`, `${r}은 햇살 가득, ${A('의')} 기분도 맑음`]);
}
function zpWxStar() { const ids = myStars.map(r => r.id); const cur = (typeof stSel !== 'undefined' && ids.includes(stSel)) ? stSel : ids[0]; const order = [cur, ...ids.filter(x => x !== cur)]; return order.find(id => zpRegOf(id)) || null; }
async function zpWxHome() {
  const box = q('zp-wx-home'); if (!box || !zpFan()) return;
  if (!zpWxOn()) { box.innerHTML = ''; zpWxAnim(null); return; }
  if (!myStars.length) { box.innerHTML = ''; zpWxAnim(null); return; }
  const id = zpWxStar();
  if (!id) { box.innerHTML = `<button class="zp-wx" onclick="zpWxOpen()"><span class="ic">${zpWxIcon('cloud', 1)}</span><div class="min-w-0"><div class="text-[14px] font-extrabold">최애 부대 날씨</div><div class="text-[12px] text-[#8B95A1] mt-0.5">자대 지역을 정하면 매일 날씨를 알려드려요 ›</div></div></button>`; zpWxAnim(null); return; }
  const s = starK[id], reg = zpRegOf(id), w = await zpWx(reg); if (!w || !q('zp-wx-home')) return;
  const k = zpKind(w.code);
  box.innerHTML = `<button class="zp-wx" onclick="zpWxOpen()"><span class="ic">${zpWxIcon(k, w.day)}</span><div class="min-w-0 flex-1"><div class="flex items-baseline gap-2"><span class="t">${w.tc}°</span><span class="text-[13px] font-bold text-[#4E5968]">${esc(reg.replace(/\(.*\)/, ''))} · ${ZP_KN[k]}</span></div><div class="text-[12.5px] text-[#4E5968] mt-0.5 truncate">${esc(zpWxLine(s, reg, w))}</div></div></button>`;
  zpWxAnim(k);
}
/* 시간별 · 이번 주 날씨 */
function zpWeekHTML(w) {
  if (!w || !w.wk) return '';
  const DN = ['일', '월', '화', '수', '목', '금', '토'], all = w.wk.map(x => [x.lo, x.hi]).flat(), mn = Math.min(...all), mx = Math.max(...all), rg = Math.max(1, mx - mn);
  const hr = (w.hr || []).length ? `<div class="mt-4"><div class="text-[13px] font-extrabold mb-2">시간별</div><div class="flex gap-2 overflow-x-auto no-scrollbar pb-1">${w.hr.map((h, n) => `<div class="shrink-0 w-[54px] rounded-2xl bg-[#F5F6F8] py-2.5 flex flex-col items-center gap-1"><span class="text-[11px] font-bold text-[#8B95A1]">${n === 0 ? '지금' : (+h.t.slice(11, 13)) + '시'}</span><span style="width:26px;height:26px">${zpWxIcon(zpKind(h.code), +h.t.slice(11, 13) >= 6 && +h.t.slice(11, 13) < 19 ? 1 : 0)}</span><b class="text-[13px]">${h.tc}°</b>${h.pop ? `<span class="text-[10px] font-bold text-[#3D7BE0]">${h.pop}%</span>` : '<span class="text-[10px]">&nbsp;</span>'}</div>`).join('')}</div></div>` : '';
  return hr + `<div class="mt-4"><div class="text-[13px] font-extrabold mb-1">이번 주</div>${w.wk.map((x, n) => { const dt = new Date(x.d + 'T00:00:00+09:00'), k = zpKind(x.code), l = (x.lo - mn) / rg * 100, r = (x.hi - mn) / rg * 100;
    return `<div class="flex items-center gap-3 py-2.5 ${n ? 'border-t border-[#F2F3F5]' : ''}"><span class="w-12 text-[13px] font-bold">${n === 0 ? '오늘' : n === 1 ? '내일' : DN[dt.getDay()] + '요일'}</span><span style="width:24px;height:24px">${zpWxIcon(k, 1)}</span><span class="w-9 text-[11px] font-bold text-[#3D7BE0]">${x.pop ? x.pop + '%' : ''}</span><span class="w-8 text-right text-[13px] text-[#8B95A1] tabular-nums">${x.lo}°</span><span class="flex-1 h-1.5 rounded-full bg-[#EEF0F3] relative"><i style="position:absolute;top:0;bottom:0;left:${l}%;right:${100 - r}%;border-radius:99px;background:linear-gradient(90deg,#7FB6E8,#F2BA49)"></i></span><span class="w-8 text-[13px] font-bold tabular-nums">${x.hi}°</span></div>`; }).join('')}</div>`;
}
/* 군인 · 곰신: 자대 날씨 전체 화면 */
async function zpMilWxOpen() {
  const S = (typeof S_ === 'function') ? S_() : null; if (!S || !S.unit_lat) return;
  let m = q('zp-wxm');
  if (!m) { m = document.createElement('div'); m.id = 'zp-wxm'; m.className = 'fixed inset-0 hidden flex-col'; m.style.cssText = 'z-index:80;background:var(--bg-main)'; document.body.appendChild(m); }
  m.innerHTML = `<div class="flex items-center justify-between px-4 pb-2" style="padding-top:max(14px,env(safe-area-inset-top))"><button onclick="closeModal('zp-wxm')" class="w-10 h-10 rounded-full bg-white border border-[#E5E8EB] font-bold text-[18px]">‹</button><div class="font-extrabold text-[17px]">자대 날씨</div><span class="w-10"></span></div><div id="zp-wxm-b" class="flex-1 overflow-y-auto px-5" style="padding-bottom:max(24px,env(safe-area-inset-bottom))"><div class="zp-card text-center py-10 text-[13px] text-[#8B95A1]">날씨를 불러오는 중…</div></div>`;
  openM('zp-wxm');
  const w = await zpWx('unit_' + S.id, [S.unit_lat, S.unit_lng]), b = q('zp-wxm-b'); if (!b) return;
  if (!w) { b.innerHTML = '<div class="zp-card text-center py-10 text-[13px] text-[#8B95A1]">날씨를 불러오지 못했어요</div>'; return; }
  const k = zpKind(w.code), mine = S.id === me.id;
  b.innerHTML = `<div class="zp-card mt-2"><div class="text-[16px] font-extrabold">${esc(S.unit_name || '자대')}</div><div class="mt-3 flex items-center gap-3"><span style="width:56px;height:56px">${zpWxIcon(k, w.day)}</span><div><div class="flex items-baseline gap-2"><span class="text-[34px] font-black tracking-tight">${w.tc}°</span><span class="text-[14px] font-bold text-[#4E5968]">${ZP_KN[k]}</span></div><div class="text-[12px] text-[#8B95A1]">체감 ${w.fl}° · 최고 ${w.hi}° / 최저 ${w.lo}° · 강수 ${w.pop ?? 0}% · 바람 ${w.wind}km/h</div></div></div>
   <div class="mt-3 rounded-2xl bg-[#F5F6F8] px-4 py-3 text-[14px] font-bold leading-relaxed">${esc(zpMilLine(S, w, mine))}</div>${zpWeekHTML(w)}</div><p class="text-[11px] text-[#B0B8C1] text-center mt-3 mb-6">날씨 정보: Open-Meteo</p>`;
}
/* 최애 부대 날씨 — 홈 날씨 카드를 누르면 전체 화면으로 열려요 */
function zpWxOpen() {
  let m = q('zp-wxm');
  if (!m) { m = document.createElement('div'); m.id = 'zp-wxm'; m.className = 'fixed inset-0 hidden flex-col'; m.style.cssText = 'z-index:80;background:var(--bg-main)'; document.body.appendChild(m); }
  m.innerHTML = `<div class="flex items-center justify-between px-4 pb-2" style="padding-top:max(14px,env(safe-area-inset-top))"><button onclick="closeModal('zp-wxm')" class="w-10 h-10 rounded-full bg-white border border-[#E5E8EB] font-bold text-[18px]">‹</button><div class="font-extrabold text-[17px]">최애 부대 날씨</div><span class="w-10"></span></div><div id="zp-wxm-b" class="flex-1 overflow-y-auto px-5" style="padding-bottom:max(24px,env(safe-area-inset-bottom))"></div>`;
  openM('zp-wxm'); zpWxTab();
}
async function zpWxTab() {
  const el = q('zp-wxm-b') || q('tab-weather'); if (!el) return;
  if (!myStars.length) { el.innerHTML = `<div class="zp-card text-center py-10 mt-2"><div class="text-[16px] font-extrabold">MY스타를 먼저 등록해주세요</div><button onclick="starFlow()" class="mt-4 px-5 h-11 rounded-full text-[13px] font-extrabold text-white" style="background:#191F28">MY스타 등록하기</button></div>`; return; }
  const regs = Object.keys(ZP_REG);
  el.innerHTML = `<div class="px-1 mt-2 mb-3"><p class="text-[12px] text-[#8B95A1] mt-1">최애의 자대 지역을 고르면 홈에 날씨와 한마디를 띄워줘요. 정확한 부대 위치는 공개되지 않으니 지역만 골라주세요.</p></div>` +
    myStars.map(r => { const s = starK[r.id]; if (!s) return ''; const reg = zpRegOf(r.id); return `<div class="zp-card mb-3" id="zp-wxc-${r.id}"><div class="flex items-center justify-between gap-3"><div class="text-[16px] font-extrabold">${esc(s.n)}</div><select onchange="zpSetReg('${r.id}',this.value)" class="h-9 rounded-xl bg-[#F5F6F8] px-3 text-[13px] font-bold outline-none"><option value="">지역 선택</option>${regs.map(x => `<option ${x === reg ? 'selected' : ''}>${x}</option>`).join('')}</select></div><div class="zp-wxb mt-3 text-[13px] text-[#8B95A1]">${reg ? '날씨를 불러오는 중…' : '자대 지역을 골라주세요'}</div></div>`; }).join('');
  for (const r of myStars) {
    const reg = zpRegOf(r.id), s = starK[r.id]; if (!reg || !s) continue; const w = await zpWx(reg), b = document.querySelector('#zp-wxc-' + r.id + ' .zp-wxb'); if (!b) continue;
    if (!w) { b.textContent = '날씨를 불러오지 못했어요'; continue; }
    const k = zpKind(w.code), tk = zpKind(w.tm.code);
    b.outerHTML = `<div class="mt-3 flex items-center gap-3"><span style="width:56px;height:56px">${zpWxIcon(k, w.day)}</span><div><div class="flex items-baseline gap-2"><span class="text-[34px] font-black tracking-tight">${w.tc}°</span><span class="text-[14px] font-bold text-[#4E5968]">${ZP_KN[k]}</span></div><div class="text-[12px] text-[#8B95A1]">체감 ${w.fl}° · 최고 ${w.hi}° / 최저 ${w.lo}° · 강수 ${w.pop ?? 0}% · 바람 ${w.wind}km/h</div></div></div>
     <div class="mt-3 rounded-2xl bg-[#F5F6F8] px-4 py-3 text-[14px] font-bold leading-relaxed">${esc(zpWxLine(s, reg, w))}</div>
     ${zpWeekHTML(w)}`;
  }
  const cr = document.createElement('p'); cr.className = 'text-[11px] text-[#B0B8C1] text-center mt-2 mb-6'; cr.textContent = '날씨 정보: Open-Meteo'; el.appendChild(cr);
}

/* 홈 날씨 애니메이션 — 프로필 카드 위에는 그리지 않아요 */
let zpAn = { k: null, raf: 0, parts: [], cap: [], flash: 0 };
function zpWxAnim(k) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) k = null;
  const onHome = typeof curTab === 'undefined' || curTab === 'home';
  if (!k || !onHome || !zpWxOn()) { cancelAnimationFrame(zpAn.raf); zpAn.raf = 0; const c = q('zp-wxc'); if (c) c.remove(); zpAn.k = null; return; }
  let cv = q('zp-wxc'); if (!cv) { cv = document.createElement('canvas'); cv.id = 'zp-wxc'; document.body.appendChild(cv); }
  if (zpAn.k !== k) { zpAn.k = k; zpAn.parts = []; zpAn.cap = []; }
  if (!zpAn.raf) zpAn.raf = requestAnimationFrame(zpWxFrame);
}
/* 홈 화면의 카드 · 버튼 같은 '창' 목록 (0.4초마다 다시 찾아요) — 날씨 애니메이션은 이 위에 그리지 않아요 */
let zpCardEls = [], zpCardT = 0;
function zpCardRects(H) {
  const now = performance.now();
  if (now - zpCardT > 400) {
    zpCardT = now; zpCardEls = [];
    const root = q('tab-home'); if (root) {
      const seen = new Set();
      root.querySelectorAll('*').forEach(el => {
        if (el.offsetWidth < 60 || el.offsetHeight < 28) return;
        for (let p = el.parentElement; p && p !== root; p = p.parentElement) if (seen.has(p)) return;
        const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') return;
        const bg = cs.backgroundColor, m = bg.match(/rgba?\(([^)]+)\)/), a = m ? (m[1].split(',')[3] === undefined ? 1 : parseFloat(m[1].split(',')[3])) : 0;
        /* 둥근 카드 · 버튼만 (배경색만 있는 넓은 틀은 빼요 → 카드 옆에 흰 사각형이 생기던 원인) */
        const rad = parseFloat(cs.borderTopLeftRadius) || 0;
        if ((a > 0.3 || (cs.backgroundImage && cs.backgroundImage !== 'none') || el.classList.contains('cw')) && (rad >= 8 || el.classList.contains('cw'))) { el._zr = Math.min(rad, el.offsetHeight / 2, el.offsetWidth / 2); seen.add(el); zpCardEls.push(el); }
      });
    }
  }
  const out = [];
  zpCardEls.forEach(el => { const r = el.getBoundingClientRect(); if (r.width && r.bottom > 0 && r.top < H && r.right > 0 && r.left < innerWidth) out.push({ left: r.left, top: r.top, width: r.width, height: r.height, rad: el._zr || 0 }); });
  return out;
}
function zpWxFrame() {
  const cv = q('zp-wxc'); if (!cv || !zpAn.k) { zpAn.raf = 0; return; }
  zpAn.raf = requestAnimationFrame(zpWxFrame); if (document.hidden) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight;
  if (cv.width !== W * dpr || cv.height !== H * dpr) { cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; zpAn.cap = []; }
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  let R = null; const ex = zpCardRects(H);
  if (zpFan()) { const sh = q('star-home'); const cs = sh && !sh.classList.contains('hidden') ? [...sh.querySelectorAll('.stk')] : []; cs.forEach(c => { const r = c.getBoundingClientRect(); if (r.width && r.right > 0 && r.left < W && r.bottom > 0 && r.top < H) ex.push(r); }); R = cs.find(c => { const r = c.getBoundingClientRect(); return r.right > 20 && r.left < W - 20; }) || null; }
  else { const cs = [...document.querySelectorAll('#profile-container .pg:not(.hidden) .pcard')]; R = cs.find(c => { const r = c.getBoundingClientRect(); return r.right > 20 && r.left < innerWidth - 20; }) || null; }
  const rc = R ? R.getBoundingClientRect() : null; if (rc && !zpFan()) ex.push(rc);
  /* 홈 아래 포토카드 · 오늘의 질문 카드 위에도 그리지 않아요 */
  [document.querySelector('#zp-pc-home .cw'), document.querySelector('#zp-pc-home .zp-pc-add'), document.querySelector('#zp-q-home .stk'), document.querySelector('#zp-q-home .zp-pc-add'), document.querySelector('#zp-wx-home .zp-wx'), document.querySelector('#zp-mil-wx .zp-wx')].forEach(el => { if (el) { const r = el.getBoundingClientRect(); if (r.bottom > 0 && r.top < H) ex.push(r); } });
  const k = zpAn.k, P = zpAn.parts, want = k === 'snow' ? 70 : k === 'sun' ? 22 : (k === 'cloud' || k === 'fog') ? 7 : 90;
  while (P.length < want) P.push(k === 'snow' ? { x: Math.random() * W, y: -Math.random() * H, r: 1.2 + Math.random() * 2.6, v: .5 + Math.random() * 1.1, w: Math.random() * 6.28 }
    : k === 'sun' ? { x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 2.2, v: .15 + Math.random() * .35, w: Math.random() * 6.28 }
    : (k === 'cloud' || k === 'fog') ? { x: Math.random() * W, y: (k === 'fog' ? .25 + Math.random() * .6 : Math.random() * .3) * H, rw: 90 + Math.random() * 120, rh: 26 + Math.random() * 26, v: .12 + Math.random() * .25 }
    : { x: Math.random() * W * 1.2, y: -Math.random() * H, l: 10 + Math.random() * 14, v: 9 + Math.random() * 7 });
  g.save();

  if (k === 'snow') {
    g.fillStyle = 'rgba(255,255,255,.98)'; g.shadowColor = 'rgba(80,100,135,.75)'; g.shadowBlur = 5;
    for (const p of P) {
      p.y += p.v; p.w += .02; p.x += Math.sin(p.w) * .5;
      if (rc && p.x > rc.left && p.x < rc.right && p.y >= rc.top - 2 && p.y < rc.top + 6) { const i = Math.floor((p.x - rc.left) / 4); zpAn.cap[i] = Math.min(9, (zpAn.cap[i] || 0) + p.r * .35); p.y = -10; p.x = Math.random() * W; continue; }
      if (p.y > H) { p.y = -10; p.x = Math.random() * W; }
      g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.283); g.fill();
    }
  } else if (k === 'sun') {
    for (const p of P) { p.y -= p.v; p.w += .03; p.x += Math.sin(p.w) * .3; if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; } const a = .25 + Math.sin(p.w * 2) * .2; g.fillStyle = `rgba(242,186,73,${a})`; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.283); g.fill(); }
  } else if (k === 'cloud' || k === 'fog') {
    for (const p of P) { p.x += p.v; if (p.x - p.rw > W) p.x = -p.rw; /* 가장자리까지 부드럽게 사라지게 (예전엔 타원 끝이 잘려서 선처럼 보였어요) */ g.save(); g.translate(p.x, p.y); g.scale(1, p.rh / p.rw); const gr = g.createRadialGradient(0, 0, 0, 0, 0, p.rw); gr.addColorStop(0, k === 'fog' ? 'rgba(200,208,218,.18)' : 'rgba(190,200,212,.14)'); gr.addColorStop(.6, k === 'fog' ? 'rgba(200,208,218,.08)' : 'rgba(190,200,212,.06)'); gr.addColorStop(1, 'rgba(190,200,212,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, p.rw, 0, 6.283); g.fill(); g.restore(); }
  } else {
    g.strokeStyle = 'rgba(110,140,180,.38)'; g.lineWidth = 1.2; g.lineCap = 'round'; g.beginPath();
    for (const p of P) { p.y += p.v; p.x -= p.v * .18; if (p.y > H || p.x < -20) { p.y = -20; p.x = Math.random() * W * 1.2; } g.moveTo(p.x, p.y); g.lineTo(p.x + p.l * .18, p.y - p.l); }
    g.stroke();
    if (k === 'storm') { if (Math.random() < .004) zpAn.flash = 1; if (zpAn.flash > 0) { g.fillStyle = `rgba(255,255,255,${zpAn.flash * .35})`; g.fillRect(0, 0, W, H); zpAn.flash -= .06; } }
  }
  g.restore();
  /* 카드 · 창 위에 그려진 건 지워요 (겹치는 카드가 있어도 확실하게) */
  /* 카드 모양 그대로(둥근 모서리) 지워요 → 사각형 자국이 안 남아요 */
  g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
  ex.forEach(r => { g.beginPath(); if (g.roundRect) g.roundRect(r.left - 1, r.top - 1, r.width + 2, r.height + 2, r.rad + 1); else g.rect(r.left, r.top, r.width, r.height); g.fill(); });
  g.restore();
  if (k === 'snow' && rc) {   // 프로필 카드 윗면에 쌓이는 눈 (카드 밖, 위쪽에만)
    g.fillStyle = '#fff'; g.shadowColor = 'rgba(120,140,170,.35)'; g.shadowBlur = 4; g.beginPath(); g.moveTo(rc.left + 14, rc.top);
    const n = Math.ceil(rc.width / 4);
    /* 카메라 · 선물 상자가 서 있는 자리에는 눈을 안 쌓아요 (눈이 덮어서 잘린 것처럼 보였어요) */
    const spot = ['mem-anchor', 'gift-anchor'].map(id => { const a = q(id), b = a && a.firstElementChild; if (!b || b.classList.contains('off')) return null; const l = a.getBoundingClientRect().left + b.offsetLeft; const e = l + b.offsetWidth + 1; return [l - 1, e > rc.right - 44 ? rc.right : e]; }).filter(Boolean);
    for (let i = 0; i <= n; i++) { const x = rc.left + i * 4, c = spot.reduce((v, s) => v * Math.max(0, Math.min(1, Math.max(s[0] - x, x - s[1]) / 12)), zpAn.cap[i] || 0); if (x < rc.left + 14 || x > rc.right - 14) continue; g.lineTo(x, rc.top - c); }
    g.lineTo(rc.right - 14, rc.top); g.closePath(); g.fill(); g.shadowBlur = 0;
  }
}

/* ---------- 떡밥 자판기 ---------- */
const ZP_COMFORT = ['오늘도 잘 버텼어. 기다림도 실력이야', '전역 날, 제일 먼저 웃는 사람은 우리야', '보고 싶은 만큼 하루가 지나가고 있어', '오늘 하루도 무사히, 그거면 충분해', '기다리는 너도, 버티는 그도 멋져', '달력 한 칸이 또 지워졌어. 잘하고 있어', '지금 이 마음이 전역 날 가장 큰 선물이 될 거야', '힘든 날엔 예전 무대 하나 보고 자자', '천천히 가도 결국 그날은 와', '오늘의 응원이 내일의 웃음이 될 거야'];
const zpDrop = { sid: null, cache: {}, fan: {}, busy: false };
function zpDropStar() { const ids = myStars.map(r => r.id); if (!zpDrop.sid || !ids.includes(zpDrop.sid)) zpDrop.sid = ids.includes(stSel) ? stSel : ids[0]; return starK[zpDrop.sid] || null; }
async function zpDropLoad(s) {
  if (!zpDrop.cache[s.id]) {
    let d = null; try { const c = JSON.parse(localStorage.getItem('zt_drop:' + s.id) || 'null'); if (c && Date.now() - c.t < 6 * 3600e3) d = c.d; } catch (e) { }
    if (!d) { try { const { data } = await sb.functions.invoke('naver-search', { body: { kind: 'drops', sid: s.id, name: s.n, group: s.g || '' } }); if (data && !data.error) { d = data; try { localStorage.setItem('zt_drop:' + s.id, JSON.stringify({ t: Date.now(), d })); } catch (e) { } } } catch (e) { } }
    zpDrop.cache[s.id] = d || { stages: [], comforts: [], news: [] };
  }
  try { const { data } = await sb.from('star_drops').select('id,user_id,kind,body,url,created_at').eq('star_id', s.id).order('created_at', { ascending: false }).limit(60); zpDrop.fan[s.id] = data || []; } catch (e) { zpDrop.fan[s.id] = zpDrop.fan[s.id] || []; }
}
const ZP_BALLS = ['#F2878F', '#F2BA49', '#7CC6A4', '#7FA8E8', '#C79BE8', '#F6D3DC', '#E7C77A', '#9FD3E8'];
async function zpDrops() {
  const el = q('tab-drops'); if (!el) return; const s = zpDropStar();
  if (!s) { el.innerHTML = `<div class="zp-card text-center py-10 mt-2"><div class="text-[16px] font-extrabold">MY스타를 먼저 등록해주세요</div><button onclick="starFlow()" class="mt-4 px-5 h-11 rounded-full text-[13px] font-extrabold text-white" style="background:#191F28">MY스타 등록하기</button></div>`; return; }
  const balls = Array.from({ length: 11 }, (_, i) => { const a = i * 2.4, r = 18 + (i % 4) * 14; return `<i class="ball" style="left:${79 + Math.cos(a) * r}px;top:${92 + Math.sin(a) * r * .8 + (i % 3) * 10}px;background:${ZP_BALLS[i % ZP_BALLS.length]}"></i>`; }).join('');
  el.innerHTML = `${myStars.length > 1 ? `<div class="zp-chips mt-2 mb-1">${myStars.map(r => { const t = starK[r.id]; return t ? `<button class="${r.id === s.id ? 'on' : ''}" onclick="zpDrop.sid='${r.id}';zpDrops()">${esc(t.n)}</button>` : ''; }).join('')}</div>` : ''}
   <div class="text-center mt-3"><span class="zp-lb">오늘의 떡밥 자판기</span><h2 class="text-[20px] font-extrabold mt-3">${esc(callAs(starCall(s), '의'))} 떡밥 한 알 뽑기</h2><p class="text-[12px] text-[#8B95A1] mt-1">레전드 무대 · 팬들이 모은 어록 · 오늘의 위로 · 최신 소식</p></div>
   <div class="zp-gm" id="zp-gm"><div class="dome"><div class="balls">${balls}</div></div><div class="body"><div class="lbl">ZZAMTIGER</div><div class="slot"><i class="drop" id="zp-gm-drop"></i></div><div class="knob"></div></div></div>
   <button class="zp-pull" id="zp-pull" onclick="zpPull()">뽑기</button>
   <div class="zp-card mt-6"><div class="flex items-center justify-between"><h3 class="text-[16px] font-bold">팬들이 모은 떡밥</h3><button onclick="zpDropForm()" class="text-[12px] font-bold px-3 py-1.5 rounded-full bg-[#191F28] text-white">+ 등록하기</button></div><p class="text-[11px] text-[#8B95A1] mt-1">어록은 팬이 직접 등록한 내용이에요. 출처 링크를 함께 남겨주세요.</p><div id="zp-drop-list" class="mt-2 text-[13px] text-[#8B95A1]">불러오는 중…</div></div><div class="h-4"></div>`;
  await zpDropLoad(s); zpDropList(s);
}
function zpDropList(s) {
  const L = zpDrop.fan[s.id] || [], el = q('zp-drop-list'); if (!el) return;
  const KN = { quote: '어록', stage: '무대', comfort: '위로' };
  el.innerHTML = L.length ? L.slice(0, 30).map(d => `<div class="zp-drop-row"><span class="text-[10px] font-extrabold px-2 py-1 rounded-full bg-[#F2F3F5] text-[#4E5968] flex-shrink-0">${KN[d.kind] || ''}</span><div class="flex-1 min-w-0"><div class="text-[14px] text-[#191F28] break-words">${esc(d.body)}</div>${d.url ? `<a href="${safeUrl(d.url)}" target="_blank" rel="noopener" class="text-[12px] font-bold text-[var(--mil-green)]">링크 열기 ›</a>` : ''}</div>${d.user_id === me.id || me.is_admin ? `<button onclick="zpDropDel(${d.id})" class="text-[11px] text-[#B0B8C1] flex-shrink-0">삭제</button>` : ''}</div>`).join('') : '<div class="py-4 text-center">아직 등록된 떡밥이 없어요. 첫 떡밥을 남겨주세요!</div>';
}
async function zpDropDel(id) { if (!(await zConfirm('이 떡밥을 삭제할까요?', { ok: '삭제', danger: true }))) return; await sb.rpc('drop_delete', { did: id }); const s = zpDropStar(); await zpDropLoad(s); zpDropList(s); }
function zpDropForm() {
  const s = zpDropStar(); if (!s) return;
  const ov = document.createElement('div'); ov.className = 'zp-ov'; ov.style.alignItems = 'stretch'; ov.onclick = e => { if (e.target === ov) ov.remove(); };
  ov.innerHTML = `<div class="bg-white text-[#191F28] rounded-3xl p-5 text-left w-full max-w-[380px] mx-auto"><div class="text-[17px] font-extrabold">${esc(s.n)} 떡밥 등록</div><p class="text-[12px] text-[#8B95A1] mt-1">다른 팬들이 자판기에서 뽑을 수 있어요. 하루 10개까지.</p>
   <div class="zp-chips mt-4" id="zp-df-k"><button class="on" data-k="quote">어록</button><button data-k="stage">무대 추천</button><button data-k="comfort">위로 한마디</button></div>
   <textarea id="zp-df-b" maxlength="200" rows="3" class="w-full mt-3 bg-[#F5F6F8] rounded-2xl p-3 text-[14px] outline-none resize-none" placeholder="예) 2019 MAMA 무대 다시 보기"></textarea>
   <input id="zp-df-u" maxlength="290" class="w-full mt-2 bg-[#F5F6F8] rounded-2xl p-3 text-[13px] outline-none" placeholder="출처 링크 (유튜브·네이버·위버스 등, 선택)">
   <button id="zp-df-ok" class="w-full mt-4 h-12 rounded-2xl bg-[#191F28] text-white font-bold text-[14px]">등록하기</button><button class="w-full mt-1 h-10 text-[13px] text-[#8B95A1]" onclick="this.closest('.zp-ov').remove()">취소</button></div>`;
  document.body.appendChild(ov);
  let kind = 'quote'; ov.querySelectorAll('#zp-df-k button').forEach(b => b.onclick = () => { kind = b.dataset.k; ov.querySelectorAll('#zp-df-k button').forEach(x => x.classList.toggle('on', x === b)); });
  ov.querySelector('#zp-df-ok').onclick = async () => {
    const body = ov.querySelector('#zp-df-b').value.replace(/[<>]/g, '').trim(), url = ov.querySelector('#zp-df-u').value.trim();
    if (body.length < 2) return zpToast('내용을 적어주세요');
    if (url && !/^https:\/\/([a-z0-9-]+\.)*(youtube\.com|youtu\.be|naver\.com|naver\.me|weverse\.io|instagram\.com|x\.com|twitter\.com|tiktok\.com)\//i.test(url)) return zpToast('유튜브·네이버·위버스·인스타·X·틱톡 링크만 넣을 수 있어요');
    const { error } = await sb.rpc('drop_add', { sid: s.id, k: kind, txt: body, link: url || null });
    if (error) return zpToast(/many/.test(error.message) ? '오늘은 10개까지 등록할 수 있어요' : '등록하지 못했어요');
    ov.remove(); zpToast('떡밥을 등록했어요!'); await zpDropLoad(s); zpDropList(s);
  };
}
function zpPickDrop(s) {
  const d = zpDrop.cache[s.id] || {}, fan = zpDrop.fan[s.id] || [], nm = starCall(s), pool = [];
  fan.forEach(x => pool.push({ w: 3, k: x.kind === 'quote' ? '팬이 모은 레전드 어록' : x.kind === 'stage' ? '팬 추천 무대' : '팬이 남긴 위로', t: x.body, u: x.url, by: 1 }));
  (d.stages || []).forEach(x => pool.push({ w: 3, k: '다시 보는 레전드 무대', t: x.t, u: x.u }));
  (d.news || []).forEach(x => pool.push({ w: 2, k: '따끈한 소식', t: x.t, u: x.u }));
  (d.comforts || []).concat(ZP_COMFORT).forEach(x => pool.push({ w: 1, k: '오늘의 위로', t: x }));
  pool.push({ w: 1, k: '다시 보는 레전드 무대', t: `${nm} 무대 모음 보러 가기`, u: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(((s.g && !/배우|솔로|트로트|·/.test(s.g)) ? s.g + ' ' : '') + s.n + ' 무대') });
  let sum = pool.reduce((a, b) => a + b.w, 0), r = Math.random() * sum; for (const p of pool) { r -= p.w; if (r <= 0) return p; } return pool[0];
}
async function zpPull() {
  const s = zpDropStar(); if (!s || zpDrop.busy) return; zpDrop.busy = true; const btn = q('zp-pull'); btn.disabled = true;
  if (!zpDrop.cache[s.id]) await zpDropLoad(s);
  const gm = q('zp-gm'), drop = q('zp-gm-drop'), col = ZP_BALLS[Math.floor(Math.random() * ZP_BALLS.length)]; drop.style.background = col; drop.style.boxShadow = 'inset -4px -5px 0 rgba(0,0,0,.12),inset 3px 4px 0 rgba(255,255,255,.35)';
  gm.classList.remove('spin', 'out'); void gm.offsetWidth; gm.classList.add('spin');
  setTimeout(() => gm.classList.add('out'), 1250);
  setTimeout(() => { zpFortune(zpPickDrop(s)); gm.classList.remove('spin', 'out'); zpDrop.busy = false; btn.disabled = false; }, 2100);
}
function zpFortune(p) {
  const half = (flip) => `<svg viewBox="0 0 100 100"><path d="${flip ? 'M8 70C8 30 40 10 70 14c16 2 26 16 22 30-2 6-10 10-18 8 8 10 6 22-6 26C50 84 8 92 8 70z' : 'M92 70C92 30 60 10 30 14 14 16 4 30 8 44c2 6 10 10 18 8-8 10-6 22 6 26 18 6 60 14 60-8z'}" fill="#E9B866" stroke="#C98F3A" stroke-width="3"/><path d="${flip ? 'M30 40c10-8 26-10 38-4' : 'M70 40c-10-8-26-10-38-4'}" stroke="#F6D79B" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`;
  const ov = document.createElement('div'); ov.className = 'zp-fc';
  ov.innerHTML = `<div class="cookie wob"><div class="half l">${half(1)}</div><div class="half r">${half(0)}</div><div class="slip"></div></div>
   <div class="res"><span class="zp-lb">${esc(p.k)}</span><div class="text-[19px] font-extrabold leading-snug mt-3 break-keep">${esc(p.t)}</div>${p.by ? '<div class="text-[11px] text-[#8B95A1] mt-2">팬이 직접 등록한 내용이에요</div>' : ''}
   ${p.u ? `<a href="${safeUrl(p.u)}" target="_blank" rel="noopener" class="mt-4 flex items-center justify-center gap-2 h-12 rounded-2xl text-white font-bold text-[14px]" style="background:${/youtube|youtu\.be/.test(p.u) ? '#E5372F' : '#191F28'}">${/youtube|youtu\.be/.test(p.u) ? '<svg width="18" height="18" viewBox="0 0 24 24"><path fill="#fff" d="M23 7.2s-.2-1.6-.9-2.3c-.9-.9-1.9-.9-2.3-1C16.6 3.6 12 3.6 12 3.6s-4.6 0-7.8.3c-.4.1-1.4.1-2.3 1C1.2 5.6 1 7.2 1 7.2S.8 9.1.8 11v1.8c0 1.9.2 3.8.2 3.8s.2 1.6.9 2.3c.9.9 2 .9 2.6 1 1.8.2 7.5.3 7.5.3s4.6 0 7.8-.3c.4-.1 1.4-.1 2.3-1 .7-.7.9-2.3.9-2.3s.2-1.9.2-3.8V11c0-1.9-.2-3.8-.2-3.8zM9.7 15.1V8.6l6.2 3.3-6.2 3.2z"/></svg>유튜브에서 보기' : '바로 보러 가기 ›'}</a>` : ''}
   <div class="grid grid-cols-2 gap-2 mt-3"><button class="h-11 rounded-2xl bg-[#F2F3F5] text-[13px] font-bold" onclick="this.closest('.zp-fc').remove()">닫기</button><button class="h-11 rounded-2xl bg-[#191F28] text-white text-[13px] font-bold" onclick="this.closest('.zp-fc').remove();zpPull()">한 번 더</button></div></div>`;
  document.body.appendChild(ov);
  setTimeout(() => { ov.querySelector('.cookie').classList.remove('wob'); ov.querySelector('.cookie').classList.add('crack'); }, 1150);
  setTimeout(() => { ov.querySelector('.res').classList.add('on'); const r = ov.querySelector('.res').getBoundingClientRect(); for (let i = 0; i < 18; i++) { const sp = document.createElement('i'); sp.className = 'zp-sp'; const a = Math.random() * 6.28, R = 60 + Math.random() * 110; sp.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + 30}px;--x:${Math.cos(a) * R}px;--y:${Math.sin(a) * R}px;animation-delay:${Math.random() * .25}s`; document.body.appendChild(sp); setTimeout(() => sp.remove(), 1400); } }, 1550);
}

/* 탭이 바뀔 때 */
function zpTab(t) {
  if (t === 'drops') zpDrops(); if (t === 'shop') zpShopTab(); if (t === 'weather') zpWxTab();
  if (t === 'home') { if (zpFan()) zpWxHome(); else zpMilWx(); } else zpWxAnim(null);
}

/* ================= 무궁화 충전 (토스페이먼츠) =================
   가격 · 결제 승인 · 지급은 전부 서버(pay 함수)에서 해요. 앱은 고르고 결제창만 열어요. */
(function () {
  const st = document.createElement('style');
  st.textContent = `.zp-chg-btn{height:32px;padding:0 14px;border-radius:999px;background:#fff;color:#191F28;font-size:13px;font-weight:800}
.zp-chg{position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center;animation:zpFade .2s}
.zp-chg .sh{width:100%;max-width:480px;background:#fff;border-radius:22px 22px 0 0;padding:22px 20px max(22px,env(safe-area-inset-bottom));max-height:88vh;max-height:88dvh;overflow-y:auto;animation:zpUp .25s cubic-bezier(.2,.9,.3,1)}
@keyframes zpUp{from{transform:translateY(40px);opacity:.4}to{transform:none;opacity:1}}@keyframes zpFade{from{opacity:0}to{opacity:1}}
.zp-pk{width:100%;display:flex;align-items:center;gap:12px;padding:15px 16px;border-radius:16px;border:1.5px solid #E5E8EB;margin-top:10px;text-align:left;background:#fff}
.zp-pk.on{border-color:#191F28;background:#F9FAFB}.zp-pk .q{font-size:17px;font-weight:900}.zp-pk .a{margin-left:auto;font-size:16px;font-weight:800}
.zp-pk .tg{font-size:11px;font-weight:800;color:#F04452;background:#FFF0F1;border-radius:6px;padding:2px 6px;margin-left:6px}
.zp-paybtn{width:100%;height:54px;border-radius:16px;background:#3182F6;color:#fff;font-size:16px;font-weight:800;margin-top:16px}.zp-paybtn:disabled{opacity:.5}
.zp-testbd{display:inline-block;font-size:11px;font-weight:800;color:#B25E00;background:#FFF4E0;border-radius:6px;padding:3px 7px}`;
  document.head.appendChild(st);
})();
const zpPay = { pkgs: null, sel: 'p500', test: true, ready: true };
async function zpPayCall(body) {
  const r = await sb.functions.invoke('pay', { body });
  if (r.error) { let m = ''; try { m = (await r.error.context.json()).msg; } catch (e) { } return { ok: false, msg: m || '결제 서버에 연결하지 못했어요 (pay 함수 배포 확인)' }; }
  return r.data || { ok: false };
}
async function zpCharge() {
  let ov = q('zp-chg'); if (ov) ov.remove();
  ov = document.createElement('div'); ov.id = 'zp-chg'; ov.className = 'zp-chg'; ov.onclick = e => { if (e.target === ov) ov.remove(); };
  ov.innerHTML = `<div class="sh"><div class="text-center text-[#8B95A1] text-[13px] py-10">불러오는 중…</div></div>`; document.body.appendChild(ov);
  if (!zpPay.pkgs) { const r = await zpPayCall({ action: 'products' }); if (r.ok) { zpPay.pkgs = r.pkgs; zpPay.test = r.test; zpPay.ready = r.ready; } }
  zpChargePaint();
}
function zpChargePaint(hist) {
  const ov = q('zp-chg'); if (!ov) return; const P = zpPay.pkgs || [];
  if (!P.some(p => p.id === zpPay.sel) && P.length) zpPay.sel = P[Math.min(1, P.length - 1)].id;
  const sel = P.find(p => p.id === zpPay.sel);
  ov.querySelector('.sh').innerHTML = `<div class="flex items-center justify-between"><div class="text-[20px] font-black">무궁화 충전</div><button onclick="q('zp-chg').remove()" class="text-[22px] text-[#B0B8C1] w-8 h-8" aria-label="닫기">×</button></div>
   <div class="flex items-center gap-2 mt-1 text-[13px] text-[#4E5968]">${zpMug()} 지금 <b class="tabular-nums">${zpFmt(zp.bal)}</b>개 ${zpPay.test ? '<span class="zp-testbd">테스트 결제 · 실제 돈이 나가지 않아요</span>' : ''}</div>
   ${!P.length ? '<div class="text-center text-[13px] text-[#8B95A1] py-8">충전 상품을 불러오지 못했어요.<br>pay 함수가 배포됐는지 확인해 주세요.</div>' : P.map(p => `<button class="zp-pk ${p.id === zpPay.sel ? 'on' : ''}" onclick="zpPay.sel='${p.id}';zpChargePaint()">${zpMug()}<span class="q tabular-nums">${zpFmt(p.qty)}개</span>${p.tag ? `<span class="tg">${esc(p.tag)}</span>` : ''}<span class="a tabular-nums">${zpFmt(p.amount)}원</span></button>`).join('')}
   ${!zpPay.ready ? '<p class="text-[12px] text-[#F04452] mt-3">결제 키가 아직 등록되지 않았어요 (Supabase Secrets 의 TOSS_CLIENT_KEY · TOSS_SECRET_KEY)</p>' : ''}
   <button class="zp-paybtn" ${sel && zpPay.ready ? '' : 'disabled'} onclick="zpBuyCoin()">${sel ? `${zpFmt(sel.amount)}원 결제하기` : '결제하기'}</button>
   <p class="text-[11.5px] text-[#8B95A1] mt-3 leading-relaxed">· 무궁화는 짬타이거 안에서만 쓸 수 있고 현금으로 바꾸거나 다른 사람에게 보낼 수 없어요.<br>· 결제 후 7일 이내, 쓰지 않은 무궁화는 환불을 요청할 수 있어요 (<a href="#" onclick="q('zp-chg').remove();askOpen('refund');return false" style="text-decoration:underline">설정 › 문의하기</a>).<br>· 미성년자는 보호자 동의를 받고 결제해 주세요. 동의 없이 결제하면 본인이나 보호자가 취소할 수 있어요.<br>· 결제하면 <a href="terms.html#pay" target="_blank" rel="noopener" style="text-decoration:underline">결제 · 환불 약관</a>에 동의한 것으로 봐요.</p>
   <button class="text-[12.5px] font-bold text-[#4E5968] mt-3" onclick="zpChargeHist()">충전 내역 보기 ›</button><div id="zp-chg-h">${hist || ''}</div></div>`;
}
async function zpChargeHist() {
  const { data, error } = await sb.rpc('my_coin_orders'); const L = data || [];
  const S = { done: '완료', fail: '실패', cancel: '환불됨' };
  const h = error ? '<p class="text-[12px] text-[#8B95A1] mt-2">내역을 불러오지 못했어요</p>' : !L.length ? '<p class="text-[12px] text-[#8B95A1] mt-2">아직 충전 내역이 없어요</p>' :
    L.map(o => `<div class="flex items-center justify-between py-2.5 border-b border-[#F2F4F6] text-[13px]"><div><b>무궁화 ${zpFmt(o.qty)}개</b>${o.test ? ' <span class="zp-testbd">테스트</span>' : ''}<div class="text-[11.5px] text-[#8B95A1]">${new Date(o.created_at).toLocaleString('ko-KR', { dateStyle: 'short', timeStyle: 'short' })}${o.method ? ' · ' + esc(o.method) : ''}</div></div><div class="text-right"><div class="font-bold tabular-nums">${zpFmt(o.amount)}원</div><div class="text-[11.5px] ${o.status === 'done' ? 'text-[#3182F6]' : 'text-[#8B95A1]'}">${S[o.status] || o.status}</div></div></div>`).join('');
  const b = q('zp-chg-h'); if (b) b.innerHTML = h;
}
function zpTossSDK() {
  if (window.TossPayments) return Promise.resolve();
  return new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'https://js.tosspayments.com/v2/standard'; sc.onload = ok; sc.onerror = () => no(new Error('결제창을 불러오지 못했어요')); document.head.appendChild(sc); });
}
async function zpBuyCoin() {
  const btn = document.querySelector('#zp-chg .zp-paybtn'); if (btn) { btn.disabled = true; btn.textContent = '결제창 여는 중…'; }
  try {
    const r = await zpPayCall({ action: 'ready', pkg: zpPay.sel }); if (!r.ok) throw new Error(r.msg || '주문을 만들지 못했어요');
    await zpTossSDK();
    const base = location.origin + location.pathname;
    const payment = window.TossPayments(r.clientKey).payment({ customerKey: r.customerKey });
    await payment.requestPayment({ method: 'CARD', amount: { currency: 'KRW', value: r.amount }, orderId: r.orderId, orderName: r.orderName,
      successUrl: base + '?pay=ok', failUrl: base + '?pay=fail', customerName: (me && me.nickname) || undefined, card: { flowMode: 'DEFAULT', useEscrow: false } });
  } catch (e) {
    // 결제창에서 그냥 닫은 경우는 조용히
    if (!/USER_CANCEL|취소/.test(String(e && (e.code || e.message)))) showAlert('결제를 시작하지 못했어요', esc(String((e && e.message) || e)));
    if (btn) { btn.disabled = false; zpChargePaint(); }
  }
}
/* 결제창에서 돌아왔을 때 (주소에 ?pay=ok&paymentKey=…&orderId=…&amount=…) */
let zpPayDone = false;
async function zpPayReturn() {
  if (zpPayDone) return; const u = new URL(location.href), k = u.searchParams.get('pay'); if (!k) return; zpPayDone = true;
  const P = Object.fromEntries(u.searchParams.entries());
  history.replaceState(null, '', location.pathname); // 새로고침해도 다시 처리하지 않게 주소 정리
  if (k === 'fail') { zpPayCall({ action: 'fail', orderId: P.orderId, code: P.code, message: P.message }); if (P.code !== 'PAY_PROCESS_CANCELED' && P.code !== 'USER_CANCEL') showAlert('결제가 되지 않았어요', esc(P.message || '다시 시도해 주세요')); else zpToast('결제를 취소했어요'); return; }
  zpToast('결제를 확인하고 있어요…');
  const r = await zpPayCall({ action: 'confirm', paymentKey: P.paymentKey, orderId: P.orderId, amount: Number(P.amount) });
  if (!r.ok) return showAlert('결제 확인 실패', esc(r.msg || '잠시 후 충전 내역을 확인해 주세요'));
  if (typeof r.balance === 'number') zpSetBal(r.balance, true); else await zpLoadWallet();
  showAlert(`무궁화 ${zpFmt(r.qty)}개 충전 완료`, `지금 무궁화 ${zpFmt(zp.bal)}개${r.test ? '<br><span style="color:#B25E00">테스트 결제라 실제 돈은 나가지 않았어요</span>' : ''}`);
}
window.zpCharge = zpCharge; window.zpBuyCoin = zpBuyCoin; window.zpChargePaint = zpChargePaint; window.zpChargeHist = zpChargeHist; window.zpPay = zpPay;
// 로그인 전(예: 카드앱을 거쳐 사파리로 돌아온 경우)에도 결제 승인은 바로 처리해요
if (/[?&]pay=/.test(location.search)) window.addEventListener('load', () => setTimeout(() => { try { zpPayReturn(); } catch (e) { } }, 1200));

/* ================= 출석 보상 (실제 부대 · 병과 마크는 무궁화로 살 수 없고 출석으로만) ================= */
const ZP_RK = { patch: ['패치', 'branch'], pin: ['병과 배지', 'pin'], rank: ['계급장', 'rank'], unit: ['부대 배지', 'unitpin'], gs: ['곰신 패치', 'gomsin'], any: ['자유', 'branch'] };
const ZP_RIC = {
  gift: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline;vertical-align:-2px;margin-right:3px"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12"/><path d="M12 8c-1.5-3-5-3-5-1s3 1 5 1zM12 8c1.5-3 5-3 5-1s-3 1-5 1z"/></svg>',
  cal: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline;vertical-align:-2px;margin-right:4px"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>' };
(function () {
  const st = document.createElement('style');
  st.textContent = `.zp-rwtag{display:inline-flex;align-items:center;font-size:11.5px;font-weight:800;color:#4E5B3A;background:#EEF2E6;border-radius:6px;padding:2px 7px}
.zp-rwb{background:#F4F6EF;border-radius:16px;padding:12px 14px;margin:0 2px 12px;display:flex;align-items:center;gap:10px}
.zp-rwb .ch{display:inline-flex;font-size:11.5px;font-weight:800;background:#fff;border-radius:999px;padding:3px 9px;margin:4px 4px 0 0;color:#4E5968}.zp-rwb .ch b{color:#4E5B3A;margin-left:3px}
.zp-rwb button{margin-left:auto;flex-shrink:0;height:34px;padding:0 12px;border-radius:10px;background:#191F28;color:#fff;font-size:12.5px;font-weight:800}
.zp-ov.zp-cal-ov{justify-content:flex-start;overflow-y:auto;padding-top:max(36px,env(safe-area-inset-top))}
.zp-ov.zp-cal-ov .burst{flex-shrink:0}
.zp-glass{width:100%;max-width:360px;margin-top:18px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.18);border-radius:22px;padding:16px 14px;text-align:left;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
.zp-cal-g{display:grid;grid-template-columns:repeat(7,1fr);gap:5px;margin-top:12px;text-align:center}
.zp-cal-g .w{font-size:10.5px;font-weight:700;opacity:.5;padding-bottom:2px}
.zp-cal-g .d{position:relative;height:48px;border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding-top:4px;color:rgba(255,255,255,.5);background:rgba(255,255,255,.04)}
.zp-cal-g .d .n{font-size:11.5px;font-weight:700;line-height:1}
.zp-cal-g .d .a{flex:1;display:flex;align-items:center;justify-content:center}
.zp-cal-g .d .ok{font-size:12px;font-weight:900;color:#9BE3B4;margin-top:6px}
.zp-cal-g .d.ck{background:rgba(255,255,255,.16);color:#fff}
.zp-cal-g .d.rw{background:rgba(255,214,107,.12);color:#fff}
.zp-cal-g .d.ck.rw{background:rgba(155,227,180,.18)}
.zp-cal-g .d.fut .a{opacity:.8}
.zp-cal-g .d.td{box-shadow:0 0 0 2px #FFD66B inset}
.zp-cal-g .d.sel{box-shadow:0 0 0 2px #fff inset;background:rgba(255,255,255,.24)}
.zp-cnav{width:32px;height:32px;border-radius:999px;background:rgba(255,255,255,.12);color:#fff}
.zp-tk{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:8px;background:rgba(255,214,107,.3);color:#FFE7A8}.zp-tk.big{width:64px;height:64px;border-radius:18px}
.zp-dart{width:84px;height:84px;flex-shrink:0;border-radius:20px;background:rgba(255,255,255,.1);display:flex;align-items:center;justify-content:center}
.zp-nxa{width:40px;display:inline-flex;justify-content:center}
.zp-ck-ov .burst .zp-mug.zp-out{animation:zpOut .42s cubic-bezier(.5,0,.8,.4) forwards!important}
@keyframes zpOut{to{transform:scale(.15) rotate(160deg);opacity:0}}
.zp-in{animation:zpPop .8s cubic-bezier(.2,1.6,.4,1) both;filter:drop-shadow(0 10px 22px rgba(0,0,0,.45));position:relative;z-index:1}
.zp-in2{animation:zpUp2 .35s ease both}@keyframes zpUp2{from{transform:translateY(18px);opacity:0}to{transform:none;opacity:1}}
.zp-ov .amt.zp-rwname{font-size:26px;letter-spacing:-.5px;max-width:320px;line-height:1.25;margin-top:12px}
.zp-calbtn{position:absolute;top:max(18px,env(safe-area-inset-top));right:16px;display:inline-flex;align-items:center;height:36px;padding:0 14px;border-radius:999px;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.28);color:#fff;font-size:13.5px;font-weight:800;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);transition:opacity .3s}
.zp-calbtn.show{animation:zpCb .5s cubic-bezier(.2,1.5,.4,1) both}@keyframes zpCb{from{transform:translateY(-8px) scale(.85);opacity:0}to{transform:none;opacity:1}}
.zp-rwgot{margin-top:12px;background:linear-gradient(90deg,rgba(255,214,107,.28),rgba(255,214,107,.12));border:1px solid rgba(255,214,107,.5);border-radius:14px;padding:10px 12px;font-size:13.5px;font-weight:800;color:#FFE7A8;animation:zpPop .6s cubic-bezier(.2,1.5,.4,1) both}
.zp-nx{display:flex;justify-content:space-between;font-size:12.5px;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.1)}.zp-nx:last-child{border:0}`;
  document.head.appendChild(st);
})();
async function zpAttLoad(ym) {
  try { const { data, error } = await sb.rpc('att_status', { ym: ym || '' }); if (!error && data) { if (!ym) zp.att = data; return data; } } catch (e) { }
  return null;
}
/* 이 마크를 지금 받을 수 있는 선택권이 있나요? (같은 종류 · 또는 다 모은 종류의 선택권) */
function zpCanRedeem(id) {
  const k = zp.reward && zp.reward[id], T = (zp.att && zp.att.tickets) || {}; if (!k || k === 'promo') return false;
  if ((T[k] || 0) > 0 || (T.any || 0) > 0) return true;
  return Object.keys(T).some(t => T[t] > 0 && !Object.keys(zp.reward).some(x => zp.reward[x] === t && !zp.owned.has(x)));
}
async function zpRedeem(id) {
  const it = zpItem(id), k = zp.reward[id];
  if (!zpCanRedeem(id)) {
    const nx = ((zp.att && zp.att.next) || []).find(n => (n.r || []).some(r => r.t === 'ticket')), d = zp.att ? zp.att.days : 0;
    showAlert(`${esc(it.n)}은(는) 출석 보상이에요`, `실제 부대 · 병과 마크는 무궁화로 살 수 없고 <b>출석 보상 선택권</b>으로만 받을 수 있어요.${nx ? `<br><br>누적 출석 <b>${nx.day}일</b>째(앞으로 ${nx.day - d}일)에 <b>${zpRwNames(nx)}</b>을 받아요.` : ''}`);
    return false;
  }
  if (!(await zConfirm(`${it.n}${hasBat(it.n) ? '을' : '를'} 받을까요?\n${ZP_RK[k][0]} 선택권 1장을 써요.`, { ok: '받기' }))) return false;
  const { error } = await sb.rpc('shop_redeem', { item: id });
  if (error) { showAlert('받지 못했어요', /no ticket/.test(error.message) ? '쓸 수 있는 선택권이 없어요. 출석하면 받을 수 있어요.' : /owned/.test(error.message) ? '이미 가지고 있어요.' : '잠시 후 다시 시도해주세요.'); await zpAttLoad(); return false; }
  zp.owned.add(id); await zpAttLoad(); zpToast(`${it.n} 받았어요!`); return true;
}
function zpRwBanner() {
  const T = (zp.att && zp.att.tickets) || {}, nx = ((zp.att && zp.att.next) || [])[0];
  return `<div class="zp-rwb"><div class="min-w-0"><div class="text-[13px] font-extrabold">${zp.cat === 'gomsin' ? '곰신 패치는 출석 보상으로 받아요' : '실제 부대 · 병과 마크는 출석 보상으로만 받아요'}</div>
    <div>${Object.keys(ZP_RK).filter(k => k !== 'any' || T.any).map(k => `<span class="ch">${k === 'any' ? '자유 선택권' : ZP_RK[k][0]}<b>${T[k] || 0}</b></span>`).join('')}</div>
    ${nx && zp.att ? `<div class="text-[11.5px] text-[#8B95A1] mt-1">다음 보상: 누적 ${nx.day}일째 · ${zpRwNames(nx)}</div>` : !zp.att ? '<div class="text-[11.5px] text-[#8B95A1] mt-1">출석 보상 준비 중이에요 (schema_plus27)</div>' : ''}</div>
    <button onclick="zpAttCal()">${ZP_RIC.cal}출석보기</button></div>`;
}
/* 출석 달력 (반투명) · 날짜마다 받는 보상 그림 · 누르면 아래에 자세히 */
const zpRwName = r => r.t === 'ticket' ? `${ZP_RK[r.k] ? ZP_RK[r.k][0] : ''} 보급 선택권` : (ZP_ITEMS[r.id] ? ZP_ITEMS[r.id].n : r.id);
const zpRwNames = x => ((x && x.r) || []).map(zpRwName).join(' + ');
function zpRwArt(r, big) {
  if (r.t === 'ticket') return `<span class="zp-tk ${big ? 'big' : ''}">${ZP_RIC.gift.replace(/width="13" height="13"/, big ? 'width="34" height="34"' : 'width="15" height="15"').replace('margin-right:3px', 'margin:0')}</span>`;
  const it = ZP_ITEMS[r.id]; if (!it) return '';
  const H = typeof big === 'number' ? big : big ? 64 : 26, MW = typeof big === 'number' ? big * 1.6 : big ? 84 : 40, a = (it.pin && ZP_SPR[it.pin] && ZP_SPR[it.pin].m[r.id]) ? ZP_SPR[it.pin].m[r.id][2] / ZP_SPR[it.pin].m[r.id][3] : zpPAsp(r.id); let h = H, w = Math.round(h * a); if (w > MW) { w = MW; h = Math.round(MW / a); }
  return `<span style="display:block;height:${h}px;width:${w}px;filter:drop-shadow(0 1px 2px rgba(0,0,0,.35))">${it.pin && zp.spr[it.pin] ? zpSpr(it.pin, r.id, 'width:100%;height:100%') : zpPatchArt(r.id, {})}</span>`;
}
/* 이 달의 날짜별 보상: 지난 날은 실제로 받은 것, 앞으로는 매일 출석했을 때 계획 */
function zpCalMap(A, Y, M) {
  const now = new Date(Date.now() + 9 * 3600e3), tY = now.getUTCFullYear(), tM = now.getUTCMonth(), tD = now.getUTCDate();
  const today = `${tY}-${String(tM + 1).padStart(2, '0')}-${String(tD).padStart(2, '0')}`, done = A.last && String(A.last).slice(0, 10) === today, map = {};
  (A.got || []).forEach(g => { const d = +String(g.date).slice(8, 10), p = String(g.r).split(':'), r = p[0] === 'att_ticket' ? { t: 'ticket', k: p[1] } : { t: 'item', id: p[1], dup: p[0] === 'att_dup' };
    (map[d] = map[d] || { day: +p[2], r: [], got: true }).r.push(r); });
  (A.next || []).forEach(x => { const off = x.day - A.days - (done ? 0 : 1), dt = new Date(Date.UTC(tY, tM, tD + off)); if (dt.getUTCFullYear() === Y && dt.getUTCMonth() === M && !map[dt.getUTCDate()]) map[dt.getUTCDate()] = { day: x.day, r: x.r, left: off }; });
  return { map, tY, tM, tD };
}
function zpCalHTML(A, Y, M) {
  const { map, tY, tM, tD } = zpCalMap(A, Y, M); zp.calMap = map;
  const n = new Date(Date.UTC(Y, M + 1, 0)).getUTCDate(), sd = new Date(Date.UTC(Y, M, 1)).getUTCDay(), ck = new Set((A.dates || []).map(x => +String(x).slice(8, 10)));
  let g = ['일', '월', '화', '수', '목', '금', '토'].map(w => `<div class="w">${w}</div>`).join('') + '<div></div>'.repeat(sd);
  for (let d = 1; d <= n; d++) {
    const isT = Y === tY && M === tM && d === tD, rw = map[d];
    g += `<button class="d ${ck.has(d) ? 'ck' : ''} ${isT ? 'td' : ''} ${rw ? 'rw' : ''} ${rw && !rw.got ? 'fut' : ''}" ${rw ? `onclick="zpCalPick(${d})"` : 'disabled'}><span class="n">${d}</span>${rw ? `<span class="a">${zpRwArt(rw.r[0])}</span>` : ck.has(d) ? '<span class="ok">✓</span>' : ''}</button>`;
  }
  return `<div class="flex items-center justify-between"><button onclick="zpCalMove(-1)" class="zp-cnav">‹</button><div class="text-[15px] font-extrabold">${Y}년 ${M + 1}월</div><button onclick="zpCalMove(1)" class="zp-cnav">›</button></div>
   <div class="zp-cal-g">${g}</div><div class="text-[11px] opacity-50 mt-2.5 text-center">그림이 있는 날을 누르면 받는 보상을 자세히 볼 수 있어요</div>`;
}
/* 보상 자세히 (달력 자리에 들어가요) · x = { day, r, got, left, label } */
function zpRwFromDay(A, day) {
  const now = new Date(Date.now() + 9 * 3600e3), tY = now.getUTCFullYear(), tM = now.getUTCMonth(), tD = now.getUTCDate();
  const done = A.last && String(A.last).slice(0, 10) === `${tY}-${String(tM + 1).padStart(2, '0')}-${String(tD).padStart(2, '0')}`;
  const x = (A.next || []).find(n => n.day === day); if (!x) return null;
  const off = day - A.days - (done ? 0 : 1), dt = new Date(Date.UTC(tY, tM, tD + off));
  return { day, r: x.r, left: off, label: `${dt.getUTCMonth() + 1}월 ${dt.getUTCDate()}일` };
}
function zpCalDetail(A, x) {
  const nx = (A.next || []).filter(n => n.day > x.day).slice(0, 5), r0 = x.r[0], it = r0.t === 'item' && ZP_ITEMS[r0.id];
  const kindL = r0.t === 'ticket' ? '보급 선택권' : it ? ({ branch: '병과 패치', pin: '병과 배지', rank: '계급장', unitpin: '부대 배지', gomsin: '곰신 패치', patch: '패치' }[it.cat || it.k] || '패치') : '';
  return `<button onclick="zpCalBack()" class="text-[13px] font-bold opacity-80 mb-3">‹ 달력으로</button>
   <div class="flex flex-col items-center text-center"><div class="zp-dart">${zpRwArt(r0, true)}</div>
    <div class="text-[11.5px] font-bold mt-3 px-2.5 py-1 rounded-full" style="background:rgba(255,255,255,.12)">${kindL}</div>
    <div class="text-[20px] font-black mt-2 leading-snug">${esc(zpRwNames(x))}</div>
    <div class="text-[12.5px] opacity-60 mt-1">${x.label} · 누적 ${x.day}일째</div>
    <div class="text-[13px] font-bold mt-2" style="color:${x.got ? '#9BE3B4' : '#FFE7A8'}">${x.got ? (x.r.some(r => r.dup) ? '이미 있어서 무궁화 30개로 받았어요' : '받았어요 · 보관함에서 달 수 있어요') : x.left <= 0 ? '오늘 출석하면 받아요' : `${x.left}일 더 출석하면 받아요`}</div>
    ${r0.t === 'ticket' ? `<div class="text-[12px] opacity-60 mt-1">${r0.k === 'any' ? '병과 패치 · 병과 배지 · 계급장 · 부대 배지 중 원하는 걸 골라 받아요' : `${ZP_RK[r0.k] ? ZP_RK[r0.k][0] : ''} 중 원하는 걸 골라 받아요`}</div>` : ''}</div>
   ${nx.length ? `<div class="text-[13px] font-extrabold mt-5 mb-1">다음 보급</div>${nx.map(n => `<button class="zp-nx w-full text-left" onclick="zpCalPickDay(${n.day})"><span class="flex items-center gap-2"><span class="zp-nxa">${zpRwArt(n.r[0])}</span><span>${esc(zpRwNames(n))}</span></span><span class="opacity-60 text-[12px] whitespace-nowrap">${n.day - A.days}일 뒤 ›</span></button>`).join('')}` : ''}`;
}
function zpCalBody(A, got) {
  return `${got && got.length ? `<button class="zp-rwgot" onclick="zpCalPickToday()">${ZP_RIC.gift}오늘의 보급 · ${esc(got.map(r => r.dup ? `${zpRwName(r)} (이미 있어서 무궁화 30개)` : zpRwName(r)).join(' + '))} ›</button>` : ''}
   <div class="zp-glass"><div class="flex items-baseline justify-between mb-2"><div class="text-[13px] opacity-75">누적 출석 <b class="text-[20px]" style="color:#fff">${A.days}</b>일</div><div class="text-[12px] opacity-70">${A.streak || 0}일 연속</div></div>
    <div id="zp-cal-m">${zpCalHTML(A, zp.calY, zp.calM)}</div></div>`;
}
const zpCalCur = () => (zp.calV && zp.calV.__m === zp.calM && zp.calV.__y === zp.calY) ? zp.calV : (zp.calA || zp.att);
function zpCalShow(x) { const m = q('zp-cal-m'); if (!m || !x) return; m.innerHTML = zpCalDetail(zp.calA || zp.att, x); const gl = m.closest('.zp-glass'); if (gl) try { gl.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) { } }
function zpCalPick(d) { const x = (zp.calMap || {})[d]; if (!x) return; zpCalShow(Object.assign({ label: `${zp.calM + 1}월 ${d}일` }, x)); }
function zpCalPickDay(day) { zpCalShow(zpRwFromDay(zp.calA || zp.att, day)); }
function zpCalPickToday() { const now = new Date(Date.now() + 9 * 3600e3); zp.calY = now.getUTCFullYear(); zp.calM = now.getUTCMonth(); zp.calV = null; const m = q('zp-cal-m'); if (m) m.innerHTML = zpCalHTML(zp.calA || zp.att, zp.calY, zp.calM); zpCalPick(now.getUTCDate()); }
function zpCalBack() { const m = q('zp-cal-m'); if (m) m.innerHTML = zpCalHTML(zpCalCur(), zp.calY, zp.calM); }
window.zpCalPickDay = zpCalPickDay; window.zpCalBack = zpCalBack; window.zpCalPickToday = zpCalPickToday;
async function zpAttCal() {
  const A = await zpAttLoad(); if (!A) return showAlert('보급 달력', '출석 보상을 준비하고 있어요. 잠시 후 다시 열어주세요.');
  const now = new Date(Date.now() + 9 * 3600e3); zp.calY = now.getUTCFullYear(); zp.calM = now.getUTCMonth(); zp.calA = A; zp.calSel = null;
  const ov = document.createElement('div'); ov.className = 'zp-ov zp-cal-ov'; ov.onclick = e => { if (e.target === ov) ov.remove(); };
  ov.innerHTML = `<div class="text-[18px] font-black mt-2">보급 달력</div>${zpCalBody(A)}<button class="ok" style="margin-bottom:24px" onclick="this.closest('.zp-ov').remove()">닫기</button>`;
  document.body.appendChild(ov);
}
async function zpCalMove(dm) {
  let M = zp.calM + dm, Y = zp.calY; if (M < 0) { M = 11; Y--; } if (M > 11) { M = 0; Y++; }
  zp.calY = Y; zp.calM = M; const ym = `${Y}-${String(M + 1).padStart(2, '0')}`, cur = zp.calA || zp.att;
  const A = await zpAttLoad(ym), box = q('zp-cal-m'); if (!box) return;
  zp.calV = Object.assign({}, cur, { dates: A ? A.dates : [], got: A ? A.got : [], __m: M, __y: Y });
  box.innerHTML = zpCalHTML(zp.calV, Y, M);
}
window.zpCalPick = zpCalPick;
function zpOpenShopCat(cat) { zp.cat = cat; zpOpenShop(); }
window.zpAttCal = zpAttCal; window.zpCalMove = zpCalMove; window.zpOpenShopCat = zpOpenShopCat;

/* ================= 관리자: 회원에게 출석 보상 마크 주기 (관리자 › 회원 › 회원 눌렀을 때) ================= */
const ZP_AG = { cat: 'patch', sel: new Set(), q: '', data: null };
function zpAgItems(k) { return Object.keys(ZP_ITEMS).filter(id => zp.reward && zp.reward[id] === k); }
async function zpAdGift() {
  const body = q('ad-body'); if (!body || typeof adSel === 'undefined' || !adSel) return;
  if (!zp.reward || !Object.keys(zp.reward).length) await zpLoadItems();
  let c = q('zp-ag'); if (!c) { c = document.createElement('div'); c.id = 'zp-ag'; c.className = 'ad-card mt-3'; body.appendChild(c); }
  ZP_AG.sel = new Set(); ZP_AG.q = ''; c.innerHTML = '<div class="text-[13px] text-[#8B95A1]">출석 보상 마크 불러오는 중…</div>';
  const { data, error } = await sb.rpc('admin_user_rewards', { uid: adSel.id });
  ZP_AG.data = error ? null : data; ZP_AG.err = error ? error.message : ''; zpAgPaint();
}
function zpAgPaint() {
  const c = q('zp-ag'); if (!c) return;
  if (!ZP_AG.data) { c.innerHTML = `<div class="text-[15px] font-extrabold">출석 보상 마크 주기</div><p class="text-[12px] text-[#E5484D] mt-2">불러오지 못했어요 (schema_plus27 · schema_plus28 실행 확인)<br>${esc(ZP_AG.err || '')}</p>`; return; }
  const own = new Set(ZP_AG.data.owned || []), T = ZP_AG.data.tickets || {}, k = ZP_AG.cat, Q = ZP_AG.q.trim();
  const L = zpAgItems(k).filter(id => !Q || ZP_ITEMS[id].n.includes(Q));
  const set = (kk, label) => { const ids = zpAgItems(kk), left = ids.filter(id => !own.has(id)).length; return `<button class="ad-btn" ${left ? '' : 'disabled style="opacity:.45"'} onclick="zpAgGive(${kk ? `'${kk}'` : 'null'})">${label}<br><span class="text-[11px] text-[#8B95A1]">${left ? `${left}개 새로 줌` : '다 가짐'}</span></button>`; };
  c.innerHTML = `<div class="flex items-center justify-between"><div class="text-[15px] font-extrabold">출석 보상 마크 주기</div><span class="text-[11.5px] text-[#8B95A1]">누적 출석 ${ZP_AG.data.days || 0}일</span></div>
   ${adSel.gender === 'S' ? '<p class="text-[12px] text-[#E5484D] mt-1">팬(MY스타) 회원은 군인 마크를 쓸 수 없어요</p>' : ''}
   <div class="grid grid-cols-5 gap-1 mt-3 text-center">${Object.keys(ZP_RK).filter(kk => kk !== 'any').map(kk => `<div class="rounded-xl bg-[#F5F6F8] py-2" style="font-size:95%"><div class="text-[11px] text-[#8B95A1] font-bold">${ZP_RK[kk][0]}</div><div class="text-[14px] font-black">${zpAgItems(kk).filter(id => own.has(id)).length}<span class="text-[11px] text-[#8B95A1]">/${zpAgItems(kk).length}</span></div><div class="text-[10.5px] text-[#4E5B3A] font-bold">선택권 ${T[kk] || 0}</div></div>`).join('')}</div>
   <label class="ad-lb">세트로 한 번에 주기</label>
   <div class="grid grid-cols-2 gap-1.5">${set('patch', '병과 패치 전체')}${set('pin', '병과 배지 전체')}${set('rank', '계급장 전체')}${set('unit', '부대 배지 전체')}${set('gs', '곰신 패치 전체')}</div>
   <button class="ad-btn dark w-full mt-1.5" onclick="zpAgGive(null)">출석 보상 마크 전부 주기</button>
   <label class="ad-lb">선택권 주기 (회원이 직접 골라 받음)</label>
   <div class="grid grid-cols-3 gap-1">${Object.keys(ZP_RK).map(kk => `<button class="ad-btn" style="padding:8px 1px;font-size:11.5px;white-space:nowrap" onclick="zpAgTicket('${kk}')">${ZP_RK[kk][0]}<br><b>+1장</b></button>`).join('')}</div>
   <label class="ad-lb">하나씩 골라 주기 · 회수</label>
   <div class="flex gap-1.5 flex-wrap">${Object.keys(ZP_RK).filter(kk => kk !== 'any').map(kk => `<button class="ad-btn ${kk === k ? 'dark' : ''}" style="padding:6px 10px" onclick="ZP_AG.cat='${kk}';ZP_AG.sel=new Set();zpAgPaint()">${ZP_RK[kk][0]}</button>`).join('')}</div>
   <input class="ad-in mt-2" placeholder="이름으로 찾기 (예: 포병, 5사단)" value="${esc(ZP_AG.q)}" oninput="ZP_AG.q=this.value;clearTimeout(ZP_AG.t);ZP_AG.t=setTimeout(()=>{zpAgPaint();const i=q('zp-ag').querySelector('input');i.focus();i.setSelectionRange(i.value.length,i.value.length)},250)">
   <div class="grid grid-cols-3 gap-1.5 mt-2" style="max-height:300px;overflow-y:auto">${L.map(id => { const it = ZP_ITEMS[id], o = own.has(id), on = ZP_AG.sel.has(id); return `<button onclick="zpAgTog('${id}')" class="rounded-xl p-2 text-left" style="border:1.5px solid ${on ? '#191F28' : '#E5E8EB'};background:${on ? '#F2F4F6' : '#fff'}"><div style="height:34px;display:flex;align-items:center;justify-content:center">${zpAgThumb(id, it)}</div><div class="text-[11px] font-bold mt-1 leading-tight" style="word-break:keep-all">${esc(it.n)}</div><div class="text-[10px] ${o ? 'text-[#3B8A5A]' : 'text-[#B0B8C1]'} font-bold">${o ? '가지고 있음' : '없음'}</div></button>`; }).join('') || '<div class="col-span-3 text-center text-[12px] text-[#8B95A1] py-3">없어요</div>'}</div>
   <div class="flex gap-1.5 mt-2"><button class="ad-btn dark flex-1" ${ZP_AG.sel.size ? '' : 'disabled style="opacity:.45"'} onclick="zpAgGive('sel')">고른 ${ZP_AG.sel.size}개 주기</button><button class="ad-btn" ${ZP_AG.sel.size ? '' : 'disabled style="opacity:.45"'} onclick="zpAgTake()">회수</button></div>
   <input id="zp-ag-why" maxlength="40" class="ad-in mt-2" placeholder="사유 (선택) 예) 이벤트 당첨">`;
}
function zpAgThumb(id, it) {
  try { if (it.pin && zp.spr[it.pin] && ZP_SPR[it.pin].m[id]) { const r = ZP_SPR[it.pin].m[id]; return `<span style="display:block;height:32px;width:${Math.round(32 * r[2] / r[3])}px">${zpSpr(it.pin, id, 'width:100%;height:100%')}</span>`; }
    if (it.k === 'patch') { const a = zpPAsp(id), h = a > 1.5 ? 20 : 32; return `<span style="display:block;height:${h}px;width:${Math.round(h * a)}px">${zpPatchArt(id)}</span>`; } } catch (e) { }
  return '';
}
function zpAgTog(id) { ZP_AG.sel.has(id) ? ZP_AG.sel.delete(id) : ZP_AG.sel.add(id); zpAgPaint(); }
async function zpAgGive(k) {
  const ids = k === 'sel' ? [...ZP_AG.sel] : k ? zpAgItems(k) : Object.keys(zp.reward || {}).filter(id => ZP_ITEMS[id]);
  if (!ids.length) return;
  const label = k === 'sel' ? `고른 ${ids.length}개` : k ? `${ZP_RK[k][0]} 전체` : '출석 보상 마크 전부';
  if (!(await zConfirm(`${adSel.nickname || '이 회원'}에게 ${label}를 줄까요?\n(이미 가진 건 건너뛰어요)`, { ok: '주기' }))) return;
  const why = ((q('zp-ag-why') || {}).value || '').trim();
  const { data, error } = await sb.rpc('admin_gift_items', { uid: adSel.id, items: ids, why });
  if (error) return showAlert('실패', esc(error.message));
  zpToast(data ? `${data}개를 줬어요` : '이미 다 가지고 있어요'); zpAdGift();
}
async function zpAgTake() {
  const ids = [...ZP_AG.sel]; if (!ids.length) return;
  if (!(await zConfirm(`고른 ${ids.length}개를 회수할까요?`, { ok: '회수' }))) return;
  const { data, error } = await sb.rpc('admin_take_items', { uid: adSel.id, items: ids });
  if (error) return showAlert('실패', esc(error.message)); zpToast(`${data}개를 회수했어요`); zpAdGift();
}
async function zpAgTicket(k) {
  const { error } = await sb.rpc('admin_gift_tickets', { uid: adSel.id, k, cnt: 1 });
  if (error) return showAlert('실패', esc(error.message)); zpToast(`${ZP_RK[k][0]} 선택권 1장을 줬어요`); zpAdGift();
}
window.zpAdGift = zpAdGift; window.zpAgPaint = zpAgPaint; window.zpAgTog = zpAgTog; window.zpAgGive = zpAgGive; window.zpAgTake = zpAgTake; window.zpAgTicket = zpAgTicket; window.ZP_AG = ZP_AG;

/* ================= 커스텀 패치: [사진] 문구 [사진] · 문구는 실 자수처럼, 사진은 그대로 ================= */
const CP_FG = { pk: ['#F2559C', '#FFC2DD', '핑크'], wh: ['#F1EEE6', '#FFFFFF', '화이트'], gd: ['#D9B24A', '#FFE7A0', '골드'], bk: ['#17181B', '#4A4E44', '블랙'], rd: ['#D83A3F', '#FF9A9A', '레드'], bl: ['#3D74D9', '#A9C7FF', '블루'], lv: ['#A889E0', '#E2D4FF', '라벤더'], kh: ['#B9BF8E', '#E1E6BE', '카키'] };
const CP_BG = { black: ['ntb_black', '검정'], olive: ['ntb_olive', '올리브'], navy: ['ntb_navy', '네이비'], red: ['ntb_red', '레드'], digi: ['ntb_digi', '디지털'] };
const zpCpOf = eq => Object.assign({ t: '나만의 패치', fg: 'pk', bg: 'black' }, (eq && eq.cp) || {});
let zpCpN = 0;
function zpCpArt(eq, o) {
  o = o || zpCpOf(eq); const F = CP_FG[o.fg] || CP_FG.pk, B = CP_BG[o.bg] || CP_BG.black, id = 'zpcp' + (++zpCpN);
  const pl = zpCpImg(o.pl), pr = zpCpImg(o.pr), hasL = !!pl, hasR = !!pr, x0 = hasL ? 116 : 30, x1 = hasR ? 316 : 402, aw = x1 - x0, t = [...String(o.t || '')].slice(0, 12).join('');
  const n = Math.max(1, [...t].length), fs = Math.max(26, Math.min(64, aw / (n * 0.98))), fit = n * fs * 0.98 > aw;
  const ph = (src, x) => `<g><rect x="${x - 2}" y="14" width="92" height="92" rx="12" fill="#fff" opacity=".9"/><clipPath id="${id}c${x}"><rect x="${x}" y="16" width="88" height="88" rx="10"/></clipPath><image href="${src}" x="${x}" y="16" width="88" height="88" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id}c${x})"/></g>`;
  return `<span style="position:relative;display:block;width:100%;height:100%">${zpSpr('c', B[0], 'width:100%;height:100%')}<svg viewBox="0 0 432 120" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"><defs><pattern id="${id}" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(72)"><rect width="4" height="4" fill="${F[0]}"/><rect width="1.1" height="4" fill="${F[1]}" opacity=".55"/></pattern><filter id="${id}f"><feDropShadow dx="0.7" dy="1" stdDeviation="0.7" flood-opacity=".5"/></filter></defs>${hasL ? ph(pl, 22) : ''}${hasR ? ph(pr, 322) : ''}<text x="${(x0 + x1) / 2}" y="${60 + fs * 0.36}" text-anchor="middle" font-size="${fs.toFixed(1)}" font-weight="900" font-family="'Apple SD Gothic Neo','Noto Sans KR','Noto Sans CJK KR',sans-serif" fill="url(#${id})" stroke="${F[0]}" stroke-width="1" filter="url(#${id}f)"${fit ? ` textLength="${aw}" lengthAdjust="spacingAndGlyphs"` : ''}>${esc(t)}</text></svg></span>`;
}
/* 사진을 정사각형으로 잘라 작게 (프로필에 저장돼서 친구 · 연인 화면에도 보여요) */
function zpCpPhoto(file) {
  return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const S = 112, c = document.createElement('canvas'); c.width = c.height = S; const s = Math.min(im.width, im.height); c.getContext('2d').drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, S, S); let q = .82, u = c.toDataURL('image/jpeg', q); while (u.length > 14000 && q > .4) { q -= .1; u = c.toDataURL('image/jpeg', q); } ok(u); }; im.onerror = no; im.src = r.result; }; r.onerror = no; r.readAsDataURL(file); });
}
const zpCpE = { o: null };
async function zpCpEdit(afterBuy) {
  if (!me) return; zpCpE.o = Object.assign({}, zpCpOf(me.equip));
  let ov = q('zp-cp'); if (ov) ov.remove();
  ov = document.createElement('div'); ov.id = 'zp-cp'; ov.className = 'zp-chg'; ov.onclick = e => { if (e.target === ov) ov.remove(); };
  ov.innerHTML = '<div class="sh"></div>'; document.body.appendChild(ov); zpCpPaint(afterBuy);
}
function zpCpPaint(afterBuy) {
  const ov = q('zp-cp'); if (!ov) return; const o = zpCpE.o;
  const slot = (k, lbl) => `<div class="flex-1"><div class="text-[12px] font-bold text-[#4E5968] mb-1">${lbl}</div>${o[k] ? `<div class="flex items-center gap-2"><img src="${o[k]}" style="width:44px;height:44px;border-radius:10px;object-fit:cover"><button class="text-[12px] font-bold text-[#E5484D]" onclick="zpCpE.o.${k}=null;zpCpPaint()">빼기</button></div>` : `<label class="flex items-center justify-center rounded-xl text-[12.5px] font-bold text-[#4E5968]" style="height:44px;background:#F2F4F6;cursor:pointer">+ 사진 넣기<input type="file" accept="image/*" style="display:none" onchange="zpCpPick('${k}',this)"></label>`}</div>`;
  ov.querySelector('.sh').innerHTML = `<div class="flex items-center justify-between"><div class="text-[19px] font-black">${afterBuy ? '커스텀 패치 만들기' : '커스텀 패치 꾸미기'}</div><button onclick="q('zp-cp').remove()" class="text-[22px] text-[#B0B8C1] w-8 h-8">×</button></div>
   <div class="mt-3 rounded-2xl flex items-center justify-center" style="background:#F2F4F6;padding:22px 12px"><div style="width:100%;max-width:330px;aspect-ratio:3.6;filter:drop-shadow(0 4px 8px rgba(0,0,0,.25))">${zpCpArt(null, o)}</div></div>
   <p class="text-[11.5px] text-[#8B95A1] mt-2">문구는 실로 수놓은 것처럼 보이고, 사진은 그대로 붙어요.</p>
   <div class="text-[12px] font-bold text-[#4E5968] mt-3 mb-1">문구 (1~12자)</div>
   <input id="zp-cp-t" class="inp" maxlength="12" value="${esc(o.t || '')}" placeholder="예) 특급 곰신" oninput="zpCpE.o.t=this.value;zpCpLive()">
   <div class="flex gap-3 mt-3">${slot('pl', '앞 사진 (선택)')}${slot('pr', '뒤 사진 (선택)')}</div>
   <div class="text-[12px] font-bold text-[#4E5968] mt-3 mb-1">실 색</div>
   <div class="flex gap-2 flex-wrap">${Object.keys(CP_FG).map(k => `<button onclick="zpCpE.o.fg='${k}';zpCpPaint()" title="${CP_FG[k][2]}" style="width:32px;height:32px;border-radius:999px;background:${CP_FG[k][0]};box-shadow:0 0 0 ${o.fg === k ? '3px #191F28' : '1px #E5E8EB'}"></button>`).join('')}</div>
   <div class="text-[12px] font-bold text-[#4E5968] mt-3 mb-1">원단</div>
   <div class="flex gap-1.5 flex-wrap">${Object.keys(CP_BG).map(k => `<button onclick="zpCpE.o.bg='${k}';zpCpPaint()" class="text-[12.5px] font-bold px-3 py-1.5 rounded-full" style="background:${o.bg === k ? '#191F28;color:#fff' : '#F2F4F6;color:#4E5968'}">${CP_BG[k][1]}</button>`).join('')}</div>
   <button class="zp-paybtn" style="background:#191F28" onclick="zpCpSave()">저장하고 달기</button>
   <p class="text-[11px] text-[#8B95A1] mt-2 leading-relaxed">· 다른 사람 사진이나 캐릭터 · 로고 그림을 허락 없이 넣지 말아 주세요.<br>· 욕설 · 비방 문구는 관리자가 지울 수 있어요.</p>`;
}
function zpCpLive() { const box = q('zp-cp') && q('zp-cp').querySelector('[style*="aspect-ratio:3.6"]'); if (box) box.innerHTML = zpCpArt(null, zpCpE.o); }
async function zpCpPick(k, inp) {
  const f = inp.files && inp.files[0]; if (!f) return;
  try { zpCpE.o[k] = await zpCpPhoto(f); zpCpPaint(); } catch (e) { showAlert('사진', '사진을 불러오지 못했어요'); }
}
async function zpCpSave() {
  const o = zpCpE.o, t = String(o.t || '').trim(); if (!t) return showAlert('문구', '문구를 한 글자 이상 적어 주세요.');
  const { data, error } = await sb.rpc('set_custom_patch', { t, fg: o.fg, bg: o.bg, pl: o.pl || null, pr: o.pr || null });
  if (error) return showAlert('저장하지 못했어요', /bad text/.test(error.message) ? '문구를 1~12자로 적어 주세요.' : /photo/.test(error.message) ? '사진이 너무 커요. 다른 사진으로 해 주세요.' : /not owned/.test(error.message) ? '커스텀 패치를 먼저 사야 해요.' : '잠시 후 다시 시도해주세요.');
  me.equip = data || me.equip;
  if (!zpPatches(me.equip).includes('cp_custom') && zpPatches(me.equip).filter(x => zpIsLong(x)).length < 3) await zpEquip('patch', 'cp_custom', true);
  zpApplyEquip(); q('zp-cp').remove(); zpToast('커스텀 패치를 저장했어요'); const el = zpShopEl(); if (el && el.querySelector('.zp-grid')) zpShopRender(el);
}
window.zpCpEdit = zpCpEdit; window.zpCpPaint = zpCpPaint; window.zpCpLive = zpCpLive; window.zpCpPick = zpCpPick; window.zpCpSave = zpCpSave; window.zpCpE = zpCpE;

/* 홈 위 출석 아이콘: 오늘 아직이면 출석체크, 했으면 출석 달력 (같은 반투명 창) */
function zpAttBtn() { if (!zp.shopOK || zp.bal === null) return showAlert('출석체크', '잠시 후 다시 눌러주세요.'); if (!zp.checked) zpCheckin(); else zpAttCal(); }
window.zpAttBtn = zpAttBtn;


/* ================= 진급 보상 : 가입하면 이병 계급장 · 진급날에 그 계급장 =================
   진급 축하(짬타이거) 팝업이 끝나면 → 한 번 더 화면이 열리고 짬타이거가 사라지면서 계급장이 올라와요 */
const ZP_RKN = ['', '이병', '일병', '상병', '병장'], ZP_RKF = ['', 'tiger_ib.png', 'tiger_ilb.png', 'tiger_sb.png', 'tiger_bj.png'];
function zpRankNow() {
  if (!me || me.gender !== 'M' || !me.enlist_date || !me.discharge_date || typeof rankOf !== 'function') return 0;
  try { const r = rankOf(me, Date.now()).r; return { '훈련병': 1, '이병': 1, '일병': 2, '상병': 3, '병장': 4 }[r] || 4; } catch (e) { return 0; }
}
async function zpRankCheck() {
  if (zp.rkBusy || !zp.reward || zp.reward.rk_1 !== 'promo' || !zp.owned) return; // schema_plus41 전이면 그대로
  const r = zpRankNow(); if (!r) return;
  const miss = [1, 2, 3, 4].filter(i => i <= r && !zp.owned.has('rk_' + i)); if (!miss.length) return;
  zp.rkBusy = true;
  /* 진급 축하 · 생일 축하 화면이 먼저 끝나길 기다려요 */
  const busy = () => { const m = document.getElementById('modal-pop'); return (m && !m.classList.contains('hidden')) || document.querySelector('.bd-ov') || document.querySelector('.rk-ov'); };
  for (let t = 0; t < 240 && busy(); t++) await new Promise(res => setTimeout(res, 500));
  zpRankShow(Math.max(...miss), miss.length > 1, r);
}
function zpRankShow(r, all, rc) {
  rc = rc || r; /* 보여줄 계급장 = 아직 안 받은 것 중 가장 높은 것 · 받기는 지금 계급까지 */
  if (!document.getElementById('rk-css')) { const st = document.createElement('style'); st.id = 'rk-css'; st.textContent = `
.rk-ov{position:fixed;inset:0;z-index:10001;background:linear-gradient(180deg,#FFF7E8 0%,#FFEAF1 60%,#EAF3FF 100%);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:calc(env(safe-area-inset-top) + 24px) 24px calc(env(safe-area-inset-bottom) + 24px);overflow:hidden;opacity:0;transition:opacity .35s;color:#191F28}
.rk-ov.in{opacity:1}
.rk-st{position:relative;width:min(80vw,320px);height:min(80vw,320px);display:flex;align-items:center;justify-content:center}
.rk-rays{position:absolute;inset:-30%;background:repeating-conic-gradient(from 0deg,rgba(255,196,61,.22) 0 10deg,transparent 10deg 20deg);border-radius:50%;-webkit-mask-image:radial-gradient(circle,#000 30%,transparent 68%);mask-image:radial-gradient(circle,#000 30%,transparent 68%);opacity:0;transition:opacity .6s;animation:rkSpin 14s linear infinite}
.rk-ov.s2 .rk-rays{opacity:1}
.rk-tg{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;transition:transform .55s cubic-bezier(.5,0,.75,0),opacity .55s,filter .55s}
.rk-ov.s2 .rk-tg{transform:scale(.2) translateY(-60px) rotate(-20deg);opacity:0;filter:blur(4px)}
.rk-poof{position:absolute;left:50%;top:45%;width:14px;height:14px;margin:-7px;border-radius:50%;background:#FFE08A;opacity:0}
.rk-ov.s2 .rk-poof{animation:rkPoof .7s ease-out .35s forwards}
.rk-bd{position:relative;width:62%;transform:translateY(70vh) scale(.6);opacity:0;transition:transform .9s cubic-bezier(.2,1.25,.4,1) .55s,opacity .4s .55s;filter:drop-shadow(0 10px 18px rgba(0,0,0,.22)) drop-shadow(0 0 22px rgba(255,200,80,.5))}
.rk-ov.s2 .rk-bd{transform:none;opacity:1}
.rk-ov.s3 .rk-bd{animation:rkFloat 2.6s ease-in-out infinite}
.rk-h{font-size:15px;font-weight:800;color:#8B95A1;margin-top:22px;min-height:22px;text-align:center}
.rk-t{font-size:27px;font-weight:900;letter-spacing:-.5px;text-align:center;margin-top:4px;min-height:38px}
.rk-t b{color:#4E5B3A}
.rk-s{font-size:14px;color:#4E5968;text-align:center;margin-top:8px;line-height:1.55;min-height:44px;opacity:0;transition:opacity .5s}
.rk-ov.s3 .rk-s{opacity:1}
.rk-btn{width:100%;max-width:440px;height:56px;border-radius:18px;border:0;background:#191F28;color:#fff;font-size:16.5px;font-weight:800;margin-top:26px;opacity:0;transform:translateY(16px);transition:all .45s}
.rk-ov.s3 .rk-btn{opacity:1;transform:none}
.rk-sp{position:absolute;width:7px;height:7px;border-radius:50%;background:#FFC43D;opacity:0;animation:rkTw 2.2s ease-in-out infinite}
.rk-ov.s2 .rk-sp{opacity:1}
.rk-cf{position:absolute;top:-20px;z-index:0;width:9px;height:15px;border-radius:2px;opacity:.95;pointer-events:none;animation:rkFall linear infinite}
.rk-st,.rk-h,.rk-t,.rk-s,.rk-btn{position:relative;z-index:2}
@keyframes rkFall{0%{transform:translateY(0) rotate(0)}100%{transform:translateY(110vh) rotate(720deg)}}
@keyframes rkSpin{to{transform:rotate(360deg)}}
@keyframes rkPoof{0%{opacity:.9;transform:scale(1);box-shadow:0 0 0 0 rgba(255,243,201,.7)}100%{opacity:0;transform:scale(9);box-shadow:0 0 0 30px rgba(255,243,201,0)}}
@keyframes rkFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes rkTw{0%,100%{opacity:.15;transform:scale(.6)}50%{opacity:1;transform:scale(1.3)}}`; document.head.appendChild(st); }
  const id = 'rk_' + r, a = typeof zpPAsp === 'function' ? zpPAsp(id, { _br: me.branch }) : .8, brEq = { _br: me.branch }, art = typeof zpPatchArt === 'function' && zp.spr && zp.spr.c ? zpPatchArt(id, brEq) : '', brN = (typeof BR !== 'undefined' && BR[me.branch] && BR[me.branch].n) || '';
  const nm = (me.nickname || '군인') + '님', first = rc === 1, late = r < rc;
  const ov = document.createElement('div'); ov.className = 'rk-ov';
  ov.innerHTML = `<div class="rk-st"><div class="rk-rays"></div>${Array.from({ length: 10 }, (_, i) => `<i class="rk-sp" style="left:${8 + Math.random() * 84}%;top:${6 + Math.random() * 84}%;animation-delay:${(i * .23).toFixed(2)}s"></i>`).join('')}
    <img class="rk-tg" src="${ZP_RKF[rc]}" alt=""><i class="rk-poof"></i><div class="rk-bd" style="aspect-ratio:${a}">${art || `<div style="width:100%;height:100%;border-radius:10px;background:#5A6B3E"></div>`}</div></div>
    <div class="rk-h">${first ? '입대를 환영해요!' : late ? '짬타이거 보급' : '축하합니다!'}</div>
    <div class="rk-t">${first ? `${esc(nm)}, 반가워요` : late ? `${esc(nm)}, 계급장이 도착했어요` : `${esc(nm)}, ${ZP_RKN[r]} 진급!`}</div>
    <div class="rk-s"></div><button type="button" class="rk-btn">받기</button>`;
  const CC = ['#FF5E62', '#FFC43D', '#4AAAFF', '#60C882', '#BA78FF']; for (let i = 0; i < 60; i++) { const f = document.createElement('i'); f.className = 'rk-cf'; f.style.cssText = `left:${Math.random() * 100}%;background:${CC[i % 5]};animation-duration:${3 + Math.random() * 3}s;animation-delay:${-Math.random() * 5}s;${i % 3 ? '' : 'border-radius:50%;width:10px;height:10px;'}`; ov.appendChild(f); }
  document.body.appendChild(ov); requestAnimationFrame(() => ov.classList.add('in'));
  const H = ov.querySelector('.rk-h'), T = ov.querySelector('.rk-t'), S = ov.querySelector('.rk-s'), B = ov.querySelector('.rk-btn');
  setTimeout(() => { ov.classList.add('s2'); H.textContent = '진급 보상'; T.innerHTML = `<b>${brN ? brN + ' ' : ''}${ZP_RKN[r]} 계급장</b>을 드립니다`; }, 1700);
  setTimeout(() => { ov.classList.add('s3'); S.innerHTML = late ? '아직 못 받은 계급장을 챙겨왔어요<br>상점 › 내 아이템에서 바로 달 수 있어요' : all ? `그동안 못 받은 계급장도 함께 넣어드려요<br>상점 › 내 아이템에서 바로 달 수 있어요` : first ? '진급할 때마다 짬타이거가 새 계급장을 가져다줘요<br>상점 › 내 아이템에서 바로 달 수 있어요' : '상점 › 내 아이템에서 바로 달 수 있어요'; }, 2700);
  B.onclick = async () => {
    B.disabled = true; B.textContent = '받는 중…';
    const { data, error } = await sb.rpc('claim_rank', { r: rc });
    if (error) { B.disabled = false; B.textContent = '다시 받기'; zp.rkBusy = false; return showAlert('계급장을 받지 못했어요', esc(error.message || '잠시 후 다시 시도해주세요.')); }
    ((data && data.got) || []).forEach(x => zp.owned.add(x)); for (let i = 1; i <= rc; i++) zp.owned.add('rk_' + i);
    ov.classList.remove('in'); setTimeout(() => ov.remove(), 350); zp.rkBusy = false;
    zpToast(`${ZP_RKN[r]} 계급장을 받았어요`);
    try { const el = zpShopEl(); if (el && el.querySelector('.zp-grid')) zpShopRender(el); } catch (e) { }
  };
}
