/* =========================================================
   BARBEARIA PONTO SETE (fictícia): site do plano 3 (Site).
   Pra um cliente novo, troque só o bloco BARBEARIA.
   ========================================================= */
var BARBEARIA = {
  nome: "Barbearia Ponto Sete",
  whatsapp: "",                 // só números com DDI e DDD, ex.: "5519987654321". Vazio = escolhe o contato (exemplo)
  fuso: "America/Sao_Paulo",
  // horário por dia: 0 = domingo ... 6 = sábado. null = fechado
  horas: { 0: null, 1: null, 2: ["09:00", "20:00"], 3: ["09:00", "20:00"], 4: ["09:00", "20:00"], 5: ["09:00", "20:00"], 6: ["08:00", "18:00"] },
  servicos: [
    { id: "corte", nome: "Corte", min: 35, preco: 45 },
    { id: "barba", nome: "Barba com toalha quente", min: 30, preco: 35 },
    { id: "corte-barba", nome: "Corte e barba", min: 50, preco: 70, tag: "Combo" },
    { id: "degrade", nome: "Degradê navalhado", min: 45, preco: 55 },
    { id: "infantil", nome: "Corte infantil, até 10 anos", min: 30, preco: 40 },
    { id: "sobrancelha", nome: "Sobrancelha", min: 10, preco: 15 },
    { id: "pezinho", nome: "Pezinho", min: 10, preco: 15 },
    { id: "platinado", nome: "Platinado", min: 120, preco: 120, aPartir: true }
  ],
  barbeiros: [
    { id: "dito", nome: "Dito", faz: "Degradê, navalhado e risquinho.", cadeira: "Cadeira 1" },
    { id: "rafa", nome: "Rafa", faz: "Barba desenhada e toalha quente.", cadeira: "Cadeira 2" },
    { id: "lu", nome: "Lu", faz: "Corte na tesoura e corte infantil.", cadeira: "Cadeira 3", ela: true }
  ]
};

// Pra cada página: Início (index), Nossa história, Serviços, Equipe e Visite usam este mesmo arquivo.
try { if (window.top !== window.self) document.documentElement.classList.add("embutido"); } catch (e) { document.documentElement.classList.add("embutido"); }

