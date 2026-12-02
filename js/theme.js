/* toowani.com 공통 테마: 기본 라이트, 다크는 선택. 쿠키(Domain=.toowani.com)로 서브도메인끼리 공유.
   <head>에서 동기로 불러 첫 그림 전에 html[data-theme]를 정해 깜빡임을 막는다. */
(function () {
  var h = document.documentElement;
  function get() { return (document.cookie.match(/(?:^|; )theme=(dark|light)/) || [])[1] || "light"; }
  function paint(t) {
    h.dataset.theme = t;
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.content = t === "dark" ? "#17171c" : "#ffffff";
    var bs = document.querySelectorAll("[data-theme-toggle]");
    for (var i = 0; i < bs.length; i++) {
      bs[i].textContent = t === "dark" ? "☀️" : "🌙";
      bs[i].setAttribute("aria-label", t === "dark" ? "라이트 모드 전환" : "다크 모드 전환");
      bs[i].title = bs[i].getAttribute("aria-label");
    }
  }
  function set(t) {
    var d = /(^|\.)toowani\.com$/.test(location.hostname) ? "; Domain=.toowani.com" : "";
    document.cookie = "theme=" + t + "; Path=/; Max-Age=31536000; SameSite=Lax" + d;
    paint(t);
  }
  window.toowaniTheme = { get: get, set: set, paint: paint };
  h.dataset.theme = get();
  document.addEventListener("DOMContentLoaded", function () { paint(get()); });
  // 자체 클릭 처리가 없는 버튼(첫 화면)만: data-theme-toggle="auto"
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest('[data-theme-toggle="auto"]');
    if (b) set(h.dataset.theme === "dark" ? "light" : "dark");
  });
})();
