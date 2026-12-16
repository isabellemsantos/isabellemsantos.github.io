/* Painel do Studio Maré: confirmar pedidos, ver a agenda, cadastro de clientes e ajustes. */
(function () {
  var E = window.ESTUDIO, M = window.MARE;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var esc = M.esc;
  var ICON_REL = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var ICON_WHATS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.2.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>';
  var ICON_MAIL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v12H4zM4 7l8 6 8-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
  var aba = "pedidos", diaAgenda = null, selecionado = null, abertoConfirmar = null, abertoRecusar = null, vistos = {};

  function toast(t) { var el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.remove("on"); }, 3600); }
  function nomesServ(p) { return p.servicos.map(function (id) { var s = M.servico(id); return s ? s.nome : id; }).join(" + "); }
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function hojeK() { return M.chave(M.agora()); }
  function atualizar(id, mud) {
    var l = M.pedidos(); l.forEach(function (p) { if (p.id === id) Object.keys(mud).forEach(function (k) { p[k] = mud[k]; }); });
    M.salvarPedidos(l);
  }
  function linkRemarcar(p) {
    try { return new URL("agendar.html?s=" + p.servicos.join(",") + "&r=" + p.id, location.href).href; } catch (e) { return "agendar.html"; }
  }
  function haQuanto(ts) {
    var m = Math.round((Date.now() - ts) / 60000);
    if (m < 1) return "agora"; if (m < 60) return "há " + m + " min";
    var h = Math.round(m / 60), d = Math.round(h / 24); return h < 24 ? "há " + h + " h" : d === 1 ? "há 1 dia" : "há " + d + " dias";
  }

  // Sem estilo inline no HTML (CSP sem unsafe-inline): posição e tamanho vão pelo CSSOM.
  function posicionar(raiz) {
    $$("[data-top],[data-alto],[data-w]", raiz).forEach(function (el) {
      if (el.dataset.top) el.style.top = el.dataset.top + "px";
      if (el.dataset.alto) el.style.height = el.dataset.alto + "px";
      if (el.dataset.w) el.style.width = el.dataset.w + "%";
    });
  }

  /* ---------- pedidos a confirmar ---------- */
  function pendentes() {
    var hoje = hojeK();
    return M.pedidos().filter(function (p) { return p.status === "pendente" && p.dia >= hoje; })
      .sort(function (a, b) { return (b.demo ? 0 : 1) - (a.demo ? 0 : 1) || (a.dia + M.hhmm(a.ini)).localeCompare(b.dia + M.hhmm(b.ini)); });
  }

  function cartao(p, novo) {
    var t = M.totais(p.servicos, p.primeira);
    var serv = p.servicos.map(function (id) { var s = M.servico(id); return "<li><span>" + esc(s.nome) + "</span><span>" + M.duracao(s.min) + " · " + M.real(s.preco) + "</span></li>"; }).join("");
    var chips = '<span class="chip">' + (p.canal === "email" ? ICON_MAIL + "Quer confirmação por e-mail" : ICON_WHATS + "Quer confirmação no WhatsApp") + "</span>";
    if (p.origem === "whatsapp") chips += '<span class="chip">Ficha enviada pelo WhatsApp</span>';
    if (t.aval) chips += '<span class="chip chip--aval">1ª vez: avaliação de ' + t.aval + " min</span>";
    if (p.cpf) chips += '<span class="chip">CPF ' + esc(M.cpfMascarado(p.cpf)) + "</span>";
    if (p.remarcaDe) chips += '<span class="chip chip--remarca">Remarcação do pedido ' + M.codigo(p.remarcaDe) + "</span>";
    var html = '<article class="ped' + (novo ? " novo" : "") + '" data-id="' + p.id + '" aria-labelledby="n-' + p.id + '">' +
      '<div class="ped__cab"><h2 id="n-' + p.id + '">' + esc(p.nome) + "<small>" + M.codigo(p.id) + " · " + esc(M.foneBonito(p.whats)) + " · pedido " + haQuanto(p.criado) + "</small></h2>" +
      '<span class="selo selo--pendente">A confirmar</span></div>' +
      '<div class="ped__corpo"><p class="ped__quando">' + ICON_REL + cap(M.diaLongo(p.dia)) + ", " + M.hhmm(p.ini) + " às " + M.hhmm(p.fim) + "</p>" +
      '<ul class="ped__serv">' + serv + "</ul>" +
      '<div class="ped__info">' + chips + "</div>" +
      (p.obs ? '<p class="ped__recado">Recado: ' + esc(p.obs) + "</p>" : "") + "</div>";
    if (abertoConfirmar === p.id) {
      var porEmail = p.canal === "email" && p.email;
      html += '<div class="confirmar"><h3><label for="msg-' + p.id + '">Mensagem para ' + esc(p.nome.split(" ")[0]) + "</label></h3>" +
        '<textarea id="msg-' + p.id + '">' + esc(M.msgConfirmacao(p)) + "</textarea>" +
        '<div class="linha">' + (porEmail
          ? '<button class="btn btn--pri" type="button" data-acao="email">' + ICON_MAIL + "Confirmar e enviar e-mail</button>"
          : '<button class="btn btn--whats" type="button" data-acao="whats">' + ICON_WHATS + "Confirmar e abrir o WhatsApp</button>") +
        '<button class="btn btn--txt" type="button" data-acao="so">Só confirmar</button><button class="btn btn--txt" type="button" data-acao="cancelar">Voltar</button></div></div>';
    } else if (abertoRecusar === p.id) {
      html += '<div class="confirmar confirmar--recusar"><h3><label for="rem-' + p.id + '">Mensagem para ' + esc(p.nome.split(" ")[0]) + " remarcar</label></h3>" +
        '<textarea id="rem-' + p.id + '">' + esc(M.msgRemarcar(p, linkRemarcar(p))) + "</textarea>" +
        '<label class="confirmar__fechar"><input type="checkbox" id="fech-' + p.id + '" checked> Deixar esse horário fechado na agenda, para ninguém marcar nele</label>' +
        '<p class="confirmar__nota">A cliente vê na página do pedido que precisa escolher outro horário, com os mesmos serviços já marcados. Fica registrado nas remarcações e na agenda do dia.</p>' +
        '<div class="linha"><button class="btn btn--whats" type="button" data-acao="recusar-whats">' + ICON_WHATS + "Enviar no WhatsApp</button>" +
        '<button class="btn btn--txt" type="button" data-acao="recusar-so">Só avisar na página do pedido</button><button class="btn btn--txt" type="button" data-acao="cancelar">Voltar</button></div></div>';
    } else {
      html += '<div class="ped__acoes"><button class="btn btn--pri" type="button" data-acao="abrir">Confirmar</button>' +
        '<button class="btn btn--sec" type="button" data-acao="recusar">Não consigo esse horário</button></div>';
    }
    return html + "</article>";
  }

  function montarPedidos(novos) {
    var l = pendentes();
    $("#sub-ped").textContent = l.length ? (l.length === 1 ? "1 pedido esperando você." : l.length + " pedidos esperando você.") + " O horário fica reservado até você responder." : "";
    $("#pedidos").innerHTML = l.length ? l.map(function (p) { return cartao(p, novos && novos.indexOf(p.id) > -1); }).join("")
      : '<div class="vazio"><h2>Tudo confirmado</h2><p>Quando uma cliente agendar, o pedido aparece aqui na hora.</p><a class="btn btn--sec" href="agendar.html" target="_blank" rel="noopener">Fazer um agendamento de teste</a></div>';
    $("#pedidos").insertAdjacentHTML("beforeend", montarRemarcar() + montarListaEspera());
    var n = l.length, c = $("#conta"); c.textContent = n; c.hidden = !n;
    document.title = (n ? "(" + n + ") " : "") + "Painel do Studio Maré (projeto conceito)";
  }

  /* ---------- remarcações: horários que a dona devolveu ---------- */
  function recusados() {
    var hoje = hojeK();
    return M.pedidos().filter(function (p) { return p.status === "recusado" && p.dia >= hoje; })
      .sort(function (a, b) { return (b.recusadoEm || 0) - (a.recusadoEm || 0); });
  }
  function situacao(p) {
    if (p.remarcadoPara) {
      var n = M.pedidos().filter(function (x) { return x.id === p.remarcadoPara; })[0];
      return n ? "Remarcou para " + M.diaCurto(n.dia) + " às " + M.hhmm(n.ini) + (n.status === "pendente" ? ", a confirmar" : "") : "Remarcou";
    }
    return (p.avisadoRemarcar === "whats" ? "Avisada no WhatsApp " : "Avisada na página do pedido ") + haQuanto(p.recusadoEm || p.criado) + ", esperando escolher outro horário";
  }
  function montarRemarcar() {
    var l = recusados(); if (!l.length) return "";
    return '<section class="remarcar" aria-labelledby="t-rem"><h2 id="t-rem">Remarcações</h2><ul>' + l.map(function (p) {
      return '<li data-id="' + p.id + '"><div><b>' + esc(p.nome) + "</b><span>Era " + M.diaCurto(p.dia) + " às " + M.hhmm(p.ini) + " · " + esc(nomesServ(p)) + "</span>" +
        '<span class="remarcar__sit' + (p.remarcadoPara ? " ok" : "") + '">' + situacao(p) + "</span></div>" +
        (p.remarcadoPara ? "" : '<button class="btn btn--sec" type="button" data-acao="reenviar">Reenviar mensagem</button>') + "</li>";
    }).join("") + "</ul></section>";
  }

  /* ---------- lista de espera: quem queria um dia cheio ---------- */
  function linkEspera(e) {
    try { return new URL("agendar.html?s=" + e.servicos.join(","), location.href).href; } catch (x) { return "agendar.html"; }
  }
  // "sex, 18/12 às 14:30, 15:00 e 15:30; sáb, 19/12 às 9:00"
  function horariosTxt(l) {
    var grupos = [];
    l.forEach(function (s) { var g = grupos[grupos.length - 1]; if (g && g.dia === s.dia) g.hs.push(M.hhmm(s.m)); else grupos.push({ dia: s.dia, hs: [M.hhmm(s.m)] }); });
    return grupos.map(function (g) { return M.diaCurto(g.dia) + " às " + (g.hs.length > 1 ? g.hs.slice(0, -1).join(", ") + " e " + g.hs[g.hs.length - 1] : g.hs[0]); }).join("; ");
  }
  function montarListaEspera() {
    var l = M.espera().slice().sort(function (a, b) { return a.criado - b.criado; });
    if (!l.length) return "";
    return '<section class="remarcar espera" aria-labelledby="t-esp"><h2 id="t-esp">Lista de espera</h2>' +
      '<p class="sub">Quem queria um dia que estava cheio, por ordem de chegada. Quando abre um horário que serve, aparece aqui.</p><ul>' + l.map(function (e) {
      var livres = M.livresEspera(e, 3), sit;
      if (e.avisadoEm) sit = '<span class="remarcar__sit ok">Avisada no WhatsApp ' + haQuanto(e.avisadoEm) + "</span>";
      else if (livres.length) sit = '<span class="remarcar__sit ok">Abriu horário: ' + horariosTxt(livres) + "</span>";
      else sit = '<span class="remarcar__sit">Ainda sem horário que sirva</span>';
      return '<li data-esp="' + esc(e.id) + '"><div><b>' + esc(e.nome) + "</b><span>Queria " + esc(e.dia ? M.diaCurto(e.dia) : "qualquer dia") + ", " + esc(M.periodoTxt(e.periodo)) + " · " + esc(nomesServ(e)) + " · na lista " + haQuanto(e.criado) + "</span>" + sit + "</div>" +
        '<span class="espera__acoes">' + (livres.length ? '<button class="btn btn--sec" type="button" data-esp-acao="avisar">' + (e.avisadoEm ? "Avisar de novo" : "Avisar no WhatsApp") + "</button>" : "") +
        '<button class="btn btn--txt" type="button" data-esp-acao="tirar">Tirar da lista</button></span></li>';
    }).join("") + "</ul></section>";
  }
  function acaoEspera(id, acao) {
    var l = M.espera(), e = l.filter(function (x) { return x.id === id; })[0]; if (!e) return;
    if (acao === "tirar") {
      M.salvarEspera(l.filter(function (x) { return x.id !== id; }));
      render(); toast(e.nome.split(" ")[0] + " saiu da lista de espera."); return;
    }
    var livres = M.livresEspera(e, 3);
    if (!livres.length) { render(); toast("Esse horário já foi ocupado."); return; }
    window.open("https://wa.me/" + (e.demo ? "" : M.linhaWhats(e.whats)) + "?text=" + encodeURIComponent(M.msgEspera(e, livres, linkEspera(e))), "_blank", "noopener");
    e.avisadoEm = Date.now(); M.salvarEspera(l);
    render(); toast("A mensagem com os horários livres abriu pronta no WhatsApp.");
  }

  function acaoPedido(id, acao) {
    var p = M.pedidos().filter(function (x) { return x.id === id; })[0]; if (!p) return;
    if (acao === "abrir") { abertoConfirmar = id; abertoRecusar = null; render(); var ta = $("#msg-" + id); if (ta) ta.focus(); return; }
    if (acao === "cancelar") { abertoConfirmar = null; abertoRecusar = null; render(); return; }
    if (acao === "recusar") { abertoRecusar = id; abertoConfirmar = null; render(); var tr = $("#rem-" + id); if (tr) tr.focus(); return; }
    if (acao === "recusar-whats" || acao === "recusar-so") {
      var txt = ($("#rem-" + id) || {}).value || M.msgRemarcar(p, linkRemarcar(p));
      var fecha = !!($("#fech-" + id) || {}).checked;
      atualizar(id, { status: "recusado", recusadoEm: Date.now(), avisadoRemarcar: acao === "recusar-whats" ? "whats" : "pagina", msgRemarcar: txt, fechado: fecha });
      abertoRecusar = null;
      if (acao === "recusar-whats") window.open("https://wa.me/" + (p.demo ? "" : M.linhaWhats(p.whats)) + "?text=" + encodeURIComponent(txt), "_blank", "noopener");
      render();
      toast((acao === "recusar-whats" ? "A mensagem para remarcar abriu pronta no WhatsApp." : "A cliente vê na página do pedido que precisa remarcar.") + (fecha ? " O horário ficou fechado na agenda." : " O horário ficou livre."));
      return;
    }
    if (acao === "reenviar") {
      window.open("https://wa.me/" + (p.demo ? "" : M.linhaWhats(p.whats)) + "?text=" + encodeURIComponent(p.msgRemarcar || M.msgRemarcar(p, linkRemarcar(p))), "_blank", "noopener");
      toast("Mensagem para remarcar aberta de novo no WhatsApp.");
      return;
    }
    var msg = ($("#msg-" + id) || {}).value || M.msgConfirmacao(p);
    atualizar(id, { status: "confirmado", avisado: acao === "so" ? "" : acao });
    abertoConfirmar = null;
    if (acao === "whats") window.open("https://wa.me/" + (p.demo ? "" : M.linhaWhats(p.whats)) + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
    render();
    toast(acao === "email" ? "Confirmado. Na versão real, o e-mail sai sozinho; aqui é simulação." : acao === "whats" ? "Confirmado. A mensagem abriu pronta no WhatsApp." : "Confirmado.");
  }

  /* ---------- a maré dos próximos dias ---------- */
  function ocupacao(k) {
    var ini = M.min(E.abre), fim = M.min(E.fecha), a0 = M.min(E.almoco[0]), a1 = M.min(E.almoco[1]);
    var disp = (fim - ini) - (a1 - a0);
    var usados = M.pedidos().filter(function (p) { return p.dia === k && (p.status === "confirmado" || p.status === "pendente"); })
      .reduce(function (s, p) { return s + (p.fim - p.ini); }, 0);
    return Math.min(100, Math.round(usados / disp * 100));
  }
  function livresTxt(k) {
    return M.horarios(k, 60).filter(function (h) { return h.livre; }).map(function (h) { return M.hhmm(h.m).replace(":00", "h").replace(/^0/, ""); });
  }
  function montarMare() {
    var hoje = M.agora(); hoje.setHours(0, 0, 0, 0);
    var html = "", n = 0;
    for (var i = 0; n < 6 && i <= E.diasParaFrente; i++) {
      var d = new Date(hoje); d.setDate(hoje.getDate() + i);
      if (E.diasAbertos.indexOf(d.getDay()) === -1) continue;
      n++;
      var k = M.chave(d), pct = ocupacao(k), baixa = pct < 45 && livresTxt(k).length;
      var rot = i === 0 ? "hoje" : i === 1 ? "amanhã" : M.DIAS[d.getDay()];
      html += '<li class="' + (baixa ? "baixa" : "") + '"><div class="mare__onda" role="img" aria-label="' + cap(M.diaLongo(k)) + ": " + pct + '% marcado"><i data-alto-pct="' + pct + '"></i></div>' +
        "<b>" + pct + "%</b><span>" + rot + " " + d.getDate() + "</span>" +
        (baixa ? '<button class="btn btn--txt" type="button" data-divulgar="' + k + '">Divulgar livres</button>' : "") + "</li>";
    }
    $("#mare").innerHTML = html;
    $$("[data-alto-pct]", $("#mare")).forEach(function (el) { el.style.height = Math.max(4, +el.dataset.altoPct) + "%"; });
  }
  function divulgar(k) {
    var h = livresTxt(k).slice(0, 6);
    var txt = "Abriu horário no " + E.completo + "! " + cap(M.diaLongo(k)) + ": " + h.join(", ") + ". Marque online no link da bio.";
    window.open("https://wa.me/?text=" + encodeURIComponent(txt), "_blank", "noopener");
    toast("Mensagem pronta para mandar no seu status ou na lista de transmissão.");
  }

  /* ---------- agenda ---------- */
  function montarSemana() {
    var hoje = M.agora(); hoje.setHours(0, 0, 0, 0);
    var todos = M.pedidos(), html = "";
    if (!diaAgenda) diaAgenda = hojeK();
    for (var i = -1; i <= E.diasParaFrente; i++) {
      var d = new Date(hoje); d.setDate(hoje.getDate() + i);
      if (E.diasAbertos.indexOf(d.getDay()) === -1) continue;
      var k = M.chave(d), pend = todos.some(function (p) { return p.dia === k && p.status === "pendente"; });
      var rot = i === 0 ? "hoje" : i === 1 ? "amanhã" : i === -1 ? "ontem" : M.DIAS[d.getDay()];
      html += '<button type="button" data-dia="' + k + '" aria-pressed="' + (k === diaAgenda) + '" aria-label="' + M.diaLongo(k) + (pend ? ", tem pedido a confirmar" : "") + '">' + rot + "<strong>" + d.getDate() + "</strong>" + M.MESES[d.getMonth()] + (pend ? '<i class="pend" aria-hidden="true"></i>' : "") + "</button>";
    }
    $("#semana").innerHTML = html;
  }

  function montarDia() {
    var k = diaAgenda, ini = M.min(E.abre), fim = M.min(E.fecha), px = 1.5, a0 = M.min(E.almoco[0]), a1 = M.min(E.almoco[1]);
    var aberto = E.diasAbertos.indexOf(M.deChave(k).getDay()) > -1;
    var l = M.pedidos().filter(function (p) { return p.dia === k && (p.status === "confirmado" || p.status === "pendente"); }).sort(function (a, b) { return a.ini - b.ini; });
    var nRec = M.pedidos().filter(function (p) { return p.dia === k && p.status === "recusado"; }).length;
    $("#sub-ag").textContent = cap(M.diaLongo(k)) + " · " + (l.length === 1 ? "1 atendimento" : l.length + " atendimentos") + (nRec ? " · " + (nRec === 1 ? "1 horário devolvido para remarcar" : nRec + " horários devolvidos para remarcar") : "");
    // ocupação: minutos marcados sobre minutos disponíveis (sem almoço)
    var disp = (fim - ini) - (a1 - a0), usados = l.reduce(function (s, p) { return s + (p.fim - p.ini); }, 0), pct = aberto && disp ? Math.round(usados / disp * 100) : 0;
    $("#ocup").innerHTML = '<div class="ocup__num"><span>Ocupação do dia</span><b>' + pct + '%</b></div><div class="ocup__barra" role="img" aria-label="Ocupação de ' + pct + '%"><i data-w="' + pct + '"></i></div><div class="ocup__num"><span>' + M.duracao(usados) + " marcadas de " + M.duracao(disp) + "</span></div>";
    posicionar($("#ocup"));
    var h = "";
    for (var m = ini; m <= fim; m += 60) h += '<div class="tl__hora" data-top="' + (m - ini) * px + '"><span>' + (m / 60) + "h</span></div>";
    h += '<div class="tl__almoco" data-top="' + (a0 - ini) * px + '" data-alto="' + (a1 - a0) * px + '">Almoço</div>';
    h += l.map(function (p) {
      var alto = (p.fim - p.ini) * px - 3;
      return '<button type="button" class="bloco bloco--' + p.status + '" data-id="' + p.id + '" aria-pressed="' + (selecionado === p.id) + '" data-top="' + ((p.ini - ini) * px + 1) + '" data-alto="' + alto + '">' +
        "<b>" + M.hhmm(p.ini) + " · " + esc(p.nome) + "</b>" + (alto > 40 ? "<span>" + esc(nomesServ(p)) + "</span>" : "") + (alto > 62 && p.status === "pendente" ? "<span>A confirmar</span>" : "") + "</button>";
    }).join("");
    h += M.pedidos().filter(function (p) { return p.dia === k && p.status === "recusado" && p.fechado; }).map(function (p) {
      return '<div class="bloco bloco--fechado" data-top="' + ((p.ini - ini) * px + 1) + '" data-alto="' + ((p.fim - p.ini) * px - 3) + '"><b>' + M.hhmm(p.ini) + " · Fechado</b><span>Era de " + esc(p.nome) + ", remarcação</span></div>";
    }).join("");
    $("#tl").innerHTML = '<div class="tl__corpo" data-alto="' + ((fim - ini) * px + 10) + '">' + h + "</div>";
    posicionar($("#tl"));
    montarDetalhe();
  }

  function montarDetalhe() {
    var p = selecionado && M.pedidos().filter(function (x) { return x.id === selecionado; })[0];
    if (!p || p.dia !== diaAgenda) {
      var rec = M.pedidos().filter(function (x) { return x.dia === diaAgenda && x.status === "recusado"; });
      $("#detalhe").innerHTML = '<h2>Detalhes</h2><p class="dica">Toque num horário da agenda para ver a cliente e os serviços.</p>' +
        (rec.length ? '<div class="devolvidos"><h3>Horários devolvidos neste dia</h3><ul>' + rec.map(function (x) {
          return "<li><b>" + M.hhmm(x.ini) + " · " + esc(x.nome) + "</b><span>" + situacao(x) + "</span></li>";
        }).join("") + "</ul></div>" : "");
      return;
    }
    var t = M.totais(p.servicos, p.primeira);
    $("#detalhe").innerHTML = "<h2>" + esc(p.nome) + '</h2><span class="selo selo--' + p.status + '">' + (p.status === "confirmado" ? "Confirmado" : "A confirmar") + "</span>" +
      "<dl><div><dt>Horário</dt><dd>" + M.hhmm(p.ini) + " às " + M.hhmm(p.fim) + "</dd></div><div><dt>Serviços</dt><dd>" + esc(nomesServ(p)) + (t.aval ? " (com avaliação de 1ª vez)" : "") + "</dd></div>" +
      "<div><dt>Valor</dt><dd>" + M.real(t.preco) + "</dd></div><div><dt>WhatsApp</dt><dd>" + esc(M.foneBonito(p.whats)) + "</dd></div>" +
      (p.obs ? "<div><dt>Recado</dt><dd>" + esc(p.obs) + "</dd></div>" : "") + "</dl>" +
      (p.status === "pendente" ? '<button class="btn btn--pri" type="button" data-ir-pedido="' + p.id + '">Confirmar este pedido</button>' : "");
  }

  /* ---------- resumo do mês ---------- */
  var textoMes = "";
  var MESES_L = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  function art(wd) { return wd === 0 || wd === 6 ? "o" : "a"; }
  function precoPedido(p) { return p.servicos.reduce(function (s, id) { var x = M.servico(id); return s + (x ? x.preco : 0); }, 0); }
  function montarMes() {
    var hoje = M.agora(); hoje.setHours(0, 0, 0, 0);
    var hk = M.chave(hoje), pref = hk.slice(0, 7), nomeMes = MESES_L[hoje.getMonth()];
    var doMes = M.pedidos().filter(function (p) { return p.dia.slice(0, 7) === pref; });
    var feitos = doMes.filter(function (p) { return p.status === "confirmado" && p.dia < hk; });
    var marcados = doMes.filter(function (p) { return (p.status === "confirmado" || p.status === "pendente") && p.dia >= hk; });
    var remarc = doMes.filter(function (p) { return p.status === "recusado"; }).length;
    var receita = feitos.reduce(function (s, p) { return s + precoPedido(p); }, 0);
    var previsto = marcados.reduce(function (s, p) { return s + precoPedido(p); }, 0);
    var horas = feitos.reduce(function (s, p) { return s + (p.fim - p.ini); }, 0) / 60;

    // ocupação por dia da semana, nos dias abertos já passados do mês
    var porDia = {}, somaOc = 0, nDias = 0;
    for (var d = new Date(hoje.getFullYear(), hoje.getMonth(), 1); d < hoje; d.setDate(d.getDate() + 1)) {
      if (E.diasAbertos.indexOf(d.getDay()) === -1) continue;
      var oc = ocupacao(M.chave(d));
      (porDia[d.getDay()] = porDia[d.getDay()] || []).push(oc); somaOc += oc; nDias++;
    }
    var media = nDias ? Math.round(somaOc / nDias) : 0;
    var semana = E.diasAbertos.map(function (wd) {
      var l = porDia[wd] || [];
      return { wd: wd, pct: l.length ? Math.round(l.reduce(function (s, x) { return s + x; }, 0) / l.length) : null };
    });
    var comDado = semana.filter(function (s) { return s.pct !== null; });
    var vazio = comDado.slice().sort(function (a, b) { return a.pct - b.pct; })[0];
    var cheio = comDado.slice().sort(function (a, b) { return b.pct - a.pct; })[0];

    // serviços mais pedidos no mês (feitos e já marcados)
    var cont = {};
    feitos.concat(marcados).forEach(function (p) { p.servicos.forEach(function (id) { cont[id] = (cont[id] || 0) + 1; }); });
    var top = Object.keys(cont).map(function (id) { return { id: id, n: cont[id] }; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 4);
    var max = top.length ? top[0].n : 1;
    var nomeTop = top.length ? (M.servico(top[0].id) || { nome: top[0].id }).nome.toLowerCase() : "";

    var melhoria = vazio && cheio && vazio.pct < cheio.pct && nDias >= 5
      ? cap(art(vazio.wd)) + " " + M.DIAS_LONGOS[vazio.wd] + " foi o dia mais vazio do mês (" + vazio.pct + "% marcado), e " + art(cheio.wd) + " " + M.DIAS_LONGOS[cheio.wd] + " o mais cheio (" + cheio.pct + "%). Sugestão: na véspera de cada " + M.DIAS_LONGOS[vazio.wd] + ", divulgar os horários livres no status do WhatsApp" + (nomeTop ? ", com destaque para " + nomeTop + ", o serviço mais pedido." : ".")
      : "Ainda há poucos dias no mês para comparar. A sugestão aparece quando houver pelo menos uma semana de atendimentos.";

    $("#sub-mes").textContent = cap(nomeMes) + " até hoje, com o que já está marcado até o fim do mês.";
    var nums = [
      ["Atendimentos feitos", String(feitos.length), Math.round(horas) + " horas de atendimento"],
      ["Recebido no mês", M.real(receita), "pelos preços da tabela"],
      ["Ocupação média", media + "%", "dos horários abertos até hoje"],
      ["Marcado até o fim do mês", M.real(previsto), marcados.length + " atendimentos" + (remarc ? " · " + remarc + (remarc > 1 ? " remarcações" : " remarcação") : "")]
    ];
    $("#mes").innerHTML =
      '<ul class="mes__nums">' + nums.map(function (n) { return "<li><span>" + n[0] + "</span><b>" + esc(n[1]) + "</b><small>" + esc(n[2]) + "</small></li>"; }).join("") + "</ul>" +
      '<div class="mes__grade">' +
        '<section class="mes__bloco" aria-labelledby="t-mes-serv"><h2 id="t-mes-serv">Serviços mais pedidos</h2><ol class="mes__barras">' +
          top.map(function (t) { var s = M.servico(t.id); return "<li><span>" + esc(s ? s.nome : t.id) + '</span><i><em data-w-pct="' + Math.round(t.n / max * 100) + '"></em></i><b>' + t.n + "</b></li>"; }).join("") +
        "</ol></section>" +
        '<section class="mes__bloco" aria-labelledby="t-mes-sem"><h2 id="t-mes-sem">Ocupação por dia da semana</h2><ol class="mes__barras">' +
          semana.map(function (s) { return "<li" + (vazio && s.wd === vazio.wd && nDias >= 5 ? ' class="baixa"' : "") + "><span>" + cap(M.DIAS_LONGOS[s.wd]) + '</span><i><em data-w-pct="' + (s.pct || 0) + '"></em></i><b>' + (s.pct === null ? "sem dado" : s.pct + "%") + "</b></li>"; }).join("") +
        "</ol></section>" +
      "</div>" +
      '<section class="mes__melhoria" aria-labelledby="t-mes-mel"><h2 id="t-mes-mel">Melhoria sugerida</h2><p>' + esc(melhoria) + '</p><p class="mes__nota">Sugestão feita a partir dos números do mês. No Acompanhamento, ela chega comentada, com até 2 horas para colocar em prática.</p></section>';
    $$("[data-w-pct]", $("#mes")).forEach(function (el) { el.style.width = Math.max(2, +el.dataset.wPct) + "%"; });

    textoMes = E.completo + ": resumo de " + nomeMes + " até hoje\n" +
      "Atendimentos feitos: " + feitos.length + " (" + Math.round(horas) + " h)\n" +
      "Recebido: " + M.real(receita) + "\nOcupação média: " + media + "%\n" +
      "Marcado até o fim do mês: " + marcados.length + " atendimentos, " + M.real(previsto) + "\n" +
      "Mais pedidos: " + top.map(function (t) { var s = M.servico(t.id); return (s ? s.nome : t.id) + " (" + t.n + ")"; }).join(", ") + "\n" +
      "Melhoria sugerida: " + melhoria;
  }
  function copiarMes() {
    var falhou = function () { toast("Não deu para copiar neste navegador."); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(textoMes).then(function () { toast("Resumo copiado. Cole onde quiser guardar."); }, falhou);
    else falhou();
  }

  /* ---------- clientes ---------- */
  function montarClientes() {
    var busca = ($("#busca").value || "").trim().toLowerCase(), hoje = hojeK(), por = {};
    M.pedidos().forEach(function (p) {
      if (p.status === "recusado") return;
      var k = p.whats; if (!por[k]) por[k] = { nome: p.nome, whats: p.whats, cpf: "", feitos: 0, ultimo: null, proximo: null, novo: !p.demo };
      var c = por[k]; if (p.cpf) c.cpf = p.cpf; if (!p.demo) c.novo = true;
      if (p.dia < hoje) { c.feitos++; if (!c.ultimo || p.dia > c.ultimo.dia) c.ultimo = p; }
      else if (!c.proximo || p.dia < c.proximo.dia) c.proximo = p;
    });
    var l = Object.keys(por).map(function (k) { return por[k]; })
      .filter(function (c) { return !busca || c.nome.toLowerCase().indexOf(busca) > -1 || c.whats.indexOf(busca.replace(/\D/g, "") || "§") > -1; })
      .sort(function (a, b) { return (b.novo ? 1 : 0) - (a.novo ? 1 : 0) || a.nome.localeCompare(b.nome); });
    $("#clientes").innerHTML = l.length ? l.map(function (c) {
      return "<tr><td><b>" + esc(c.nome) + "</b>" + (c.cpf ? "<small>CPF " + esc(M.cpfMascarado(c.cpf)) + "</small>" : "") + '</td><td data-r="WhatsApp">' + esc(M.foneBonito(c.whats)) +
        '</td><td data-r="Atendimentos" class="num">' + c.feitos + '</td><td data-r="Último serviço">' + (c.ultimo ? esc(nomesServ(c.ultimo)) + "<br><small>" + M.diaCurto(c.ultimo.dia) + "</small>" : "<small>primeira visita</small>") +
        '</td><td data-r="Próximo horário">' + (c.proximo ? M.diaCurto(c.proximo.dia) + " às " + M.hhmm(c.proximo.ini) + (c.proximo.status === "pendente" ? "<br><small>a confirmar</small>" : "") : "<small>nenhum</small>") + "</td></tr>";
    }).join("") : '<tr><td colspan="5">Ninguém com esse nome ou número.</td></tr>';
  }

  /* ---------- ajustes ---------- */
  function montarAjustes() {
    var a = M.ajustes();
    $$('input[name="fim"]').forEach(function (r) { r.checked = r.value === a.fim; });
    $$('input[name="cpf"]').forEach(function (r) { r.checked = r.value === a.cpf; });
  }

  /* ---------- geral ---------- */
  function render(novos) {
    montarPedidos(novos);
    if (aba === "pedidos") montarMare();
    if (aba === "agenda") { montarSemana(); montarDia(); }
    if (aba === "clientes") montarClientes();
    if (aba === "mes") montarMes();
  }

  function irAba(nova, foco) {
    aba = nova;
    $$(".abas button").forEach(function (b) { if (b.dataset.aba === nova) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    $$(".aba").forEach(function (s) { s.hidden = s.dataset.aba !== nova; });
    if (nova === "ajustes") montarAjustes();
    render();
    if (foco) { var h = $('.aba[data-aba="' + nova + '"] h1'); if (h) h.focus(); }
  }

  document.addEventListener("DOMContentLoaded", function () {
    M.prepararDemo();
    pendentes().forEach(function (p) { vistos[p.id] = 1; });
    irAba("pedidos");

    $(".abas").addEventListener("click", function (e) { var b = e.target.closest("[data-aba]"); if (b) irAba(b.dataset.aba, true); });
    $("#pedidos").addEventListener("click", function (e) {
      var be = e.target.closest("[data-esp-acao]");
      if (be) { acaoEspera(be.closest("[data-esp]").dataset.esp, be.dataset.espAcao); return; }
      var b = e.target.closest("[data-acao]"); if (!b) return;
      acaoPedido(b.closest("[data-id]").dataset.id, b.dataset.acao);
    });
    $("#mare").addEventListener("click", function (e) { var b = e.target.closest("[data-divulgar]"); if (b) divulgar(b.dataset.divulgar); });
    $("#semana").addEventListener("click", function (e) { var b = e.target.closest("[data-dia]"); if (!b) return; diaAgenda = b.dataset.dia; selecionado = null; montarSemana(); montarDia(); });
    $("#tl").addEventListener("click", function (e) { var b = e.target.closest("[data-id]"); if (!b) return; selecionado = b.dataset.id; montarDia(); if (innerWidth < 1100) $("#detalhe").scrollIntoView({ block: "nearest", behavior: "smooth" }); });
    $("#detalhe").addEventListener("click", function (e) { var b = e.target.closest("[data-ir-pedido]"); if (!b) return; abertoConfirmar = b.dataset.irPedido; irAba("pedidos"); var ta = $("#msg-" + abertoConfirmar); if (ta) { ta.scrollIntoView({ block: "center" }); ta.focus({ preventScroll: true }); } });
    $("#busca").addEventListener("input", montarClientes);
    $("#copiar-mes").addEventListener("click", copiarMes);
    $$('input[name="fim"],input[name="cpf"]').forEach(function (r) {
      r.addEventListener("change", function () {
        var a = M.ajustes(); a[r.name] = r.value; M.salvarAjustes(a);
        toast("Salvo. O agendamento da cliente já mudou.");
      });
    });
    var zerar = $("#zerar"), armado = false;
    zerar.addEventListener("click", function () {
      if (!armado) { armado = true; zerar.textContent = "Toque de novo para apagar"; setTimeout(function () { armado = false; zerar.textContent = "Recomeçar"; }, 4000); return; }
      ["mare.pedidos", "mare.diasDemo", "mare.ajustes", "mare.meus", "mare.rascunho", "mare.espera"].forEach(M.tirar);
      armado = false; zerar.textContent = "Recomeçar";
      M.prepararDemo(); vistos = {}; pendentes().forEach(function (p) { vistos[p.id] = 1; });
      montarAjustes(); render(); toast("Demonstração recomeçada.");
    });

    // Pedido novo vindo do agendamento (outra aba): aparece na hora.
    window.addEventListener("storage", function (e) {
      if (e.key === M.K.espera) { if (aba === "pedidos") montarPedidos(); var ult = M.espera().slice(-1)[0]; if (ult && !ult.demo && Date.now() - ult.criado < 60000) toast(ult.nome.split(" ")[0] + " entrou na lista de espera."); return; }
      if (e.key !== M.K.pedidos) { if (e.key === M.K.ajustes && aba === "ajustes") montarAjustes(); return; }
      var novos = pendentes().filter(function (p) { return !vistos[p.id]; }).map(function (p) { vistos[p.id] = 1; return p; });
      var ta = abertoConfirmar && $("#msg-" + abertoConfirmar), texto = ta && ta.value;
      render(novos.map(function (p) { return p.id; }));
      var ta2 = abertoConfirmar && $("#msg-" + abertoConfirmar); if (ta2 && texto != null) ta2.value = texto;
      if (novos.length) toast("Pedido novo de " + novos[0].nome.split(" ")[0] + " · " + M.diaCurto(novos[0].dia) + " às " + M.hhmm(novos[0].ini));
    });
    setInterval(function () { if (aba === "pedidos" && !abertoConfirmar && !$("#pedidos").contains(document.activeElement)) montarPedidos(); }, 60000);
  });
})();
