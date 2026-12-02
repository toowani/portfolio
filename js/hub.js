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
  stage(box, nowMs, play);
  const vol = box.querySelector('.track-volbar');
  vol.addEventListener('input', () => { if (ready) w.setVolume(Number(vol.value)); });
  bar.addEventListener('input', () => { seeking = true; if (d) cur.textContent = fmt((bar.value / 1000) * d); });
  bar.addEventListener('change', () => { seeking = false; if (ready && d) w.seekTo((bar.value / 1000) * d); });
})();

// 이스터에그: 대표곡 제목을 두 번 누르면 주변 요소가 화면 가장자리로 밀려나고, 가운데에 가사 타이포그래피가 뜬다.
//  - 가사: archive의 rtf. 줄 시작 시각은 보컬 스템을 whisper로 받아쓴 단어 타이밍.
//    한 줄이 평균 1초라 읽기 어려워서, 뜻이 이어지는 줄을 2~3줄씩 묶어 한 화면에 2~4초 머물게 함.
//  - 글자는 줄 시작에 맞춰 3D로 날아와 박히고, 묶음이 바뀌면 흩어지며 사라진다. 이모지·악어·앨범 커버가 둘레를 떠다닌다.
//  - 소리 데이터(assets/pseudo-env.json)는 음원에서 0.05초 단위로 미리 뽑아 둔 것 — 위젯 오디오는 교차 출처라 직접 분석 불가.
function stage(box, nowMs, play) {
  const title = box.querySelector('.track-title');
  if (!title) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CROC = 'img:assets/favicon.svg', COVER = 'img:assets/cover-pseudonecrosis.jpg';
  // [묶음 시작, [[줄 시작, 글, 클래스]...], [이모지/이미지...]]
  const G = [
    [0, [[0, 'back to basic'], [0.8, 'do my race']], ['🔙', '🏁']],
    [1.2, [[1.2, '여긴 아냐 어드벤쳐'], [2.6, '되겠지 미로']], ['🗺️', '🌀']],
    [3.7, [[3.7, '챙겨봐 두 눈'], [4.6, '2 packs on my back'], [5.5, 'you kick off']], ['👀', '🎒', '⚽']],
    [6.9, [[6.9, '난 느꼈어 내리막길'], [8.1, '여긴 가속이 붙거든']], ['🎢', '🚀']],
    [9.1, [[9.1, 'P4L'], [10.2, '아님 못해요 brother']], [CROC, '🤝', CROC]],
    [11.1, [[11.1, 'vision은 canon'], [11.9, '동급 혹은 그 이상이'], [13.3, '되지 난 다 걸어']], ['📸', '⚖️', '🎲']],
    [14.5, [[14.5, 'do my things'], [15.1, '그리지 꿈을 선명하게']], ['🛠️', '🌈']],
    [16.6, [[16.6, '왜 상대하려 해'], [17.5, '넌 내 상대가 안 되는데']], ['🥊', '🙅']],
    [19.1, [[19.1, '꿈만 좇는 개가 됐네'], [20.7, '미친 개처럼 짖어볼게']], ['🐕', '🐺', '💭']],
    [22.8, [[22.8, 'RIP your thing'], [23.7, '난 챙겨볼게 내 인생']], ['🪦', '🔥']],
    [26.4, [[26.4, 'PSEUDONECROSIS'], [27.2, 'SEMIDIGITAL (feat. wani)', 'credit'], [27.8, 'prod. semidigital', 'credit']], [COVER, '🎧', CROC]],
  ];
  const SEL = '.photo-box, .term, .hero h1, .lede, .mail, .socials .btn, .fact, .sec-head, .tl-head, .tl-year, .project-grid > *';
  const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a);
  const ease = (dt, r) => 1 - Math.exp(-dt * r);
  const back = (x) => { const c = 1.7; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; }; // 살짝 넘쳤다 돌아오는 등장 곡선
  const clamp = (x) => Math.max(0, Math.min(1, x));
  let env, on = false, raf = 0, last = 0, pieces = [], view, groups = [], cur = -1, hint, eS = 0, bS = 0, hS = 0, kick = 0, kS = 0, lastI = -1;
  const level = (arr, f) => { const i = Math.floor(f), t = f - i; return ((arr[i] ?? 0) * (1 - t) + (arr[i + 1] ?? 0) * t) / 99; };

  const makeGroup = (gi) => {
    const [, lines, emos] = G[gi], el = document.createElement('div');
    el.className = `stage-group v${gi % 4}`;
    const chars = [], sprites = [];
    lines.forEach(([t0, text, cls], li) => {
      const t1 = lines[li + 1]?.[0] ?? t0 + 1, line = document.createElement('div');
      line.className = 'stage-line' + (cls ? ' ' + cls : '');
      const words = text.split(' ');
      words.forEach((w, wi) => {
        const ws = document.createElement('span'); ws.className = 'stage-word';
        const at = t0 + (Math.min(t1 - t0, 1.2) * 0.7 * wi) / words.length;
        [...w].forEach((ch, ci) => {
          const c = document.createElement('span'); c.className = 'stage-ch'; c.textContent = ch; ws.append(c);
          chars.push({ el: c, at: at + ci * 0.015, dx: rnd(-1, 1) * 240, dy: rnd(-1, 1) * 180, dz: rnd(300, 800), r: rnd(-100, 100), ox: rnd(-1, 1), oy: rnd(-1, 1), ph: rnd(0, TAU) });
        });
        line.append(ws, ' ');
      });
      el.append(line);
    });
    emos.forEach((e, k) => {
      const sp = document.createElement('span'); sp.className = 'stage-emo';
      if (e.startsWith('img:')) { const im = new Image(); im.src = e.slice(4); im.alt = ''; sp.append(im); sp.classList.add('img'); }
      else sp.textContent = e;
      const a = (k / emos.length) * TAU + rnd(-0.5, 0.5) + gi;
      sprites.push({ el: sp, at: G[gi][0] + 0.2 + k * 0.35, a, rx: rnd(0.32, 0.42), ry: rnd(0.28, 0.36), spin: rnd(-40, 40), ph: rnd(0, TAU), swim: e === CROC });
      view.append(sp);
    });
    view.append(el);
    return { el, chars, sprites, out: -1 };
  };
  const frame = (now) => {
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    const t = nowMs() / 1000, f = t * 20, T = now / 1000;
    if (env) {
      bS += (level(env.bass, f) - bS) * ease(dt, 7); hS += (level(env.high, f) - hS) * ease(dt, 7);
      const i = Math.floor(f); if (i !== lastI) { if (env.kickSet.has(i)) kick = 1; lastI = i; }
    }
    kick *= Math.exp(-dt * 6); kS += (kick - kS) * ease(dt, 20);
    eS += ((on ? 1 : 0) - eS) * ease(dt, on ? 2.4 : 3.5);
    // 1) 주변 요소를 가장자리로
    const W = innerWidth, H = innerHeight, R0 = Math.hypot(W, H) * 0.42;
    let moving = eS * 100;
    for (const p of pieces) {
      let tx = 0, ty = 0, rz = 0, sc = 1, op = 1;
      if (on) {
        if (p.track) { tx = W / 2 - p.cx; ty = H - 64 - p.cy; }
        else {
          const vx = p.cx - W / 2, vy = p.cy - H / 2, d = Math.hypot(vx, vy) || 1, push = Math.max(0, R0 - d) + 40;
          tx = (vx / d) * push * (1 + 0.15 * kS); ty = (vy / d) * push * (1 + 0.15 * kS); rz = (vx / d) * 6; sc = 0.85; op = 0.35;
        }
      }
      const st = p.st, a = ease(dt, on ? 3 : 4);
      st.x += (tx - st.x) * a; st.y += (ty - st.y) * a; st.r += (rz - st.r) * a; st.s += (sc - st.s) * a; st.o += (op - st.o) * a;
      moving = Math.max(moving, Math.abs(st.x), Math.abs(st.y), Math.abs(st.s - 1) * 100);
      p.el.style.transform = `translate(${st.x.toFixed(1)}px,${st.y.toFixed(1)}px) rotate(${st.r.toFixed(2)}deg) scale(${st.s.toFixed(3)})`;
      if (!p.track) p.el.style.opacity = st.o.toFixed(3);
    }
    // 2) 가사 묶음
    view.style.opacity = eS.toFixed(3);
    view.style.setProperty('--pulse', (1 + 0.06 * bS + 0.04 * kS).toFixed(3));
    let gi = -1; for (let j = 0; j < G.length; j++) if (G[j][0] <= t) gi = j;
    if (on && gi !== cur) {
      for (const g of groups) if (g.out < 0) g.out = T;
      if (gi >= 0) groups.push(makeGroup(gi));
      cur = gi;
    }
    groups = groups.filter((g) => {
      if (g.out >= 0 && T - g.out > 0.9) { g.el.remove(); g.sprites.forEach((s) => s.el.remove()); return false; }
      return true;
    });
    for (const g of groups) {
      const q = g.out < 0 ? 0 : clamp((T - g.out) / 0.8);
      g.chars.forEach((c, n) => {
        const p = still ? 1 : clamp((t - c.at) / 0.35), e = back(p);
        const jx = Math.sin(T * 40 + c.ph) * hS * 2.5, bounce = -Math.abs(Math.sin(n * 0.9 + T * 2)) * kS * 18;
        const x = c.dx * (1 - e) + c.ox * q * 420 + jx, y = c.dy * (1 - e) + c.oy * q * 300 + bounce + q * q * 200;
        const z = c.dz * (1 - e) - q * 400, r = c.r * (1 - e) + c.ox * q * 180;
        c.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotate(${r.toFixed(1)}deg)`;
        c.el.style.opacity = (Math.min(1, p * 2) * (1 - q)).toFixed(3);
        c.el.classList.toggle('hit', p > 0 && p < 1);
      });
      for (const s of g.sprites) {
        const p = still ? 1 : clamp((t - s.at) / 0.5), e = back(p);
        let x, y;
        if (s.swim) { // 악어는 화면을 가로질러 헤엄침
          const u = ((T * 0.12 + s.ph) % 1.4) - 0.2;
          x = (u - 0.5) * W; y = Math.sin(T * 2 + s.ph) * 24 + (s.a % 2 > 1 ? -1 : 1) * H * 0.3;
        } else {
          const a = s.a + T * 0.25;
          x = Math.cos(a) * W * s.rx; y = Math.sin(a) * H * s.ry + Math.sin(T * 1.6 + s.ph) * 14;
        }
        x += s.ox ?? 0; y -= q * 160;
        const sc = e * (1 + 0.25 * kS) * (1 - q * 0.5), rot = Math.sin(T + s.ph) * s.spin + (1 - e) * 180;
        s.el.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${rot.toFixed(1)}deg) scale(${sc.toFixed(3)})${s.swim ? ' scaleX(-1)' : ''}`;
        s.el.style.opacity = (Math.min(1, p * 2) * (1 - q)).toFixed(3);
      }
    }
    if (!on && moving < 0.5 && eS < 0.01) return stop();
    raf = requestAnimationFrame(frame);
  };
  const start = () => {
    const vr = (r) => r.bottom > 0 && r.top < innerHeight;
    pieces = [...document.querySelectorAll(SEL)].filter((el) => vr(el.getBoundingClientRect())).concat(box).map((el) => {
      const r = el.getBoundingClientRect(); el.classList.add('stage-piece');
      return { el, track: el === box, cx: r.left + r.width / 2, cy: r.top + r.height / 2, st: { x: 0, y: 0, r: 0, s: 1, o: 1 } };
    });
    view = document.createElement('div'); view.className = 'stage'; view.setAttribute('aria-hidden', 'true');
    document.body.append(view);
    document.documentElement.classList.add('staging');
    hint = Object.assign(document.createElement('button'), { type: 'button', className: 'stage-exit', textContent: '🐊 돌아가기 (Esc)' });
    hint.addEventListener('click', toggle);
    document.body.append(hint);
    cur = -1; last = 0; raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    for (const p of pieces) { p.el.style.transform = ''; p.el.style.opacity = ''; p.el.classList.remove('stage-piece'); }
    pieces = []; groups = []; view?.remove(); hint?.remove();
    document.documentElement.classList.remove('staging');
  };
  const toggle = async () => {
    if (!env) {
      env = await fetch('assets/pseudo-env.json').then((r) => r.json()).catch(() => null);
      if (env) env.kickSet = new Set(env.kick);
    }
    on = !on;
    if (hint) hint.hidden = !on;
    if (on) { play(); if (!pieces.length) start(); }
    else for (const g of groups) if (g.out < 0) g.out = performance.now() / 1000;
  };
  title.addEventListener('dblclick', (ev) => { ev.preventDefault(); getSelection()?.removeAllRanges(); toggle(); });
  addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && on) toggle(); });
}
