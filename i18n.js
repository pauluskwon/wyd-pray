/* ============================================================
   Language switch (English / 한글) for every page.
   - The choice is saved on the phone and used on every page.
   - Fixed text:  <span data-ko="한글">English</span>
   - Page data:   T("English","한글")  or  TF(item,"title") reads
                  item.title / item.titleKo (falls back to English
                  when the Korean is missing, so nothing is ever blank).
   ============================================================ */
(function () {
  var KEY = "wyd-lang";
  var lang = "en";
  try { if (localStorage.getItem(KEY) === "ko") lang = "ko"; } catch (e) {}
  window.LANG = lang;
  window.T = function (en, ko) { return window.LANG === "ko" && ko != null && ko !== "" ? ko : en; };
  window.TF = function (o, k) {
    if (!o) return "";
    var ko = o[k + "Ko"];
    return window.LANG === "ko" && ko != null && ko !== "" && !(Array.isArray(ko) && !ko.length) ? ko : o[k];
  };
  var st = document.createElement("style");
  st.textContent = "html[lang=ko] body{word-break:keep-all;overflow-wrap:anywhere}";
  (document.head || document.documentElement).appendChild(st);
  document.documentElement.lang = lang;

  function apply() {
    var L = window.LANG, root = document.documentElement;
    root.lang = L;
    if (!root.hasAttribute("data-title-en")) root.setAttribute("data-title-en", document.title);
    var tk = root.getAttribute("data-title-ko");
    document.title = L === "ko" && tk ? tk : root.getAttribute("data-title-en");
    document.querySelectorAll("[data-ko]").forEach(function (el) {
      if (!el.hasAttribute("data-en")) el.setAttribute("data-en", el.innerHTML);
      el.innerHTML = L === "ko" ? el.getAttribute("data-ko") : el.getAttribute("data-en");
    });
    document.querySelectorAll("[data-ko-label]").forEach(function (el) {
      if (!el.hasAttribute("data-en-label")) el.setAttribute("data-en-label", el.getAttribute("aria-label") || "");
      el.setAttribute("aria-label", L === "ko" ? el.getAttribute("data-ko-label") : el.getAttribute("data-en-label"));
    });
    document.querySelectorAll("[data-lang]").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-lang") === L ? "true" : "false");
    });
  }
  window.setLang = function (l) {
    l = l === "ko" ? "ko" : "en";
    if (l === window.LANG) return;
    window.LANG = l;
    try { localStorage.setItem(KEY, l); } catch (e) {}
    apply();
    window.dispatchEvent(new Event("langchange"));
  };
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-lang]");
    if (b) window.setLang(b.getAttribute("data-lang"));
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", apply);
  else apply();
  /* another tab or page changed the language */
  window.addEventListener("pageshow", function () {
    var v = "en";
    try { if (localStorage.getItem(KEY) === "ko") v = "ko"; } catch (e) {}
    if (v !== window.LANG) { window.LANG = v; apply(); window.dispatchEvent(new Event("langchange")); }
  });
})();
