/* Movimento da prévia: foto que acompanha o mouse (ou a inclinação do celular),
   telas que correm com a rolagem, texto que acende palavra por palavra,
   pastas que empilham e coisas que aparecem quando entram na tela.
   Quem pediu "reduzir movimento" no aparelho vê tudo parado e completo. */
(function () {
  var calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var vh = window.innerHeight, vw = window.innerWidth;
  function limita(v, a, b) { return v < a ? a : v > b ? b : v; }

  // ---------- aparece quando entra na tela ----------
  var alvos = document.querySelectorAll("[data-sobe], .sublinhado, .ocup, [data-leque], .sobre");
  if ("IntersectionObserver" in window && !calmo) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add(e.target.hasAttribute("data-leque") ? "aberto" : "visto");
        io.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
    alvos.forEach(function (el) { io.observe(el); });
  } else {
    alvos.forEach(function (el) { el.classList.add("visto", "aberto"); });
  }

  if (calmo) return;

  // ---------- texto que acende palavra por palavra ----------
  var acendem = [];
  document.querySelectorAll("[data-acende]").forEach(function (el) {
    var palavras = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    palavras.forEach(function (p, i) {
      var s = document.createElement("span");
      s.className = "w";
      s.textContent = p;
      el.appendChild(s);
      if (i < palavras.length - 1) el.appendChild(document.createTextNode(" "));
    });
    el.classList.add("acende");
    acendem.push({ el: el, ws: el.querySelectorAll(".w"), n: -1 });
  });

  // ---------- coisas que acompanham o ponteiro ----------
  var imas = [];
  document.querySelectorAll("[data-ima]").forEach(function (el) {
    imas.push({
      el: el,
      forca: parseFloat(el.getAttribute("data-ima")) || 20,
      area: el.closest("[data-heroi], section") || document.body,
      botao: el.matches("a, button"),
      x: 0, y: 0, ax: 0, ay: 0
    });
  });
  var girando = false;
  function gira() {
    var mexe = false;
    imas.forEach(function (m) {
      m.x += (m.ax - m.x) * 0.09;
      m.y += (m.ay - m.y) * 0.09;
      if (Math.abs(m.ax - m.x) > 0.05 || Math.abs(m.ay - m.y) > 0.05) mexe = true;
      m.el.style.translate = m.x.toFixed(2) + "px " + m.y.toFixed(2) + "px";
    });
    girando = mexe;
    if (mexe) requestAnimationFrame(gira);
  }
  function anima() { if (!girando) { girando = true; requestAnimationFrame(gira); } }

  function mira(area, nx, ny, px, py) {
    imas.forEach(function (m) {
      if (m.area !== area) return;
      if (m.botao) {
        // botão: puxa de leve quando o ponteiro chega perto
        var r = m.el.getBoundingClientRect();
        var dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height / 2);
        var perto = Math.hypot(dx, dy) < Math.max(r.width, 140);
        m.ax = perto ? limita(dx * 0.25, -m.forca, m.forca) : 0;
        m.ay = perto ? limita(dy * 0.35, -m.forca, m.forca) : 0;
      } else {
        m.ax = nx * m.forca;
        m.ay = ny * m.forca;
      }
    });
    anima();
  }
  var areas = [];
  imas.forEach(function (m) { if (areas.indexOf(m.area) < 0) areas.push(m.area); });
  areas.forEach(function (area) {
    area.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      var r = area.getBoundingClientRect();
      var nx = limita((e.clientX - (r.left + r.width / 2)) / (r.width / 2), -1, 1);
      var ny = limita((e.clientY - (r.top + r.height / 2)) / (r.height / 2), -1, 1);
      mira(area, nx, ny, e.clientX, e.clientY);
    }, { passive: true });
    area.addEventListener("pointerleave", function () { mira(area, 0, 0, -9999, -9999); });
  });

  // no celular e no tablet sem mouse: só a foto segue a inclinação do aparelho
  var foto = imas.filter(function (m) { return m.el.classList.contains("heroi__foto"); })[0];
  var semMouse = !window.matchMedia("(pointer: fine)").matches;
  if (foto && semMouse && "DeviceOrientationEvent" in window) {
    var base = null, giroAntes = null;
    window.addEventListener("deviceorientation", function (e) {
      if (e.gamma == null || e.beta == null) return;
      if (window.scrollY > vh) return;
      // com o aparelho deitado, os eixos trocam de lugar
      var giro = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
      var x = e.gamma, y = e.beta;
      if (giro === 90) { x = e.beta; y = -e.gamma; }
      else if (giro === -90 || giro === 270) { x = -e.beta; y = e.gamma; }
      else if (giro === 180) { x = -e.gamma; y = -e.beta; }
      if (!base || giro !== giroAntes) { base = { x: x, y: y }; giroAntes = giro; }
      foto.ax = limita((x - base.x) / 20, -1, 1) * foto.forca;
      foto.ay = limita((y - base.y) / 20, -1, 1) * foto.forca;
      anima();
    }, { passive: true });
  }

  // ---------- efeitos presos à rolagem ----------
  var filas = document.querySelectorAll("[data-fila]");
  var telas = document.querySelector("[data-telas]");
  var pastas = Array.prototype.slice.call(document.querySelectorAll("[data-pastas] .pasta"));
  var empilha = window.matchMedia("(min-width: 900px) and (min-height: 720px)");
  var pedido = false;

  function rola() {
    pedido = false;
    // telas dos casos correndo em sentidos opostos
    if (telas) {
      var rt = telas.getBoundingClientRect();
      if (rt.bottom > -200 && rt.top < vh + 200) {
        var p = (vh - rt.top) / (vh + rt.height);
        var amp = Math.min(520, vw * 0.45);
        filas.forEach(function (f) {
          var dir = parseFloat(f.getAttribute("data-fila")) || 1;
          f.style.setProperty("--d", ((p - 0.5) * amp * dir).toFixed(1) + "px");
        });
      }
    }
    // texto acendendo
    acendem.forEach(function (a) {
      var r = a.el.getBoundingClientRect();
      var p = limita((vh * 0.9 - r.top) / (vh * 0.1 + r.height), 0, 1);
      var n = Math.round(p * a.ws.length);
      if (n === a.n) return;
      a.ws.forEach(function (w, i) { w.classList.toggle("on", i < n); });
      a.n = n;
    });
    // pastas: as de trás encolhem quando a próxima cobre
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
        corpo.style.setProperty("--s", (1 - 0.045 * soma).toFixed(4));
        corpo.style.setProperty("--escurece", Math.min(0.3, 0.16 * soma).toFixed(3));
      });
    }
  }
  function agenda() { if (!pedido) { pedido = true; requestAnimationFrame(rola); } }
  window.addEventListener("scroll", agenda, { passive: true });
  window.addEventListener("resize", function () { vh = window.innerHeight; vw = window.innerWidth; agenda(); }, { passive: true });
  rola();
})();
