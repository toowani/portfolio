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
  let w, ready = false, want = false, seeking = false, d = 0, playing = false;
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
  const vol = box.querySelector('.track-volbar');
  vol.addEventListener('input', () => { if (ready) w.setVolume(Number(vol.value)); });
  bar.addEventListener('input', () => { seeking = true; if (d) cur.textContent = fmt((bar.value / 1000) * d); });
  bar.addEventListener('change', () => { seeking = false; if (ready && d) w.seekTo((bar.value / 1000) * d); });
})();
