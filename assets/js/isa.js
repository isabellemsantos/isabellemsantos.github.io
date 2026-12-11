/* Comportamento do portfólio: links de contato, menu e barra do celular. */
(function () {
  var c = window.CONTATO || {};
  var numero = String(c.whatsapp || "").replace(/\D/g, "").replace(/^0+/, "");
  if (numero.length === 10 || numero.length === 11) numero = "55" + numero;
  var numeroOk = /^55\d{10,11}$/.test(numero);
  var temEmail = /@/.test(c.email || "");

  document.querySelectorAll("[data-whats]").forEach(function (a) {
    var texto = a.getAttribute("data-whats") || "Oi, Isa! Vi seu portfólio e quero conversar.";
    if (!numeroOk) return; // sem número ainda: o link continua indo pra seção de contato
    a.href = "https://wa.me/" + numero + "?text=" + encodeURIComponent(texto);
    a.target = "_blank";
    a.rel = "noopener";
  });
  document.querySelectorAll("[data-email]").forEach(function (a) {
    if (temEmail) { a.href = "mailto:" + c.email; a.textContent = c.email; }
    else { a.removeAttribute("href"); a.textContent = c.email || "[MEU E-MAIL]"; }
  });
  document.querySelectorAll("[data-whats-texto]").forEach(function (el) {
    el.textContent = numeroOk ? "+" + numero.replace(/^(\d{2})(\d{2})(\d{4,5})(\d{4})$/, "$1 $2 $3-$4") : (c.whatsapp || "[MEU WHATSAPP]");
  });

  var topo = document.querySelector(".topo");
  var abrir = document.querySelector(".menu__abrir");
  if (topo && abrir) {
    abrir.addEventListener("click", function () {
      var aberto = topo.classList.toggle("aberto");
      abrir.setAttribute("aria-expanded", aberto ? "true" : "false");
      abrir.querySelector("span").textContent = aberto ? "Fechar" : "Menu";
      document.body.style.overflow = aberto ? "hidden" : "";
    });
    topo.querySelectorAll(".menu a").forEach(function (a) {
      a.addEventListener("click", function () {
        topo.classList.remove("aberto");
        abrir.setAttribute("aria-expanded", "false");
        abrir.querySelector("span").textContent = "Menu";
        document.body.style.overflow = "";
      });
    });
  }

  var barra = document.querySelector(".barra");
  var alvos = document.querySelectorAll("[data-esconde-barra]");
  if (barra && alvos.length && "IntersectionObserver" in window) {
    var visiveis = new Set();
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.isIntersecting ? visiveis.add(e.target) : visiveis.delete(e.target); });
      var mostrar = visiveis.size === 0;
      barra.classList.toggle("mostrar", mostrar);
      barra.inert = !mostrar;
    });
    alvos.forEach(function (a) { io.observe(a); });
  }
})();

/* Movimento da mesa: coisas que caem, sobem, abrem e se arrastam. */
(function () {
  var raiz = document.documentElement;
  var calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // depois de cair na mesa, a peça fica livre pra ser arrastada
  document.querySelectorAll("[data-cai]").forEach(function (el) {
    el.addEventListener("animationend", function () { el.classList.add("assentou"); }, { once: true });
    if (calmo) el.classList.add("assentou");
  });

  // coisas que aparecem quando entram na tela
  var alvos = document.querySelectorAll("[data-sobe], .sublinhado, .ocup, [data-leque]");
  if ("IntersectionObserver" in window && !calmo) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add(e.target.hasAttribute("data-leque") ? "aberto" : "visto");
        io.unobserve(e.target);
      });
    }, { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });
    alvos.forEach(function (el) { io.observe(el); });
  } else {
    alvos.forEach(function (el) { el.classList.add("visto", "aberto"); });
  }

  // arrastar com o mouse (computador) e balançar com o toque (celular)
  var pecas = document.querySelectorAll("[data-arrasta]");
  var fino = window.matchMedia("(pointer: fine) and (min-width: 1100px)");
  var z = 10;
  function liga() { raiz.classList.toggle("pode-arrastar", fino.matches); }
  liga();
  if (fino.addEventListener) fino.addEventListener("change", liga);

  pecas.forEach(function (el) {
    var x0, y0, bx, by, mexeu = false, ativo = false;
    el.addEventListener("pointerdown", function (e) {
      if (e.target.closest("a,button")) return;
      el.style.zIndex = ++z;
      if (e.pointerType !== "mouse" || !fino.matches) return;
      ativo = true; mexeu = false;
      x0 = e.clientX; y0 = e.clientY;
      bx = parseFloat(el.style.getPropertyValue("--x")) || 0;
      by = parseFloat(el.style.getPropertyValue("--y")) || 0;
      el.setPointerCapture(e.pointerId);
      el.classList.add("arrastando");
      e.preventDefault();
    });
    el.addEventListener("pointermove", function (e) {
      if (!ativo) return;
      var dx = e.clientX - x0, dy = e.clientY - y0;
      if (Math.abs(dx) + Math.abs(dy) > 3) mexeu = true;
      el.style.setProperty("--x", bx + dx + "px");
      el.style.setProperty("--y", by + dy + "px");
    });
    function solta() { if (!ativo) return; ativo = false; el.classList.remove("arrastando"); }
    el.addEventListener("pointerup", function (e) {
      if (ativo) return solta();
      if (e.pointerType !== "mouse" && !calmo) {
        el.classList.remove("toque"); void el.offsetWidth; el.classList.add("toque");
      }
    });
    el.addEventListener("pointercancel", solta);
    el.addEventListener("animationend", function (e) { if (e.animationName === "balanca") el.classList.remove("toque"); });
  });
})();
