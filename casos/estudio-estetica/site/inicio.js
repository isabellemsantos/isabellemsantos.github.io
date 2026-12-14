/* Studio Maré · início do site (exemplo fictício).
   Vídeo do início, próximo horário livre de cada serviço e a barra que soma o que a cliente escolheu. */
(function () {
  "use strict";
  var M = window.MARE;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* vídeo: só carrega se a pessoa não pediu menos movimento */
  var v = $(".heroi__video");
  if (v && !calmo) {
    v.src = matchMedia("(max-aspect-ratio: 4/5)").matches ? v.dataset.v : v.dataset.h;
    v.addEventListener("playing", function () { v.classList.add("pronto"); }, { once: true });
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  }

  M.prepararDemo();
  var cap = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };

  /* próximo horário livre: no cartão do início e em cada serviço */
  function marcarProximos() {
    var combo = M.proximoLivre(["limpeza", "sobrancelha"]);
    if (combo) $("[data-livre-quando]").textContent = cap(M.quandoCurto(combo)).replace(" ", " · ");
    $$("[data-prox]").forEach(function (el) {
      var x = M.proximoLivre([el.dataset.prox]);
      el.textContent = x ? "Próximo livre: " + M.quandoCurto(x) : "Sem horário nos próximos dias";
    });
  }
  marcarProximos();

  /* categorias */
  $("#cats").addEventListener("click", function (e) {
    var b = e.target.closest("[data-cat]"); if (!b) return;
    var c = b.dataset.cat;
    $$("#cats button").forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); });
    $$("#lista li").forEach(function (li) { li.hidden = c !== "todos" && li.dataset.cat !== c; });
  });

  /* escolher serviços: a barra soma tempo e valor */
  var escolhidos = [];
  function atualizarSoma() {
    var barra = $("#soma");
    if (!escolhidos.length) { barra.hidden = true; document.body.classList.remove("com-soma"); return; }
    var t = M.totais(escolhidos, []), x = M.proximoLivre(escolhidos), n = escolhidos.length;
    $("#soma-info").innerHTML = (n === 1 ? "1 serviço" : n + " serviços") + " · " + M.duracao(t.min) + " · " + M.real(t.preco) +
      "<small>" + (x ? "Próximo horário em que tudo cabe: " + M.quandoCurto(x) : "Sem horário seguido nos próximos dias") + "</small>";
    $("#soma-bt").href = "agendar.html?s=" + escolhidos.join(",");
    barra.hidden = false; document.body.classList.add("com-soma");
  }
  $("#lista").addEventListener("click", function (e) {
    var b = e.target.closest("[data-serv]"); if (!b) return;
    var id = b.dataset.serv, i = escolhidos.indexOf(id), liga = i === -1;
    if (liga) escolhidos.push(id); else escolhidos.splice(i, 1);
    b.setAttribute("aria-pressed", String(liga));
    atualizarSoma();
  });

  /* outra aba (agendamento ou painel) mudou a agenda: os horários livres se atualizam */
  addEventListener("storage", function (e) { if (e.key === M.K.pedidos) { marcarProximos(); atualizarSoma(); } });
})();
