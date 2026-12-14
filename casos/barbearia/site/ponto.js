/* Barbearia Ponto Sete (fictícia): site do plano 3 (Site).
   Todo o texto está no HTML. Este arquivo só dá movimento:
   aberto agora, vídeo do início, menu, passeio pela casa, mapa do corte,
   setas dos cortes e a barra do celular. */
(function () {
  "use strict";
  var d = document, html = d.documentElement;
  try { if (window.top !== window.self) html.classList.add("embutido"); } catch (e) { html.classList.add("embutido"); }

  var $ = function (s, el) { return (el || d).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || d).querySelectorAll(s)); };
  var reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var celular = matchMedia("(max-width: 960px)");
  var ouve = function (mq, fn) { mq.addEventListener ? mq.addEventListener("change", fn) : mq.addListener(fn); };

  /* horário da casa: 0 = domingo ... 6 = sábado; null = fechado */
  var HORAS = { 0: null, 1: null, 2: [9, 20], 3: [9, 20], 4: [9, 20], 5: [9, 20], 6: [8, 18] };
  var DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  function agora() {
    var p = new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date());
    var g = function (t) { for (var i = 0; i < p.length; i++) if (p[i].type === t) return p[i].value; };
    return { dia: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(g("weekday")), h: +g("hour") + +g("minute") / 60 };
  }
  var a = agora();
  $$("[data-agora]").forEach(function (el) {
    var hj = HORAS[a.dia], t = $(".t", el);
    if (hj && a.h >= hj[0] && a.h < hj[1]) { t.textContent = "Aberto agora · até " + hj[1] + "h"; return; }
    el.classList.add("fechado");
    var i = hj && a.h < hj[0] ? 0 : 1;
    while (!HORAS[(a.dia + i) % 7]) i++;
    var dd = (a.dia + i) % 7;
    t.textContent = "Fechado agora · abre " + (i === 0 ? "hoje" : i === 1 ? "amanhã" : DIAS[dd]) + " às " + HORAS[dd][0] + "h";
  });
  $$(".horas tr[data-dia]").forEach(function (tr) { tr.classList.toggle("hoje", +tr.getAttribute("data-dia") === a.dia); });

  /* vídeo do início: deitado no computador, em pé no celular; pausa fora da tela */
  var v = $(".hero video");
  if (v) {
    if (reduz) { v.parentNode.removeChild(v); }
    else {
      var poe = function () {
        var src = v.getAttribute(celular.matches ? "data-cel" : "data-pc");
        if (v.getAttribute("src") !== src) { v.src = src; }
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      };
      v.addEventListener("playing", function () { v.classList.add("on"); });
      poe(); ouve(celular, poe);
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (en) {
          if (en[0].isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
        }).observe(v);
      }
    }
  }

  /* menu do celular */
  var gav = $("#gaveta"), abre = $(".abre-menu");
  if (gav && abre) {
    var fechaMenu = function () { gav.classList.remove("aberta"); abre.setAttribute("aria-expanded", "false"); d.body.classList.remove("trava"); abre.focus(); };
    abre.addEventListener("click", function () {
      gav.classList.add("aberta"); abre.setAttribute("aria-expanded", "true"); d.body.classList.add("trava");
      $(".fecha", gav).focus();
    });
    $(".fecha", gav).addEventListener("click", fechaMenu);
    gav.addEventListener("click", function (e) { if (e.target.closest("a")) fechaMenu(); });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape" && gav.classList.contains("aberta")) fechaMenu(); });
  }

  /* entre na Ponto Sete: a rolagem leva da porta até o horário */
  var sec = $(".entrar");
  if (sec) {
    var cenas = $$(".cena", sec), marcos = $$(".trilha li", sec), barra = $(".trilha i", sec), n = cenas.length, atual = -1;
    var rola = function () {
      var r = sec.getBoundingClientRect(), total = sec.offsetHeight - innerHeight;
      var p = Math.min(1, Math.max(0, -r.top / total)), x = p * n, i = Math.min(n - 1, Math.floor(x));
      cenas.forEach(function (c, k) {
        var loc = x - k, op;
        if (k === 0) op = loc < 1 ? 1 : 0;
        else op = loc < -0.15 ? 0 : loc < 0 ? 1 + loc / 0.15 : 1;
        if (k < n - 1 && loc >= 1) op = 0;
        c.style.opacity = op;
        if (!reduz) c.firstElementChild.style.transform = "scale(" + (1.18 - 0.16 * Math.min(1, Math.max(0, loc))) + ")";
      });
      barra.style.width = (p * 100) + "%";
      marcos.forEach(function (m, k) { m.classList.toggle("on", k <= i); });
      if (i !== atual) {
        atual = i;
        cenas.forEach(function (c, k) { var l = $(".legenda", c); l.classList.toggle("on", k === i); c.setAttribute("aria-hidden", k === i ? "false" : "true"); });
      }
    };
    var pend = false;
    addEventListener("scroll", function () { if (!pend) { pend = true; requestAnimationFrame(function () { pend = false; rola(); }); } }, { passive: true });
    addEventListener("resize", rola); rola();
  }

  /* mapa do corte: a ficha abre em cima da foto, perto do ponto tocado */
  var foto = $("[data-mapa]");
  if (foto) {
    var img = $("img", foto), ficha = $("#ficha"), pontos = $$(".ponto", foto), aberto = null;
    var posiciona = function () {
      var w = foto.clientWidth, h = foto.clientHeight, iw = img.naturalWidth || 1280, ih = img.naturalHeight || 720;
      var s = Math.max(w / iw, h / ih), dw = iw * s, dh = ih * s, ox = (w - dw) * (celular.matches ? 0.64 : 0.5), oy = (h - dh) / 2;
      pontos.forEach(function (b) {
        b.style.left = (ox + b.getAttribute("data-x") / 100 * dw) + "px";
        b.style.top = (oy + b.getAttribute("data-y") / 100 * dh) + "px";
      });
      if (aberto) colocaFicha(aberto);
    };
    var colocaFicha = function (b) {
      var x = parseFloat(b.style.left) / foto.clientWidth * 100, y = parseFloat(b.style.top) / foto.clientHeight * 100;
      ficha.classList.toggle("baixo", y < 50); ficha.classList.toggle("cima", y >= 50);
      if (celular.matches) { ficha.style.left = ficha.style.right = ficha.style.top = ""; return; }
      var dir = x < 55;
      ficha.style.left = dir ? "calc(" + x + "% + 28px)" : "auto";
      ficha.style.right = dir ? "auto" : "calc(" + (100 - x) + "% + 28px)";
      ficha.style.top = "max(12px, min(calc(" + y + "% - 40px), calc(100% - 220px)))";
    };
    var el = function (tag, cls, txt) { var e = d.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };
    var abreFicha = function (b) {
      aberto = b;
      pontos.forEach(function (o) { o.setAttribute("aria-expanded", o === b ? "true" : "false"); });
      ficha.textContent = "";
      var x = el("button", "x", "×"); x.type = "button"; x.setAttribute("aria-label", "Fechar");
      ficha.appendChild(x);
      ficha.appendChild(el("small", "", b.getAttribute("data-rot")));
      ficha.appendChild(el("h3", "", b.getAttribute("data-nome")));
      ficha.appendChild(el("p", "", b.getAttribute("data-txt")));
      var linha = el("div", "linha"), pr = el("div", "pr", b.getAttribute("data-preco"));
      pr.appendChild(el("span", "", b.getAttribute("data-min")));
      var ir = el("a", "btn", "Pedir no WhatsApp"); ir.href = b.getAttribute("data-zap"); ir.target = "_blank"; ir.rel = "noopener";
      linha.appendChild(pr); linha.appendChild(ir); ficha.appendChild(linha);
      colocaFicha(b);
      ficha.hidden = false;
    };
    var fechaFicha = function () { ficha.hidden = true; aberto = null; pontos.forEach(function (o) { o.setAttribute("aria-expanded", "false"); }); };
    foto.addEventListener("click", function (e) {
      var b = e.target.closest(".ponto");
      if (b) { aberto === b ? fechaFicha() : abreFicha(b); return; }
      if (e.target.closest(".x")) { var volta = aberto; fechaFicha(); if (volta) volta.focus(); }
    });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape" && aberto) { var volta = aberto; fechaFicha(); volta.focus(); } });
    if ("ResizeObserver" in window) new ResizeObserver(posiciona).observe(foto); else addEventListener("resize", posiciona);
    img.complete ? posiciona() : img.addEventListener("load", posiciona);
    posiciona();
  }

  /* cortes da casa: setas andam um cartão por vez */
  $$("[data-rola]").forEach(function (bt) {
    bt.addEventListener("click", function () {
      var lista = $("[data-cortes]", bt.closest("section")), c = $(".corte", lista);
      lista.scrollBy({ left: (c ? c.offsetWidth + 14 : 260) * +bt.getAttribute("data-rola"), behavior: reduz ? "auto" : "smooth" });
    });
  });

  /* barra do celular aparece depois do primeiro rolar */
  var dock = $(".dock");
  if (dock) {
    var mostra = function () { dock.classList.toggle("on", scrollY > 200); };
    addEventListener("scroll", mostra, { passive: true }); mostra();
  }
})();
