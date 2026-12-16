/* =========================================================
   VOLANTE CALMO (fictício): painel da instrutora.
   Hoje · Pedidos · Alunos · Mês. Os dados vêm do dados.js.
   Demonstração: o WhatsApp abre sem número (você escolhe o contato),
   para nenhuma mensagem ir para um número inventado.
   ========================================================= */
(function () {
  if (!window.VC) return;
  var V = VC.V, esc = VC.esc, real = VC.real, hora = VC.hora;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var S, filtro = "todos", aberto = null, desfazer = null, timerAviso, registrando = null;
  var DEMO = true; // na versão real: false, e a mensagem vai direto para o número do aluno

  var embutido = document.documentElement.classList.contains("embutido");
  function whats(a, texto) {
    // Dentro da simulação do estudo de caso, mostra a mensagem em vez de abrir outra aba.
    if (embutido) { $("#zap-para").textContent = a.nome; $("#zap-msg").textContent = texto; $("#zap").hidden = false; $("#zap-fechar").focus(); return; }
    var num = DEMO ? "" : VC.linhaWhats(a.whats);
    window.open("https://wa.me/" + num + "?text=" + encodeURIComponent(texto), "_blank", "noopener");
  }
  function salvar() { VC.salvar(S); }
  function agoraH() { var d = VC.agora(); return d.getHours() + d.getMinutes() / 60; }
  function ordenar(l) { return l.sort(function (x, y) { return x.dia < y.dia ? -1 : x.dia > y.dia ? 1 : x.h - y.h; }); }
  function aulasDia(k) { return ordenar(S.aulas.filter(function (a) { return a.dia === k && a.status !== "recusada" && !a.junto; })); }
  function proximoAberto(k) { for (var n = 1; n < 8; n++) { var d = VC.somaDias(k, n); if (VC.aberto(d)) return d; } return VC.somaDias(k, 1); }
  function plural(n, um, varios) { return n + " " + (n === 1 ? um : varios); }
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function tipoTexto(a) { return a.tipo === "primeira" ? "1ª habilitação" : "Já habilitado"; }
  function descAula(a, aula) {
    var p = VC.pacote(a.pacote);
    if (p.aulas > 1 && aula.seg > 1 && aula.n) return "Aulas " + aula.n + " e " + (aula.n + aula.seg - 1) + " de " + p.aulas;
    return p.aulas > 1 ? "Aula " + (aula.n || "?") + " de " + p.aulas : "Aula avulsa";
  }
  // aulas seguidas aparecem como um bloco só: começo e fim do pedido inteiro
  function segDe(aula) { return aula.seg > 1 ? aula.seg : 1; }
  function faixa(aula) { return segDe(aula) > 1 ? ", das " + hora(aula.h) + " às " + hora(aula.h + segDe(aula)) : " às " + hora(aula.h); }

  function aviso(msg, comDesfazer) {
    var el = $("#aviso");
    el.innerHTML = "<span>" + esc(msg) + "</span>" + (comDesfazer ? '<button type="button" id="desfazer">Desfazer</button>' : "");
    el.hidden = false;
    clearTimeout(timerAviso);
    timerAviso = setTimeout(function () { el.hidden = true; desfazer = null; }, 6000);
  }
  function guardaDesfazer() { desfazer = JSON.stringify(S); }

  // ---------- Hoje ----------
  var STATUS = { feita: ["Dada", "ok"], faltou: ["Faltou", "falta"], confirmada: ["Confirmada", "conf"], pendente: ["Esperando você", "pend"] };
  function botoesAula(aula) {
    if (aula.status === "confirmada" && aula.h <= agoraH() + 0.5) {
      return '<div class="linha__acoes"><button type="button" class="mini mini--ok" data-dada="' + aula.id + '">Deu a aula</button><button type="button" class="mini" data-faltou="' + aula.id + '">Faltou</button></div>';
    }
    if (aula.status === "pendente") return '<div class="linha__acoes"><button type="button" class="mini" data-ir-aba="pedidos">Ver pedido</button></div>';
    if (aula.status === "feita" && !aula.treino && registrando !== aula.id) return '<div class="linha__acoes"><button type="button" class="mini" data-anotar="' + aula.id + '">Anotar o treino</button></div>';
    return "";
  }
  // Depois da aula: o que foi treinado (toques) e uma anotação curta. Vira o progresso do aluno.
  function formRegistro(aula) {
    var a = VC.aluno(S, aula.aluno), marcados = aula.treino || (aula.foco || []).filter(function (t) { return V.habilidades.indexOf(t) > -1; });
    return '<form class="registro" data-registro="' + aula.id + '" novalidate><fieldset><legend id="leg-' + aula.id + '" tabindex="-1">O que ' + esc(VC.primeiro(a.nome)) + " treinou hoje?</legend>" +
      '<div class="registro__chips">' + V.habilidades.map(function (t, i) {
        return '<label><input type="checkbox" name="treino" value="' + esc(t) + '"' + (marcados.indexOf(t) > -1 ? " checked" : "") + "><span>" + esc(t) + "</span></label>";
      }).join("") + "</div></fieldset>" +
      '<label class="registro__rot" for="nota-' + aula.id + '">Anotação para a próxima aula <small>(opcional)</small></label>' +
      '<textarea class="campo" id="nota-' + aula.id + '" rows="2" maxlength="200" placeholder="Ex.: baliza saiu na segunda tentativa">' + esc(aula.nota || "") + "</textarea>" +
      '<p class="erro" id="reg-erro-' + aula.id + '" role="alert"></p>' +
      '<div class="registro__acoes"><button type="submit" class="mini mini--ok">Salvar</button><button type="button" class="mini" data-salvar-enviar="' + aula.id + '">Salvar e mandar o resumo</button><button type="button" class="mini mini--leve" data-pular="' + aula.id + '">Agora não</button></div></form>';
  }
  function desenharHoje() {
    var k = VC.hojeChave(), l = aulasDia(k), h = agoraH();
    $("#p-data").innerHTML = '<span class="longo">' + esc(cap(VC.diaLongo(k).replace(/ de (\w{3})$/, function (m, mes) { return " de " + VC.MESES_LONGOS[VC.MESES.indexOf(mes)]; }))) + '</span><span class="curto">' + esc(cap(VC.diaCurto(k))) + "</span>";
    var horas = function (x) { return x.reduce(function (t, a) { return t + segDe(a); }, 0); };
    var dadas = horas(l.filter(function (a) { return a.status === "feita"; }));
    $("#sub-hoje").textContent = !VC.aberto(k) ? "Domingo é folga. A próxima aula está em Amanhã." : l.length ? plural(horas(l), "aula", "aulas") + " no dia · " + plural(dadas, "dada", "dadas") : "Nenhuma aula marcada para hoje.";

    var prox = l.filter(function (a) { return a.status === "confirmada" && a.h + segDe(a) > h; })[0];
    var box = $("#proxima");
    if (prox) {
      var a = VC.aluno(S, prox.aluno), sd = VC.saldo(S, a.id), emAula = prox.h <= h;
      box.innerHTML = '<article class="proxima" aria-labelledby="t-prox">' +
        '<p class="proxima__olho">' + (emAula ? "Em aula agora" : "Próxima aula") + "</p>" +
        '<h2 id="t-prox"><span>' + hora(prox.h) + (segDe(prox) > 1 ? " às " + hora(prox.h + segDe(prox)) : "") + "</span>" + esc(a.nome) + "</h2>" +
        '<ul class="proxima__fatos"><li>' + esc(prox.bairro) + "</li><li>" + esc(V.carros[a.carro].nome) + "</li><li>" + descAula(a, prox) + "</li><li>" + tipoTexto(a) + "</li></ul>" +
        (a.tipo === "primeira" ? '<p class="proxima__lembra">Conferir a Licença de Aprendizagem no app antes de sair.</p>' : "") +
        (prox.foco && prox.foco.length ? '<p class="proxima__foco">Quer treinar: <b>' + esc(prox.foco.join(", ")) + "</b></p>" : "") +
        (sd.aReceber ? '<p class="proxima__foco">Falta receber <b>' + real(sd.aReceber) + "</b> do pacote.</p>" : "") +
        '<div class="proxima__acoes"><button type="button" class="btn btn--amarelo btn--peq" data-conversa="' + a.id + '">Abrir conversa</button>' +
        (prox.h <= h + 0.5 ? '<button type="button" class="btn btn--claro btn--peq" data-dada="' + prox.id + '">Deu a aula</button>' : "") + "</div></article>";
    } else {
      box.innerHTML = l.length ? '<p class="fim-dia">As aulas de hoje acabaram. ' + (dadas ? "Bom trabalho." : "") + "</p>" : "";
    }

    $("#linha-dia").innerHTML = l.map(function (aula) {
      var a = VC.aluno(S, aula.aluno), st = STATUS[aula.status] || ["", ""];
      return '<li class="linha linha--' + st[1] + (prox && prox.id === aula.id ? " linha--atual" : "") + '"><b class="linha__h">' + hora(aula.h) + (segDe(aula) > 1 ? "<small>até " + hora(aula.h + segDe(aula)) + "</small>" : "") + '</b><div class="linha__info"><span class="linha__nome">' + esc(a.nome) +
        '</span><span class="linha__det">' + esc(aula.bairro) + " · " + descAula(a, aula) + "</span>" + (aula.treino && aula.treino.length ? '<span class="linha__treino">Treinou: ' + esc(aula.treino.join(", ")) + "</span>" : "") + '</div><span class="selo selo--' + st[1] + '">' + st[0] + "</span>" + botoesAula(aula) + (registrando === aula.id ? formRegistro(aula) : "") + "</li>";
    }).join("") + (S.fechados || []).filter(function (f) { return f.dia === k; }).map(function (f) {
      return '<li class="linha linha--fechado"><b class="linha__h">' + hora(f.h) + '</b><div class="linha__info"><span class="linha__nome">Fechado</span><span class="linha__det">Você fechou ao remarcar um pedido</span></div><span class="selo selo--fechado">Fechado</span></li>';
    }).join("") || (VC.aberto(k) ? '<li class="vazio">Dia livre. Pedidos novos aparecem em Pedidos.</li>' : "");

    var am = proximoAberto(k), la = aulasDia(am).filter(function (x) { return x.status === "confirmada"; });
    $("#t-amanha").textContent = am === VC.somaDias(k, 1) ? "Amanhã" : cap(VC.diaLongo(am));
    $("#sub-amanha").textContent = la.length ? "Lembrete na véspera evita falta. Um toque manda a mensagem pronta." : "Nenhuma aula confirmada.";
    $("#amanha").innerHTML = la.map(function (aula) {
      var a = VC.aluno(S, aula.aluno);
      return "<li><span><b>" + hora(aula.h) + (segDe(aula) > 1 ? " às " + hora(aula.h + segDe(aula)) : "") + "</b> " + esc(a.nome) + "<small>" + esc(aula.bairro) + (segDe(aula) > 1 ? " · " + segDe(aula) + " aulas seguidas" : "") + "</small></span>" +
        (aula.lembrete ? '<em class="enviado">Lembrete enviado</em>' : '<button type="button" class="mini" data-lembrete="' + aula.id + '">Mandar lembrete</button>') + "</li>";
    }).join("");
  }

  // ---------- Pedidos ----------
  function livresPerto(aula) {
    var l = [], k = aula.dia;
    for (var n = 0; n < 6 && l.length < 3; n++) {
      var d = VC.somaDias(k, n); if (!VC.aberto(d)) continue;
      VC.horarios(S, d).forEach(function (x) { if (x.livre && l.length < 3) l.push(VC.diaCurto(d) + " às " + hora(x.h)); });
    }
    return l;
  }
  function quandoChegou(aula) {
    if (!aula.criado) return "";
    var min = Math.round((Date.now() - aula.criado) / 60000);
    return min < 1 ? "chegou agora" : min < 60 ? "chegou há " + min + " min" : min < 1440 ? "chegou há " + Math.round(min / 60) + " h" : "chegou há " + Math.round(min / 1440) + " dias";
  }
  var remarcando = null, fecharHorario = true;
  function linkRemarcar(aula) { return new URL("../site/agendar.html?r=" + encodeURIComponent(aula.id), location.href).href; }
  function velhoQuando(id) { var v = achaAula(id); return v ? VC.quandoTexto(v) : "outro dia"; }
  // como a agenda fica se a Lu recusar: o pedido inteiro sai, e as horas fecham se ela quiser
  function recusar(s, aula) {
    s.aulas.forEach(function (x) {
      if (x.id !== aula.id && x.junto !== aula.id) return;
      x.status = "recusada";
      if (fecharHorario) (s.fechados = s.fechados || []).push({ dia: x.dia, h: x.h });
    });
  }
  function msgPrevia(aula) {
    var copia = JSON.parse(JSON.stringify(S)); recusar(copia, aula);
    return VC.msgRemarcar(copia, aula, linkRemarcar(aula));
  }
  function painelRemarcar(aula) {
    var a = VC.aluno(S, aula.aluno);
    return '<div class="remarcar" role="group" aria-label="Remarcar o pedido de ' + esc(a.nome) + '">' +
      '<p class="remarcar__t">Mensagem pronta para ' + esc(VC.primeiro(a.nome)) + "</p>" +
      '<pre class="remarcar__msg">' + esc(msgPrevia(aula)) + "</pre>" +
      '<label class="caixa remarcar__caixa"><input type="checkbox" id="fechar-h"' + (fecharHorario ? " checked" : "") + '><span>Fechar ' + esc(VC.diaCurto(aula.dia)) + faixa(aula) + " na minha agenda</span></label>" +
      '<div class="ped__acoes"><button type="button" class="btn btn--verde btn--peq" data-remarcar="' + esc(aula.id) + '">Mandar no WhatsApp</button><button type="button" class="btn btn--linha btn--peq" data-cancelar-remarca>Voltar</button></div></div>';
  }
  function desenharRemarcacoes() {
    var l = (S.remarcacoes || []).slice().reverse();
    $("#remarcacoes-box").hidden = !l.length;
    $("#remarcacoes").innerHTML = l.map(function (r) {
      var nova = S.aulas.filter(function (x) { return x.remarcaDe === r.aula && x.status !== "recusada"; })[0];
      var a = VC.aluno(S, r.aluno);
      return "<li><span>" + esc(a.nome) + "<small>Pediu " + esc(r.quando) + "</small></span>" +
        (nova ? '<em class="selo selo--' + (nova.status === "confirmada" ? "conf" : "pend") + '">Remarcou para ' + esc(VC.diaCurto(nova.dia)) + faixa(nova) + "</em>" : '<em class="selo selo--espera">Esperando o aluno escolher</em>') + "</li>";
    }).join("");
  }
  function desenharPedidos() {
    var l = S.aulas.filter(function (a) { return a.status === "pendente" && !a.junto; }).sort(function (x, y) { return (y.criado || 0) - (x.criado || 0); });
    $("#conta").hidden = !l.length; $("#conta").textContent = l.length;
    $("#sub-ped").textContent = l.length ? plural(l.length, "pedido esperando", "pedidos esperando") + " resposta. O horário fica guardado até você responder." : "Tudo respondido.";
    $("#pedidos").innerHTML = l.map(function (aula) {
      var a = VC.aluno(S, aula.aluno), p = VC.pacote(a.pacote), velho = !a.novo;
      return '<article class="ped' + (aula.doSite ? " ped--site" : "") + '" aria-labelledby="t-' + esc(aula.id) + '">' +
        '<div class="ped__cab"><div><h2 id="t-' + esc(aula.id) + '">' + esc(a.nome) + "</h2><small>" + (velho ? "Aluno do pacote · " + descAula(a, aula) : "Aluno novo · " + tipoTexto(a)) + (aula.doSite ? " · <span>feito por você nesta demonstração</span>" : "") + "</small></div>" +
        '<span class="selo selo--pend">' + esc(quandoChegou(aula) || "novo") + "</span></div>" +
        (aula.remarcaDe ? '<p class="ped__remarca">Remarcação do pedido de ' + esc(velhoQuando(aula.remarcaDe)) + "</p>" : "") +
        '<dl class="ped__dl"><div><dt>Quando</dt><dd>' + esc(cap(VC.quandoTexto(aula))) + "</dd></div>" +
        "<div><dt>Começa no</dt><dd>" + esc(aula.bairro) + "</dd></div>" +
        (velho ? "" : "<div><dt>Aulas</dt><dd>" + esc(p.nome) + ", " + esc(V.carros[a.carro].nome.replace(/^N/, "n")) + " · " + real(a.valor) + "</dd></div>") +
        (aula.foco && aula.foco.length ? "<div><dt>Treinar</dt><dd>" + esc(aula.foco.join(", ")) + "</dd></div>" : "") +
        "<div><dt>WhatsApp</dt><dd>" + esc(VC.foneBonito(a.whats)) + "</dd></div></dl>" +
        (remarcando === aula.id ? painelRemarcar(aula) :
        '<div class="ped__acoes"><button type="button" class="btn btn--verde btn--peq" data-confirmar="' + esc(aula.id) + '">Confirmar e avisar</button>' +
        '<button type="button" class="btn btn--linha btn--peq" data-recusar="' + esc(aula.id) + '">Não consigo esse horário</button></div>') + "</article>";
    }).join("") || '<div class="vazio vazio--grande"><b>Nenhum pedido esperando.</b><p>Quando alguém marcar pelo site, o pedido aparece aqui com tudo o que você precisa para responder.</p><a class="btn btn--verde btn--peq" href="../site/agendar.html" target="_blank" rel="noopener">Fazer um pedido de teste</a></div>';
  }

  // ---------- Alunos ----------
  var FILTROS = [["todos", "Todos"], ["receber", "A receber"], ["acabando", "Pacote acabando"], ["primeira", "1ª habilitação"]];
  function contador(sd) {
    var c = "";
    for (var n = 0; n < sd.total; n++) c += "<i" + (n < sd.feitas + sd.faltas ? ' class="f"' : n < sd.feitas + sd.faltas + sd.marcadas ? ' class="m"' : "") + "></i>";
    return '<span class="mini-cont" aria-hidden="true">' + c + "</span>";
  }
  function desenharAlunos() {
    $("#filtros").innerHTML = FILTROS.map(function (f) { return '<button type="button" data-filtro="' + f[0] + '" aria-pressed="' + (filtro === f[0]) + '">' + f[1] + "</button>"; }).join("");
    var todos = S.alunos.filter(function (a) { return S.aulas.some(function (x) { return x.aluno === a.id && x.status !== "pendente" && x.status !== "recusada"; }); });
    var l = todos.filter(function (a) {
      var sd = VC.saldo(S, a.id);
      return filtro === "todos" || (filtro === "receber" && sd.aReceber > 0) || (filtro === "acabando" && sd.restam + sd.marcadas <= 2 && sd.total > 1) || (filtro === "primeira" && a.tipo === "primeira");
    }).sort(function (x, y) { return x.nome.localeCompare(y.nome, "pt-BR"); });
    var receber = todos.reduce(function (t, a) { return t + VC.saldo(S, a.id).aReceber; }, 0);
    $("#sub-alu").textContent = plural(todos.length, "aluno ativo", "alunos ativos") + (receber ? " · " + real(receber) + " a receber" : "");
    $("#alunos").innerHTML = l.map(function (a) {
      var sd = VC.saldo(S, a.id), p = VC.pacote(a.pacote), ab = aberto === a.id;
      var corpo = "";
      if (ab) {
        var hist = VC.aulasDo(S, a.id).filter(function (x) { return x.status !== "recusada"; });
        var pagos = S.pagamentos.filter(function (x) { return x.aluno === a.id; });
        var pr = VC.progresso(S, a.id);
        corpo = '<div class="aluno__corpo" id="corpo-' + a.id + '">' +
          '<section class="prog" aria-labelledby="prog-' + a.id + '"><div class="prog__cab"><h2 id="prog-' + a.id + '">Progresso</h2><p class="prog__n"><b>' + pr.domina + " de " + pr.total + "</b> dominadas</p></div>" +
          '<ul class="prog__lista">' + pr.itens.map(function (x) {
            return '<li class="prog__item prog__item--' + x.estado + '"><span class="prog__nome">' + esc(x.nome) + "<small>" + (x.vezes ? plural(x.vezes, "aula", "aulas") : "ainda não treinou") + "</small></span>" +
              '<button type="button" class="prog__btn" data-domina="' + a.id + '" data-hab="' + esc(x.nome) + '"><span class="sr">' + esc(x.nome) + ': </span>' + (x.domina ? "Já domina" : x.vezes ? "Treinando" : "A treinar") + "</button></li>";
          }).join("") + "</ul>" +
          '<p class="prog__ajuda">Toque para marcar o que ' + esc(VC.primeiro(a.nome)) + " já domina. O aluno vê isso junto com o saldo.</p>" +
          (pr.ultimaNota ? '<p class="prog__nota"><b>Última anotação, ' + esc(VC.diaCurto(pr.ultimaNota.dia)) + ":</b> " + esc(pr.ultimaNota.nota) + "</p>" : "") + "</section>" +
          '<div class="aluno__cols"><div><h2>Aulas</h2><ol class="hist" tabindex="0" aria-label="Aulas de ' + esc(VC.primeiro(a.nome)) + '">' + hist.map(function (x) {
            var st = STATUS[x.status] || ["", ""];
            return "<li><span>" + esc(VC.diaCurto(x.dia)) + " · " + hora(x.h) + (x.treino && x.treino.length ? "<small>" + esc(x.treino.join(", ")) + "</small>" : "") + '</span><span class="selo selo--' + st[1] + '">' + st[0] + "</span></li>";
          }).join("") + "</ol></div>" +
          "<div><h2>Pagamentos</h2>" + (pagos.length ? '<ul class="hist">' + pagos.map(function (x) { return "<li><span>" + esc(VC.diaCurto(x.dia)) + " · " + esc(x.obs || "Pix") + "</span><b>" + real(x.valor) + "</b></li>"; }).join("") + "</ul>" : '<p class="sub">Nenhum pagamento registrado.</p>') +
          (sd.aReceber ? '<div class="pagar"><label for="pg-' + a.id + '">Registrar pagamento</label><div class="pagar__linha"><span class="pagar__rs" aria-hidden="true">R$</span><input class="campo" id="pg-' + a.id + '" type="text" inputmode="numeric" value="' + sd.aReceber + '" aria-describedby="pg-erro-' + a.id + '"><button type="button" class="btn btn--verde btn--peq" data-pagar="' + a.id + '">Registrar Pix</button></div><p class="erro" id="pg-erro-' + a.id + '" role="alert"></p></div>' : '<p class="pago-tudo">Pacote pago.</p>') +
          "</div></div>" +
          '<div class="aluno__acoes"><button type="button" class="btn btn--linha btn--peq" data-conversa="' + a.id + '">Abrir conversa</button>' +
          (sd.restam + sd.marcadas <= 2 && sd.total > 1 ? '<button type="button" class="btn btn--linha btn--peq" data-oferecer="' + a.id + '">Oferecer mais aulas</button>' : "") + "</div></div>";
      }
      return '<li class="aluno' + (ab ? " aluno--aberto" : "") + '"><button type="button" class="aluno__linha" data-aluno="' + a.id + '" aria-expanded="' + ab + '"' + (ab ? ' aria-controls="corpo-' + a.id + '"' : "") + ">" +
        '<span class="aluno__nome">' + esc(a.nome) + "<small>" + tipoTexto(a) + " · " + esc(p.nome.replace("Pacote de ", "")) + " · " + esc(a.bairro) + "</small></span>" +
        '<span class="aluno__saldo">' + contador(sd) + "<small>" + (sd.total > 1 ? (sd.restam ? plural(sd.restam, "aula para marcar", "aulas para marcar") : sd.marcadas ? "todas marcadas" : "pacote concluído") : "avulsa") + "</small></span>" +
        '<span class="aluno__din">' + (sd.aReceber ? '<b class="deve">' + real(sd.aReceber) + "</b><small>a receber</small>" : '<b class="pago">Pago</b>') + "</span>" +
        '<i class="aluno__seta" aria-hidden="true"></i></button>' + corpo + "</li>";
    }).join("") || '<li class="vazio">Nenhum aluno nesse filtro. <button type="button" class="ficha__editar" data-filtro="todos">Ver todos</button></li>';
  }

  // ---------- Mês ----------
  function resumo() {
    var hoje = VC.hojeChave(), ini = VC.somaDias(hoje, -30);
    var no = function (d) { return d > ini && d <= hoje; };
    var dadas = S.aulas.filter(function (a) { return a.status === "feita" && no(a.dia); }).length;
    var faltas = S.aulas.filter(function (a) { return a.status === "faltou" && no(a.dia); }).length;
    var recebido = S.pagamentos.filter(function (p) { return no(p.dia); }).reduce(function (t, p) { return t + p.valor; }, 0);
    var ativos = S.alunos.filter(function (a) { return S.aulas.some(function (x) { return x.aluno === a.id && x.status !== "pendente" && x.status !== "recusada"; }); });
    var receber = ativos.reduce(function (t, a) { return t + VC.saldo(S, a.id).aReceber; }, 0);
    var total = 0, ocup = 0;
    for (var n = 1; n <= 14; n++) {
      var d = VC.somaDias(hoje, n); if (!VC.aberto(d)) continue;
      VC.horasDoDia(d).forEach(function (h) { total++; if (S.aulas.some(function (a) { return a.dia === d && a.h === h && (a.status === "confirmada" || a.status === "pendente"); })) ocup++; });
    }
    return { dadas: dadas, faltas: faltas, recebido: recebido, receber: receber, ativos: ativos, total: total, ocup: ocup, ini: ini, hoje: hoje };
  }
  function desenharMes() {
    var r = resumo();
    $("#sub-mes").textContent = cap(VC.diaCurto(VC.somaDias(r.ini, 1))) + " até hoje";
    var tiles = [["Aulas dadas", r.dadas, "aulas de 1 hora"], ["Faltas sem aviso", r.faltas, r.faltas ? "descontam do pacote" : "nenhuma no período"], ["Recebido", real(r.recebido), "Pix registrados no painel"], ["A receber", real(r.receber), "de pacotes em andamento"]];
    $("#numeros").innerHTML = tiles.map(function (t) { return '<div class="numero"><small>' + t[0] + "</small><b>" + t[1] + "</b><span>" + t[2] + "</span></div>"; }).join("");
    var pct = r.total ? Math.round(r.ocup / r.total * 100) : 0;
    $("#ocupacao").innerHTML = '<p class="ocup__n"><b>' + r.ocup + "</b> de " + r.total + " horários ocupados</p>" +
      '<div class="ocup__barra" role="img" aria-label="' + pct + '% da agenda ocupada"><i></i></div>' +
      '<p class="sub">' + (r.total - r.ocup) + " horários ainda livres nas próximas duas semanas.</p>";
    $("#ocupacao .ocup__barra i").style.width = pct + "%";
    var acab = r.ativos.filter(function (a) { var sd = VC.saldo(S, a.id); return sd.total > 1 && sd.restam + sd.marcadas <= 2; });
    $("#acabando").innerHTML = acab.map(function (a) { var sd = VC.saldo(S, a.id); return "<li><span>" + esc(a.nome) + "<small>" + (sd.restam + sd.marcadas ? "faltam " + (sd.restam + sd.marcadas) : "pacote concluído") + "</small></span>" + '<button type="button" class="mini" data-oferecer="' + a.id + '">Oferecer</button></li>'; }).join("") || '<li class="vazio">Ninguém perto do fim.</li>';
    var rec = r.ativos.filter(function (a) { return VC.saldo(S, a.id).aReceber > 0; });
    $("#receber").innerHTML = rec.map(function (a) { return "<li><span>" + esc(a.nome) + "<small>" + esc(VC.pacote(a.pacote).nome) + " · <b>" + real(VC.saldo(S, a.id).aReceber) + "</b></small></span>" + '<button type="button" class="mini" data-cobrar="' + a.id + '">Lembrar</button></li>'; }).join("") || '<li class="vazio">Nada pendente.</li>';
    var m = melhoria(r);
    $("#melhoria").innerHTML = '<p class="melhoria__t">' + esc(m[0]) + '</p><p>' + esc(m[1]) + '</p><p class="melhoria__por">Por quê: ' + esc(m[2]) + "</p>";
  }
  // Melhoria sugerida do mês: sai dos números do próprio painel (é o que a Isa leva para o Acompanhamento).
  function melhoria(r) {
    var acab = r.ativos.filter(function (a) { var sd = VC.saldo(S, a.id); return sd.total > 1 && sd.restam + sd.marcadas <= 2; }).length;
    var livres = r.total - r.ocup, pct = r.total ? r.ocup / r.total : 0;
    if (r.faltas >= 1) return ["Lembrete na véspera para todo aluno", "Mandar o lembrete de amanhã para todos os alunos confirmados, não só para quem costuma esquecer.", r.faltas + (r.faltas === 1 ? " falta sem aviso" : " faltas sem aviso") + " nos últimos 30 dias, cada uma é 1 hora parada."];
    if (r.receber > 0 && r.receber >= r.recebido * 0.25) return ["Combinar a data da segunda parte", "Na confirmação da primeira aula do pacote, já dizer o dia da segunda parcela.", real(r.receber) + " a receber de pacotes em andamento."];
    if (acab >= 2) return ["Oferecer mais aulas antes do fim", "Mandar a oferta quando faltarem 2 aulas, e não depois do pacote acabar.", acab + " alunos estão perto do fim do pacote."];
    if (pct < 0.5) return ["Divulgar os horários livres", "Postar no status do WhatsApp os horários livres da semana, com o link de marcar.", livres + " horários livres nas próximas duas semanas."];
    return ["Manter o que está funcionando", "Agenda cheia e pagamentos em dia. Rever os preços dos pacotes no próximo trimestre.", "Ocupação de " + Math.round(pct * 100) + "% nas próximas duas semanas."];
  }
  function textoResumo() {
    var r = resumo(), m = melhoria(r);
    return ["Resumo " + V.marca + " · " + VC.diaCurto(VC.somaDias(r.ini, 1)) + " a " + VC.diaCurto(r.hoje), "",
      "Aulas dadas: " + r.dadas, "Faltas sem aviso: " + r.faltas, "Recebido: " + real(r.recebido), "A receber: " + real(r.receber),
      "Alunos ativos: " + r.ativos.length, "Próximas 2 semanas: " + r.ocup + " de " + r.total + " horários ocupados", "", "Melhoria sugerida: " + m[0], m[1], "Por quê: " + m[2]].join("\n");
  }

  // ---------- abas ----------
  var ABAS = ["hoje", "pedidos", "alunos", "mes"], abaAtual = "hoje";
  function desenhar() { desenharHoje(); desenharPedidos(); desenharRemarcacoes(); desenharAlunos(); desenharMes(); }
  function abrirAba(id, foco) {
    if (ABAS.indexOf(id) < 0) id = "hoje";
    abaAtual = id;
    $$(".p-abas button").forEach(function (b) { if (b.getAttribute("data-aba") === id) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    $$(".aba").forEach(function (s) { s.hidden = s.getAttribute("data-aba") !== id; });
    var u = new URL(location.href); u.searchParams.set("aba", id); history.replaceState(null, "", u);
    if (foco) { var h = $('.aba[data-aba="' + id + '"] h1'); if (h) h.focus({ preventScroll: true }); scrollTo(0, 0); }
  }

  function focaRegistro(id) { var l = $("#leg-" + id); if (l) { l.focus({ preventScroll: true }); l.closest(".linha").scrollIntoView({ block: "nearest" }); } }
  // grava o que foi treinado; aulas seguidas guardam na primeira hora do bloco
  function guardarRegistro(id) {
    var f = $('[data-registro="' + id + '"]'), au = achaAula(id); if (!f || !au) return null;
    var marc = $$('input[name="treino"]:checked', f).map(function (c) { return c.value; });
    var nota = $("#nota-" + id).value.replace(/\s+/g, " ").trim().slice(0, 200);
    if (!marc.length) { $("#reg-erro-" + id).textContent = "Marque pelo menos uma coisa que foi treinada, ou toque em Agora não."; var c0 = $('input[name="treino"]', f); if (c0) c0.focus(); return null; }
    guardaDesfazer();
    au.treino = marc; if (nota) au.nota = nota; else delete au.nota;
    registrando = null; salvar(); desenhar();
    aviso("Treino anotado. Já aparece no progresso de " + VC.primeiro(VC.aluno(S, au.aluno).nome) + ".", true);
    return au;
  }
  function achaAula(id) { return S.aulas.filter(function (a) { return a.id === id; })[0]; }
  // aulas seguidas: a resposta da Lu vale para todas as horas do mesmo pedido
  function juntas(aula) { return S.aulas.filter(function (a) { return a.junto === aula.id; }); }

  document.addEventListener("DOMContentLoaded", function () {
    S = VC.estado();
    desenhar();
    abrirAba(new URLSearchParams(location.search).get("aba") || "hoje");

    // quando o pedido é feito em outra aba, ele aparece aqui sozinho
    addEventListener("storage", function (e) { if (e.key === VC.K) { S = VC.estado(); desenhar(); aviso("Chegou um pedido novo."); } });
    // ao voltar para a aba, só redesenha se outra aba mudou os dados (redesenhar no foco
    // trocava o botão no meio do clique, e o primeiro toque dentro da demonstração se perdia)
    addEventListener("focus", function () {
      var novo = VC.estado();
      if (JSON.stringify(novo) !== JSON.stringify(S)) { S = novo; desenhar(); }
    });

    document.addEventListener("click", function (e) {
      var t = e.target.closest("button"); if (!t) return;
      var d = t.dataset;
      if (d.aba) { abrirAba(d.aba, true); return; }
      if (d.irAba) { abrirAba(d.irAba, true); return; }
      if (t.id === "desfazer" && desfazer) { S = JSON.parse(desfazer); desfazer = null; registrando = null; salvar(); desenhar(); $("#aviso").hidden = true; return; }
      if (t.id === "recomecar") { VC.zerar(); S = VC.estado(); aberto = null; desenhar(); aviso("Demonstração recomeçada."); return; }
      if (t.id === "copiar") {
        var txt = textoResumo();
        var ok = function () { aviso("Resumo copiado. É só colar onde quiser."); };
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(ok, function () { aviso("Não deu para copiar neste navegador."); });
        else { var ta = document.createElement("textarea"); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); ok(); } catch (x) { aviso("Não deu para copiar neste navegador."); } ta.remove(); }
        return;
      }
      if (d.conversa) { var a0 = VC.aluno(S, d.conversa); whats(a0, "Oi, " + VC.primeiro(a0.nome) + "! Aqui é a " + V.instrutora + "."); return; }
      if (d.dada || d.faltou) {
        guardaDesfazer();
        var au = achaAula(d.dada || d.faltou);
        [au].concat(juntas(au)).forEach(function (x) { x.status = d.dada ? "feita" : "faltou"; if (d.faltou) x.n = null; });
        registrando = d.dada ? au.id : null;
        salvar(); desenhar();
        if (registrando) focaRegistro(au.id);
        aviso(d.dada ? (segDe(au) > 1 ? "As " + segDe(au) + " aulas foram marcadas como dadas." : "Aula marcada como dada.") : (segDe(au) > 1 ? "Falta registrada nas " + segDe(au) + " aulas. Elas contam no pacote." : "Falta registrada. Ela conta no pacote."), true);
        return;
      }
      if (d.anotar) { registrando = d.anotar; desenharHoje(); focaRegistro(d.anotar); return; }
      if (d.pular) { registrando = null; desenharHoje(); var bp = $('[data-anotar="' + d.pular + '"]'); if (bp) bp.focus(); return; }
      if (d.salvarEnviar) { var ae = guardarRegistro(d.salvarEnviar); if (ae) whats(VC.aluno(S, ae.aluno), VC.msgResumoAula(S, ae)); return; }
      if (d.domina) {
        var ad = VC.aluno(S, d.domina), hab = d.hab, lista = (ad.domina = ad.domina || []), pos = lista.indexOf(hab);
        if (pos > -1) lista.splice(pos, 1); else lista.push(hab);
        salvar(); desenharAlunos();
        var bd = $('[data-domina="' + d.domina + '"][data-hab="' + hab.replace(/"/g, '\\"') + '"]'); if (bd) bd.focus({ preventScroll: true });
        aviso(pos > -1 ? hab + ": voltou para treinando." : hab + ": marcada como já domina.");
        return;
      }
      if (d.lembrete) {
        var al = achaAula(d.lembrete); al.lembrete = true; salvar();
        whats(VC.aluno(S, al.aluno), VC.msgLembrete(S, al)); desenharHoje();
        return;
      }
      if (d.confirmar) {
        guardaDesfazer();
        var ac = achaAula(d.confirmar), aa = VC.aluno(S, ac.aluno);
        ac.status = "confirmada"; if (aa.novo) aa.novo = false;
        juntas(ac).forEach(function (x) { x.status = "confirmada"; });
        salvar();
        whats(aa, VC.msgConfirmacao(S, ac));
        desenhar();
        aviso("Confirmada. A mensagem abriu no WhatsApp.", true);
        return;
      }
      if (d.recusar) { remarcando = d.recusar; fecharHorario = true; desenharPedidos(); var bt = $("[data-remarcar]"); if (bt) bt.focus(); return; }
      if (d.cancelarRemarca !== undefined) { remarcando = null; desenharPedidos(); return; }
      if (d.remarcar) {
        guardaDesfazer();
        var ar = achaAula(d.remarcar), alr = VC.aluno(S, ar.aluno);
        recusar(S, ar);
        (S.remarcacoes = S.remarcacoes || []).push({ aula: ar.id, aluno: ar.aluno, quando: VC.diaCurto(ar.dia) + faixa(ar), fechou: fecharHorario });
        whats(alr, VC.msgRemarcar(S, ar, linkRemarcar(ar)));
        remarcando = null; salvar(); desenhar();
        aviso(fecharHorario ? "Mensagem pronta. O horário ficou fechado na agenda." : "Mensagem pronta. O horário voltou a ficar livre.", true);
        return;
      }
      if (d.cobrar) { var ab = VC.aluno(S, d.cobrar); whats(ab, VC.msgCobranca(S, ab.id)); return; }
      if (d.filtro) { filtro = d.filtro; aberto = null; desenharAlunos(); return; }
      if (d.aluno) {
        aberto = aberto === d.aluno ? null : d.aluno; desenharAlunos();
        var b = $('[data-aluno="' + d.aluno + '"]'); if (b) b.focus({ preventScroll: true });
        return;
      }
      if (d.oferecer) {
        var ao = VC.aluno(S, d.oferecer), sd = VC.saldo(S, ao.id), p10 = VC.pacote("p5");
        whats(ao, "Oi, " + VC.primeiro(ao.nome) + "! " + (sd.restam + sd.marcadas ? "Faltam " + (sd.restam + sd.marcadas) + " aulas do seu pacote." : "Seu pacote terminou.") + " Se quiser continuar treinando, o pacote de 5 aulas sai por " + real(p10.preco[ao.carro]) + ". Quer que eu já deixe reservado?");
        return;
      }
      if (d.pagar) {
        var ap = VC.aluno(S, d.pagar), sp = VC.saldo(S, ap.id), inp = $("#pg-" + ap.id);
        var v = parseInt(String(inp.value).replace(/\D/g, ""), 10);
        if (!v || v > sp.aReceber) { $("#pg-erro-" + ap.id).textContent = !v ? "Diga o valor recebido." : "O valor passou do que falta (" + real(sp.aReceber) + ")."; inp.setAttribute("aria-invalid", "true"); inp.focus(); return; }
        guardaDesfazer();
        S.pagamentos.push({ aluno: ap.id, valor: v, dia: VC.hojeChave(), obs: "Pix" });
        salvar(); desenhar();
        aviso("Pagamento de " + real(v) + " registrado.", true);
        return;
      }
    });
    document.addEventListener("submit", function (e) {
      var f = e.target.closest("[data-registro]"); if (!f) return;
      e.preventDefault(); guardarRegistro(f.getAttribute("data-registro"));
    });
    document.addEventListener("change", function (e) {
      if (e.target.name === "treino") { var fe = e.target.closest("[data-registro]"); if (fe) $("#reg-erro-" + fe.getAttribute("data-registro")).textContent = ""; }
      if (e.target.id === "fechar-h") { fecharHorario = e.target.checked; var aula = achaAula(remarcando); if (aula) $(".remarcar__msg").textContent = msgPrevia(aula); }
    });
    $("#zap-fechar").addEventListener("click", function () { $("#zap").hidden = true; });
    document.addEventListener("input", function (e) {
      if (e.target.getAttribute("aria-invalid") === "true") { e.target.removeAttribute("aria-invalid"); var m = $("#" + e.target.id.replace("pg-", "pg-erro-")); if (m) m.textContent = ""; }
    });
  });
})();
