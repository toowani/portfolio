/* ============================================================
   WANI.SYS — PROJECT HUB CONTROLLER
   projects.json을 읽어 카드 그리드를 그리고, 로그인 상태를 표시합니다.
   ============================================================ */
(function () {
  "use strict";

  var $ = function (s) { return document.querySelector(s); };

  /* ---------- 프로젝트 카드 렌더 ---------- */
  // status(live/dev)와 access(public/private)는 서로 다른 축이라 분리한다
  // (auth-design.md 10절) — 예: STATUS는 dev이면서 동시에 access:private.
  var STATUS_LABEL = { dev: "개발중" };
  var ACCESS_LABEL = { private: "비공개" };

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function cardEl(p, i) {
    var locked = p.access === "private";
    // private이어도 링크는 살려둔다 — 차단 여부는 목적지 사이트가
    // auth.toowani.com/authorize로 직접 판단한다(허브는 판단하지 않음).
    // 배지는 안내일 뿐이다.
    var a = el("a", "card");
    a.href = p.url;
    if (!/^https?:\/\/toowani\.com\//.test(p.url)) { a.target = "_blank"; a.rel = "noopener"; }

    var badges = el("div", "badges");
    if (p.status === "dev") badges.appendChild(el("span", "tag etc", STATUS_LABEL.dev));
    if (locked) badges.appendChild(el("span", "tag dev", "🔒 " + ACCESS_LABEL.private));
    a.appendChild(badges);
    a.appendChild(el("h3", null, p.name || "?"));
    a.appendChild(el("p", null, p.description || ""));
    a.appendChild(el("span", "more", "바로가기 →"));
    return a;
  }

  /* ---------- 경력 사진 팝업 (<dialog>: Esc·포커스 관리는 브라우저가 처리) ---------- */
  var viewer = $("#viewer"), vImg = $("#viewer-img"), vCount = $("#viewer-count");
  var shots = [], at = 0;
  function show(i) {
    at = (i + shots.length) % shots.length;
    vImg.src = "assets/proof/" + shots[at];
    vCount.textContent = (at + 1) + " / " + shots.length;
  }
  document.querySelectorAll("[data-proof]").forEach(function (b) {
    b.addEventListener("click", function () {
      shots = b.dataset.proof.split("|");
      $("#viewer-title").textContent = b.dataset.title;
      vImg.alt = b.dataset.title;
      $(".viewer-nav").hidden = shots.length < 2;
      show(0);
      viewer.showModal();
    });
  });
  $("#viewer-prev").addEventListener("click", function () { show(at - 1); });
  $("#viewer-next").addEventListener("click", function () { show(at + 1); });
  $("#viewer-close").addEventListener("click", function () { viewer.close(); });
  viewer.addEventListener("click", function (e) { // 바깥(배경) 클릭 시 닫기 — 패딩 클릭은 무시
    var r = viewer.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) viewer.close();
  });
  viewer.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") show(at - 1);
    if (e.key === "ArrowRight") show(at + 1);
  });

  /* ---------- 로그인 상태 (C 패턴, auth-design.md 9절) ---------- */
  var authWidget = $("#auth-widget");
  function renderAuth(session) {
    authWidget.textContent = "";
    if (session && session.email) {
      // textContent -- never innerHTML -- so name(Google 계정 표시 이름,
      // 임의 문자열)이 그대로 들어와도 HTML로 해석되지 않는다.
      var name = el("span", "auth-name", session.name || session.email.split("@")[0]);
      name.title = session.email;
      authWidget.appendChild(name);
      var out = el("a", null, "로그아웃");
      out.href = "https://auth.toowani.com/logout?redirect=" + encodeURIComponent(location.href);
      authWidget.appendChild(out);
    } else {
      var login = el("a", null, "로그인");
      login.href = "https://auth.toowani.com/login?redirect=" + encodeURIComponent(location.href);
      authWidget.appendChild(login);
    }
  }
  fetch("https://auth.toowani.com/me", { credentials: "include" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(renderAuth)
    .catch(function () { renderAuth(null); });

  fetch("projects.json", { cache: "no-cache" }) // 목록 변경이 바로 보이도록 매번 재검증
    .then(function (r) { return r.json(); })
    .then(function (list) {
      var grid = $("#project-grid");
      grid.textContent = "";
      var visible = list.filter(function (p) { return p.public !== false; });
      if (!visible.length) { grid.appendChild(el("p", "empty-note", "준비 중입니다.")); return; }
      visible.forEach(function (p, i) { grid.appendChild(cardEl(p, i)); });
    })
    .catch(function () {
      $("#project-grid").textContent = "";
      $("#project-grid").appendChild(el("p", "empty-note", "프로젝트 목록을 불러오지 못했습니다."));
    });
})();

