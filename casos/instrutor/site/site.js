/* Volante Calmo (fictício): menu, barra fixa e troca de carro nos preços. */
(function () {
  requestAnimationFrame(function () { requestAnimationFrame(function () { document.body.classList.add("pronto"); }); });

  var btn = document.getElementById("menu-btn"), menu = document.getElementById("menu");
  if (btn && menu) {
    var fechar = menu.querySelector(".menu-fechar");
    function abre(sim) {
      menu.classList.toggle("aberto", sim);
      menu.setAttribute("aria-hidden", String(!sim));
      btn.setAttribute("aria-expanded", String(sim));
      document.body.style.overflow = sim ? "hidden" : "";
      if (sim) (fechar || menu.querySelector("a")).focus(); else btn.focus();
    }
    btn.addEventListener("click", function () { abre(!menu.classList.contains("aberto")); });
    if (fechar) fechar.addEventListener("click", function () { abre(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.classList.contains("aberto")) abre(false); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) abre(false); });
  }

  var nav = document.getElementById("nav"), pol = document.querySelector(".polegar");
  function rolou() {
    var y = window.scrollY;
    if (nav) nav.classList.toggle("solida", y > 8);
    if (pol) pol.classList.toggle("ver", y > 420);
  }
  addEventListener("scroll", rolou, { passive: true }); rolou();

  // Preços no carro da Lu ou no carro do aluno (vem do dados.js, um lugar só).
  var troca = document.querySelector(".troca-carro");
  if (troca && window.VC) {
    var bts = [].slice.call(troca.querySelectorAll("button"));
    function mostra(carro) {
      bts.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-carro") === carro)); });
      [].forEach.call(document.querySelectorAll("[data-preco]"), function (el) {
        var p = VC.pacote(el.getAttribute("data-preco")), v = p.preco[carro];
        el.firstChild.nodeValue = VC.real(v);
        var por = el.querySelector("[data-por]");
        if (por) por.textContent = p.aulas > 1 ? "R$ " + Math.round(v / p.aulas) + " por aula · " + (carro === "lu" ? "no carro da Lu" : "no seu carro") : "1 hora · " + (carro === "lu" ? "no carro da Lu" : "no seu carro");
      });
    }
    bts.forEach(function (b) { b.addEventListener("click", function () { mostra(b.getAttribute("data-carro")); }); });
    mostra("lu");
  }
})();
