/* =========================================================
   CONFIGURAÇÃO DO NEGÓCIO
   Pra um cliente novo: copie esta pasta e troque só este bloco.
   ========================================================= */
var NEGOCIO = {
  nome: "Studio Maré Estética",
  // WhatsApp do negócio, só números com DDI e DDD (ex.: "5511987654321").
  // Vazio = o WhatsApp abre pra pessoa escolher o contato (usado no exemplo).
  whatsapp: "",
  // dias de atendimento: 0 = domingo, 1 = segunda ... 6 = sábado
  diasAbertos: [2, 3, 4, 5, 6],
  abre: "09:00",
  fecha: "19:00",
  almoco: ["12:30", "13:30"],
  intervaloMin: 30,          // de quanto em quanto tempo começa um horário
  diasParaFrente: 14,        // até quantos dias à frente dá pra agendar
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
  var real = function (n) { return "R$\u00a0" + n.toLocaleString("pt-BR"); };
  var DIAS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  var DIAS_LONGOS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  var MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  var min = function (hhmm) { var p = hhmm.split(":"); return +p[0] * 60 + +p[1]; };
  var hhmm = function (m) { return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };
  var chaveDia = function (d) { return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };

  // Simula horários já ocupados (na versão real vêm do Google Agenda).
  function ocupado(dia, m) {
    var s = chaveDia(dia) + "|" + m, h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return h % 100 < 38;
  }

  function montarServicos() {
    var lista = $("#lista-servicos");
    lista.innerHTML = NEGOCIO.servicos.map(function (s) {
      return '<label class="opcao opcao--servico"><input type="radio" name="servico" value="' + s.id + '">' +
        '<span class="opcao__nome">' + s.nome + '</span>' +
        '<span class="opcao__info">' + s.min + ' min · ' + real(s.preco) + '</span>' +
        '<span class="opcao__desc">' + s.desc + '</span></label>';
    }).join("");
  }

  function montarDias() {
    var hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    var html = "";
    for (var i = 0; i <= NEGOCIO.diasParaFrente; i++) {
      var d = new Date(hoje); d.setDate(hoje.getDate() + i);
      if (NEGOCIO.diasAbertos.indexOf(d.getDay()) === -1) continue;
      if (!horariosDoDia(d).some(function (h) { return !h.ocupado; })) continue;
      html += '<label class="opcao opcao--dia"><input type="radio" name="dia" value="' + d.toISOString() + '">' +
        '<span class="opcao__sem">' + (i === 0 ? "hoje" : i === 1 ? "amanhã" : DIAS[d.getDay()]) + '</span>' +
        '<span class="opcao__num">' + d.getDate() + '</span>' +
        '<span class="opcao__mes">' + MESES[d.getMonth()] + '</span></label>';
    }
    $("#lista-dias").innerHTML = html;
  }

  function horariosDoDia(dia) {
    var serv = estado.servico || NEGOCIO.servicos[0];
    var agora = new Date(), lista = [];
    var ini = min(NEGOCIO.abre), fim = min(NEGOCIO.fecha);
    var a0 = min(NEGOCIO.almoco[0]), a1 = min(NEGOCIO.almoco[1]);
    for (var m = ini; m + serv.min <= fim; m += NEGOCIO.intervaloMin) {
      if (m < a1 && m + serv.min > a0) continue;
      var quando = new Date(dia); quando.setHours(0, m, 0, 0);
      if (quando < new Date(agora.getTime() + 60 * 60000)) continue;
      lista.push({ m: m, ocupado: ocupado(dia, m) });
    }
    return lista;
  }

  function montarHoras() {
    var dia = new Date(estado.dia);
    var lista = horariosDoDia(dia);
    $("#dia-escolhido").textContent = DIAS_LONGOS[dia.getDay()] + ", " + dia.getDate() + " de " + MESES[dia.getMonth()];
    $("#lista-horas").innerHTML = lista.map(function (h) {
      return '<label class="opcao opcao--hora' + (h.ocupado ? " is-ocupado" : "") + '"><input type="radio" name="hora" value="' + hhmm(h.m) + '"' + (h.ocupado ? " disabled" : "") + '>' +
        '<span>' + hhmm(h.m) + '</span>' + (h.ocupado ? '<span class="sr">, ocupado</span>' : "") + '</label>';
    }).join("");
  }

  function irPara(n) {
    estado.passo = n;
    $$(".passo").forEach(function (p) { p.hidden = +p.dataset.passo !== n; });
    $("#progresso-txt").textContent = n <= 4 ? "Passo " + n + " de 4" : "Pedido pronto";
    $$(".progresso__barra i").forEach(function (i, k) { i.classList.toggle("on", k < n); });
    $("#voltar").hidden = n === 1;
    var titulo = $('.passo[data-passo="' + n + '"] h2');
    if (titulo) { titulo.setAttribute("tabindex", "-1"); titulo.focus({ preventScroll: true }); }
    var caixa = $("#agendar");
    if (caixa.getBoundingClientRect().top < 0) caixa.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  function resumoTexto(dados) {
    var s = estado.servico, d = new Date(estado.dia);
    var linhas = [
      "Olá! Quero agendar no " + NEGOCIO.nome + ":",
      "Serviço: " + s.nome + " (" + s.min + " min, " + real(s.preco) + ")",
      "Dia: " + DIAS_LONGOS[d.getDay()] + ", " + String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0"),
      "Horário: " + estado.hora,
      "Nome: " + dados.nome,
      "WhatsApp: " + dados.whats
    ];
    if (dados.obs) linhas.push("Observação: " + dados.obs);
    linhas.push(dados.promo ? "Aceito receber novidades e promoções." : "");
    linhas.push("Li e aceito os Termos de Uso e a Política de Privacidade.");
    return linhas.filter(Boolean).join("\n");
  }

  function formatarWhats(v) {
    var d = v.replace(/\D/g, "").slice(0, 11);
    if (d.length <= 2) return d;
    if (d.length <= 6) return "(" + d.slice(0, 2) + ") " + d.slice(2);
    if (d.length <= 10) return "(" + d.slice(0, 2) + ") " + d.slice(2, 6) + "-" + d.slice(6);
    return "(" + d.slice(0, 2) + ") " + d.slice(2, 7) + "-" + d.slice(7);
  }

  function erro(campo, msg) {
    var el = $("#" + campo), box = $("#erro-" + campo);
    if (msg) { el.setAttribute("aria-invalid", "true"); box.textContent = msg; }
    else { el.removeAttribute("aria-invalid"); box.textContent = ""; }
    return !msg;
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.title = NEGOCIO.nome + ": agendamento online (projeto conceito)";
    $$("[data-negocio]").forEach(function (el) { el.textContent = NEGOCIO.nome; });
    montarServicos();

    $("#lista-servicos").addEventListener("change", function (e) {
      estado.servico = NEGOCIO.servicos.filter(function (s) { return s.id === e.target.value; })[0];
      estado.dia = null; estado.hora = null;
      montarDias();
      setTimeout(function () { irPara(2); }, 180);
    });
    $("#lista-dias").addEventListener("change", function (e) {
      estado.dia = e.target.value; estado.hora = null;
      montarHoras();
      setTimeout(function () { irPara(3); }, 180);
    });
    $("#lista-horas").addEventListener("change", function (e) {
      estado.hora = e.target.value;
      var s = estado.servico, d = new Date(estado.dia);
      $("#mini-resumo").textContent = s.nome + " · " + DIAS_LONGOS[d.getDay()] + ", " + d.getDate() + " de " + MESES[d.getMonth()] + " às " + estado.hora;
      setTimeout(function () { irPara(4); }, 180);
    });
    $("#voltar").addEventListener("click", function () { irPara(Math.max(1, estado.passo - 1)); });
    $("#whats").addEventListener("input", function (e) { e.target.value = formatarWhats(e.target.value); });

    $("#form-dados").addEventListener("submit", function (e) {
      e.preventDefault();
      var nome = $("#nome").value.trim(), whats = $("#whats").value.trim();
      var ok = [
        erro("nome", nome.length < 2 ? "Escreva seu nome." : ""),
        erro("whats", whats.replace(/\D/g, "").length < 10 ? "Escreva seu WhatsApp com DDD." : ""),
        erro("aceite", !$("#aceite").checked ? "Pra enviar, marque que leu e aceita os termos e a política." : "")
      ];
      var qtd = ok.filter(function (x) { return !x; }).length;
      $("#status").textContent = qtd ? (qtd === 1 ? "Falta corrigir 1 campo." : "Faltam corrigir " + qtd + " campos.") : "";
      if (qtd) { var primeiro = $('[aria-invalid="true"]'); if (primeiro) primeiro.focus(); return; }

      var texto = resumoTexto({ nome: nome, whats: whats, obs: $("#obs").value.trim(), promo: $("#promo").checked });
      var numero = String(NEGOCIO.whatsapp || "").replace(/\D/g, "");
      $("#resumo").textContent = texto;
      $("#enviar").href = (numero ? "https://wa.me/" + numero : "https://wa.me/") + "?text=" + encodeURIComponent(texto);
      $("#aviso-numero").hidden = !!numero;
      irPara(5);
    });
  });
})();
