/* Estudo de caso 6 · Volante Calmo (exemplo fictício).
   Movimento da página, régua do antes e depois e os dois lados funcionando de verdade:
   o site do aluno e o painel da Lu, um celular por vez (esquema do caso 1).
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

  /* ================= simulação: um celular por vez, como no caso 1 ================= */
  var sim = $("[data-sim]");
  if (!sim) return;
  var tela = $("[data-tela]", sim), passos = $$(".passo", sim), abas = $$(".aba", sim);
  var ant = $("[data-ant]", sim), prox = $("[data-prox]", sim), recomecar = $("[data-recomecar]", sim), onde = $("[data-onde]", sim);
  var exemplo = $("[data-exemplo]", sim);
  var frames = {};
  $$("iframe[data-aparelho]", tela).forEach(function (f) { frames[f.getAttribute("data-aparelho")] = f; });
  var atual = 0, tentativa = 0;

  /* o site tem 390px de largura; a altura acompanha a tela do celular, para caber inteiro na janela */
  function encaixa() {
    var w = tela.clientWidth, h = tela.clientHeight; if (!w) return;
    var s = w / 390;
    Object.keys(frames).forEach(function (k) {
      var f = frames[k];
      f.style.width = "390px";
      f.style.height = Math.round(h / s) + "px";
      f.style.transform = "scale(" + s + ")";
    });
  }

  /* bolinha de "toque aqui" dentro do celular (mesma origem, só troca de classe) */
  function docDe(lado) { try { return frames[lado].contentDocument; } catch (e) { return null; } }
  /* a dica pode ter alternativas separadas por "||": vale a primeira visível, ainda não tocada nem marcada */
  function achaAlvo(d, sel) {
    var cands = sel.split("||");
    for (var i = 0; i < cands.length; i++) {
      var el = d.querySelector(cands[i].trim());
      if (!el || el.hidden || el.__tocado || !el.getClientRects().length) continue;
      var inp = el.matches("input") ? el : el.querySelector("input");
      if (inp && inp.checked) continue;
      return el;
    }
    return null;
  }
  /* se o alvo está fora da tela do celular, rola só o celular (nunca a página de fora) */
  var rolado = {}, tentativas = 0;
  function mostra(d, alvo, chave) {
    if (rolado[chave]) return;
    rolado[chave] = true;
    var w = d.defaultView, r = alvo.getBoundingClientRect(), h = w.innerHeight;
    if (r.top >= 70 && r.bottom <= h - 90) return;
    w.scrollTo({ top: Math.max(0, w.scrollY + r.top - h * 0.45), behavior: calmo ? "auto" : "smooth" });
  }
  function marcaDica() {
    var li = passos[atual], falta = false, minha = ++tentativa;
    Object.keys(frames).forEach(function (lado) {
      var d = docDe(lado); if (!d || !d.body) { falta = true; return; }
      $$(".dica-alvo", d).forEach(function (e) { e.classList.remove("dica-alvo"); });
      var sel = li.getAttribute("data-dica-" + lado); if (!sel || !frames[lado].classList.contains("ativo")) return;
      var alvo = achaAlvo(d, sel);
      if (!alvo) { falta = true; return; }
      alvo.classList.add("dica-alvo");
      mostra(d, alvo, lado + "|" + (alvo.id || alvo.textContent.trim().slice(0, 24)));
      alvo.addEventListener("click", function () {
        alvo.__tocado = true; alvo.classList.remove("dica-alvo");
        setTimeout(function () { if (minha === tentativa) { tentativas = 0; marcaDica(); } }, 450);
      }, { once: true });
    });
    if (falta && tentativas++ < 30) setTimeout(function () { if (minha === tentativa) marcaDica(); }, 500);
  }
  Object.keys(frames).forEach(function (k) { frames[k].addEventListener("load", function () { setTimeout(marcaDica, 300); }); });

  function vai(i, abrir) {
    atual = Math.max(0, Math.min(passos.length - 1, i));
    var li = passos[atual], lado = li.getAttribute("data-lado"), ultimo = atual === passos.length - 1;
    rolado = {}; tentativas = 0;
    passos.forEach(function (p, k) { p.classList.toggle("ativo", k === atual); });
    abas.forEach(function (b, k) { b.setAttribute("aria-pressed", String(k === atual)); if (k < atual) b.classList.add("visto"); });
    onde.textContent = (atual + 1) + " de " + passos.length;
    ant.disabled = atual === 0;
    prox.hidden = ultimo; recomecar.hidden = !ultimo;
    Object.keys(frames).forEach(function (k) { frames[k].classList.toggle("ativo", k === lado); });
    if (abrir) Object.keys(frames).forEach(function (k) {
      var destino = li.getAttribute("data-ir-" + k);
      if (destino) frames[k].src = destino;
    });
    marcaDica();
  }
  ant.addEventListener("click", function () { vai(atual - 1, true); });
  prox.addEventListener("click", function () { vai(atual + 1, true); if (prox.hidden) recomecar.focus(); });
  abas.forEach(function (b, k) { b.addEventListener("click", function () { vai(k, true); }); });

  /* passo 3: preenche um pedido de mentira, etapa por etapa, para ninguém precisar digitar */
  function marca(d, sel) { var el = d.querySelector(sel); if (el && !el.checked && !el.disabled) el.click(); return !!el; }
  function seguir(d) { var b = d.querySelector("#seguir"); if (b && !b.hidden) b.click(); }
  if (exemplo) exemplo.addEventListener("click", function () {
    var d = docDe("cliente"); if (!d || !d.querySelector("#seguir")) return;
    exemplo.disabled = true;
    var etapas = [
      function () { marca(d, 'input[name="tipo"][value="primeira"]'); },
      function () { marca(d, 'input[name="licenca"][value="sim"]'); },
      function () { seguir(d); },
      function () { marca(d, 'input[name="carro"]'); marca(d, 'input[name="pacote"][value="p5"]'); },
      function () { seguir(d); },
      function () { marca(d, 'input[name="dia"]:not(:disabled)'); marca(d, 'input[name="seg"][value="2"]'); },
      function () {
        // se o dia não tiver duas horas seguidas livres, volta para uma aula só
        if (!d.querySelector('input[name="hora"]:not(:disabled)')) marca(d, 'input[name="seg"][value="1"]');
        marca(d, 'input[name="hora"]:not(:disabled)'); var b = d.querySelector("#bairro"); if (b && !b.value) { b.selectedIndex = 1; b.dispatchEvent(new Event("change", { bubbles: true })); } marca(d, 'input[name="foco"]'); },
      function () { seguir(d); },
      function () {
        [["#nome", "Aluno de teste"], ["#whats", "(19) 91234-5678"]].forEach(function (c) {
          var el = d.querySelector(c[0]); if (!el) return;
          el.value = c[1];
          el.dispatchEvent(new Event("input", { bubbles: true }));
          el.dispatchEvent(new Event("change", { bubbles: true }));
        });
        marca(d, "#aceite");
      }
    ];
    var k = 0;
    (function vaiEtapa() {
      if (docDe("cliente") !== d) { exemplo.disabled = false; return; }
      etapas[k++]();
      if (k < etapas.length) setTimeout(vaiEtapa, calmo ? 60 : 260);
      else { exemplo.disabled = false; exemplo.setAttribute("data-feito", ""); exemplo.textContent = "Pronto, preenchido"; marcaDica(); }
    })();
  });

  /* recomeçar: apaga os pedidos de teste deste navegador e volta ao passo 1 */
  recomecar.addEventListener("click", function () {
    try { localStorage.removeItem("volante.v2"); } catch (e) {}
    if (exemplo) { exemplo.removeAttribute("data-feito"); exemplo.textContent = "Preencher com um exemplo"; }
    abas.forEach(function (b) { b.classList.remove("visto"); });
    frames.dona.src = "painel/index.html?aba=pedidos";
    vai(0, true); prox.focus();
  });

  vai(0, false);
  var pend = false;
  addEventListener("resize", function () { if (!pend) { pend = true; requestAnimationFrame(function () { pend = false; encaixa(); }); } });
  encaixa();
})();