// 이름 위 터미널 한 줄: 단어를 지웠다 다시 쓴다 (움직임 줄이기 설정이면 첫 단어 고정)
(() => {
  const el = document.getElementById('term-word');
  if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const words = [ // 29~35자로 길이를 비슷하게 맞춤
    'my handle is @toowani everywhere', 'building llm agents & ai products', 'making hip-hop & electronic music',
    'into forward-deployed engineering', 'studying EECS at GIST in gwangju', 'rapper & producer in party-for-life',
    'researching reasoning at IRR lab', 'two-time hackathon award winner', 'half on land, half in water 🐊'];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  (async () => {
    for (let i = 0; ; i = (i + 1) % words.length) {
      const w = [...words[i]];
      for (let n = 0; n <= w.length; n++) { el.textContent = w.slice(0, n).join(''); await sleep(70); }
      await sleep(1400);
      for (let n = w.length; n >= 0; n--) { el.textContent = w.slice(0, n).join(''); await sleep(35); }
      await sleep(200);
    }
  })();
})();

// 대표곡 한 줄 플레이어: 소리는 숨긴 SoundCloud 위젯, 화면은 자체 UI
(() => {
  const box = document.querySelector('.track[data-sc]');
  if (!box) return;
  const btn = box.querySelector('.track-play'), bar = box.querySelector('.track-bar');
  const cur = box.querySelector('.track-cur'), dur = box.querySelector('.track-dur');
  const fmt = (ms) => { const t = ms / 1000; return `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`; };
  let w, ready = false, want = false, seeking = false, d = 0, playing = false, pos = 0, posAt = 0;
  const set = (on) => { playing = on; box.classList.toggle('playing', on); btn.setAttribute('aria-label', on ? '대표곡 일시정지' : '대표곡 재생'); };
  // 페이지가 다 뜬 뒤 미리 만들어 둠: 첫 클릭에서 바로 재생해야 iOS가 막지 않음
  const init = () => {
    const f = document.createElement('iframe');
    f.title = '대표곡 오디오'; f.allow = 'autoplay; encrypted-media'; f.tabIndex = -1;
    f.src = 'https://w.soundcloud.com/player/?url=' + encodeURIComponent(box.dataset.sc) + '&auto_play=false&visual=false&show_artwork=false';
    box.querySelector('.track-player').appendChild(f);
    const s = document.createElement('script');
    s.src = 'https://w.soundcloud.com/player/api.js';
    s.onload = () => {
      const E = SC.Widget.Events;
      w = SC.Widget(f);
      w.bind(E.READY, () => {
        ready = true; w.setVolume(Number(vol.value));
        w.getDuration((ms) => { d = ms; dur.textContent = fmt(ms); });
        if (want) w.play();
      });
      w.bind(E.PLAY, () => set(true));
      w.bind(E.PAUSE, () => set(false));
      w.bind(E.FINISH, () => { set(false); bar.value = '0'; cur.textContent = '0:00'; });
      w.bind(E.PLAY_PROGRESS, (e) => {
        pos = e.currentPosition; posAt = performance.now();
        cur.textContent = fmt(e.currentPosition);
        if (!seeking && d) bar.value = String(Math.round((e.currentPosition / d) * 1000));
      });
    };
    document.head.appendChild(s);
  };
  if (document.readyState === 'complete') init(); else addEventListener('load', init);
  btn.addEventListener('click', () => {
    if (!ready) { want = true; return; }
    playing ? w.pause() : w.play();
  });
  const nowMs = () => (playing ? pos + performance.now() - posAt : pos);
  const play = () => { if (!ready) want = true; else if (!playing) w.play(); };
  egg(box, nowMs, play);
  const vol = box.querySelector('.track-volbar');
  vol.addEventListener('input', () => { if (ready) w.setVolume(Number(vol.value)); });
  bar.addEventListener('input', () => { seeking = true; if (d) cur.textContent = fmt((bar.value / 1000) * d); });
  bar.addEventListener('change', () => { seeking = false; if (ready && d) w.seekTo((bar.value / 1000) * d); });
})();

