/* Estudo de caso 1 · Ateliê Nácar (exemplo fictício).
   Movimento da página, simulação do WhatsApp com o celular fixo e a conta do tempo.
   Não envia nada e não guarda nada: tudo acontece só no navegador. */
(function () {
  "use strict";
  var calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var temIO = "IntersectionObserver" in window;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var IC_AUTO = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
  var IC_LISTA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h9"/></svg>';

  requestAnimationFrame(function () { requestAnimationFrame(function () { document.body.classList.add("pronto"); }); });

  /* ---------- títulos linha por linha ---------- */
  function partirLinhas(h) {
    var texto = h.textContent.trim();
    var palavras = texto.split(/\s+/);
    h.textContent = "";
    var spans = palavras.map(function (p, i) {
      var s = document.createElement("span");
      s.textContent = p + (i < palavras.length - 1 ? " " : "");
      h.appendChild(s);
      return s;
    });
    var linhas = [], topo = null;
    spans.forEach(function (s) {
      if (s.offsetTop !== topo) { linhas.push([]); topo = s.offsetTop; }
      linhas[linhas.length - 1].push(s.textContent);
    });
    h.textContent = "";
    h.setAttribute("aria-label", texto);
    linhas.forEach(function (l, i) {
      var fora = document.createElement("span");
      fora.className = "linha";
      fora.setAttribute("aria-hidden", "true");
      var dentro = document.createElement("span");
      dentro.textContent = l.join("");
      dentro.style.transitionDelay = (i * 0.09) + "s";
      fora.appendChild(dentro);
      h.appendChild(fora);
    });
    h._texto = texto;
  }
  function devolverTexto(h) {
    setTimeout(function () { if (h._texto) { h.textContent = h._texto; h.removeAttribute("aria-label"); } }, 1400);
  }

  var titulos = $$("[data-linhas]");
  var sobe = $$("[data-sobe]");

  function revelar(el) {
    el.classList.add("ver");
    if (el.hasAttribute("data-linhas")) devolverTexto(el);
    var n = el.querySelector("[data-conta-ate]");
    if (n) contar(n, 0, +n.getAttribute("data-conta-ate"), 1100);
  }

  function prepararMovimento() {
    if (calmo || !temIO) { titulos.concat(sobe).forEach(function (e) { e.classList.add("ver"); }); return; }
    titulos.forEach(partirLinhas);
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { revelar(e.target); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.15 });
    titulos.concat(sobe).forEach(function (e) { io.observe(e); });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(prepararMovimento); else prepararMovimento();

  /* ---------- números que contam ---------- */
  function fmt(n) { return Math.round(n).toLocaleString("pt-BR"); }
  function contar(el, de, ate, ms) {
    if (el._raf) cancelAnimationFrame(el._raf);
    if (calmo || de === ate) { el.textContent = fmt(ate); return; }
    var t0 = null;
    function passo(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / ms);
      var e = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(de + (ate - de) * e);
      if (p < 1) el._raf = requestAnimationFrame(passo);
    }
    el._raf = requestAnimationFrame(passo);
  }

  /* ---------- conversa do problema ---------- */
  var zap = $("#zap");
  if (zap) {
    if (!temIO || calmo) zap.classList.add("ver");
    else {
      var oz = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { zap.classList.add("ver"); oz.disconnect(); }
      }, { threshold: 0.35 });
      oz.observe(zap);
    }
  }

  /* ---------- capítulo atual no menu ---------- */
  var links = $$(".capitulos a");
  if (links.length && temIO) {
    var vis = {};
    var oc = new IntersectionObserver(function (es) {
      es.forEach(function (e) { vis[e.target.id] = e.isIntersecting; });
      var atual = null;
      links.forEach(function (a) { if (!atual && vis[a.getAttribute("href").slice(1)]) atual = a; });
      links.forEach(function (a) { if (a === atual) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
      if (atual) { var ol = atual.parentNode.parentNode; if (ol.scrollWidth > ol.clientWidth) ol.scrollTo({ left: atual.offsetLeft - 20, behavior: calmo ? "auto" : "smooth" }); }
    }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(function (a) { var s = document.getElementById(a.getAttribute("href").slice(1)); if (s) oc.observe(s); });
  }

  /* ================= simulação ================= */
  var sim = $("#sim");
  if (sim) iniciarSimulacao();

  function iniciarSimulacao() {
    var SAUDACAO = "Oi! Que bom que você chamou o Ateliê Nácar. Atendemos de terça a sábado, das 9h às 19h. Os serviços e preços estão no catálogo. Me diz o serviço e o dia que prefere que eu vejo um horário.";
    var AUSENCIA = "Oi! O Ateliê Nácar está fechado agora, mas sua mensagem chegou. Amanhã, a partir das 9h, a gente responde por ordem de chegada. Enquanto isso, os serviços e preços estão no catálogo.";
    var PRECOS = "Pé e mão: R$ 70 (1h20). Mão: R$ 35. Pé: R$ 40. Esmaltação em gel: R$ 90. O resto está no catálogo.";

    var CENAS = {
      saudacao: { n: 1, nome: "Saudação", hora: "14:12", contato: ["J", "Juliana", "cliente nova"],
        passos: [{ cliente: "Oi, boa tarde! Vocês fazem esmaltação em gel?", hora: "14:12" }, { auto: SAUDACAO, hora: "14:12", catalogo: true, dica: true }] },
      catalogo: { n: 2, nome: "Catálogo", hora: "14:13", tela: "catalogo", contato: ["J", "Juliana", "cliente nova"],
        passos: [{ cliente: "Oi, boa tarde! Vocês fazem esmaltação em gel?", hora: "14:12" }, { auto: SAUDACAO, hora: "14:12", catalogo: true }] },
      ausencia: { n: 3, nome: "Mensagem de ausência", hora: "21:40", contato: ["P", "Patrícia", "cliente nova"],
        passos: [{ cliente: "Tem horário amanhã cedo?", hora: "21:40" }, { auto: AUSENCIA, hora: "21:40", catalogo: true }] },
      atalho: { n: 4, nome: "Resposta rápida", hora: "15:03", contato: ["R", "Renata", "cliente"],
        passos: [{ cliente: "Quanto tá pé e mão?", hora: "15:02" }, { atalho: PRECOS, hora: "15:03" }] },
      etiquetas: { n: 5, nome: "Etiquetas", hora: "19:05", lista: "cobrar" }
    };

    var views = { conversa: $("#v-conversa"), catalogo: $("#v-catalogo"), lista: $("#v-lista") };
    var msgs = $("#msgs"), campo = $("#campo"), campoTxt = $("#campo-txt"), atalhos = $("#atalhos"), env = $(".t-env");
    var filtros = $$(".t-filtros button"), linhas = $$(".t-lista li");
    var nTotal = $("#n-total"), nRotulo = $("#n-rotulo"), hora = $("#t-hora"), onde = $("#onde"), abas = $$(".aba"), btAnt = $("#anterior"), btProx = $("#proximo"), btFim = $("#fim");
    var ORDEM = ["saudacao", "catalogo", "ausencia", "atalho", "etiquetas"];
    var passos = $$(".passo");
    var timers = [], cenaAtual = null;

    function depois(ms, fn) { timers.push(setTimeout(fn, calmo ? 0 : ms)); }
    function parar() { timers.forEach(clearTimeout); timers = []; }
    function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
    function rolar() { msgs.scrollTop = msgs.scrollHeight; }

    function mostrar(nome, animar) {
      Object.keys(views).forEach(function (k) {
        var v = views[k], ligar = k === nome;
        if (ligar && v.hidden && animar && !calmo) { v.classList.remove("troca"); void v.offsetWidth; v.classList.add("troca"); }
        v.hidden = !ligar;
      });
    }

    function balao(p, animar) {
      var b;
      if (p.cliente) b = el("div", "b b--in");
      else {
        b = el("div", "b b--out");
        if (p.auto) { var tag = el("span", "b__tag"); tag.innerHTML = IC_AUTO; tag.appendChild(document.createTextNode("Automática")); b.appendChild(tag); }
      }
      b.appendChild(el("p", "", p.cliente || p.auto || p.atalho));
      if (p.catalogo) {
        var bt = el("button", "b__card");
        bt.type = "button";
        bt.setAttribute("data-ir", "catalogo");
        bt.innerHTML = IC_LISTA;
        bt.appendChild(document.createTextNode("Ver catálogo"));
        if (p.dica) { var d = el("span", "ponto"); d.setAttribute("aria-hidden", "true"); bt.appendChild(d); }
        b.appendChild(bt);
      }
      b.appendChild(el("time", "", p.hora));
      if (animar && !calmo) b.classList.add("chega");
      msgs.appendChild(b);
      rolar();
    }

    function digitando() {
      var d = el("div", "b b--out b--digitando");
      d.setAttribute("aria-hidden", "true");
      d.appendChild(el("i")); d.appendChild(el("i")); d.appendChild(el("i"));
      msgs.appendChild(d); rolar();
      return d;
    }

    function campoVazio() { campoTxt.textContent = "Mensagem"; campo.classList.remove("cheio"); atalhos.hidden = true; marcarAtalho(false); }
    function marcarAtalho(on) { var li = atalhos.querySelector("[data-atalho]"); if (li) li.classList.toggle("ativo", on); }

    function filtrar(f, animar) {
      var n = 0, antes = +nTotal.textContent || 0;
      filtros.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-f") === f)); });
      linhas.forEach(function (li) {
        var ok = f === "todas" || li.getAttribute("data-et") === f;
        li.classList.toggle("some", !ok);
        li.classList.remove("chega");
        if (ok) { if (animar && !calmo) { li.style.animationDelay = (n * 0.06) + "s"; void li.offsetWidth; li.classList.add("chega"); } n++; }
      });
      contar(nTotal, antes, n, 500);
      if (animar && !calmo) { nTotal.classList.remove("salta"); void nTotal.offsetWidth; nTotal.classList.add("salta"); }
      nRotulo.textContent = f === "todas" ? "conversas" : (n === 1 ? "conversa" : "conversas") + " com a etiqueta " + ({ nova: "Nova cliente", agendada: "Agendada", cobrar: "A cobrar" })[f];
      var dica = $(".t-filtros .ponto");
      if (dica && f === "cobrar") dica.remove();
    }

    function marcarPasso(nome) {
      var i = ORDEM.indexOf(nome);
      passos.forEach(function (p) { p.classList.toggle("ativo", p.getAttribute("data-cena") === nome); });
      abas.forEach(function (a, j) { a.setAttribute("aria-pressed", String(j === i)); if (j === i) a.classList.add("visto"); });
      var aba = abas[i]; if (aba && aba.parentNode.scrollWidth > aba.parentNode.clientWidth) aba.parentNode.scrollTo({ left: aba.offsetLeft - 20, behavior: calmo ? "auto" : "smooth" });
      onde.textContent = (i + 1) + " de 5";
      btAnt.disabled = i === 0;
      btProx.hidden = i === ORDEM.length - 1;
      btFim.hidden = i !== ORDEM.length - 1;
    }

    function rodar(nome, animar) {
      var c = CENAS[nome];
      if (!c) return;
      parar();
      cenaAtual = nome;
      marcarPasso(nome);
      hora.textContent = c.hora;

      if (c.lista) {
        mostrar("lista", animar);
        filtrar("todas", false);
        var bc = filtros.filter(function (b) { return b.getAttribute("data-f") === "cobrar"; })[0];
        if (bc && !bc.querySelector(".ponto")) { var d = el("span", "ponto"); d.setAttribute("aria-hidden", "true"); bc.appendChild(d); }
        if (animar) depois(900, function () { filtrar(c.lista, true); }); else filtrar(c.lista, false);
        return;
      }

      mostrar("conversa", animar);
      campoVazio();
      $("#c-av").textContent = c.contato[0];
      $("#c-nome").textContent = c.contato[1];
      $("#c-sub").textContent = c.contato[2];
      msgs.textContent = "";

      if (c.tela === "catalogo") {
        c.passos.forEach(function (p) { balao(p, false); });
        var card = msgs.querySelector(".b__card");
        if (animar && !calmo && card) {
          depois(350, function () { card.classList.add("ativo"); card.style.transform = "scale(.96)"; });
          depois(650, function () { card.style.transform = ""; mostrar("catalogo", true); });
        } else mostrar("catalogo", false);
        return;
      }

      if (!animar) { c.passos.forEach(function (p) { balao(p, false); }); return; }

      var t = 300;
      c.passos.forEach(function (p) {
        if (p.cliente) { depois(t, function () { balao(p, true); }); t += 900; return; }
        if (p.auto) {
          var d;
          depois(t, function () { d = digitando(); });
          depois(t + 1100, function () { if (d) d.remove(); balao(p, true); });
          t += 1400; return;
        }
        if (p.atalho) {
          depois(t, function () { campoTxt.textContent = "/"; campo.classList.add("cheio"); atalhos.hidden = false; });
          depois(t + 900, function () { marcarAtalho(true); });
          depois(t + 1600, function () { atalhos.hidden = true; marcarAtalho(false); campoTxt.textContent = p.atalho; });
          depois(t + 2400, function () { env.classList.add("aperta"); });
          depois(t + 2600, function () { env.classList.remove("aperta"); campoVazio(); balao(p, true); });
          t += 2800;
        }
      });
    }

    /* os botões comandam o celular; nada muda sozinho ao rolar */
    function irPara(i) { i = Math.max(0, Math.min(ORDEM.length - 1, i)); btProx.classList.toggle("chama", false); rodar(ORDEM[i], true); trazer(); }
    function trazer() {
      if (innerWidth >= 1000) return;
      var r = abas[0].parentNode.getBoundingClientRect();
      if (r.top < 40 || r.top > 140) window.scrollBy({ top: r.top - 64, behavior: calmo ? "auto" : "smooth" });
    }
    btProx.addEventListener("click", function () { irPara(ORDEM.indexOf(cenaAtual) + 1); });
    btAnt.addEventListener("click", function () { irPara(ORDEM.indexOf(cenaAtual) - 1); });
    abas.forEach(function (a, j) { a.addEventListener("click", function () { irPara(j); }); });

    /* a primeira situação toca sozinha uma vez, quando o celular aparece */
    if (temIO && !calmo) {
      var primeira = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { primeira.disconnect(); if (cenaAtual === "saudacao") rodar("saudacao", true); btProx.classList.add("chama"); }
      }, { threshold: 0.5 });
      primeira.observe(sim);
    }

    $("#repetir").addEventListener("click", function () { rodar(cenaAtual || "saudacao", true); });

    filtros.forEach(function (b) {
      b.addEventListener("click", function () { parar(); filtrar(b.getAttribute("data-f"), true); });
    });

    sim.addEventListener("click", function (e) {
      var ir = e.target.closest("[data-ir]");
      if (!ir) return;
      var alvo = ir.getAttribute("data-ir");
      parar();
      var p = ir.querySelector(".ponto"); if (p) p.remove();
      mostrar(alvo, true);
      if (alvo === "catalogo") { views.catalogo.querySelector(".t-volta").focus({ preventScroll: true }); }
      else { var card = msgs.querySelector(".b__card"); if (card) card.focus({ preventScroll: true }); }
    });

    rodar("saudacao", false);
  }

  /* ================= a conta ================= */
  var form = $("#conta-form");
  if (form) {
    var ids = ["c-perg", "c-min", "c-dias", "c-perde", "c-valor"];
    var ent = {}; ids.forEach(function (i) { ent[i] = $("#" + i); });
    var rH = $("#r-horas"), rP = $("#r-perde"), rHN = $("#r-horas-nota"), rPN = $("#r-perde-nota");
    var SEMANAS = 4.3;

    function val(i) {
      var e = ent[i], v = parseFloat(String(e.value).replace(",", "."));
      if (isNaN(v) || v < 0) v = 0;
      var max = +e.max; if (v > max) v = max;
      return v;
    }
    function calcular(animar) {
      var perg = val("c-perg"), min = val("c-min"), dias = val("c-dias"), perde = val("c-perde"), valor = val("c-valor");
      var horas = perg * min * dias / 60;
      var reais = perde * valor * SEMANAS;
      var hA = +String(rH.textContent).replace(/\./g, "") || 0, pA = +String(rP.textContent).replace(/\./g, "") || 0;
      contar(rH, animar ? hA : Math.round(horas), Math.round(horas), 600);
      contar(rP, animar ? pA : Math.round(reais), Math.round(reais), 600);
      rHN.textContent = fmt(perg) + (perg === 1 ? " pergunta" : " perguntas") + " × " + fmt(min) + " min × " + fmt(dias) + (dias === 1 ? " dia" : " dias");
      rPN.textContent = fmt(perde) + (perde === 1 ? " cliente" : " clientes") + " por semana × R$ " + fmt(valor) + " × 4,3 semanas";
    }
    form.addEventListener("input", function () { calcular(true); });
    form.addEventListener("change", function (e) {
      if (e.target.tagName === "INPUT") { var i = e.target.id; e.target.value = val(i); calcular(true); }
    });
    form.addEventListener("click", function (e) {
      var b = e.target.closest("[data-passo]");
      if (!b) return;
      var inp = b.parentNode.querySelector("input");
      inp.value = Math.max(+inp.min, Math.min(+inp.max, val(inp.id) + +b.getAttribute("data-passo")));
      calcular(true);
    });
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    calcular(false);
  }
})();
