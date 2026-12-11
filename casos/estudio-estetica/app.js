/* =========================================================
   CONFIGURAÇÃO DO NEGÓCIO
   Pra um cliente novo: copie esta pasta e troque só este bloco.
   Nome, bairro, dias e horários aparecem sozinhos na página.
   ========================================================= */
var NEGOCIO = {
  nome: "Studio Maré Estética",
  bairro: "Vila Mariana, São Paulo",
  // WhatsApp do negócio, só números com DDI e DDD (ex.: "5511987654321").
  // Vazio = o WhatsApp abre pra pessoa escolher o contato (usado no exemplo).
  whatsapp: "",
  fuso: "America/Sao_Paulo",
  // dias de atendimento: 0 = domingo, 1 = segunda ... 6 = sábado
  diasAbertos: [2, 3, 4, 5, 6],
  abre: "09:00",
  fecha: "19:00",
  almoco: ["12:30", "13:30"],   // sem almoço: almoco: []
  intervaloMin: 30,             // de quanto em quanto tempo começa um horário
  antecedenciaMin: 60,          // não deixa marcar em cima da hora
  diasParaFrente: 14,           // até quantos dias à frente dá pra agendar
  servicos: [
    { id: "limpeza", nome: "Limpeza de pele", min: 60, preco: 140, desc: "Extração, máscara calmante e protetor solar." },
    { id: "sobrancelha", nome: "Design de sobrancelha", min: 30, preco: 55, desc: "Com pinça e linha, mapeamento do formato." },
    { id: "henna", nome: "Sobrancelha com henna", min: 45, preco: 75, desc: "Design mais henna, dura de 7 a 15 dias." },
    { id: "drenagem", nome: "Drenagem linfática", min: 60, preco: 120, desc: "Massagem com pressão leve, corpo todo." },
    { id: "pes", nome: "Spa dos pés", min: 45, preco: 70, desc: "Esfoliação, hidratação e massagem nos pés." }
  ]
};

/* =========================================================
   A partir daqui é o funcionamento. Não precisa mexer.
   ========================================================= */