// 이스터에그: 대표곡 제목을 두 번 누르면 페이지가 재생 막대를 중심으로 해체된다.
//  1단계 조각(카드·버튼·제목)은 막대 둘레를 나선·고리·은하·구 대형으로 돌고,
//  2단계 부품(카드 속 로고·날짜·설명)은 킥마다 카드에서 떨어져 나왔다 붙고,
//  3단계 글자는 한 글자씩 흩어져 저음에 떨린다.
// 곡 소리 크기 데이터(assets/pseudo-env.json)는 음원에서 0.05초 단위로 미리 뽑아 둔 것 — 위젯 오디오는 교차 출처라 직접 분석 불가.
// 부드러움: 모든 신호·위치는 목표값을 지수 감쇠로 따라가고, 떨림만 의도적으로 빠른 사인파를 쓴다.
function egg(box, nowMs, play) {
  const title = box.querySelector('.track-title');
  if (!title || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const SEL = '.nav .wrap > *, .photo-box, .term, .hero h1, .lede, .mail, .socials .btn, .fact, .sec-head, .tl-mark, .ev, .card, footer .wrap > *';
  const PARTS = '.ev > .org, .ev time, .ev p, .ev .acts, .fact span, .card .repo-owner, .card p, .card .more';
  const TEXT = '.hero h1, .lede, .socials .btn, .fact strong, .ev h3, .card h3, .sec-head h2';
  const SHAPE_SEC = 9.6, TAU = Math.PI * 2, MAX_CH = 700;
  let env, on = false, raf = 0, last = 0, pieces = [], parts = [], chars = [], saved = [], hint;
  let ang = 0, bS = 0, hS = 0, kick = 0, kS = 0, eS = 0, lastI = -1;
  const ease = (dt, rate) => 1 - Math.exp(-dt * rate);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const level = (arr, f) => { const i = Math.floor(f), t = f - i; return ((arr[i] ?? 0) * (1 - t) + (arr[i + 1] ?? 0) * t) / 99; };
  // 모양: 재생 막대 중심 기준. u = 조각 순번(0~1), a = 회전각, R = 반지름, L = 막대 길이 → [x, y, z]
  const SHAPES = [
    (u, a, R, L) => { const t = u * 4 * TAU + a * 1.4; return [(u - 0.5) * L * 1.5, R * 0.75 * Math.cos(t), R * 0.75 * Math.sin(t)]; }, // 막대를 감는 나선
    (u, a, R) => { const t = u * TAU + a; return [R * 1.25 * Math.cos(t), R * 0.18 * Math.sin(t * 2 + a), R * 1.25 * Math.sin(t)]; }, // 토성 고리
    (u, a, R) => { const r = R * (0.3 + 0.9 * u), t = u * 3 * TAU + a; return [r * Math.cos(t) * 1.2, r * Math.sin(t) * 0.7, (0.5 - u) * 200]; }, // 은하 소용돌이
    (u, a, R, L, n) => { const y = 1 - 2 * u, r = Math.sqrt(1 - y * y), t = u * 2.4 * n + a; return [R * r * Math.cos(t) * 1.3, R * 0.9 * y, R * r * Math.sin(t)]; }, // 구
  ];
  const splitText = (root) => {
    saved.push([root, root.innerHTML]);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [];
    while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const frag = document.createDocumentFragment();
      for (const part of node.nodeValue.split(/(\s+)/)) {
        if (!part) continue;
        if (/^\s+$/.test(part) || chars.length > MAX_CH) { frag.append(part); continue; }
        const w = document.createElement('span'); w.className = 'egg-w';
        for (const ch of part) {
          const c = document.createElement('span'); c.className = 'egg-ch'; c.textContent = ch; w.append(c);
          chars.push({ el: c, dx: rnd(-1, 1), dy: rnd(-1, 1), dz: rnd(-1, 1), r: rnd(-1, 1), ph: rnd(0, TAU) });
        }
        frag.append(w);
      }
      node.replaceWith(frag);
    }
  };
  const frame = (now) => {
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    const f = nowMs() / 50, t = nowMs() / 1000, T = now / 1000;
    bS += (level(env.bass, f) - bS) * ease(dt, 6);
    hS += (level(env.high, f) - hS) * ease(dt, 6);
    const i = Math.floor(f);
    if (i !== lastI) { if (env.kickSet.has(i)) kick = 1; lastI = i; }
    kick *= Math.exp(-dt * 5);
    kS += (kick - kS) * ease(dt, 18);
    eS += ((on ? 1 : 0) - eS) * ease(dt, on ? 1.6 : 3);
    ang += dt * (0.2 + 0.5 * bS + 0.3 * hS);
    const bar = box.getBoundingClientRect(), CX = bar.left + bar.width / 2, CY = bar.top + bar.height / 2;
    const R = Math.min(innerWidth, innerHeight) * 0.34 * (1 + 0.2 * bS + 0.15 * kS), L = Math.min(bar.width, innerWidth * 0.8);
    const k = Math.floor(t / SHAPE_SEC) % SHAPES.length, n = pieces.length;
    const tilt = 0.35 + 0.15 * Math.sin(T * 0.35), yaw = 0.35 * Math.sin(T * 0.22);
    const cX = Math.cos(tilt), sX = Math.sin(tilt), cY = Math.cos(yaw), sY = Math.sin(yaw);
    const shake = 2 + 9 * bS + 10 * kS; // 저음·킥에 맞춘 떨림 크기(px)
    const a = ease(dt, on ? 2.2 : 3.2);
    let moving = eS * 100;
    pieces.forEach((p, idx) => {
      let tx = 0, ty = 0, tz = 0, rx = 0, ry = 0, rz = 0, sc = 1;
      if (on) {
        const [x, y, z] = SHAPES[k](idx / n, ang, R, L, n);
        const y1 = y * cX - z * sX, z1 = y * sX + z * cX, x2 = x * cY + z1 * sY, z2 = -x * sY + z1 * cY;
        tx = CX + x2 - p.cx; ty = CY + y1 - p.cy; tz = z2 * 1.3;
        rx = tilt * 25 + Math.sin(ang * 2 + idx) * 8; ry = Math.max(-30, Math.min(30, Math.sin(ang + idx) * 22 + yaw * 20)); rz = Math.sin(ang + idx * 0.7) * 12 * (0.5 + kS);
        sc = p.fit * (1 + 0.1 * kS);
      }
      const st = p.st;
      st.x += (tx - st.x) * a; st.y += (ty - st.y) * a; st.z += (tz - st.z) * a; st.s += (sc - st.s) * a;
      st.rx += (rx - st.rx) * a; st.ry += (ry - st.ry) * a; st.rz += (rz - st.rz) * a;
      moving = Math.max(moving, Math.abs(st.x), Math.abs(st.y), Math.abs(st.z), Math.abs(st.s - 1) * 100);
      const jx = Math.sin(T * 47 + p.ph) * shake * eS, jy = Math.cos(T * 53 + p.ph) * shake * eS;
      p.el.style.transform = `perspective(800px) translate3d(${(st.x + jx).toFixed(1)}px,${(st.y + jy).toFixed(1)}px,${st.z.toFixed(1)}px) rotateX(${st.rx.toFixed(1)}deg) rotateY(${st.ry.toFixed(1)}deg) rotateZ(${st.rz.toFixed(1)}deg) scale(${st.s.toFixed(3)})`;
    });
    // 부품: 킥마다 카드에서 바깥으로 떨어져 나와 앞뒤로 벌어졌다가 붙음
    const spread = eS * (14 + 70 * kS + 25 * bS);
    for (const q of parts) {
      q.el.style.transform = `translate3d(${(q.dx * spread).toFixed(1)}px,${(q.dy * spread).toFixed(1)}px,${(q.dz * spread * 2).toFixed(1)}px) rotate(${(q.r * spread * 0.4).toFixed(1)}deg)`;
    }
    // 글자: 한 글자씩 흩어져 떠다니고, 고음에 더 넓게, 저음에 떨림
    const cs = eS * (6 + 40 * kS + 30 * hS), cj = eS * (1 + 4 * bS);
    for (const c of chars) {
      const x = c.dx * cs + Math.sin(T * 2 + c.ph) * 5 * eS + Math.sin(T * 61 + c.ph) * cj;
      const y = c.dy * cs + Math.cos(T * 1.7 + c.ph) * 5 * eS + Math.cos(T * 59 + c.ph) * cj;
      c.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${(c.dz * cs * 3).toFixed(1)}px) rotate(${(c.r * (cs * 2 + Math.sin(T + c.ph) * 15 * eS)).toFixed(1)}deg)`;
    }
    if (!on && moving < 0.5) return stop();
    raf = requestAnimationFrame(frame);
  };
  const start = () => {
    for (const el of document.querySelectorAll(TEXT)) splitText(el);
    parts = [...document.querySelectorAll(PARTS)].map((el) => {
      el.classList.add('egg-part');
      return { el, dx: rnd(-1, 1), dy: rnd(-1, 1), dz: rnd(-1, 1), r: rnd(-1, 1) };
    });
    pieces = [...document.querySelectorAll(SEL)].map((el) => {
      const r = el.getBoundingClientRect();
      el.classList.add('egg-piece');
      return { el, cx: r.left + r.width / 2, cy: r.top + r.height / 2, ph: rnd(0, TAU), fit: Math.min(1, 170 / Math.max(r.width, r.height * 1.6, 1)), st: { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1 } };
    });
    document.documentElement.classList.add('egg');
    hint = Object.assign(document.createElement('button'), { type: 'button', className: 'egg-hint', textContent: '🐊 되돌리기 (Esc)' });
    hint.addEventListener('click', toggle);
    document.body.appendChild(hint);
    last = 0; raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    for (const p of pieces) { p.el.style.transform = ''; p.el.classList.remove('egg-piece'); }
    for (const q of parts) { q.el.style.transform = ''; q.el.classList.remove('egg-part'); }
    for (const [el, html] of saved) el.innerHTML = html; // 글자 쪼갠 것을 원래 HTML로 되돌림
    pieces = []; parts = []; chars = []; saved = []; hint?.remove();
    document.documentElement.classList.remove('egg');
  };
  const toggle = async () => {
    if (!env) {
      env = await fetch('assets/pseudo-env.json').then((r) => r.json());
      env.kickSet = new Set(env.kick);
    }
    on = !on;
    if (hint) hint.hidden = !on;
    if (on) { play(); if (!pieces.length) start(); }
  };
  title.addEventListener('dblclick', (ev) => { ev.preventDefault(); getSelection()?.removeAllRanges(); toggle(); });
  addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && on) toggle(); });
}