(function () {
  var B = BARBEARIA;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var real = function (n) { return "R$ " + n; };
  var DIAS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
  var h = function (t) { var p = t.split(":"); return +p[0] + "h" + (p[1] !== "00" ? p[1] : ""); };
  var mins = function (t) { var p = t.split(":"); return +p[0] * 60 + +p[1]; };
  var reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function agora() {
    try {
      var p = {};
      new Intl.DateTimeFormat("en-US", { timeZone: B.fuso, weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23" })
        .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
      return { dia: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday), min: +p.hour * 60 + +p.minute };
    } catch (e) { var d = new Date(); return { dia: d.getDay(), min: d.getHours() * 60 + d.getMinutes() }; }
  }

  // "Aberto agora · fecha às 20h" ou "Fechado agora · abre terça às 9h"
  function status() {
    var a = agora(), hoje = B.horas[a.dia], el = $("#agora");
    if (!el) return;
    if (hoje && a.min >= mins(hoje[0]) && a.min < mins(hoje[1])) {
      el.className = "agora agora--aberto"; $("span", el).textContent = "Aberto agora · fecha às " + h(hoje[1]); return;
    }
    for (var i = 0; i < 8; i++) {
      var d = (a.dia + i) % 7, hs = B.horas[d];
      if (!hs || (i === 0 && a.min >= mins(hs[0]))) continue;
      var quando = i === 0 ? "hoje" : i === 1 ? "amanhã" : DIAS[d].toLowerCase();
      el.className = "agora"; $("span", el).textContent = "Fechado agora · abre " + quando + " às " + h(hs[0]); return;
    }
  }

  function montar() {
    var ls = $("#lista-servicos"), lim = ls && +ls.getAttribute("data-limite");
    if (ls) ls.innerHTML = B.servicos.slice(0, lim || B.servicos.length).map(function (s) {
      return '<button type="button" class="serv" data-agendar="' + s.id + '">' +
        '<span class="serv__nome">' + esc(s.nome) + (s.tag ? '<span class="serv__tag">' + esc(s.tag) + "</span>" : "") + "</span>" +
        '<span class="serv__min">' + s.min + " min</span>" +
        '<span class="serv__preco">' + (s.aPartir ? "<small>a partir de</small>" : "") + real(s.preco) + "</span>" +
        '<span class="serv__mais" aria-hidden="true">+</span><span class="sr">, pedir horário</span></button>';
    }).join("");
    var hoje = agora().dia, sem = $("#semana");
    if (sem) sem.innerHTML = [2, 3, 4, 5, 6, 0, 1].map(function (d) {
      var hs = B.horas[d];
      return '<div class="' + (d === hoje ? "hoje" : "") + '"><dt>' + DIAS[d] + (d === hoje ? " <small>hoje</small>" : "") + "</dt><dd>" + (hs ? h(hs[0]) + " às " + h(hs[1]) : "fechado") + "</dd></div>";
    }).join("");
    // opções da folha
    $("#op-servicos").innerHTML = B.servicos.map(function (s) {
      return '<label><input type="checkbox" name="s" value="' + s.id + '"><span>' + esc(s.nome.replace(/, até 10 anos/, "")) + "</span></label>";
    }).join("");
    $("#op-barbeiros").innerHTML = '<label><input type="radio" name="b" value="" checked><span>Tanto faz</span></label>' + B.barbeiros.map(function (b) {
      return '<label><input type="radio" name="b" value="' + b.id + '"><span>' + esc(b.nome) + "</span></label>";
    }).join("");
    var a = agora(), dias = [];
    for (var i = 0; i < 7 && dias.length < 3; i++) {
      var d = (a.dia + i) % 7, hs = B.horas[d];
      if (!hs || (i === 0 && a.min > mins(hs[1]) - 60)) continue;
      dias.push(i === 0 ? "hoje" : i === 1 ? "amanhã" : DIAS[d].toLowerCase());
    }
    dias.push("essa semana");
    $("#op-dia").innerHTML = dias.map(function (d, i) { return '<label><input type="radio" name="d" value="' + d + '"' + (i === 0 ? " checked" : "") + "><span>" + d.charAt(0).toUpperCase() + d.slice(1) + "</span></label>"; }).join("");
    $("#op-periodo").innerHTML = ["tanto faz o horário", "de manhã", "à tarde", "no fim do dia"].map(function (p, i) {
      return '<label><input type="radio" name="p" value="' + p + '"' + (i === 0 ? " checked" : "") + "><span>" + (i === 0 ? "Qualquer hora" : p.replace(/^(de|à|no) /, "").replace(/^./, function (c) { return c.toUpperCase(); })) + "</span></label>";
    }).join("");
  }

  function escolhas() {
    var serv = $$('input[name="s"]:checked').map(function (i) { return B.servicos.filter(function (s) { return s.id === i.value; })[0]; });
    var bid = ($('input[name="b"]:checked') || {}).value || "";
    var barb = B.barbeiros.filter(function (b) { return b.id === bid; })[0];
    return { serv: serv, barb: barb, dia: ($('input[name="d"]:checked') || {}).value, periodo: ($('input[name="p"]:checked') || {}).value };
  }

  function contas(e) {
    return {
      total: e.serv.reduce(function (s, x) { return s + x.preco; }, 0),
      tempo: e.serv.reduce(function (s, x) { return s + x.min; }, 0),
      aPartir: e.serv.some(function (x) { return x.aPartir; })
    };
  }

  function mensagem(e) {
    var lista = e.serv.map(function (s) { return s.nome.replace(/, até 10 anos/, "").toLowerCase(); }).join(" + ");
    var c = contas(e);
    var t = "Oi! Vim pelo site da " + B.nome + ".\nQuero marcar " + lista + (e.barb ? " com " + (e.barb.ela ? "a " : "o ") + e.barb.nome : "") + ", " + e.dia + (e.periodo === "tanto faz o horário" ? ", em qualquer horário." : " " + e.periodo + ".");
    t += "\n(" + (c.aPartir ? "a partir de " : "") + real(c.total).replace(" ", " ") + ", uns " + c.tempo + " min pela tabela do site)";
    return t + "\nTem horário?";
  }

  function atualizarResumo() {
    var e = escolhas();
    if (!e.serv.length) { $("#resumo").textContent = "Escolha pelo menos um serviço."; return; }
    var c = contas(e);
    $("#resumo").innerHTML = "<b>" + (c.aPartir ? "a partir de " : "") + real(c.total) + "</b> · " + c.tempo + " min<br><span>“" + esc(mensagem(e).split("\n")[1]) + "”</span>";
    $("#folha-erro").textContent = "";
  }

  function abrir(servId, barbId) {
    var f = $("#folha");
    $$('input[name="s"]').forEach(function (i) { i.checked = servId ? i.value === servId : false; });
    $$('input[name="b"]').forEach(function (i) { i.checked = i.value === (barbId || ""); });
    atualizarResumo();
    if (f.showModal) f.showModal(); else f.setAttribute("open", "");
    document.body.classList.add("folha-aberta");
  }

  document.addEventListener("DOMContentLoaded", function () {
    montar(); status(); setInterval(status, 60000);

    // entrada do topo, uma vez
    requestAnimationFrame(function () { requestAnimationFrame(function () { document.body.classList.add("pronto"); }); });

    document.addEventListener("click", function (e) {
      var a = e.target.closest("[data-agendar]"), b = e.target.closest("[data-barbeiro]");
      if (a) { e.preventDefault(); abrir(a.getAttribute("data-agendar") || ""); }
      if (b) abrir("", b.getAttribute("data-barbeiro"));
    });
    var f = $("#folha");
    f.addEventListener("close", function () { document.body.classList.remove("folha-aberta"); });
    f.addEventListener("click", function (e) { if (e.target === f) f.close(); }); // toque fora fecha
    $("#form-folha").addEventListener("change", atualizarResumo);
    $("#mandar").addEventListener("click", function () {
      var e = escolhas();
      if (!e.serv.length) { $("#folha-erro").textContent = "Escolha pelo menos um serviço pra mandar."; $('input[name="s"]').focus(); return; }
      var n = String(B.whatsapp || "").replace(/\D/g, "");
      window.open("https://wa.me/" + n + "?text=" + encodeURIComponent(mensagem(e)), "_blank", "noopener");
      f.close();
    });

    var nav = $("#nav"), topo = $("#topo"), pol = $("#polegar");
    var entra = $("#entra"), pedido = false;

    // menu do celular
    var mb = $("#menu-btn"), menu = $("#menu");
    function fecharMenu() { document.documentElement.classList.remove("menu-aberto"); mb.setAttribute("aria-expanded", "false"); menu.setAttribute("aria-hidden", "true"); }
    if (mb && menu) {
      mb.addEventListener("click", function () {
        var abre = mb.getAttribute("aria-expanded") !== "true";
        document.documentElement.classList.toggle("menu-aberto", abre);
        mb.setAttribute("aria-expanded", String(abre)); menu.setAttribute("aria-hidden", String(!abre));
        if (abre) { var l = $("a", menu); if (l) l.focus(); }
      });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && mb.getAttribute("aria-expanded") === "true") { fecharMenu(); mb.focus(); } });
      menu.addEventListener("click", function (e) { if (e.target.closest("a,button")) fecharMenu(); });
    }

    function quadro() {
      pedido = false;
      var y = scrollY, alt = topo ? topo.offsetHeight : 0;
      nav.classList.toggle("nav--solida", y > alt - 80);
      pol.classList.toggle("on", y > alt * 0.6);
      // "Entra": --p vai de 0 a 1 enquanto a seção passa presa na tela
      if (!reduz && entra) {
        var r = entra.getBoundingClientRect(), total = Math.max(1, entra.offsetHeight - innerHeight);
        entra.style.setProperty("--p", Math.min(1, Math.max(0, -r.top / (total * 0.8))).toFixed(3));
      }
    }
    addEventListener("scroll", function () { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } }, { passive: true });
    addEventListener("resize", quadro);
    quadro();
  });
})();