(function () {
  var estado = { passo: 1, servico: null, dia: null, hora: null };
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var real = function (n) { return "R$ " + n.toLocaleString("pt-BR"); };
  var DIAS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  var DIAS_LONGOS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  var MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  var min = function (t) { var p = String(t).split(":"); return +p[0] * 60 + +p[1]; };
  var hhmm = function (m) { return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };
  var hora = function (t) { var m = min(t); return Math.floor(m / 60) + "h" + (m % 60 ? String(m % 60).padStart(2, "0") : ""); };
  var chaveDia = function (d) { return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };

  // "Agora" no fuso do negócio, não no do celular de quem agenda.
  function agoraNoNegocio() {
    try {
      var p = {};
      new Intl.DateTimeFormat("en-US", { timeZone: NEGOCIO.fuso, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" })
        .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
      return new Date(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
    } catch (e) { return new Date(); }
  }

  // Simula horários já ocupados (na versão real vêm do Google Agenda).
  function ocupado(dia, m) {
    var s = chaveDia(dia) + "|" + m, h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return h % 100 < 38;
  }

  function horariosDoDia(dia) {
    var serv = estado.servico || NEGOCIO.servicos[0];
    var limite = new Date(agoraNoNegocio().getTime() + (NEGOCIO.antecedenciaMin || 0) * 60000);
    var ini = min(NEGOCIO.abre), fim = min(NEGOCIO.fecha), lista = [];
    var temAlmoco = NEGOCIO.almoco && NEGOCIO.almoco.length === 2;
    var a0 = temAlmoco ? min(NEGOCIO.almoco[0]) : 0, a1 = temAlmoco ? min(NEGOCIO.almoco[1]) : 0;
    for (var m = ini; m + serv.min <= fim; m += NEGOCIO.intervaloMin) {
      if (temAlmoco && m < a1 && m + serv.min > a0) continue;
      var quando = new Date(dia); quando.setHours(0, m, 0, 0);
      if (quando < limite) continue;
      lista.push({ m: m, ocupado: ocupado(dia, m) });
    }
    return lista;
  }

  // Escapa texto da configuração antes de montar HTML (nome, descrição etc.).
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  function radio(nome, valor, conteudo, classe, desativado) {
    return '<label class="opcao ' + classe + (desativado ? " is-ocupado" : "") + '"><input type="radio" name="' + nome + '" value="' + esc(valor) + '"' + (desativado ? " disabled" : "") + '>' + conteudo + '</label>';
  }

  function montarServicos() {
    $("#lista-servicos").innerHTML = NEGOCIO.servicos.map(function (s) {
      return radio("servico", s.id,
        '<span class="opcao__nome">' + esc(s.nome) + '</span><span class="opcao__info">' + s.min + ' min · ' + real(s.preco) + '</span><span class="opcao__desc">' + esc(s.desc) + '</span>',
        "opcao--servico");
    }).join("");
  }

  function montarDias() {
    var hoje = agoraNoNegocio(); hoje.setHours(0, 0, 0, 0);
    var html = "";
    for (var i = 0; i <= NEGOCIO.diasParaFrente; i++) {
      var d = new Date(hoje); d.setDate(hoje.getDate() + i);
      if (NEGOCIO.diasAbertos.indexOf(d.getDay()) === -1) continue;
      if (!horariosDoDia(d).some(function (h) { return !h.ocupado; })) continue;
      html += radio("dia", d.getTime(),
        '<span class="opcao__sem">' + (i === 0 ? "hoje" : i === 1 ? "amanhã" : DIAS[d.getDay()]) + '</span><span class="opcao__num">' + d.getDate() + '</span><span class="opcao__mes">' + MESES[d.getMonth()] + '</span>',
        "opcao--dia");
    }
    $("#lista-dias").innerHTML = html || '<p class="vazio">Não tem horário livre nos próximos dias. Chame o estúdio no WhatsApp que a gente encaixa você.</p>';
  }

  function montarHoras() {
    var dia = new Date(+estado.dia);
    $("#dia-escolhido").textContent = DIAS_LONGOS[dia.getDay()] + ", " + dia.getDate() + " de " + MESES[dia.getMonth()];
    $("#lista-horas").innerHTML = horariosDoDia(dia).map(function (h) {
      return radio("hora", hhmm(h.m), '<span>' + hhmm(h.m) + '</span>' + (h.ocupado ? '<span class="sr"> ocupado</span>' : ""), "opcao--hora", h.ocupado);
    }).join("");
  }

  function marcarEscolhido(nome, valor) {
    $$('input[name="' + nome + '"]').forEach(function (i) { i.checked = String(i.value) === String(valor); });
  }

  function irPara(n) {
    estado.passo = n;
    $$(".passo").forEach(function (p) { p.hidden = +p.dataset.passo !== n; });
    $("#progresso-txt").textContent = "Passo " + n + " de 4";
    $$(".progresso__barra i").forEach(function (i, k) { i.classList.toggle("on", k < n); });
    $("#voltar").hidden = n === 1;
    atualizarContinuar();
    var titulo = $('.passo[data-passo="' + n + '"] h2');
    if (titulo) { titulo.setAttribute("tabindex", "-1"); titulo.focus({ preventScroll: true }); }
    var caixa = $("#agendar");
    if (caixa.getBoundingClientRect().top < 0) caixa.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  // Botão Continuar: aparece quando já tem uma escolha no passo (útil pra teclado e pra quem voltou).
  function atualizarContinuar() {
    var chave = { 1: "servico", 2: "dia", 3: "hora" }[estado.passo];
    $("#continuar").hidden = !chave || !estado[chave];
  }

  function escolher(nome, valor) {
    if (nome === "servico") {
      estado.servico = NEGOCIO.servicos.filter(function (s) { return s.id === valor; })[0];
      estado.dia = null; estado.hora = null;
      montarDias();
    } else if (nome === "dia") {
      if (estado.dia !== valor) estado.hora = null;
      estado.dia = valor;
      montarHoras();
      if (estado.hora) marcarEscolhido("hora", estado.hora);
    } else if (nome === "hora") {
      estado.hora = valor;
      var s = estado.servico, d = new Date(+estado.dia);
      $("#mini-resumo").textContent = s.nome + " · " + DIAS_LONGOS[d.getDay()] + ", " + d.getDate() + " de " + MESES[d.getMonth()] + " às " + estado.hora;
    }
    atualizarContinuar();
  }

  function proximo() { if (estado.passo < 4) irPara(estado.passo + 1); }

  function mensagem(dados) {
    var s = estado.servico, d = new Date(+estado.dia);
    var linhas = [
      "Olá! Quero agendar no " + NEGOCIO.nome + ".",
      "",
      "Serviço: " + s.nome + " (" + s.min + " min, " + real(s.preco) + ")",
      "Dia: " + DIAS_LONGOS[d.getDay()] + ", " + String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0"),
      "Horário: " + estado.hora,
      "Nome: " + dados.nome
    ];
    if (dados.obs) linhas.push("Observação: " + dados.obs);
    if (dados.promo) linhas.push("", "Quero receber novidades e promoções.");
    return linhas.join("\n");
  }

  function erro(campo, msg) {
    var el = $("#" + campo), box = $("#erro-" + campo);
    if (msg) { el.setAttribute("aria-invalid", "true"); box.textContent = msg; }
    else { el.removeAttribute("aria-invalid"); box.textContent = ""; }
    return !msg;
  }

  function preencherPagina() {
    var dias = NEGOCIO.diasAbertos.slice().sort();
    var faixa = function (lista) {
      if (!lista.length) return "";
      var seguidos = lista.every(function (d, i) { return i === 0 || d === lista[i - 1] + 1; });
      return seguidos && lista.length > 2 ? DIAS_LONGOS[lista[0]] + " a " + DIAS_LONGOS[lista[lista.length - 1]] : lista.map(function (d) { return DIAS_LONGOS[d]; }).join(", ").replace(/, ([^,]*)$/, " e $1");
    };
    var fechados = [0, 1, 2, 3, 4, 5, 6].filter(function (d) { return dias.indexOf(d) === -1; });
    var cap = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };
    var valores = {
      nome: NEGOCIO.nome,
      bairro: NEGOCIO.bairro,
      bairroCurto: NEGOCIO.bairro.split(",")[0],
      dias: faixa(dias),
      diasTitulo: cap(faixa(dias)),
      fechados: cap(faixa(fechados)),
      horario: hora(NEGOCIO.abre) + " às " + hora(NEGOCIO.fecha)
    };
    $$("[data-cfg]").forEach(function (el) { var v = valores[el.dataset.cfg]; if (v) el.textContent = v; });
    var linhaFechado = $("[data-cfg-fechado]");
    if (linhaFechado && !fechados.length) linhaFechado.hidden = true;
    document.title = NEGOCIO.nome + ": agendamento online (projeto conceito)";
  }

  document.addEventListener("DOMContentLoaded", function () {
    preencherPagina();
    montarServicos();

    // Toque ou clique escolhe e já avança. Setas do teclado só escolhem; Enter ou "Continuar" avança.
    ["#lista-servicos", "#lista-dias", "#lista-horas"].forEach(function (sel) {
      var lista = $(sel);
      lista.addEventListener("change", function (e) { escolher(e.target.name, e.target.value); });
      lista.addEventListener("click", function (e) {
        var label = e.target.closest("label");
        var input = label && label.querySelector("input");
        if (!input || input.disabled || e.detail === 0) return;
        if (e.target !== input) return; // o clique no texto chega de novo no input
        escolher(input.name, input.value);
        setTimeout(proximo, 160);
      });
      lista.addEventListener("keydown", function (e) {
        if (e.key === "Enter" && e.target.checked) { e.preventDefault(); proximo(); }
      });
    });
    $("#continuar").addEventListener("click", proximo);
    $("#voltar").addEventListener("click", function () {
      irPara(Math.max(1, estado.passo - 1));
      if (estado.passo === 1 && estado.servico) marcarEscolhido("servico", estado.servico.id);
      if (estado.passo === 2 && estado.dia) marcarEscolhido("dia", estado.dia);
    });

    $("#form-dados").addEventListener("submit", function (e) {
      e.preventDefault();
      var nome = $("#nome").value.trim();
      var ok = [
        erro("nome", nome.length < 2 ? "Escreva seu nome." : ""),
        erro("aceite", !$("#aceite").checked ? "Pra enviar, marque que leu e aceita os Termos de Uso e a Política de Privacidade." : "")
      ];
      var qtd = ok.filter(function (x) { return !x; }).length;
      $("#status").textContent = qtd ? (qtd === 1 ? "Falta corrigir 1 campo." : "Faltam corrigir " + qtd + " campos.") : "";
      if (qtd) { var primeiro = $('[aria-invalid="true"]'); if (primeiro) primeiro.focus(); return; }

      var texto = mensagem({ nome: nome, obs: $("#obs").value.trim(), promo: $("#promo").checked });
      var numero = String(NEGOCIO.whatsapp || "").replace(/\D/g, "");
      var link = (numero ? "https://wa.me/" + numero : "https://wa.me/") + "?text=" + encodeURIComponent(texto);
      $("#status").textContent = "";
      $("#abrir-de-novo").href = link;
      $("#depois").hidden = false;
      window.location.href = link;
    });
  });
})();
