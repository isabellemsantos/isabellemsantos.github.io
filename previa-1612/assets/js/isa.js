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
    else if (a.parentElement) a.parentElement.hidden = true; // sem e-mail ainda: esconde a linha
  });
  document.querySelectorAll("[data-whats-texto]").forEach(function (el) {
    el.textContent = numeroOk ? "+" + numero.replace(/^(\d{2})(\d{2})(\d{4,5})(\d{4})$/, "$1 $2 $3-$4") : (c.whatsapp || "[MEU WHATSAPP]");
  });

  var topo = document.querySelector(".topo");
  var abrir = document.querySelector(".menu__abrir");
  if (topo && abrir) {
    // com o menu aberto, o resto da página fica inerte (o Tab não sai do menu)
    var fundo = document.querySelectorAll("main, footer, .skip");
    function menu(aberto) {
      topo.classList.toggle("aberto", aberto);
      abrir.setAttribute("aria-expanded", aberto ? "true" : "false");
      abrir.querySelector("span").textContent = aberto ? "Fechar" : "Menu";
      document.body.style.overflow = aberto ? "hidden" : "";
      fundo.forEach(function (el) { el.inert = aberto; });
    }
    abrir.addEventListener("click", function () { menu(!topo.classList.contains("aberto")); });
    topo.querySelectorAll(".menu a").forEach(function (a) {
      a.addEventListener("click", function () { menu(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && topo.classList.contains("aberto")) { menu(false); abrir.focus(); }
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
    }, { threshold: 0.6 });
    alvos.forEach(function (a) { io.observe(a); });
  }
})();
