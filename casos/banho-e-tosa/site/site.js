/* Rabo Abanando (fictício): menu, barra do polegar, entrada do topo e horários.
   Pra um cliente novo, troque o bloco HORARIOS e os textos das páginas. */
var HORARIOS = [
  { dia: 0, nome: "Domingo", texto: "Fechado" },
  { dia: 1, nome: "Segunda", texto: "Fechado" },
  { dia: 2, nome: "Terça", texto: "8h às 18h · gatos de manhã" },
  { dia: 3, nome: "Quarta", texto: "8h às 18h" },
  { dia: 4, nome: "Quinta", texto: "8h às 18h · gatos de manhã" },
  { dia: 5, nome: "Sexta", texto: "8h às 18h" },
  { dia: 6, nome: "Sábado", texto: "8h às 14h" }
];

(function () {
  var $ = function (s, el) { return (el || document).querySelector(s); };
  try { if (window.top !== window.self) document.documentElement.classList.add("embutido"); } catch (e) { document.documentElement.classList.add("embutido"); }

  function hojeSP() {
    try { return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", weekday: "short" }).format(new Date())); }
    catch (e) { return new Date().getDay(); }
  }

  document.addEventListener("DOMContentLoaded", function () {
    requestAnimationFrame(function () { requestAnimationFrame(function () { document.body.classList.add("pronto"); }); });

    var sem = $("#semana");
    if (sem) {
      var h = hojeSP(), ordem = [2, 3, 4, 5, 6, 0, 1];
      sem.innerHTML = ordem.map(function (d) {
        var x = HORARIOS[d];
        return '<div' + (d === h ? ' class="hoje"' : "") + "><dt>" + x.nome + "</dt><dd>" + x.texto + "</dd></div>";
      }).join("");
    }

    // menu do celular
    var mb = $("#menu-btn"), menu = $("#menu");
    function fechar() { document.documentElement.classList.remove("menu-aberto"); mb.setAttribute("aria-expanded", "false"); menu.setAttribute("aria-hidden", "true"); }
    if (mb && menu) {
      mb.addEventListener("click", function () {
        var abre = mb.getAttribute("aria-expanded") !== "true";
        document.documentElement.classList.toggle("menu-aberto", abre);
        mb.setAttribute("aria-expanded", String(abre)); menu.setAttribute("aria-hidden", String(!abre));
        if (abre) { var l = $("a", menu); if (l) l.focus(); }
      });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && mb.getAttribute("aria-expanded") === "true") { fechar(); mb.focus(); } });
      menu.addEventListener("click", function (e) { if (e.target.closest("a")) fechar(); });
    }

    var nav = $("#nav"), pol = $("#polegar"), topo = $(".heroi, .cab"), pedido = false;
    function quadro() {
      pedido = false;
      var y = scrollY, alt = topo ? topo.offsetHeight : 400;
      nav.classList.toggle("nav--solida", y > 8);
      if (pol) pol.classList.toggle("on", y > alt * 0.55);
    }
    addEventListener("scroll", function () { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } }, { passive: true });
    quadro();
  });
})();
