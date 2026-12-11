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
    }, { threshold: 0.6 });
    alvos.forEach(function (a) { io.observe(a); });
  }
})();
