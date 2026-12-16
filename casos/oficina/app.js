/* =========================================================
   CONFIGURAÇÃO DA OFICINA
   Para um cliente novo: copie esta pasta e troque este bloco.
   Serve também para assistência técnica, funilaria, lava-rápido:
   troque as palavras, as etapas e as mensagens.
   Na versão real, as ordens vêm da planilha Google do dono.
   ========================================================= */
var OFICINA = {
  nome: "Oficina Torque Certo",
  itens: "carros",          // o que entra: carros, celulares, motos...
  lugar: "no pátio",        // onde eles ficam: no pátio, na bancada...
  recurso: "elevadores",    // o que mede a ocupação no resumo do mês
  qtdRecurso: 3,
  pix: "",                  // chave Pix da oficina. Vazio = a cobrança não mostra chave.

  // Etapas na ordem em que acontecem. O "tipo" diz o que o painel faz em cada uma:
  // novo, analise, orcamento, espera, servico, pronto, entregue.
  etapas: [
    { nome: "Recebido", tipo: "novo" },
    { nome: "Diagnóstico", tipo: "analise" },
    { nome: "Aguardando aprovação", tipo: "orcamento" },
    { nome: "Esperando peça", tipo: "espera" },
    { nome: "Em serviço", tipo: "servico" },
    { nome: "Pronto para retirar", tipo: "pronto" },
    { nome: "Entregue", tipo: "entregue" }
  ],

  // Mensagens de WhatsApp. Pode usar: {nome} {oficina} {os} {carro} {placa} {total} {pago} {falta} {previsao} {pix}
  mensagens: {
    novo: "Oi, {nome}! Aqui é da {oficina}. Abrimos a OS {os} ({carro}, {placa}). Assim que o diagnóstico sair, te aviso.",
    analise: "Oi, {nome}! A OS {os} ({carro}, {placa}) está em diagnóstico. Te mando o orçamento assim que sair.",
    orcamento: "Oi, {nome}! O orçamento da OS {os} ({carro}, {placa}) ficou em {total}. Podemos seguir com o serviço?",
    espera: "Oi, {nome}! A OS {os} ({carro}, {placa}) está esperando uma peça. Previsão: {previsao}.",
    servico: "Oi, {nome}! A OS {os} ({carro}, {placa}) já está em serviço. Previsão: {previsao}.",
    pronto: "Oi, {nome}! A OS {os} ({carro}, {placa}) está pronta para retirar aqui na {oficina}.",
    entregue: "Oi, {nome}! Obrigado pela confiança. Qualquer coisa, é só chamar a {oficina}.",
    cobranca: "Oi, {nome}! Aqui é da {oficina}. O serviço da OS {os} ({carro}, {placa}) ficou em {total}.",
    cobrancaParcial: " Já recebemos {pago}, faltam {falta}.",
    cobrancaRetirada: " Dá para pagar no Pix ou na retirada.",
    cobrancaPix: " Chave Pix: {pix}."
  },

  // Ordens de serviço de exemplo (fictícias). "zap" vazio = sem WhatsApp salvo.
  ordens: [
    { n: 1184, placa: "TQC1A23", carro: "Gol 1.6 2015", cliente: "João P.", zap: "", etapa: 4, previsao: "hoje, 17h", relato: "Barulho na suspensão dianteira ao passar em lombada.", itens: [["Bieleta dianteira (par)", 180], ["Bucha da bandeja (par)", 140], ["Mão de obra", 220]], pago: 0 },
    { n: 1185, placa: "TQC2B34", carro: "Onix 1.0 2019", cliente: "Marcia R.", zap: "", etapa: 5, previsao: "pronto", relato: "Revisão dos 60 mil km.", itens: [["Óleo e filtros", 310], ["Pastilhas de freio", 190], ["Mão de obra", 250]], pago: 0 },
    { n: 1186, placa: "TQC3C45", carro: "HB20 1.0 2020", cliente: "Carlos M.", zap: "", etapa: 3, previsao: "quinta", relato: "Ar-condicionado não gela.", itens: [["Compressor do ar (recondicionado)", 1150], ["Carga de gás", 180], ["Mão de obra", 300]], pago: 500, obs: "Pagou R$ 500 de sinal. Peça do fornecedor chega quarta à tarde." },
    { n: 1187, placa: "TQC4D56", carro: "Strada 1.4 2016", cliente: "Rafael S.", zap: "", etapa: 2, previsao: "aguardando", relato: "Luz da injeção acesa e falhando em marcha lenta.", itens: [["Jogo de velas", 160], ["Cabos de vela", 210], ["Limpeza de bicos", 180], ["Mão de obra", 200]], pago: 0, obs: "Orçamento enviado ontem, sem resposta." },
    { n: 1188, placa: "TQC5E67", carro: "Kwid 1.0 2021", cliente: "Ana L.", zap: "", etapa: 1, previsao: "amanhã", relato: "Freio rangendo.", itens: [], pago: 0 },
    { n: 1189, placa: "TQC6F78", carro: "Corolla 2.0 2018", cliente: "Bruno T.", zap: "", etapa: 0, previsao: "a definir", relato: "Troca de correia dentada, pediu orçamento.", itens: [], pago: 0 },
    { n: 1181, placa: "TQC7G89", carro: "Fox 1.6 2014", cliente: "Lucia F.", zap: "", etapa: 6, previsao: "entregue", relato: "Troca de embreagem.", itens: [["Kit de embreagem", 890], ["Mão de obra", 450]], pago: 900, obs: "Combinou pagar o resto no dia 15." }
  ],
  recebidoNoMes: 18640,

  // Resumo do mês (exemplo fictício). Na versão real, sai da planilha:
  // cada OS registra o elevador usado, a entrada, a saída e o fornecedor da peça.
  mes: {
    nome: "novembro",
    ocupacao: [["seg", 58], ["ter", 66], ["qua", 74], ["qui", 81], ["sex", 96], ["sáb", 49]],
    atendidos: 47,
    esperaPecaDias: 2.4,
    faltas: 5,
    sugestao: "Sexta lota e segunda sobra. Que tal oferecer revisão preventiva com desconto na segunda? E 6 carros esperaram mais de 3 dias por peça do mesmo fornecedor: vale cotar um segundo."
  }
};

