/* Estudo de caso 5 · Studio Maré (exemplo fictício).
   Movimento da página, régua do antes e depois e os dois lados funcionando de verdade:
   a página da cliente num celular e o painel da dona num computador.
   Nada muda sozinho: os passos só avançam quando a pessoa toca. */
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

  /* ---------- régua do antes e depois ---------- */
  var regua = $("[data-regua]"), rIn = $("[data-regua-input]");
  if (regua && rIn) {
    if (innerWidth < 700) rIn.value = 78;
    var poe = function () { regua.style.setProperty("--pos", rIn.value + "%"); };
    rIn.addEventListener("input", poe);
    poe();
  }

  /* ================= os dois lados, dentro dos aparelhos ================= */
  var palcos = $("[data-palcos]");
  if (!palcos) return;
  var TELAS = { cel: { w: 390, h: 844, px: 20, py: 20 }, tab: { w: 820, h: 1180, px: 28, py: 28 }, pc: { w: 1440, h: 900, px: 20, py: 36 } };
  var legDona = $("[data-legenda-dona]");
  var LEG = {
    pc: "A dona, no computador. No celular e no tablet, o painel funciona igual.",
    cel: "A dona, no celular. No computador e no tablet, o painel funciona igual.",
    tab: "A dona, no tablet. No celular e no computador, o painel funciona igual."
  };
  var aparelhos = $$("[data-aparelho]").map(function (ap) {
    return { lado: ap.getAttribute("data-aparelho"), ap: ap, palco: ap.parentNode, frame: $("iframe", ap) };
  });

  function encaixa() {
    /* tela estreita: o painel da dona também vira celular, para dar para ler */
    var dona = innerWidth < 760 ? "cel" : innerWidth < 1280 ? "tab" : "pc";
    /* altura mínima para o texto de dentro continuar legível; a página rola se precisar */
    var altura = Math.max(640, Math.min(innerHeight * 0.88, 880));
    aparelhos.forEach(function (a) {
      var tipo = a.lado === "dona" ? dona : "cel";
      if (a.ap.getAttribute("data-tela") !== tipo) {
        a.ap.setAttribute("data-tela", tipo);
        if (a.lado === "dona" && legDona) legDona.textContent = LEG[tipo];
      }
      var largura = a.palco.clientWidth;
      if (!largura) return;
      var t = TELAS[tipo], s = Math.min(1, (largura - t.px) / t.w, (altura - t.py) / t.h);
      a.ap.style.width = Math.round(t.w * s + t.px) + "px";
      a.ap.style.height = Math.round(t.h * s + t.py) + "px";
      a.frame.style.width = t.w + "px";
      a.frame.style.height = t.h + "px";
      a.frame.style.transform = "scale(" + s + ")";
    });
  }
  function mostraLado(lado) {
    palcos.setAttribute("data-ver", lado);
    $$(".lados [data-ver]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-ver") === lado)); });
    encaixa();
  }
  $$(".lados [data-ver]").forEach(function (b) { b.addEventListener("click", function () { mostraLado(b.getAttribute("data-ver")); }); });

  /* passos guiados: Anterior e Próximo */
  var guia = $("[data-guia]");
  if (guia) {
    var passos = $$(".guia__passos li", guia), pontos = $$(".guia__pontos li", guia);
    var ant = $("[data-guia-ant]", guia), prox = $("[data-guia-prox]", guia), n = $("[data-guia-n]", guia);
    var atual = 0;
    var vai = function (i, abrir) {
      atual = Math.max(0, Math.min(passos.length - 1, i));
      var li = passos[atual];
      passos.forEach(function (p, k) { p.hidden = k !== atual; });
      pontos.forEach(function (p, k) { p.className = k < atual ? "feito" : k === atual ? "agora" : ""; });
      n.textContent = "Passo " + (atual + 1) + " de " + passos.length;
      ant.disabled = atual === 0;
      prox.disabled = atual === passos.length - 1;
      mostraLado(li.getAttribute("data-lado"));
      if (abrir) aparelhos.forEach(function (a) {
        var destino = li.getAttribute("data-ir-" + a.lado);
        if (destino) a.frame.src = "site/" + destino;
      });
    };
    ant.addEventListener("click", function () { vai(atual - 1, true); });
    prox.addEventListener("click", function () { vai(atual + 1, true); });
    vai(0, false);
  }

  var pend = false;
  addEventListener("resize", function () { if (!pend) { pend = true; requestAnimationFrame(function () { pend = false; encaixa(); }); } });
  encaixa();
})();
