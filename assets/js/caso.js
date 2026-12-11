/* Estudo de caso: a conversa do exemplo aparece quando entra na tela. */
(function () {
  var zap = document.getElementById("zap");
  if (!zap) return;
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) { zap.classList.add("ver"); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { zap.classList.add("ver"); io.disconnect(); } });
  }, { threshold: 0.35 });
  io.observe(zap);
})();
