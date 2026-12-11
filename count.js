/* Anonymous usage counts for the committee (shown on the stats page).
   Nothing personal is sent: only "a phone opened the app today", "a phone installed it",
   or "a phone opened this menu today". Each phone counts once per day (installs once ever). */
(function () {
  var URL = "https://todayslunch.app/api/wyd/hit";
  function hit(o) {
    try {
      var body = JSON.stringify(o);
      if (navigator.sendBeacon && navigator.sendBeacon(URL, new Blob([body], { type: "text/plain" }))) return;
      fetch(URL, { method: "POST", mode: "no-cors", keepalive: true, body: body }).catch(function () {});
    } catch (e) {}
  }
  var day = new Date().toLocaleDateString("en-CA");
  function oncePerDay(key, o) {
    try { if (localStorage.getItem(key) === day) return; localStorage.setItem(key, day); } catch (e) { return; }
    hit(o);
  }
  var standalone = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  var page = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") || "index";
  if (page === "index") {
    if (standalone) {
      try { if (!localStorage.getItem("wyd-c-installed")) { localStorage.setItem("wyd-c-installed", "1"); hit({ type: "install" }); } } catch (e) {}
      oncePerDay("wyd-c-open", { type: "open" });
    } else {
      oncePerDay("wyd-c-visit", { type: "visit", src: /KAKAOTALK/i.test(navigator.userAgent) ? "kakao" : "direct" });
    }
  } else {
    oncePerDay("wyd-c-" + page, { type: "page", page: page });
  }
})();
