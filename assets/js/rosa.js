/* Movimento da prévia rosa: retrato que acompanha o mouse (ou a inclinação do
   celular), chow chow que balança, adesivos que giram com a rolagem, pastas que
   empilham e blocos que sobem ao entrar na tela.
   Quem pediu "reduzir movimento" no aparelho vê tudo parado e completo. */
(function () {
  var calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var vh = window.innerHeight;
  function limita(v, a, b) { return v < a ? a : v > b ? b : v; }

  // ---------- aparece quando entra na tela ----------
  var alvos = document.querySelectorAll("[data-sobe], .ocup");
  if ("IntersectionObserver" in window && !calmo) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("visto");
        io.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
    alvos.forEach(function (el) { io.observe(el); });
  } else {
    alvos.forEach(function (el) { el.classList.add("visto"); });
  }

  // ---------- chow chow balança no toque ----------
  var chow = document.querySelector(".chow");
  if (chow) {
    chow.addEventListener("click", function () {
      if (calmo) return;
      chow.classList.remove("balanca");
      void chow.offsetWidth; // reinicia a animação
      chow.classList.add("balanca");
    });
    chow.addEventListener("animationend", function () { chow.classList.remove("balanca"); });
  }

  // ---------- setas do carrossel de serviços (celular e tablet em pé) ----------
  var leque = document.getElementById("leque");
  document.querySelectorAll("[data-leque-ir]").forEach(function (bt) {
    bt.addEventListener("click", function () {
      if (!leque) return;
      var carta = leque.querySelector(".carta");
      var passo = carta ? carta.getBoundingClientRect().width + 14 : leque.clientWidth * 0.8;
      leque.scrollBy({ left: passo * parseInt(bt.getAttribute("data-leque-ir"), 10), behavior: calmo ? "auto" : "smooth" });
    });
  });

  if (calmo) return;

  // ---------- retrato segue o mouse ou a inclinação ----------
  var retrato = document.querySelector("[data-segue]");
  var heroi = document.querySelector(".heroi");
  var alvo = { x: 0, y: 0 }, atual = { x: 0, y: 0 }, rodando = false;
  var FORCA = 18;
  function passo() {
    atual.x += (alvo.x - atual.x) * 0.08;
    atual.y += (alvo.y - atual.y) * 0.08;
    var parado = Math.abs(alvo.x - atual.x) < 0.05 && Math.abs(alvo.y - atual.y) < 0.05;
    retrato.style.transform = "translate3d(" + (atual.x * FORCA).toFixed(2) + "px," + (atual.y * FORCA * 0.7).toFixed(2) + "px,0) rotate(" + (atual.x * 3).toFixed(2) + "deg)";
    if (parado) { rodando = false; return; }
    requestAnimationFrame(passo);
  }
  function mexe() { if (!rodando) { rodando = true; requestAnimationFrame(passo); } }

  if (retrato && heroi) {
    if (window.matchMedia("(pointer: fine)").matches) {
      heroi.addEventListener("pointermove", function (e) {
        if (e.pointerType === "touch") return;
        var r = heroi.getBoundingClientRect();
        alvo.x = limita((e.clientX - (r.left + r.width / 2)) / (r.width / 2), -1, 1);
        alvo.y = limita((e.clientY - (r.top + r.height / 2)) / (r.height / 2), -1, 1);
        mexe();
      }, { passive: true });
      heroi.addEventListener("pointerleave", function () { alvo.x = 0; alvo.y = 0; mexe(); });
    } else if ("DeviceOrientationEvent" in window && typeof DeviceOrientationEvent.requestPermission !== "function") {
      // Android: segue a inclinação. iPhone pede permissão, então lá fica só a flutuação suave.
      var base = null, giroAntes = null;
      window.addEventListener("deviceorientation", function (e) {
        if (e.gamma == null || e.beta == null || window.scrollY > vh) return;
        var giro = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
        var x = e.gamma, y = e.beta;
        if (giro === 90) { x = e.beta; y = -e.gamma; }
        else if (giro === -90 || giro === 270) { x = -e.beta; y = e.gamma; }
        else if (giro === 180) { x = -e.gamma; y = -e.beta; }
        if (!base || giro !== giroAntes) { base = { x: x, y: y }; giroAntes = giro; }
        alvo.x = limita((x - base.x) / 20, -1, 1);
        alvo.y = limita((y - base.y) / 20, -1, 1);
        mexe();
      }, { passive: true });
    }
  }

  // ---------- presos à rolagem: adesivos giram, pastas empilham ----------
  var adesivos = Array.prototype.slice.call(document.querySelectorAll("[data-gira] .adesivo__flutua"));
  var giraAdesivo = window.matchMedia("(pointer: fine) and (min-width: 900px)");
  var pastas = Array.prototype.slice.call(document.querySelectorAll("[data-pastas] .pasta"));
  var empilha = window.matchMedia("(min-width: 900px) and (min-height: 720px)");
  var pedido = false;

  function rola() {
    pedido = false;
    if (giraAdesivo.matches) {
      adesivos.forEach(function (a) {
        var r = a.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        var p = (r.top + r.height / 2) / vh - 0.5;
        a.style.setProperty("--giro", (p * -24).toFixed(1) + "deg");
      });
    }
    if (pastas.length) {
      var rs = pastas.map(function (p) { return p.getBoundingClientRect(); });
      pastas.forEach(function (p, i) {
        var soma = 0;
        if (empilha.matches) {
          for (var j = i + 1; j < pastas.length; j++) {
            soma += limita((rs[i].top + rs[i].height - rs[j].top) / rs[i].height, 0, 1);
          }
        }
        var corpo = p.firstElementChild;
        corpo.style.setProperty("--s", (1 - 0.04 * soma).toFixed(4));
        corpo.style.setProperty("--escurece", Math.min(0.28, 0.14 * soma).toFixed(3));
      });
    }
  }
  function agenda() { if (!pedido) { pedido = true; requestAnimationFrame(rola); } }
  window.addEventListener("scroll", agenda, { passive: true });
  window.addEventListener("resize", function () { vh = window.innerHeight; agenda(); }, { passive: true });
  rola();
})();
