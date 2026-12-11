/* =========================================================
   CONFIGURAÇÃO DA OFICINA
   Pra um cliente novo: copie esta pasta e troque este bloco.
   Na versão real, as ordens vêm da planilha Google do dono.
   ========================================================= */
var OFICINA = {
  nome: "Oficina Torque Certo",
  elevadores: 3,
  etapas: ["Recebido", "Diagnóstico", "Aguardando aprovação", "Esperando peça", "Em serviço", "Pronto pra retirar", "Entregue"],
  // Ordens de serviço de exemplo (fictícias)
  ordens: [
    { n: 1184, placa: "TQC1A23", carro: "Gol 1.6 2015", cliente: "João P.", etapa: 4, previsao: "hoje, 17h", relato: "Barulho na suspensão dianteira ao passar em lombada.", itens: [["Bieleta dianteira (par)", 180], ["Bucha da bandeja (par)", 140], ["Mão de obra", 220]], pago: 0 },
    { n: 1185, placa: "TQC2B34", carro: "Onix 1.0 2019", cliente: "Marcia R.", etapa: 5, previsao: "pronto", relato: "Revisão dos 60 mil km.", itens: [["Óleo e filtros", 310], ["Pastilhas de freio", 190], ["Mão de obra", 250]], pago: 750 },
    { n: 1186, placa: "TQC3C45", carro: "HB20 1.0 2020", cliente: "Carlos M.", etapa: 3, previsao: "quinta", relato: "Ar-condicionado não gela.", itens: [["Compressor do ar (recondicionado)", 1150], ["Carga de gás", 180], ["Mão de obra", 300]], pago: 500, obs: "Peça do fornecedor chega quarta à tarde." },
    { n: 1187, placa: "TQC4D56", carro: "Strada 1.4 2016", cliente: "Rafael S.", etapa: 2, previsao: "aguardando", relato: "Luz da injeção acesa e falhando em marcha lenta.", itens: [["Jogo de velas", 160], ["Cabos de vela", 210], ["Limpeza de bicos", 180], ["Mão de obra", 200]], pago: 0, obs: "Orçamento enviado ontem, sem resposta." },
    { n: 1188, placa: "TQC5E67", carro: "Kwid 1.0 2021", cliente: "Ana L.", etapa: 1, previsao: "amanhã", relato: "Freio rangendo.", itens: [["Diagnóstico", 0]], pago: 0 },
    { n: 1189, placa: "TQC6F78", carro: "Corolla 2.0 2018", cliente: "Bruno T.", etapa: 0, previsao: "a definir", relato: "Troca de correia dentada, cliente pediu orçamento.", itens: [], pago: 0 },
    { n: 1181, placa: "TQC7G89", carro: "Fox 1.6 2014", cliente: "Lucia F.", etapa: 6, previsao: "entregue", relato: "Troca de embreagem.", itens: [["Kit de embreagem", 890], ["Mão de obra", 450]], pago: 900 }
  ],
  recebidoNoMes: 18640,
  // Resumo do mês (exemplo fictício)
  mes: {
    nome: "novembro",
    ocupacao: [["seg", 58], ["ter", 66], ["qua", 74], ["qui", 81], ["sex", 96], ["sáb", 49]],
    carros: 47,
    esperaPecaDias: 2.4,
    faltas: 5,
    sugestao: "Sexta lota e segunda sobra. Que tal oferecer revisão preventiva com desconto na segunda? E 6 carros esperaram mais de 3 dias por peça do mesmo fornecedor: vale cotar um segundo."
  }
};

/* =========================================================
   A partir daqui é o funcionamento. Não precisa mexer.
   ========================================================= */
