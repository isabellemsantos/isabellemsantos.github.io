/* Estudo de caso (modelo 2): entrada da abertura, conversa do exemplo e capítulo atual no menu. */
(function () {
  var calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var io = "IntersectionObserver" in window;

  requestAnimationFrame(function () { requestAnimationFrame(function () { document.body.classList.add("pronto"); }); });

  var zap = document.getElementById("zap");
  if (zap) {
    if (!io || calmo) zap.classList.add("ver");
    else {
      var oz = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { zap.classList.add("ver"); oz.disconnect(); } });
      }, { threshold: 0.35 });
      oz.observe(zap);
    }
  }

  var links = [].slice.call(document.querySelectorAll(".capitulos a"));
  if (!links.length || !io) return;
  var porId = {};
  links.forEach(function (a) { porId[a.getAttribute("href").slice(1)] = a; });
  var visiveis = {};
  var oc = new IntersectionObserver(function (es) {
    es.forEach(function (e) { visiveis[e.target.id] = e.isIntersecting; });
    var atual = null;
    links.forEach(function (a) { var id = a.getAttribute("href").slice(1); if (visiveis[id] && !atual) atual = a; });
    links.forEach(function (a) { if (a === atual) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    if (atual && atual.scrollIntoView && atual.parentNode.parentNode.scrollWidth > atual.parentNode.parentNode.clientWidth) {
      var ol = atual.parentNode.parentNode; ol.scrollTo({ left: atual.offsetLeft - 20, behavior: calmo ? "auto" : "smooth" });
    }
  }, { rootMargin: "-45% 0px -50% 0px" });
  Object.keys(porId).forEach(function (id) { var s = document.getElementById(id); if (s) oc.observe(s); });
})();
