/* Estudo de caso 4 · Rabo Abanando (exemplo fictício).
   Movimento da página e o site de verdade dentro de um celular, um tablet ou um computador.
   Nada muda sozinho: a tela e o atalho mudam só quando a pessoa toca. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var temIO = "IntersectionObserver" in window;

  requestAnimationFrame(function () { requestAnimationFrame(function () { document.body.classList.add("pronto"); }); });

  /* ---------- números que contam ---------- */
  function fmt(n) { return Math.round(n).toLocaleString("pt-BR"); }
  function contar(el, ate, ms) {
    if (calmo) { el.textContent = fmt(ate); return; }
    var t0 = null;
    function passo(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(ate * e);
      if (p < 1) requestAnimationFrame(passo);
    }
    requestAnimationFrame(passo);
  }

  /* ---------- blocos que sobem ao aparecer ---------- */
  var sobe = $$("[data-sobe]");
  function revelar(el) {
    el.classList.add("ver");
    $$("[data-conta-ate]", el).forEach(function (n) { contar(n, +n.getAttribute("data-conta-ate"), 1100); });
  }
  if (calmo || !temIO) sobe.forEach(function (e) { e.classList.add("ver"); });
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { revelar(e.target); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -12% 0px" });
    sobe.forEach(function (e) { io.observe(e); });
  }

  /* ---------- conversa do problema ---------- */
  var zap = $("[data-zap]");
  if (zap) {
    if (calmo || !temIO) zap.classList.add("ver");
    else {
      var oz = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { zap.classList.add("ver"); oz.disconnect(); } }, { threshold: .4 });
      oz.observe(zap);
    }
  }

  /* ---------- capítulo atual no menu ---------- */
  var links = $$(".capitulos a");
  if (temIO && links.length) {
    var vis = {};
    var oc = new IntersectionObserver(function (es) {
      es.forEach(function (e) { vis[e.target.id] = e.isIntersecting; });
      var atual = null;
      links.forEach(function (a) { if (!atual && vis[a.getAttribute("href").slice(1)]) atual = a; });
      links.forEach(function (a) { if (a === atual) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(function (a) { var s = document.getElementById(a.getAttribute("href").slice(1)); if (s) oc.observe(s); });
  }

  /* ================= o site dentro do aparelho ================= */
  var ap = $("[data-aparelho]");
  if (!ap) return;
  var palco = ap.parentNode, frame = $("iframe", ap), legenda = $("[data-legenda]");
  var TELAS = {
    cel: { w: 390, h: 844, px: 20, py: 20, txt: "No celular, a barra com Preços, Leva e traz e Agendar banho aparece no pé da tela depois do início." },
    tab: { w: 820, h: 1180, px: 28, py: 28, txt: "No tablet em pé, o site segue o desenho do celular, com o cartão do bairro logo abaixo do título." },
    pc: { w: 1440, h: 900, px: 20, py: 36, txt: "No computador, o cartão do bairro fica ao lado do título, em cima do vídeo." }
  };
  var tela = innerWidth < 700 ? "cel" : "pc";

  function encaixa() {
    var t = TELAS[tela];
    var largura = palco.clientWidth, altura = Math.min(innerHeight * 0.84, 900);
    var s = Math.min(1, (largura - t.px) / t.w, (altura - t.py) / t.h);
    ap.style.width = Math.round(t.w * s + t.px) + "px";
    ap.style.height = Math.round(t.h * s + t.py) + "px";
    frame.style.width = t.w + "px";
    frame.style.height = t.h + "px";
    frame.style.transform = "scale(" + s + ")";
  }
  function escolhe(nova) {
    tela = nova;
    ap.setAttribute("data-tela", nova);
    $$("[data-tela]", $(".telas")).forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-tela") === nova)); });
    if (legenda) legenda.textContent = TELAS[nova].txt;
    encaixa();
  }
  $$(".telas [data-tela]").forEach(function (b) { b.addEventListener("click", function () { escolhe(b.getAttribute("data-tela")); }); });
  $$("[data-ir]").forEach(function (b) {
    b.addEventListener("click", function () {
      $$("[data-ir]").forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); });
      frame.src = "site/" + b.getAttribute("data-ir");
    });
  });
  var pend = false;
  addEventListener("resize", function () { if (!pend) { pend = true; requestAnimationFrame(function () { pend = false; encaixa(); }); } });
  escolhe(tela);
})();
