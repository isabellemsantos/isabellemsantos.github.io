/* Rabo Abanando (fictício): menu, topo, barra do polegar, vídeo, aberto agora,
   cartão do bairro, régua do porte e dúvidas do tutor.
   Nada muda sozinho: régua, bairro e dúvidas só mudam quando a pessoa toca. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var real = function (n) { return "R$ " + n.toLocaleString("pt-BR"); };
  var calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var D = window.RABO_PRECOS;
  try { if (window.top !== window.self) document.documentElement.classList.add("embutido"); } catch (e) { document.documentElement.classList.add("embutido"); }

  /* ---------- hora de Curitiba ---------- */
  function agoraSP() {
    try {
      var p = new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", weekday: "short", hour: "numeric", hour12: false }).formatToParts(new Date());
      var d = "", h = 0;
      p.forEach(function (x) { if (x.type === "weekday") d = x.value; if (x.type === "hour") h = +x.value % 24; });
      return { dia: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(d), hora: h };
    } catch (e) { var n = new Date(); return { dia: n.getDay(), hora: n.getHours() }; }
  }
  var FECHA = { 2: 18, 3: 18, 4: 18, 5: 18, 6: 14 };

  /* ---------- aberto agora ---------- */
  var ab = $("[data-aberto]");
  if (ab) {
    var a = agoraSP(), fecha = FECHA[a.dia], txt;
    if (fecha && a.hora >= 8 && a.hora < fecha) txt = "Aberto agora · até " + fecha + "h";
    else {
      ab.classList.add("fechado");
      var prox = a.dia, n = 0;
      if (!(fecha && a.hora < 8)) { do { prox = (prox + 1) % 7; n++; } while (!FECHA[prox]); }
      txt = "Fechado agora · abre " + (n === 0 ? "hoje" : n === 1 ? "amanhã" : ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"][prox]) + " às 8h";
    }
    ab.lastElementChild.textContent = txt;
  }

  /* ---------- semana na página Visite ---------- */
  var sem = $("#semana");
  if (sem) {
    var hd = agoraSP().dia, linhas = $$("div", sem);
    var alvo = hd >= 2 && hd <= 5 ? 0 : hd === 6 ? 1 : 2;
    if (linhas[alvo]) linhas[alvo].classList.add("hoje");
  }

  /* ---------- menu do celular ---------- */
  var mb = $("#menu-btn"), menu = $("#menu");
  function fechar() { document.documentElement.classList.remove("menu-aberto"); mb.setAttribute("aria-expanded", "false"); mb.setAttribute("aria-label", "Abrir menu"); menu.setAttribute("aria-hidden", "true"); }
  if (mb && menu) {
    mb.addEventListener("click", function () {
      var abre = mb.getAttribute("aria-expanded") !== "true";
      if (!abre) { fechar(); return; }
      document.documentElement.classList.add("menu-aberto");
      mb.setAttribute("aria-expanded", "true"); mb.setAttribute("aria-label", "Fechar menu"); menu.setAttribute("aria-hidden", "false");
      var l = $("a", menu); if (l) l.focus();
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && mb.getAttribute("aria-expanded") === "true") { fechar(); mb.focus(); } });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) fechar(); });
  }

  /* ---------- topo sólido e barra do polegar ao rolar ---------- */
  var topo = $("#topo"), pol = $("#polegar"), heroi = $(".heroi, .cab-pg"), pedido = false;
  function quadro() {
    pedido = false;
    var y = scrollY, alt = heroi ? heroi.offsetHeight : 400;
    if (topo && topo.classList.contains("topo--video")) topo.classList.toggle("solida", y > alt - 90);
    if (pol) pol.classList.toggle("on", y > alt * 0.6);
  }
  addEventListener("scroll", function () { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } }, { passive: true });
  quadro();

  /* ---------- vídeo do início: vertical no celular, pausa fora da tela ---------- */
  var v = $("[data-video]");
  if (v) {
    if (calmo) v.remove();
    else {
      var vert = matchMedia("(max-aspect-ratio: 4/5)").matches;
      v.src = vert ? v.getAttribute("data-v") : v.getAttribute("data-h");
      v.preload = "auto";
      var tocar = function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
      if ("IntersectionObserver" in window) {
        var ov = new IntersectionObserver(function (es) { if (es[0].isIntersecting) tocar(); else v.pause(); });
        ov.observe(v);
      } else tocar();
    }
  }

  /* ---------- cartão "Seu bairro tem leva e traz?" ---------- */
  $$("[data-bairros]").forEach(function (box) {
    var r = $(".bairro__r", box);
    box.addEventListener("click", function (e) {
      var c = e.target.closest(".chip"); if (!c) return;
      $$(".chip", box).forEach(function (x) { x.setAttribute("aria-pressed", String(x === c)); });
      var nome = c.textContent;
      if (c.hasAttribute("data-outro")) {
        r.className = "bairro__r";
        r.innerHTML = "<b>Fora da rota fixa.</b><p>Pergunte se dá para encaixar no dia que você quer.</p>" +
          '<a class="bt bt--azul" href="https://wa.me/?text=' + encodeURIComponent("Oi! Vim pelo site do Rabo Abanando. Vocês fazem leva e traz no meu bairro?") + '" target="_blank" rel="noopener">Perguntar no WhatsApp</a>';
      } else {
        r.className = "bairro__r sim";
        r.innerHTML = "<b>" + esc(nome) + " tem, sim.</b><p>R$ 20 a ida e a volta, mesmo com mais de um pet. É só marcar no agendamento.</p>" +
          '<a class="bt bt--azul" href="agendar.html?bairro=' + encodeURIComponent(nome) + '">Agendar com leva e traz</a>';
      }
    });
  });

  /* ---------- régua do porte ---------- */
  $$("[data-regua]").forEach(function (sec) {
    if (!D) return;
    var lista = $("[data-lista]", sec), nome = $("[data-nome]", sec), bicho = $("[data-bicho]", sec);
    var pelo = $("[data-pelo]", sec), nota = $("[data-nota]", sec), ag = $("[data-agendar]", sec);
    var atual = "p";
    function desenha(anima) {
      var porte = D.portes.filter(function (p) { return p.id === atual; })[0];
      var gato = atual === "gato", mais = !gato && pelo.checked ? D.peloMais : 0;
      bicho.style.setProperty("--esc", porte.esc);
      if (gato) sec.setAttribute("data-gato", ""); else sec.removeAttribute("data-gato");
      nome.innerHTML = esc(porte.nome) + " <small>" + esc(porte.peso) + "</small>";
      var itens = gato ? D.gato.map(function (s) { return { nome: s.nome, desc: s.desc, v: s.preco, t: s.tempo }; })
        : D.cao.map(function (s) { return { nome: s.nome, desc: s.desc, v: s.precos[atual], t: s.tempo[atual] }; });
      lista.innerHTML = itens.map(function (s) {
        return "<li><div><b>" + esc(s.nome) + "</b><span>" + esc(s.desc) + '</span></div><div class="regua__v"><strong data-preco' + (anima ? ' class="troca"' : "") + ">" +
          (s.v ? real(s.v + mais) : "sob consulta") + "</strong><small>" + (s.t ? "cerca de " + esc(s.t) : "avaliado na chegada") + "</small></div></li>";
      }).join("");
      nota.textContent = gato ? "Gatos: terça e quinta, das 8h ao meio-dia, com a casa só para eles." : "Corte de unhas e limpeza de ouvido entram em todos os serviços.";
      ag.href = "agendar.html?porte=" + atual;
      ag.firstChild.textContent = gato ? "Agendar para um gato " : "Agendar para um " + porte.nome.toLowerCase() + " ";
    }
    $$("[data-porte]", sec).forEach(function (b) {
      b.addEventListener("click", function () {
        atual = b.getAttribute("data-porte");
        $$("[data-porte]", sec).forEach(function (o) { o.setAttribute("aria-selected", String(o === b)); });
        desenha(true);
      });
    });
    pelo.addEventListener("change", function () { desenha(true); });
    desenha(false);
  });

  /* ---------- dúvidas do tutor ---------- */
  $$("[data-duvidas]").forEach(function (sec) {
    sec.addEventListener("click", function (e) {
      var b = e.target.closest(".balao"); if (!b) return;
      var abre = b.getAttribute("aria-expanded") !== "true";
      b.setAttribute("aria-expanded", String(abre));
      document.getElementById(b.getAttribute("aria-controls")).hidden = !abre;
    });
  });
})();