(function () {
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var real = function (n) { return "R$ " + n.toLocaleString("pt-BR"); };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var total = function (o) { return o.itens.reduce(function (s, i) { return s + i[1]; }, 0); };
  var falta = function (o) { return Math.max(0, total(o) - o.pago); };
  var tom = ["neutro", "neutro", "atencao", "atencao", "andamento", "ok", "fim"];
  var zap = function (texto) { return "https://wa.me/?text=" + encodeURIComponent(texto); };
  var aberta = function (o) { return o.etapa < 6; };
  var tela = "hoje", filtro = "todas";

  function selo(o) {
    return '<span class="selo selo--' + tom[o.etapa] + '">' + OFICINA.etapas[o.etapa] + "</span>";
  }

  function linhaOS(o) {
    return '<li><button class="os" type="button" data-os="' + o.n + '">' +
      '<span class="os__placa">' + o.placa.slice(0, 3) + "-" + o.placa.slice(3) + "</span>" +
      '<span class="os__carro">' + esc(o.carro) + " · " + esc(o.cliente) + "</span>" +
      '<span class="os__rodape">' + selo(o) + '<span class="os__prev">' + esc(o.previsao) + "</span></span>" +
      "</button></li>";
  }

  function renderHoje() {
    var abertas = OFICINA.ordens.filter(aberta);
    var conta = function (e) { return abertas.filter(function (o) { return o.etapa === e; }).length; };
    var pend = [];
    abertas.forEach(function (o) {
      if (o.etapa === 2) pend.push({ t: "Cobrar resposta do orçamento", d: o.cliente + " · " + o.carro, os: o.n });
      if (o.etapa === 3) pend.push({ t: "Peça chegando", d: (o.obs || "Conferir com o fornecedor") + " (" + o.carro + ")", os: o.n });
      if (o.etapa === 5) pend.push({ t: "Avisar que está pronto", d: o.cliente + " · " + o.carro, os: o.n });
      if (o.etapa === 0) pend.push({ t: "Fazer orçamento", d: o.cliente + " · " + o.carro, os: o.n });
    });
    $("#tela").innerHTML =
      '<h2 class="tit">Hoje no pátio</h2>' +
      '<div class="resumo">' +
        '<div><b>' + abertas.length + '</b><span>carros no pátio</span></div>' +
        '<div><b>' + conta(4) + '</b><span>em serviço</span></div>' +
        '<div class="resumo--atencao"><b>' + (conta(2) + conta(3)) + '</b><span>parados esperando</span></div>' +
        '<div class="resumo--ok"><b>' + conta(5) + '</b><span>pronto pra retirar</span></div>' +
      "</div>" +
      '<h3 class="sub">Pendências</h3>' +
      '<ul class="pend">' + pend.map(function (p) {
        return '<li><button type="button" data-os="' + p.os + '"><b>' + esc(p.t) + "</b><span>" + esc(p.d) + "</span></button></li>";
      }).join("") + "</ul>" +
      '<h3 class="sub">Carros</h3>' +
      '<ul class="lista-os">' + abertas.sort(function (a, b) { return b.etapa - a.etapa; }).map(linhaOS).join("") + "</ul>";
  }

  function renderOrdens() {
    var filtros = [["todas", "Todas"], ["abertas", "No pátio"], ["paradas", "Paradas"], ["entregues", "Entregues"]];
    var lista = OFICINA.ordens.filter(function (o) {
      if (filtro === "abertas") return aberta(o);
      if (filtro === "paradas") return o.etapa === 2 || o.etapa === 3;
      if (filtro === "entregues") return o.etapa === 6;
      return true;
    }).sort(function (a, b) { return b.n - a.n; });
    $("#tela").innerHTML =
      '<div class="tit-linha"><h2 class="tit">Ordens de serviço</h2><button class="btn btn--acao" type="button" id="nova">Nova ordem</button></div>' +
      '<div class="filtros" role="group" aria-label="Filtrar ordens">' + filtros.map(function (f) {
        return '<button type="button" data-filtro="' + f[0] + '" aria-pressed="' + (filtro === f[0]) + '">' + f[1] + "</button>";
      }).join("") + "</div>" +
      (lista.length ? '<ul class="lista-os">' + lista.map(linhaOS).join("") + "</ul>" : '<p class="vazio">Nenhuma ordem aqui.</p>');
  }

  function renderDinheiro() {
    var abertas = OFICINA.ordens.filter(function (o) { return falta(o) > 0 && o.itens.length && o.etapa >= 3; });
    var aReceber = abertas.reduce(function (s, o) { return s + falta(o); }, 0);
    var orcado = OFICINA.ordens.filter(function (o) { return o.etapa === 2; }).reduce(function (s, o) { return s + total(o); }, 0);
    $("#tela").innerHTML =
      '<h2 class="tit">Dinheiro</h2>' +
      '<div class="grana">' +
        '<div><span>Recebido este mês</span><b>' + real(OFICINA.recebidoNoMes) + "</b></div>" +
        '<div class="grana--receber"><span>A receber</span><b>' + real(aReceber) + "</b></div>" +
        '<div><span>Orçamentos esperando resposta</span><b>' + real(orcado) + "</b></div>" +
      "</div>" +
      '<h3 class="sub">Quem falta pagar</h3>' +
      '<ul class="cobrar">' + abertas.map(function (o) {
        var msg = "Oi, " + o.cliente.split(" ")[0] + "! Aqui é da " + OFICINA.nome + ". O serviço do seu " + o.carro.split(" ")[0] + " (OS " + o.n + ") ficou em " + real(total(o)) + ". Já recebemos " + real(o.pago) + " e faltam " + real(falta(o)) + ". Pode ser no Pix ou na retirada.";
        return '<li><div><b>' + esc(o.cliente) + "</b><span>OS " + o.n + " · " + esc(o.carro) + "</span></div>" +
          '<span class="cobrar__valor">' + real(falta(o)) + "</span>" +
          '<a class="btn btn--zap" href="' + zap(msg) + '" target="_blank" rel="noopener">Cobrar no WhatsApp</a></li>';
      }).join("") + "</ul>";
  }

  function renderMes() {
    var m = OFICINA.mes;
    var media = Math.round(m.ocupacao.reduce(function (s, d) { return s + d[1]; }, 0) / m.ocupacao.length);
    $("#tela").innerHTML =
      '<h2 class="tit">Resumo de ' + m.nome + "</h2>" +
      '<p class="ficticio">Exemplo com números fictícios. Na manutenção, este resumo chega todo mês.</p>' +
      '<div class="tiles">' +
        '<div><span>Ocupação média dos elevadores</span><b>' + media + "%</b></div>" +
        '<div><span>Carros atendidos</span><b>' + m.carros + "</b></div>" +
        '<div><span>Dias esperando peça, em média</span><b>' + String(m.esperaPecaDias).replace(".", ",") + "</b></div>" +
        '<div><span>Revisões marcadas que faltaram</span><b>' + m.faltas + "</b></div>" +
      "</div>" +
      '<figure class="grafico">' +
        '<figcaption>Ocupação dos ' + OFICINA.elevadores + " elevadores por dia da semana, em %</figcaption>" +
        '<div class="barras">' + m.ocupacao.map(function (d) {
          return '<div class="barra-l" tabindex="0" aria-label="' + d[0] + ": " + d[1] + '% ocupado"><span class="barra-l__dia">' + d[0] + '</span><span class="barra-l__trilho"><i style="width:' + d[1] + '%"></i><span class="barra-l__dica">' + d[1] + "% dos horários dos elevadores ocupados</span></span><span class=\"barra-l__val\">" + d[1] + "%</span></div>";
        }).join("") + "</div>" +
        '<details class="tabela-dados"><summary>Ver em tabela</summary><table><thead><tr><th scope="col">Dia</th><th scope="col">Ocupação</th></tr></thead><tbody>' +
          m.ocupacao.map(function (d) { return "<tr><td>" + d[0] + "</td><td>" + d[1] + "%</td></tr>"; }).join("") +
        "</tbody></table></details>" +
      "</figure>" +
      '<div class="sugestao"><h3>O que ajustar</h3><p>' + esc(m.sugestao) + "</p></div>";
  }

  function abrirOS(n) {
    var o = OFICINA.ordens.filter(function (x) { return x.n === +n; })[0];
    if (!o) return;
    var nome = o.cliente.split(" ")[0], carro = o.carro.split(" ")[0];
    var msgStatus = {
      0: "Oi, " + nome + "! Recebemos seu " + carro + " aqui na " + OFICINA.nome + ". Já já te mando o diagnóstico.",
      1: "Oi, " + nome + "! Seu " + carro + " está em diagnóstico. Te aviso assim que tiver o orçamento.",
      2: "Oi, " + nome + "! O orçamento do seu " + carro + " ficou em " + real(total(o)) + ". Posso seguir com o serviço?",
      3: "Oi, " + nome + "! Seu " + carro + " está esperando uma peça. Previsão: " + o.previsao + ".",
      4: "Oi, " + nome + "! Seu " + carro + " já está em serviço. Previsão: " + o.previsao + ".",
      5: "Oi, " + nome + "! Seu " + carro + " está pronto pra retirar. Valor em aberto: " + real(falta(o)) + ".",
      6: "Oi, " + nome + "! Obrigado pela confiança. Qualquer coisa com o " + carro + ", é só chamar."
    }[o.etapa];
    $("#ficha").innerHTML =
      '<div class="ficha__topo"><button class="fechar" type="button" data-fechar>Voltar</button><span>OS ' + o.n + "</span></div>" +
      '<h2 class="ficha__placa">' + o.placa.slice(0, 3) + "-" + o.placa.slice(3) + "</h2>" +
      '<p class="ficha__carro">' + esc(o.carro) + " · " + esc(o.cliente) + "</p>" +
      '<ol class="etapas">' + OFICINA.etapas.map(function (e, i) {
        return '<li class="' + (i < o.etapa ? "feito" : i === o.etapa ? "atual" : "") + '"' + (i === o.etapa ? ' aria-current="step"' : "") + ">" + e + "</li>";
      }).join("") + "</ol>" +
      '<p class="ficha__relato"><b>Relato do cliente:</b> ' + esc(o.relato) + "</p>" +
      (o.obs ? '<p class="ficha__obs">' + esc(o.obs) + "</p>" : "") +
      (o.itens.length ? '<table class="itens"><tbody>' + o.itens.map(function (i) { return "<tr><td>" + esc(i[0]) + "</td><td>" + real(i[1]) + "</td></tr>"; }).join("") +
        '</tbody><tfoot><tr><td>Total</td><td>' + real(total(o)) + "</td></tr><tr><td>Pago</td><td>" + real(o.pago) + "</td></tr></tfoot></table>" : '<p class="vazio">Orçamento ainda não montado.</p>') +
      '<div class="ficha__acoes">' +
        (o.etapa < 6 ? '<button class="btn btn--acao" type="button" data-avancar="' + o.n + '">Mover pra "' + OFICINA.etapas[o.etapa + 1] + '"</button>' : "") +
        '<a class="btn btn--zap" href="' + zap(msgStatus) + '" target="_blank" rel="noopener">Avisar o cliente no WhatsApp</a>' +
      "</div>" +
      '<p class="ficha__nota">No protótipo, as mudanças valem só até recarregar a página.</p>';
    $("#ficha").hidden = false;
    document.body.classList.add("com-ficha");
    $("#ficha .fechar").focus();
  }

  function fecharFicha() {
    $("#ficha").hidden = true;
    document.body.classList.remove("com-ficha");
    render();
  }

  function render() {
    ({ hoje: renderHoje, ordens: renderOrdens, dinheiro: renderDinheiro, mes: renderMes })[tela]();
    $$(".abas button").forEach(function (b) { b.setAttribute("aria-current", b.dataset.tela === tela ? "page" : "false"); });
  }

  function novaOrdem() {
    $("#ficha").innerHTML = $("#modelo-nova").innerHTML;
    $("#ficha").hidden = false;
    document.body.classList.add("com-ficha");
    $("#ficha input").focus();
  }

  function salvarNova(form) {
    var campos = { nome: "Escreva o nome do cliente.", placa: "Escreva a placa, ex.: ABC1D23.", carro: "Escreva o modelo do carro." };
    var erros = 0;
    Object.keys(campos).forEach(function (k) {
      var el = form.elements[k], box = form.querySelector("#e-" + k);
      var v = el.value.trim();
      var ruim = k === "placa" ? !/^[A-Za-z]{3}-?\d[A-Za-z0-9]\d{2}$/.test(v) : v.length < 2;
      el.toggleAttribute("aria-invalid", ruim);
      box.textContent = ruim ? campos[k] : "";
      if (ruim) erros++;
    });
    var aceite = form.elements.aceite;
    form.querySelector("#e-aceite").textContent = aceite.checked ? "" : "Pra salvar, o cliente precisa ter lido e aceito os Termos e a Política.";
    aceite.toggleAttribute("aria-invalid", !aceite.checked);
    if (!aceite.checked) erros++;
    if (erros) { var p = form.querySelector('[aria-invalid]'); if (p) p.focus(); return; }
    var n = Math.max.apply(null, OFICINA.ordens.map(function (o) { return o.n; })) + 1;
    var placa = form.elements.placa.value.replace("-", "").toUpperCase();
    OFICINA.ordens.push({ n: n, placa: placa, carro: form.elements.carro.value.trim(), cliente: form.elements.nome.value.trim(), etapa: 0, previsao: "a definir", relato: form.elements.relato.value.trim() || "Sem relato.", itens: [], pago: 0 });
    tela = "ordens"; filtro = "todas";
    $("#ficha").hidden = true;
    document.body.classList.remove("com-ficha");
    render();
    abrirOS(n);
  }

  document.addEventListener("DOMContentLoaded", function () {
    $$("[data-nome]").forEach(function (el) { el.textContent = OFICINA.nome; });
    $("#entrar").addEventListener("click", function () {
      $("#login").hidden = true;
      $("#painel").hidden = false;
      render();
      $("#tela .tit").setAttribute("tabindex", "-1");
      $("#tela .tit").focus();
    });
    $("#sair").addEventListener("click", function () {
      $("#painel").hidden = true;
      $("#login").hidden = false;
      $("#entrar").focus();
    });
    $(".abas").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      tela = b.dataset.tela; render();
      window.scrollTo(0, 0);
    });
    document.addEventListener("click", function (e) {
      var t = e.target.closest("[data-os],[data-filtro],[data-fechar],[data-avancar],#nova");
      if (!t) return;
      if (t.id === "nova") return novaOrdem();
      if (t.dataset.filtro) { filtro = t.dataset.filtro; return render(); }
      if (t.hasAttribute("data-fechar")) return fecharFicha();
      if (t.dataset.avancar) {
        var o = OFICINA.ordens.filter(function (x) { return x.n === +t.dataset.avancar; })[0];
        o.etapa = Math.min(6, o.etapa + 1);
        if (o.etapa === 6) o.previsao = "entregue";
        return abrirOS(o.n);
      }
      if (t.dataset.os) abrirOS(t.dataset.os);
    });
    document.addEventListener("submit", function (e) {
      if (e.target.id === "form-nova") { e.preventDefault(); salvarNova(e.target); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !$("#ficha").hidden) fecharFicha();
    });
  });
})();