/* =========================================================
   A partir daqui é o funcionamento. Não precisa mexer.
   ========================================================= */
(function () {
  var C = OFICINA;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var real = function (n) { return "R$\u00a0" + n.toLocaleString("pt-BR"); };
  var esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var total = function (o) { return o.itens.reduce(function (s, i) { return s + i[1]; }, 0); };
  var falta = function (o) { return Math.max(0, total(o) - o.pago); };
  var ultima = C.etapas.length - 1;
  var tipo = function (o) { return C.etapas[o.etapa].tipo; };
  var aberta = function (o) { return tipo(o) !== "entregue"; };
  var parada = function (o) { return tipo(o) === "orcamento" || tipo(o) === "espera"; };
  // Só cobra o que está pronto ou já foi entregue. O resto ainda vai virar serviço.
  var cobravel = function (o) { return (tipo(o) === "pronto" || tipo(o) === "entregue") && falta(o) > 0; };
  var tom = { novo: "neutro", analise: "neutro", orcamento: "atencao", espera: "atencao", servico: "andamento", pronto: "ok", entregue: "fim" };
  var acha = function (n) { return C.ordens.filter(function (x) { return x.n === +n; })[0]; };
  var tela = "hoje", filtro = "todas", origem = null, trava = false;

  function preenche(modelo, o) {
    var d = {
      nome: o.cliente.split(" ")[0], oficina: C.nome, os: o.n, carro: o.carro.split(" ")[0], placa: o.placa,
      total: real(total(o)), pago: real(o.pago), falta: real(falta(o)), previsao: o.previsao, pix: C.pix
    };
    return modelo.replace(/\{(\w+)\}/g, function (m, k) { return k in d ? d[k] : m; });
  }

  function numeroZap(v) {
    var d = String(v || "").replace(/\D/g, "").replace(/^0+/, "");
    if (d.length === 10 || d.length === 11) d = "55" + d;
    return /^55\d{10,11}$/.test(d) ? d : "";
  }

  // Sem número salvo, o WhatsApp abre e pede para escolher o contato.
  function zap(texto, numero) {
    return "https://wa.me/" + numeroZap(numero) + "?text=" + encodeURIComponent(texto);
  }

  function msgCobranca(o) {
    var m = C.mensagens, t = preenche(m.cobranca, o);
    if (o.pago > 0) t += preenche(m.cobrancaParcial, o);
    if (tipo(o) === "pronto") t += preenche(m.cobrancaRetirada, o);
    if (C.pix) t += preenche(m.cobrancaPix, o);
    return t;
  }

  function msgStatus(o) {
    var t = preenche(C.mensagens[tipo(o)] || "", o);
    if (tipo(o) === "pronto" && falta(o) > 0) t += " Valor a pagar: " + real(falta(o)) + ".";
    return t;
  }

  function selo(o) {
    return '<span class="selo selo--' + tom[tipo(o)] + '">' + esc(C.etapas[o.etapa].nome) + "</span>";
  }

  function linhaOS(o) {
    return '<li><button class="os" type="button" data-os="' + o.n + '">' +
      '<span class="os__placa">' + esc(o.placa) + "</span>" +
      '<span class="os__carro">' + esc(o.carro) + " · " + esc(o.cliente) + "</span>" +
      '<span class="os__rodape">' + selo(o) + (aberta(o) && tipo(o) !== "pronto" ? '<span class="os__prev">' + esc(o.previsao) + "</span>" : "") + "</span>" +
      "</button></li>";
  }

  function renderHoje() {
    var abertas = C.ordens.filter(aberta);
    var conta = function (f) { return abertas.filter(f).length; };
    var pend = [];
    C.ordens.forEach(function (o) {
      var quem = o.cliente + " · " + o.carro;
      switch (tipo(o)) {
        case "novo": pend.push({ t: "Fazer o diagnóstico", d: quem, os: o.n }); break;
        case "orcamento": pend.push({ t: "Cobrar resposta do orçamento", d: quem, os: o.n }); break;
        case "espera": pend.push({ t: "Conferir a peça", d: (o.obs || "Falar com o fornecedor") + " (" + o.carro + ")", os: o.n }); break;
        case "pronto": pend.push({ t: falta(o) > 0 ? "Avisar que está pronto e receber " + real(falta(o)) : "Avisar que está pronto", d: quem, os: o.n }); break;
        case "entregue": if (falta(o) > 0) pend.push({ t: "Receber o que falta: " + real(falta(o)), d: quem + (o.obs ? ". " + o.obs : ""), os: o.n }); break;
      }
    });
    $("#tela").innerHTML =
      '<h2 class="tit" tabindex="-1">Hoje ' + esc(C.lugar) + "</h2>" +
      '<div class="resumo">' +
        "<div><b>" + abertas.length + "</b><span>" + esc(C.itens) + " " + esc(C.lugar) + "</span></div>" +
        "<div><b>" + conta(function (o) { return tipo(o) === "servico"; }) + "</b><span>em serviço</span></div>" +
        '<div class="resumo--atencao"><b>' + conta(parada) + "</b><span>parados esperando</span></div>" +
        '<div class="resumo--ok"><b>' + conta(function (o) { return tipo(o) === "pronto"; }) + "</b><span>prontos para retirar</span></div>" +
      "</div>" +
      '<h3 class="sub">Pendências</h3>' +
      '<ul class="pend">' + pend.map(function (p) {
        return '<li><button type="button" data-os="' + p.os + '"><b>' + esc(p.t) + "</b><span>" + esc(p.d) + "</span></button></li>";
      }).join("") + "</ul>" +
      '<h3 class="sub">' + esc(C.itens.charAt(0).toUpperCase() + C.itens.slice(1)) + " " + esc(C.lugar) + "</h3>" +
      '<ul class="lista-os">' + abertas.sort(function (a, b) { return b.etapa - a.etapa; }).map(linhaOS).join("") + "</ul>";
  }

  function renderOrdens() {
    var filtros = [["todas", "Todas"], ["abertas", "Em aberto"], ["paradas", "Paradas"], ["entregues", "Entregues"]];
    var lista = C.ordens.filter(function (o) {
      if (filtro === "abertas") return aberta(o);
      if (filtro === "paradas") return parada(o);
      if (filtro === "entregues") return !aberta(o);
      return true;
    }).sort(function (a, b) { return b.n - a.n; });
    $("#tela").innerHTML =
      '<div class="tit-linha"><h2 class="tit" tabindex="-1">Ordens de serviço</h2><button class="btn btn--acao" type="button" id="nova">Nova ordem</button></div>' +
      '<div class="filtros" role="group" aria-label="Filtrar ordens">' + filtros.map(function (f) {
        return '<button type="button" data-filtro="' + f[0] + '" aria-pressed="' + (filtro === f[0]) + '">' + f[1] + "</button>";
      }).join("") + "</div>" +
      '<p class="sr" role="status">' + lista.length + (lista.length === 1 ? " ordem" : " ordens") + "</p>" +
      (lista.length ? '<ul class="lista-os">' + lista.map(linhaOS).join("") + "</ul>" : '<p class="vazio">Nenhuma ordem aqui.</p>');
  }

  function renderDinheiro() {
    var cobrar = C.ordens.filter(cobravel);
    var agora = cobrar.reduce(function (s, o) { return s + falta(o); }, 0);
    var depois = C.ordens.filter(function (o) { return tipo(o) === "espera" || tipo(o) === "servico"; })
      .reduce(function (s, o) { return s + falta(o); }, 0);
    var orcado = C.ordens.filter(function (o) { return tipo(o) === "orcamento"; })
      .reduce(function (s, o) { return s + total(o); }, 0);
    $("#tela").innerHTML =
      '<h2 class="tit" tabindex="-1">Dinheiro</h2>' +
      '<div class="grana">' +
        "<div><span>Recebido este mês</span><b>" + real(C.recebidoNoMes) + "</b></div>" +
        '<div class="grana--receber"><span>A receber agora</span><b>' + real(agora) + "</b></div>" +
        "<div><span>Vai entrar quando terminar o serviço</span><b>" + real(depois) + "</b></div>" +
        "<div><span>Orçamentos esperando resposta</span><b>" + real(orcado) + "</b></div>" +
      "</div>" +
      '<h3 class="sub">Quem falta pagar</h3>' +
      (cobrar.length ? '<ul class="cobrar">' + cobrar.map(function (o) {
        return "<li><div><b>" + esc(o.cliente) + "</b><span>OS " + o.n + " · " + esc(o.carro) + " · " + esc(C.etapas[o.etapa].nome.toLowerCase()) + "</span>" +
          (o.obs ? '<span class="cobrar__obs">' + esc(o.obs) + "</span>" : "") + "</div>" +
          '<span class="cobrar__valor">' + real(falta(o)) + "</span>" +
          '<a class="btn btn--zap" href="' + zap(msgCobranca(o), o.zap) + '" target="_blank" rel="noopener">Cobrar no WhatsApp</a></li>';
      }).join("") + "</ul>" : '<p class="vazio">Ninguém devendo agora.</p>');
  }

  function renderMes() {
    var m = C.mes;
    var media = Math.round(m.ocupacao.reduce(function (s, d) { return s + d[1]; }, 0) / m.ocupacao.length);
    $("#tela").innerHTML =
      '<h2 class="tit" tabindex="-1">Resumo de ' + esc(m.nome) + "</h2>" +
      '<p class="ficticio">Exemplo com números fictícios. Na manutenção, este resumo chega todo mês.</p>' +
      '<div class="tiles">' +
        "<div><span>Ocupação média dos " + esc(C.recurso) + "</span><b>" + media + "%</b></div>" +
        "<div><span>" + esc(C.itens.charAt(0).toUpperCase() + C.itens.slice(1)) + " atendidos</span><b>" + m.atendidos + "</b></div>" +
        "<div><span>Dias esperando peça, em média</span><b>" + String(m.esperaPecaDias).replace(".", ",") + "</b></div>" +
        "<div><span>Revisões marcadas que faltaram</span><b>" + m.faltas + "</b></div>" +
      "</div>" +
      '<figure class="grafico">' +
        "<figcaption>Ocupação dos " + C.qtdRecurso + " " + esc(C.recurso) + " por dia da semana, em %</figcaption>" +
        '<div class="barras" aria-hidden="true">' + m.ocupacao.map(function (d) {
          return '<div class="barra-l"><span class="barra-l__dia">' + d[0] + '</span><span class="barra-l__trilho"><i data-w="' + Number(d[1]) + '"></i></span><span class="barra-l__val">' + d[1] + "%</span></div>";
        }).join("") + "</div>" +
        '<details class="tabela-dados"><summary>Ver em tabela</summary><table><thead><tr><th scope="col">Dia</th><th scope="col">Ocupação</th></tr></thead><tbody>' +
          m.ocupacao.map(function (d) { return "<tr><td>" + d[0] + "</td><td>" + d[1] + "%</td></tr>"; }).join("") +
        "</tbody></table></details>" +
      "</figure>" +
      '<div class="sugestao"><h3>O que ajustar</h3><p>' + esc(m.sugestao) + "</p></div>";
    // largura pelo CSSOM: a regra de segurança não aceita style escrito no HTML
    $$("#tela [data-w]").forEach(function (i) { i.style.width = i.getAttribute("data-w") + "%"; });
  }

  function render() {
    ({ hoje: renderHoje, ordens: renderOrdens, dinheiro: renderDinheiro, mes: renderMes })[tela]();
    $$(".abas button").forEach(function (b) {
      if (b.dataset.tela === tela) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
  }

  /* ---------- janela (ficha da OS e nova ordem) ---------- */
  function abrirJanela(html, rotulo) {
    var f = $("#ficha");
    if (f.hidden) {
      var a = document.activeElement;
      origem = a && a.dataset && a.dataset.os ? '[data-os="' + a.dataset.os + '"]' : a && a.id ? "#" + a.id : null;
    }
    f.innerHTML = html;
    f.setAttribute("aria-labelledby", rotulo);
    f.hidden = false;
    f.scrollTop = 0;
    $$("[data-fundo]").forEach(function (el) { el.inert = true; });
    document.body.classList.add("com-ficha");
  }

  function fecharJanela() {
    $("#ficha").hidden = true;
    $("#ficha").innerHTML = "";
    $$("[data-fundo]").forEach(function (el) { el.inert = false; });
    document.body.classList.remove("com-ficha");
    render();
    var alvo = (origem && $("#tela " + origem)) || (origem && $(origem)) || $("#tela .tit");
    if (alvo) alvo.focus();
    origem = null;
  }

  function abrirOS(n, foco) {
    var o = acha(n);
    if (!o) return;
    var prox = o.etapa < ultima ? C.etapas[o.etapa + 1] : null;
    var entregaComDivida = prox && prox.tipo === "entregue" && falta(o) > 0;
    var acoes = "";
    if (prox) {
      acoes += entregaComDivida
        ? '<button class="btn btn--alerta" type="button" data-avancar="' + o.n + '">Entregar com ' + real(falta(o)) + " em aberto</button>"
        : '<button class="btn btn--acao" type="button" data-avancar="' + o.n + '">Mover para "' + esc(prox.nome) + '"</button>';
    }
    // Entregue com valor em aberto: a mensagem que importa é a cobrança, não o agradecimento.
    acoes += cobravel(o) && tipo(o) === "entregue"
      ? '<a class="btn btn--zap" href="' + zap(msgCobranca(o), o.zap) + '" target="_blank" rel="noopener">Cobrar ' + real(falta(o)) + " no WhatsApp</a>"
      : '<a class="btn btn--zap" href="' + zap(msgStatus(o), o.zap) + '" target="_blank" rel="noopener">Avisar o cliente no WhatsApp</a>';
    if (o.etapa > 0) acoes += '<button class="btn btn--leve" type="button" data-recuar="' + o.n + '">Voltar uma etapa</button>';

    abrirJanela(
      '<div class="ficha__topo"><button class="fechar" type="button" data-fechar>Voltar</button><span>OS ' + o.n + "</span></div>" +
      '<h2 class="ficha__placa" id="t-ficha" tabindex="-1">' + esc(o.placa) + "</h2>" +
      '<p class="ficha__carro">' + esc(o.carro) + " · " + esc(o.cliente) + "</p>" +
      '<p class="ficha__etapa">' + selo(o) + (tipo(o) === "pronto" || tipo(o) === "entregue" ? "" : "<span>Previsão: " + esc(o.previsao) + "</span>") + "</p>" +
      '<div class="ficha__acoes">' + acoes + "</div>" +
      (numeroZap(o.zap) ? "" : '<p class="ficha__dica">Sem WhatsApp salvo nesta ordem: o app vai pedir para escolher o contato.</p>') +
      '<p class="ficha__relato"><b>Relato do cliente:</b> ' + esc(o.relato) + "</p>" +
      (o.obs ? '<p class="ficha__obs">' + esc(o.obs) + "</p>" : "") +
      (o.itens.length ? '<table class="itens"><caption class="sr">Orçamento da OS ' + o.n + "</caption><tbody>" + o.itens.map(function (i) { return "<tr><td>" + esc(i[0]) + "</td><td>" + real(i[1]) + "</td></tr>"; }).join("") +
        "</tbody><tfoot><tr><td>Total</td><td>" + real(total(o)) + "</td></tr><tr><td>Pago</td><td>" + real(o.pago) + "</td></tr>" +
        (falta(o) > 0 ? "<tr><td>Falta</td><td>" + real(falta(o)) + "</td></tr>" : "") + "</tfoot></table>" : '<p class="vazio">Orçamento ainda não montado.</p>') +
      '<h3 class="sub">Etapas</h3>' +
      '<ol class="etapas">' + C.etapas.map(function (e, i) {
        return '<li class="' + (i < o.etapa ? "feito" : i === o.etapa ? "atual" : "") + '"' + (i === o.etapa ? ' aria-current="step"' : "") + ">" + esc(e.nome) + "</li>";
      }).join("") + "</ol>" +
      '<p class="ficha__nota">No protótipo, as mudanças valem só até recarregar a página.</p>',
      "t-ficha"
    );
    var alvo = foco && $("#ficha " + foco);
    (alvo || $("#t-ficha")).focus();
  }

  function mover(n, passo) {
    if (trava) return;
    trava = true;
    setTimeout(function () { trava = false; }, 700);
    var o = acha(n);
    o.etapa = Math.max(0, Math.min(ultima, o.etapa + passo));
    if (tipo(o) === "entregue") o.previsao = "entregue";
    else if (tipo(o) === "pronto") o.previsao = "pronto";
    abrirOS(o.n, passo > 0 ? "[data-avancar]" : "[data-recuar]");
  }

  function novaOrdem() {
    abrirJanela($("#modelo-nova").innerHTML, "t-nova");
    $("#ficha input").focus();
  }

  function salvarNova(form) {
    var campos = {
      nome: ["Escreva o nome do cliente.", function (v) { return v.length >= 2; }],
      placa: ["Escreva a placa, ex.: ABC1D23.", function (v) { return /^[A-Za-z]{3}-?\d[A-Za-z0-9]\d{2}$/.test(v); }],
      carro: ["Escreva o modelo do carro.", function (v) { return v.length >= 2; }],
      zap: ["Confira o número: DDD + número, ex.: 19 99999-0000.", function (v) { return !v || !!numeroZap(v); }]
    };
    var primeiro = null;
    Object.keys(campos).forEach(function (k) {
      var el = form.elements[k], ruim = !campos[k][1](el.value.trim());
      if (ruim) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid");
      form.querySelector("#e-" + k).textContent = ruim ? campos[k][0] : "";
      if (ruim && !primeiro) primeiro = el;
    });
    var aviso = form.elements.aviso;
    form.querySelector("#e-aviso").textContent = aviso.checked ? "" : "Antes de abrir a ordem, informe o cliente sobre os Termos e a Política.";
    if (aviso.checked) aviso.removeAttribute("aria-invalid"); else aviso.setAttribute("aria-invalid", "true");
    if (!aviso.checked && !primeiro) primeiro = aviso;
    if (primeiro) { primeiro.focus(); return; }

    var n = Math.max.apply(null, C.ordens.map(function (o) { return o.n; })) + 1;
    C.ordens.push({
      n: n,
      placa: form.elements.placa.value.replace("-", "").toUpperCase().trim(),
      carro: form.elements.carro.value.trim(),
      cliente: form.elements.nome.value.trim(),
      zap: numeroZap(form.elements.zap.value),
      etapa: 0, previsao: "a definir",
      relato: form.elements.relato.value.trim() || "Sem relato.",
      itens: [], pago: 0
    });
    tela = "ordens"; filtro = "todas";
    render();
    origem = '[data-os="' + n + '"]';
    abrirOS(n);
  }

  document.addEventListener("DOMContentLoaded", function () {
    $$("[data-nome]").forEach(function (el) { el.textContent = C.nome; });
    $("#entrar").addEventListener("click", function () {
      $("#login").hidden = true;
      $("#painel").hidden = false;
      render();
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
      $("#tela").scrollTop = 0;
      window.scrollTo(0, 0);
      $("#tela .tit").focus({ preventScroll: true });
    });
    document.addEventListener("click", function (e) {
      var t = e.target.closest("[data-os],[data-filtro],[data-fechar],[data-avancar],[data-recuar],#nova");
      if (!t) return;
      if (t.id === "nova") return novaOrdem();
      if (t.dataset.filtro) {
        filtro = t.dataset.filtro; render();
        return $('[data-filtro="' + filtro + '"]').focus();
      }
      if (t.hasAttribute("data-fechar")) return fecharJanela();
      if (t.dataset.avancar) return mover(t.dataset.avancar, 1);
      if (t.dataset.recuar) return mover(t.dataset.recuar, -1);
      if (t.dataset.os) abrirOS(t.dataset.os);
    });
    document.addEventListener("submit", function (e) {
      if (e.target.id === "form-nova") { e.preventDefault(); salvarNova(e.target); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !$("#ficha").hidden) fecharJanela();
    });
  });
})();
