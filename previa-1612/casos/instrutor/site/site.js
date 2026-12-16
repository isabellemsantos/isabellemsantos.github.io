/* Volante Calmo (fictício): menu, barra fixa, vídeo do início e troca de carro nos preços. */
(function () {
  requestAnimationFrame(function () { requestAnimationFrame(function () { document.body.classList.add("pronto"); }); });

  var btn = document.getElementById("menu-btn"), menu = document.getElementById("menu");
  if (btn && menu) {
    var fechar = menu.querySelector(".menu-fechar");
    var abre = function (sim) {
      menu.classList.toggle("aberto", sim);
      menu.setAttribute("aria-hidden", String(!sim));
      btn.setAttribute("aria-expanded", String(sim));
      document.body.classList.toggle("sem-rolar", sim);
      if (sim) (fechar || menu.querySelector("a")).focus(); else btn.focus();
    };
    btn.addEventListener("click", function () { abre(!menu.classList.contains("aberto")); });
    if (fechar) fechar.addEventListener("click", function () { abre(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.classList.contains("aberto")) abre(false); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) abre(false); });
  }

  // No início com vídeo, o menu fica por cima da capa e encosta no topo quando a faixa de demonstração sai da tela.
  var nav = document.getElementById("nav"), pol = document.querySelector(".polegar");
  var conceito = document.querySelector(".conceito"), comVideo = document.body.classList.contains("com-video");
  function rolou() {
    var y = window.scrollY;
    if (comVideo && nav) {
      var alto = conceito && conceito.offsetParent ? conceito.offsetHeight : 0;
      nav.style.setProperty("--topo", Math.max(0, alto - y) + "px");
      nav.classList.toggle("solida", y > 60);
    } else if (nav) nav.classList.toggle("solida", y > 8);
    if (pol) pol.classList.toggle("ver", y > 420);
  }
  addEventListener("scroll", rolou, { passive: true }); addEventListener("resize", rolou); rolou();

  // Vídeo da capa: versão em pé no celular; parado para quem pede menos movimento.
  var v = document.getElementById("capa-video"), po = document.getElementById("capa-poster");
  if (v) {
    var alto = matchMedia("(max-aspect-ratio: 4/5)").matches;
    if (alto && po) po.src = v.getAttribute("data-poster-alto");
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // iPhone: só toca sozinho se estiver mudo e na página; no modo de pouca bateria
      // ele recusa o play automático, então tenta de novo no primeiro toque ou rolagem.
      v.muted = true; v.defaultMuted = true; v.setAttribute("autoplay", "");
      v.src = v.getAttribute(alto ? "data-alto" : "data-largo");
      v.addEventListener("playing", function () { v.classList.add("toca"); });
      var tocar = function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
      var tentar = function () { if (v.paused) tocar(); };
      ["touchstart", "pointerdown", "scroll", "keydown"].forEach(function (ev) { addEventListener(ev, tentar, { passive: true, once: true }); });
      document.addEventListener("visibilitychange", function () { if (!document.hidden) tentar(); });
      tocar();
    }
  }

  // Preços no carro da Lu ou no carro do aluno (vem do dados.js, um lugar só).
  var troca = document.querySelector(".troca-carro");
  if (troca && window.VC) {
    var bts = [].slice.call(troca.querySelectorAll("button"));
    var mostra = function (carro) {
      bts.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-carro") === carro)); });
      var avulsa = VC.pacote("avulsa").preco[carro];
      [].forEach.call(document.querySelectorAll("[data-preco]"), function (el) {
        var p = VC.pacote(el.getAttribute("data-preco")), val = p.preco[carro];
        el.firstChild.nodeValue = VC.real(val);
      });
      [].forEach.call(document.querySelectorAll("[data-eco]"), function (el) {
        var p = VC.pacote(el.getAttribute("data-eco")), val = p.preco[carro];
        el.textContent = VC.real(Math.round(val / p.aulas)) + " por aula · " + VC.real(avulsa * p.aulas - val) + " a menos que avulsas";
      });
      [].forEach.call(document.querySelectorAll("[data-pac]"), function (a) {
        a.setAttribute("href", "agendar.html?pacote=" + a.getAttribute("data-pac") + "&carro=" + carro);
      });
    };
    bts.forEach(function (b) { b.addEventListener("click", function () { mostra(b.getAttribute("data-carro")); }); });
    mostra("lu");
  }
})();
