/* Agendamento do Studio Maré: vários serviços, horários que cabem, ficha, acompanhamento. */
(function () {
  var E = window.ESTUDIO, M = window.MARE;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var esc = M.esc;
  var K_RASCUNHO = "mare.rascunho", K_EU = "mare.eu", K_MEUS = "mare.meus";
  var ICON_CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_LUPA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.4 5 5.6.8-4 3.9 1 5.5-5-2.6-5 2.6 1-5.5-4-3.9 5.6-.8z" fill="currentColor"/></svg>';
  var ICON_X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';

  var st = { passo: 1, servicos: [], primeira: [], dia: null, hora: null, filtro: "todos", alcancado: 1, pedidoId: null, espera: false, esperaDia: null, esperaPeriodo: "qualquer" };
  var ajustes = M.ajustes();

  /* ---------- utilidades ---------- */
  function totais() { return M.totais(st.servicos, st.primeira); }
  function toast(t) {
    var el = $("#toast"); el.textContent = t; el.classList.add("on");
    clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.remove("on"); }, 3200);
  }
  function reduzido() { return matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function esperaTxt() { return (st.esperaDia ? M.diaCurto(st.esperaDia) : "qualquer dia") + ", " + M.periodoTxt(st.esperaPeriodo); }
  function quandoTxt() { if (st.espera) return "Lista de espera: " + esperaTxt(); return st.dia && st.hora != null ? M.diaCurto(st.dia) + " às " + M.hhmm(st.hora) : ""; }
  function salvarRascunho() {
    if (st.passo >= 5 || st.iniciando) return;
    if (!st.servicos.length) { M.tirar(K_RASCUNHO); return; }
    M.gravar(K_RASCUNHO, { passo: st.passo, servicos: st.servicos, primeira: st.primeira, dia: st.dia, hora: st.hora, salvo: Date.now() });
  }

  /* ---------- 1. serviços ---------- */
  function montarFiltros() {
    var itens = [{ id: "todos", nome: "Todos" }].concat(E.categorias);
    $("#filtros").innerHTML = itens.map(function (c) {
      return '<button type="button" data-filtro="' + c.id + '" aria-pressed="' + (st.filtro === c.id) + '">' + esc(c.nome) + "</button>";
    }).join("");
  }

  function montarServicos() {
    var cats = E.categorias.filter(function (c) { return st.filtro === "todos" || st.filtro === c.id; });
    $("#servicos").innerHTML = cats.map(function (c) {
      var lista = E.servicos.filter(function (s) { return s.cat === c.id; });
      return '<div class="grupo" role="group" aria-labelledby="g-' + c.id + '"><h2 id="g-' + c.id + '">' + esc(c.nome) + '</h2><div class="grupo__lista">' +
        lista.map(function (s) {
          return '<div class="serv" data-serv="' + s.id + '">' +
            '<label class="serv__esc"><input type="checkbox" value="' + s.id + '">' +
            '<span class="serv__nome">' + esc(s.nome) + "</span>" +
            '<span class="serv__desc">' + esc(s.desc) + "</span>" +
            '<span class="serv__meta"><span class="preco">' + M.real(s.preco) + '</span><span class="tempo">' + M.duracao(s.min) + "</span>" +
            (s.avaliacao ? '<span class="tag">' + ICON_LUPA + "Avaliação na 1ª vez</span>" : "") + "</span>" +
            '<span class="serv__check" aria-hidden="true">' + ICON_CHECK + "</span></label>" +
            '<div class="serv__extra" hidden></div></div>';
        }).join("") + "</div></div>";
    }).join("");
    st.servicos.forEach(atualizarCard);
  }

  function atualizarCard(id) {
    var card = $('[data-serv="' + id + '"]'); if (!card) return;
    var on = st.servicos.indexOf(id) > -1, s = M.servico(id), extra = $(".serv__extra", card), html = "";
    card.classList.toggle("on", on);
    $("input", card).checked = on;
    if (on && s.avaliacao) {
      html += '<label class="primeira"><input type="checkbox" data-primeira="' + id + '"' + (st.primeira.indexOf(id) > -1 ? " checked" : "") + '>' +
        "<span><b>É minha primeira vez.</b> A profissional faz uma avaliação de " + E.avaliacaoMin + " min antes, sem custo.</span></label>";
    }
    if (on && s.junto) {
      s.junto.filter(function (j) { return st.servicos.indexOf(j) === -1; }).slice(0, 1).forEach(function (j) {
        var o = M.servico(j);
        html += '<div class="sugere"><span>Dá para fazer junto: <b>' + esc(o.nome) + "</b> (+" + M.duracao(o.min) + ", " + M.real(o.preco) + ')</span><button type="button" data-junto="' + j + '">Adicionar</button></div>';
      });
    }
    extra.innerHTML = html; extra.hidden = !html;
  }

  function alternar(id, ligar) {
    var i = st.servicos.indexOf(id);
    if (ligar && i === -1) st.servicos.push(id);
    if (!ligar && i > -1) { st.servicos.splice(i, 1); st.primeira = st.primeira.filter(function (p) { return p !== id; }); }
    atualizarCard(id);
    // sugestões de outros cards podem mudar
    st.servicos.forEach(function (o) { if (o !== id) atualizarCard(o); });
    conferirHorario();
    depoisDeMudar();
  }

  // Se o tempo total mudou e o horário escolhido não cabe mais, solta o horário.
  function conferirHorario() {
    if (!st.dia || st.hora == null) return;
    var t = totais().min, ok = M.horarios(st.dia, t).some(function (h) { return h.m === st.hora && h.livre; });
    if (!ok) { st.hora = null; toast("Com esse tempo, o horário escolhido não cabe mais. Escolha outro."); }
  }

  /* ---------- 2. dia e horário ---------- */
  function diasDisponiveis() {
    var hoje = M.agora(); hoje.setHours(0, 0, 0, 0);
    var t = totais().min, lista = [];
    for (var i = 0; i <= E.diasParaFrente; i++) {
      var d = new Date(hoje); d.setDate(hoje.getDate() + i);
      if (E.diasAbertos.indexOf(d.getDay()) === -1) continue;
      var k = M.chave(d), hs = M.horarios(k, t), livres = hs.filter(function (h) { return h.livre; }).length;
      lista.push({ k: k, d: d, i: i, livres: livres, encerrado: !hs.length && i === 0 });
    }
    return lista;
  }

  function montarDias() {
    var t = totais();
    $("#sub-horario").textContent = "Só aparecem horários em que cabem " + M.duracao(t.min) + " de atendimento seguido" + (t.aval ? ", já contando a avaliação" : "") + ".";
    var dias = diasDisponiveis();
    if (!st.dia || !dias.some(function (x) { return x.k === st.dia && x.livres; })) {
      var primeiro = dias.filter(function (x) { return x.livres; })[0];
      if (st.dia && primeiro && st.hora != null) st.hora = null;
      st.dia = primeiro ? primeiro.k : null;
    }
    $("#dias").innerHTML = dias.map(function (x) {
      var rot = x.i === 0 ? "hoje" : x.i === 1 ? "amanhã" : M.DIAS[x.d.getDay()];
      var info = x.livres ? (x.livres === 1 ? "1 livre" : x.livres + " livres") : x.encerrado ? "encerrado" : "lotado";
      return '<label class="dia"><input type="radio" name="dia" value="' + x.k + '"' + (x.k === st.dia ? " checked" : "") + (x.livres ? "" : " disabled") +
        ' aria-label="' + M.diaLongo(x.k) + ", " + info + '"><span><small>' + rot + "</small><strong>" + x.d.getDate() + "</strong><small>" + M.MESES[x.d.getMonth()] + "</small><em>" + info + "</em></span></label>";
    }).join("");
    montarHoras();
  }

  function montarHoras() {
    if (!st.dia) { $("#horas").innerHTML = '<p class="vazio">Não tem um horário seguido para esse tempo nos próximos ' + E.diasParaFrente + " dias. Tire um serviço ou entre na lista de espera, logo abaixo.</p>"; montarLinhaTempo(); return; }
    var lista = M.horarios(st.dia, totais().min);
    var turnos = [["Manhã", 0, 720], ["Tarde", 720, 1020], ["Fim do dia", 1020, 1440]];
    $("#horas").innerHTML = turnos.map(function (tu) {
      var hs = lista.filter(function (h) { return h.m >= tu[1] && h.m < tu[2]; });
      if (!hs.length) return "";
      return '<div class="turno"><h2>' + tu[0] + '</h2><div class="turno__grade">' + hs.map(function (h) {
        return '<label class="hora"><input type="radio" name="hora" value="' + h.m + '"' + (h.m === st.hora ? " checked" : "") + (h.livre ? "" : " disabled") +
          ' aria-label="' + M.hhmm(h.m) + (h.livre ? "" : ", ocupado") + '"><span>' + M.hhmm(h.m) + "</span></label>";
      }).join("") + "</div></div>";
    }).join("") || '<p class="vazio">Esse dia não tem mais horário para esse tempo.</p>';
    montarLinhaTempo();
  }

  // Mostra a sequência do atendimento: avaliação, cada serviço e a hora em que termina.
  function montarLinhaTempo() {
    var box = $("#linha-tempo");
    if (!st.dia || st.hora == null) { box.innerHTML = ""; return; }
    var m = st.hora, t = totais(), html = "";
    if (t.aval) { html += '<li class="lt__aval"><time>' + M.hhmm(m) + '</time><i></i><span>Avaliação (1ª vez), ' + t.aval + " min</span></li>"; m += t.aval; }
    st.servicos.forEach(function (id) { var s = M.servico(id); html += "<li><time>" + M.hhmm(m) + "</time><i></i><span>" + esc(s.nome) + "</span></li>"; m += s.min; });
    html += '<li class="lt__fim"><time>' + M.hhmm(m) + "</time><i></i><span>Fim, por volta desse horário</span></li>";
    box.innerHTML = "<h2>" + M.diaLongo(st.dia).replace(/^./, function (c) { return c.toUpperCase(); }) + '</h2><ol class="lt">' + html + "</ol>";
  }

  /* ---------- lista de espera (o dia que a pessoa queria está cheio) ---------- */
  function montarEspera() {
    var abrir = $("#espera-abrir");
    abrir.hidden = st.espera; abrir.setAttribute("aria-expanded", String(st.espera));
    $("#espera-form").hidden = !st.espera;
    $(".dias").hidden = st.espera; $("#horas-box").hidden = st.espera; $("#linha-tempo").hidden = st.espera;
    if (!st.espera) return;
    var hoje = M.agora(); hoje.setHours(0, 0, 0, 0);
    var ops = ['<option value="">Qualquer dia</option>'];
    for (var i = 0; i <= E.diasParaFrente; i++) {
      var d = new Date(hoje); d.setDate(hoje.getDate() + i);
      if (E.diasAbertos.indexOf(d.getDay()) === -1) continue;
      var k = M.chave(d);
      ops.push('<option value="' + k + '"' + (k === st.esperaDia ? " selected" : "") + ">" + cap(M.diaLongo(k)) + "</option>");
    }
    $("#espera-dia").innerHTML = ops.join("");
    $("#espera-periodo").value = st.esperaPeriodo || "qualquer";
  }
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function lerEspera() { st.esperaDia = $("#espera-dia").value || null; st.esperaPeriodo = $("#espera-periodo").value || "qualquer"; atualizarResumo(); }

  /* ---------- 3. dados ---------- */
  var campos = {
    nome: function (v) { v = v.trim(); return v.length < 3 || v.indexOf(" ") === -1 ? "Escreva nome e sobrenome." : ""; },
    whats: function (v) { var d = v.replace(/\D/g, ""); return /^[1-9][1-9](9\d{8}|[2-5]\d{7})$/.test(d) ? "" : "Digite o número com DDD, ex.: (11) 91234-5678."; },
    email: function (v) { if (canal() !== "email") return ""; return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Digite um e-mail como nome@exemplo.com."; },
    cpf: function (v) {
      var d = v.replace(/\D/g, "");
      if (ajustes.cpf === "nao") return "";
      if (!d) return ajustes.cpf === "obrigatorio" ? "Digite seu CPF. O estúdio usa só para identificar você." : "";
      return M.cpfValido(d) ? "" : "Confira o CPF: algum número não bate.";
    }
  };
  var tocados = {}, focandoErro = false;
  function canal() { var r = $('input[name="canal"]:checked'); return r ? r.value : "whatsapp"; }
  function msgCampo(id, msg) {
    var el = $("#" + id), p = $("#" + id + "-msg");
    if (!("ajuda" in p.dataset)) p.dataset.ajuda = p.textContent;
    if (msg) { el.setAttribute("aria-invalid", "true"); p.textContent = msg; p.className = "erro"; }
    else { el.removeAttribute("aria-invalid"); p.textContent = p.dataset.ajuda; p.className = "ajuda"; }
  }
  function validar(id) { var msg = campos[id]($("#" + id).value); msgCampo(id, msg); return !msg; }

  function mascaraFone(v) {
    var d = v.replace(/\D/g, "").slice(0, 11);
    if (d.length <= 2) return d.length ? "(" + d : "";
    if (d.length <= 6) return "(" + d.slice(0, 2) + ") " + d.slice(2);
    if (d.length <= 10) return "(" + d.slice(0, 2) + ") " + d.slice(2, 6) + "-" + d.slice(6);
    return "(" + d.slice(0, 2) + ") " + d.slice(2, 7) + "-" + d.slice(7);
  }
  function mascaraCpf(v) {
    var d = v.replace(/\D/g, "").slice(0, 11);
    return d.replace(/^(\d{3})(\d)/, "$1.$2").replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3").replace(/\.(\d{3})(\d{1,2})$/, ".$1-$2");
  }

  function aplicarCpf() {
    var porZap = ajustes.fim === "whatsapp";
    $(".canal").hidden = porZap;
    if (porZap) { $('input[name="canal"][value="whatsapp"]').checked = true; $("#campo-email").hidden = true; }
    $("#campo-cpf").hidden = ajustes.cpf === "nao";
    $("#cpf-opc").textContent = ajustes.cpf === "obrigatorio" ? "" : "(opcional)";
  }
  function prepararCampos() {
    aplicarCpf();
    Object.keys(campos).forEach(function (id) {
      var el = $("#" + id);
      el.addEventListener("blur", function () { tocados[id] = true; validar(id); salvarDados(); });
      el.addEventListener("focus", function () { if (!focandoErro && el.getAttribute("aria-invalid")) msgCampo(id, ""); });
      el.addEventListener("input", function () {
        if (id === "whats") el.value = mascaraFone(el.value);
        if (id === "cpf") el.value = mascaraCpf(el.value);
        if (el.getAttribute("aria-invalid")) msgCampo(id, "");
      });
    });
    $$('input[name="canal"]').forEach(function (r) {
      r.addEventListener("change", function () {
        var email = canal() === "email";
        $("#campo-email").hidden = !email;
        if (!email) msgCampo("email", "");
      });
    });
    // dados lembrados neste aparelho (só se a pessoa pediu)
    var eu = M.ler(K_EU, null);
    if (eu) {
      $("#nome").value = eu.nome || ""; $("#whats").value = mascaraFone(eu.whats || ""); $("#email").value = eu.email || "";
      if (eu.canal === "email") { $('input[name="canal"][value="email"]').checked = true; $("#campo-email").hidden = false; }
      $("#lembrar").checked = true;
    }
  }
  function salvarDados() {
    if (!$("#lembrar").checked) return;
    M.gravar(K_EU, { nome: $("#nome").value.trim(), whats: $("#whats").value.replace(/\D/g, ""), email: $("#email").value.trim(), canal: canal() });
  }

  function dadosValidos() {
    var ids = ["nome", "whats", "cpf", "email"].filter(function (id) { return !$("#" + id).closest("[hidden]"); });
    var ruins = ids.filter(function (id) { tocados[id] = true; return !validar(id); });
    if (ruins.length) { var el = $("#" + ruins[0]); focandoErro = true; el.focus(); focandoErro = false; el.scrollIntoView({ block: "center", behavior: reduzido() ? "auto" : "smooth" }); }
    return !ruins.length;
  }

  /* ---------- 4. revisão ---------- */
  function montarFicha() {
    var t = totais(), d = dadosForm();
    $("#sub-revisao").textContent = st.espera
      ? "Ao enviar, seu nome entra na lista de espera do estúdio. Se abrir um horário, você recebe uma mensagem no WhatsApp."
      : ajustes.fim === "whatsapp"
      ? "Ao enviar, a ficha abre pronta no WhatsApp do estúdio. A confirmação também chega por lá."
      : "Ao enviar, o pedido chega no painel do estúdio e você recebe a confirmação por " + (d.canal === "email" ? "e-mail" : "WhatsApp") + ".";
    var lista = st.servicos.map(function (id) { var s = M.servico(id); return "<li><span>" + esc(s.nome) + " <small>· " + M.duracao(s.min) + "</small></span><span>" + M.real(s.preco) + "</span></li>"; }).join("");
    if (t.aval) lista += "<li><span>Avaliação na 1ª vez <small>· " + t.aval + " min</small></span><span>sem custo</span></li>";
    var quando = st.espera
      ? "<p><b>Lista de espera</b>: " + esc(st.esperaDia ? M.diaLongo(st.esperaDia) : "qualquer dia") + ", " + esc(M.periodoTxt(st.esperaPeriodo)) + ". Se abrir um horário, o estúdio te chama no WhatsApp.</p>"
      : "<p><b>" + cap(M.diaLongo(st.dia)) + "</b>, das " + M.hhmm(st.hora) + " às " + M.hhmm(st.hora + t.min) + " (" + M.duracao(t.min) + ")</p>";
    $("#ficha").innerHTML =
      '<div class="ficha__topo"><b>' + esc(E.completo) + "</b><span>Ficha de agendamento</span></div>" +
      '<div class="ficha__bloco"><h2>Serviços</h2><button class="btn btn--txt" type="button" data-ir="1">Alterar</button><ul>' + lista + "</ul></div>" +
      '<div class="ficha__bloco"><h2>Quando</h2><button class="btn btn--txt" type="button" data-ir="2">Alterar</button>' + quando + "</div>" +
      '<div class="ficha__bloco"><h2>Cliente</h2><button class="btn btn--txt" type="button" data-ir="3">Alterar</button><p>' + esc(d.nome) + "<br>" + esc(M.foneBonito(d.whats)) +
        (d.email && d.canal === "email" ? "<br>" + esc(d.email) : "") + (d.cpf ? "<br>CPF " + esc(M.cpfMascarado(d.cpf)) : "") +
        (d.obs ? '<br><span class="ajuda">Recado: ' + esc(d.obs) + "</span>" : "") + "</p></div>" +
      '<div class="ficha__total"><span>Total a pagar no estúdio</span><b>' + M.real(t.preco) + "</b></div>";
  }

  function prepararRemarcar(id) {
    var p = M.pedidos().filter(function (x) { return x.id === id && x.status === "recusado" && !x.remarcadoPara; })[0];
    if (!p) return;
    st.remarcando = p.id;
    if (!$("#nome").value) $("#nome").value = p.nome;
    if (!$("#whats").value) $("#whats").value = M.foneBonito(p.whats);
    toast("Remarcando o pedido " + M.codigo(p.id) + ": escolha outro horário.");
  }

  function dadosForm() {
    return {
      nome: $("#nome").value.trim().replace(/\s+/g, " "), whats: $("#whats").value.replace(/\D/g, ""), canal: canal(),
      email: canal() === "email" ? $("#email").value.trim() : "", cpf: ajustes.cpf === "nao" ? "" : $("#cpf").value.replace(/\D/g, ""),
      obs: $("#obs").value.trim()
    };
  }

  function textoWhats(p) {
    var t = M.totais(p.servicos, p.primeira), linhas = [
      "Olá! Quero agendar no " + E.completo + ".", "Pedido " + M.codigo(p.id), "",
      "Serviços: " + p.servicos.map(function (id) { var s = M.servico(id); return s.nome + " (" + M.duracao(s.min) + ")"; }).join(" + ")
    ];
    if (t.aval) linhas.push("Primeira vez: " + p.primeira.map(function (id) { return M.servico(id).nome; }).join(", ") + " (avaliação de " + t.aval + " min antes)");
    linhas.push("Dia: " + M.diaLongo(p.dia), "Horário: " + M.hhmm(p.ini) + " às " + M.hhmm(p.fim), "Total: " + M.real(t.preco), "", "Nome: " + p.nome, "WhatsApp: " + M.foneBonito(p.whats));
    if (p.obs) linhas.push("Recado: " + p.obs);
    return linhas.join("\n");
  }

  /* ---------- envio ---------- */
  function enviar(botao) {
    if (!$("#aceite").checked) {
      $("#aceite-msg").textContent = "Para enviar, marque que leu e aceita os Termos de Uso e a Política de Privacidade.";
      $("#aceite").focus(); return;
    }
    if (st.espera) { entrarNaEspera(); return; }
    var t = totais();
    var livre = M.horarios(st.dia, t.min).some(function (h) { return h.m === st.hora && h.livre; });
    if (!livre) { st.hora = null; irPara(2); toast("Alguém acabou de pegar esse horário. Escolha outro."); return; }
    botao.setAttribute("aria-busy", "true");
    var d = dadosForm();
    var p = {
      id: M.novoId(), criado: Date.now(), nome: d.nome, whats: d.whats, email: d.email, cpf: d.cpf, canal: d.canal,
      servicos: st.servicos.slice(), primeira: st.primeira.slice(), dia: st.dia, ini: st.hora, fim: st.hora + t.min,
      status: "pendente", origem: ajustes.fim, obs: d.obs
    };
    if (st.remarcando) p.remarcaDe = st.remarcando;
    var lista = M.pedidos();
    if (st.remarcando) lista.forEach(function (x) { if (x.id === st.remarcando) x.remarcadoPara = p.id; });
    st.remarcando = null;
    lista.push(p);
    if (!M.salvarPedidos(lista)) { botao.removeAttribute("aria-busy"); toast("Não deu para salvar neste navegador. Tente de novo."); return; }
    if ($("#lembrar").checked) salvarDados(); else M.tirar(K_EU);
    var meus = M.ler(K_MEUS, []); meus.push(p.id); M.gravar(K_MEUS, meus);
    M.tirar(K_RASCUNHO);
    if (ajustes.fim === "whatsapp") window.open("https://wa.me/?text=" + encodeURIComponent(textoWhats(p)), "_blank", "noopener");
    setTimeout(function () { botao.removeAttribute("aria-busy"); mostrarPedido(p.id); }, 450);
  }

  function nomesDe(ids) { return ids.map(function (id) { return M.servico(id).nome; }).join(" + "); }
  function textoEspera(e) {
    return ["Olá! Quero entrar na lista de espera do " + E.completo + ".", "",
      "Serviços: " + nomesDe(e.servicos), "Dia: " + (e.dia ? M.diaLongo(e.dia) : "qualquer dia"), "Período: " + M.periodoTxt(e.periodo), "",
      "Nome: " + e.nome, "WhatsApp: " + M.foneBonito(e.whats)].join("\n");
  }
  function entrarNaEspera() {
    var d = dadosForm();
    var e = { id: "E" + M.novoId().slice(1), criado: Date.now(), nome: d.nome, whats: d.whats, servicos: st.servicos.slice(), primeira: st.primeira.slice(),
      dia: st.esperaDia || null, periodo: st.esperaPeriodo || "qualquer", status: "esperando", obs: d.obs };
    var lista = M.espera(); lista.push(e);
    if (!M.salvarEspera(lista)) { toast("Não deu para salvar neste navegador. Tente de novo."); return; }
    if ($("#lembrar").checked) salvarDados(); else M.tirar(K_EU);
    M.tirar(K_RASCUNHO);
    if (ajustes.fim === "whatsapp") window.open("https://wa.me/?text=" + encodeURIComponent(textoEspera(e)), "_blank", "noopener");
    mostrarEspera(e);
  }
  function mostrarEspera(e) {
    st.passo = 5; st.pedidoId = null; st.espera = false;
    document.body.classList.add("fim-ativo");
    $$(".passo").forEach(function (s) { s.hidden = s.dataset.passo !== "5"; });
    $("#aviso-rascunho").hidden = true; $("#aviso-pedido").hidden = true;
    $("#t5").textContent = "Você está na lista de espera";
    $("#fim-sub").textContent = nomesDe(e.servicos) + " · " + (e.dia ? M.diaLongo(e.dia) : "qualquer dia") + ", " + M.periodoTxt(e.periodo) + ".";
    var ck = "<i>" + ICON_CHECK + "</i>";
    $("#status").innerHTML = '<li class="feito">' + ck + "<div><b>Seu nome está na lista</b><span>O estúdio vê a lista no painel, por ordem de chegada.</span></div></li>" +
      '<li class="agora"><i></i><div><b>Se abrir um horário</b><span>Você recebe uma mensagem no WhatsApp ' + esc(M.foneBonito(e.whats)) + " com os horários livres e o link para escolher.</span></div></li>";
    $("#fim-acoes").innerHTML = "";
    $(".fim__demo").hidden = false;
    $(".fim__demo p").innerHTML = document.documentElement.classList.contains("embutido")
      ? "<b>Agora é a vez da dona.</b> No painel ao lado, veja seu nome na lista de espera."
      : "<b>Teste o outro lado.</b> Abra o painel do estúdio: seu nome aparece na lista de espera, com o botão para avisar quando abrir um horário.";
    atualizarResumo();
    var h = $("#t5"); h.focus({ preventScroll: true }); window.scrollTo(0, 0);
  }

  /* ---------- 5. acompanhamento ---------- */
  function mostrarPedido(id) {
    st.pedidoId = id; st.passo = 5;
    document.body.classList.add("fim-ativo");
    $$(".passo").forEach(function (s) { s.hidden = s.dataset.passo !== "5"; });
    $("#aviso-rascunho").hidden = true; $("#aviso-pedido").hidden = true;
    montarFim();
    var h = $("#t5"); h.focus({ preventScroll: true }); window.scrollTo(0, 0);
  }

  function montarFim() {
    var p = M.pedidos().filter(function (x) { return x.id === st.pedidoId; })[0];
    if (!p) { st.pedidoId = null; $("#novo").click(); return; }
    var porWhats = p.origem === "whatsapp", via = p.canal === "email" ? "e-mail (" + p.email + ")" : "WhatsApp " + M.foneBonito(p.whats);
    var quando = M.diaLongo(p.dia) + ", das " + M.hhmm(p.ini) + " às " + M.hhmm(p.fim);
    $("#t5").textContent = p.status === "confirmado" ? "Horário confirmado" : p.status === "recusado" ? "Esse horário não deu" : porWhats ? "Ficha enviada pelo WhatsApp" : "Pedido enviado";
    $("#fim-sub").textContent = "Pedido " + M.codigo(p.id) + " · " + quando + ".";
    var ck = '<i>' + ICON_CHECK + "</i>";
    var passos = '<li class="feito">' + ck + "<div><b>Pedido recebido pelo estúdio</b><span>" + p.servicos.map(function (s) { return M.servico(s).nome; }).join(" + ") + "</span></div></li>";
    if (p.status === "pendente") {
      passos += '<li class="agora"><i></i><div><b>Aguardando a confirmação do estúdio</b><span>Seu horário fica reservado enquanto isso.</span></div></li>' +
        '<li><i></i><div><b>Confirmação no seu ' + esc(p.canal === "email" ? "e-mail" : "WhatsApp") + "</b><span>Chega assim que o estúdio confirmar.</span></div></li>";
    } else if (p.status === "confirmado") {
      passos += '<li class="feito">' + ck + "<div><b>Confirmado pelo estúdio</b><span>Te esperamos " + esc(quando) + ".</span></div></li>";
      if (p.avisado) passos += '<li class="feito">' + ck + "<div><b>Confirmação enviada</b><span>Por " + esc(p.avisado === "email" ? "e-mail (" + p.email + ")" : "WhatsApp " + M.foneBonito(p.whats)) + ".</span></div></li>";
    } else {
      passos += '<li class="feito">' + ck + "<div><b>O estúdio não conseguiu esse horário</b><span>" + (p.avisadoRemarcar === "whats" ? "Mandamos uma mensagem no seu WhatsApp com horários livres. " : "") + "Escolha outro horário, os serviços continuam selecionados.</span></div></li>";
      if (p.remarcadoPara) passos += '<li class="feito">' + ck + "<div><b>Você já remarcou</b><span>O novo pedido está com o estúdio.</span></div></li>";
    }
    $("#status").innerHTML = passos;
    var acoes = "";
    if (p.status === "confirmado") acoes += '<button class="btn btn--pri" type="button" id="ics"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM12 12v5M9.5 14.5h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>Salvar na minha agenda</button>';
    if (p.status === "recusado" && !p.remarcadoPara) acoes += '<button class="btn btn--pri" type="button" id="outro-horario">Escolher outro horário</button>';
    if (porWhats && p.status === "pendente") acoes += '<a class="btn btn--whats" href="https://wa.me/?text=' + encodeURIComponent(textoWhats(p)) + '" target="_blank" rel="noopener">Abrir o WhatsApp de novo</a>';
    $("#fim-acoes").innerHTML = acoes;
    $(".fim__demo").hidden = p.status !== "pendente";
    $(".fim__demo p").innerHTML = document.documentElement.classList.contains("embutido")
      ? "<b>Agora é a vez da dona.</b> Confirme este pedido no painel ao lado e veja o status mudar aqui."
      : "<b>Teste o outro lado.</b> Abra o painel do estúdio, confirme este pedido e volte aqui: o status muda sozinho.";
  }

  function baixarIcs() {
    var p = M.pedidos().filter(function (x) { return x.id === st.pedidoId; })[0]; if (!p) return;
    var d = M.deChave(p.dia);
    // Brasília não tem horário de verão: UTC = horário local + 3h
    var utc = function (m) { var x = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 0, m + 180)); return x.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""); };
    var nomes = p.servicos.map(function (s) { return M.servico(s).nome; }).join(" + ");
    var ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Studio Mare demo//PT-BR", "BEGIN:VEVENT", "UID:" + p.id + "@studio-mare.demo",
      "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""), "DTSTART:" + utc(p.ini), "DTEND:" + utc(p.fim),
      "SUMMARY:" + E.nome + ": " + nomes, "LOCATION:" + E.bairro.replace(/,/g, "\\,"), "DESCRIPTION:Pedido " + M.codigo(p.id), "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    var url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    var a = document.createElement("a"); a.href = url; a.download = "studio-mare-" + p.dia + ".ics";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }

  /* ---------- navegação ---------- */
  var ROTULOS = { 1: "Escolher horário", 2: "Preencher meus dados", 3: "Revisar pedido" };

  function irPara(n, semFoco) {
    st.passo = n; st.alcancado = Math.max(st.alcancado, n);
    document.body.classList.remove("fim-ativo");
    $$(".passo").forEach(function (s) { s.hidden = +s.dataset.passo !== n; });
    $$("#trilha li").forEach(function (li) {
      var k = +li.dataset.ir;
      li.className = k === n ? "atual" : k < n ? "feito" : "";
      var b = $("button", li);
      if (k === n) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
      b.disabled = k >= n;
    });
    if (n === 2) { montarDias(); montarEspera(); }
    if (n === 4) montarFicha();
    $("#seguir-msg").textContent = "";
    $("#aviso-rascunho").hidden = true;
    atualizarResumo(); salvarRascunho();
    if (!semFoco) { var h = $("#t" + n); if (h) h.focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: reduzido() ? "auto" : "smooth" }); }
  }

  function seguir() {
    var msg = $("#seguir-msg"); msg.textContent = "";
    if (st.passo === 1) { if (!st.servicos.length) { msg.textContent = "Escolha pelo menos um serviço."; return; } irPara(2); }
    else if (st.passo === 2) { if (st.hora == null && !st.espera) { msg.textContent = "Escolha um horário para continuar."; var h = $(".hora input:not(:disabled)"); if (h) h.focus(); return; } irPara(3); }
    else if (st.passo === 3) { if (dadosValidos()) irPara(4); }
    else if (st.passo === 4) enviar($("#seguir"));
  }

  function atualizarResumo() {
    var t = totais();
    $("#resumo-lista").innerHTML = st.servicos.map(function (id) {
      var s = M.servico(id);
      return "<li><span>" + esc(s.nome) + "<small>" + M.duracao(s.min) + "</small></span><span>" + M.real(s.preco) + '</span><button class="x" type="button" data-tirar="' + id + '" aria-label="Tirar ' + esc(s.nome) + '">' + ICON_X + "</button></li>";
    }).join("") + (t.aval ? "<li><span>Avaliação (1ª vez)<small>" + t.aval + " min</small></span><span>sem custo</span><span></span></li>" : "");
    $("#resumo-vazio").hidden = !!st.servicos.length;
    $("#resumo-dur").textContent = M.duracao(t.min);
    $("#resumo-valor").textContent = M.real(t.preco);
    $("#resumo-quando-l").hidden = !quandoTxt();
    $("#resumo-quando").textContent = quandoTxt();
    var n = st.servicos.length;
    $("#barra-info").innerHTML = n ? (n === 1 ? "1 serviço" : n + " serviços") + " · " + M.duracao(t.min) + " · " + M.real(t.preco) + (quandoTxt() ? "<small>" + quandoTxt() + "</small>" : "") : "Escolha um serviço";
    $("#seguir").textContent = st.passo === 4 && st.espera ? "Entrar na lista de espera" : st.passo === 4 ? (ajustes.fim === "whatsapp" ? "Enviar pelo WhatsApp" : "Enviar pedido") : ROTULOS[st.passo] || "Continuar";
    $("#seguir").className = "btn barra__btn " + (st.passo === 4 && ajustes.fim === "whatsapp" ? "btn--whats" : "btn--pri");
  }

  function depoisDeMudar() { if (st.passo === 2) montarHoras(); atualizarResumo(); salvarRascunho(); }

  /* ---------- rascunho e pedidos anteriores ---------- */
  function oferecerRascunho() {
    var r = M.ler(K_RASCUNHO, null);
    if (!r || !r.servicos || !r.servicos.length || Date.now() - r.salvo > 48 * 3600e3) { M.tirar(K_RASCUNHO); return; }
    r.servicos = r.servicos.filter(M.servico);
    if (!r.servicos.length) return;
    var nomes = r.servicos.map(function (id) { return M.servico(id).nome; }).join(" + ");
    var onde = { 1: "na escolha dos serviços", 2: "na escolha do horário", 3: "nos seus dados", 4: "na revisão" }[r.passo] || "";
    $("#rascunho-txt").textContent = nomes + (r.dia && r.hora != null ? " · " + M.diaCurto(r.dia) + " às " + M.hhmm(r.hora) : "") + ". Você parou " + onde + ".";
    $("#aviso-rascunho").hidden = false;
    $("#retomar").onclick = function () {
      st.servicos = r.servicos; st.primeira = (r.primeira || []).filter(function (id) { return r.servicos.indexOf(id) > -1; });
      st.dia = r.dia; st.hora = r.hora;
      montarServicos();
      var alvo = Math.min(r.passo || 1, 3);
      if (st.hora != null) {
        var livre = M.horarios(st.dia, totais().min).some(function (h) { return h.m === st.hora && h.livre; });
        if (!livre) { st.hora = null; alvo = Math.min(alvo, 2); toast("Aquele horário foi ocupado. Escolha outro."); }
      } else alvo = Math.min(alvo, st.dia ? 2 : alvo);
      if (alvo > 2 && st.hora == null) alvo = 2;
      irPara(alvo);
    };
    $("#descartar").onclick = function () { M.tirar(K_RASCUNHO); $("#aviso-rascunho").hidden = true; $("#t1").focus(); };
  }

  function lembrarPedido() {
    var meus = M.ler(K_MEUS, []), hoje = M.chave(M.agora());
    var p = M.pedidos().filter(function (x) { return meus.indexOf(x.id) > -1 && x.dia >= hoje && x.status !== "recusado"; }).pop();
    if (!p) return;
    var a = $("#aviso-pedido");
    a.innerHTML = "<span><b>Seu pedido " + M.codigo(p.id) + "</b> · " + M.diaCurto(p.dia) + " às " + M.hhmm(p.ini) + '</span><span class="selo selo--' + p.status + '">' + (p.status === "confirmado" ? "Confirmado" : "Aguardando o estúdio") + "</span>";
    a.hidden = false;
    a.onclick = function (e) { e.preventDefault(); mostrarPedido(p.id); };
  }

  /* ---------- início ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    M.prepararDemo();
    montarFiltros(); montarServicos(); prepararCampos();
    st.iniciando = true; irPara(1, true); st.iniciando = false;
    // Veio do site com serviços escolhidos (agendar.html?s=limpeza,sobrancelha): já abre nos horários.
    var pre = [];
    try { pre = (new URLSearchParams(location.search).get("s") || "").split(",").filter(function (id, i, l) { return M.servico(id) && l.indexOf(id) === i; }); } catch (e) { pre = []; }
    // Veio do link de remarcar (&r=pedido): guarda de qual pedido é e já preenche nome e WhatsApp.
    var rem = null;
    try { rem = new URLSearchParams(location.search).get("r"); } catch (e) { rem = null; }
    if (rem) prepararRemarcar(rem);
    if (pre.length) { st.servicos = pre; montarServicos(); irPara(2, true); lembrarPedido(); }
    else { oferecerRascunho(); lembrarPedido(); }
    // Simulação do estudo de caso, último passo (agendar.html?ver=ultimo): abre o status do pedido mais recente.
    var ver = null;
    try { ver = new URLSearchParams(location.search).get("ver"); } catch (e) { ver = null; }
    if (ver === "ultimo") {
      var meusIds = M.ler(K_MEUS, []);
      var ult = M.pedidos().filter(function (x) { return meusIds.indexOf(x.id) > -1; }).pop();
      if (ult) mostrarPedido(ult.id);
      else toast("Ainda não tem pedido. Volte ao passo 3 para enviar um.");
    }

    $("#filtros").addEventListener("click", function (e) {
      var b = e.target.closest("[data-filtro]"); if (!b) return;
      st.filtro = b.dataset.filtro; montarFiltros(); montarServicos();
      $('[data-filtro="' + st.filtro + '"]').focus();
    });
    $("#servicos").addEventListener("change", function (e) {
      var el = e.target;
      if (el.dataset.primeira) {
        var id = el.dataset.primeira;
        st.primeira = st.primeira.filter(function (x) { return x !== id; });
        if (el.checked) st.primeira.push(id);
        conferirHorario(); depoisDeMudar(); return;
      }
      if (el.type === "checkbox" && el.closest(".serv__esc")) alternar(el.value, el.checked);
    });
    $("#servicos").addEventListener("click", function (e) {
      var b = e.target.closest("[data-junto]"); if (!b) return;
      var id = b.dataset.junto;
      if (st.filtro !== "todos" && M.servico(id).cat !== st.filtro) { st.filtro = "todos"; montarFiltros(); montarServicos(); }
      alternar(id, true); toast(M.servico(id).nome + " adicionado.");
    });
    $("#resumo-lista").addEventListener("click", function (e) {
      var b = e.target.closest("[data-tirar]"); if (!b) return;
      alternar(b.dataset.tirar, false);
      if (!st.servicos.length && st.passo > 1) irPara(1);
      else if (st.passo === 4) montarFicha();
    });
    $("#dias").addEventListener("change", function (e) { st.dia = e.target.value; st.hora = null; montarHoras(); atualizarResumo(); salvarRascunho(); });
    $("#horas").addEventListener("change", function (e) { st.hora = +e.target.value; $("#seguir-msg").textContent = ""; montarLinhaTempo(); atualizarResumo(); salvarRascunho(); });
    $("#espera-abrir").addEventListener("click", function () {
      st.espera = true; st.hora = null; st.esperaDia = null; st.esperaPeriodo = "qualquer";
      montarEspera(); atualizarResumo(); salvarRascunho(); $("#espera-dia").focus();
    });
    $("#espera-sair").addEventListener("click", function () {
      st.espera = false; montarEspera(); montarDias(); atualizarResumo(); $("#espera-abrir").focus();
    });
    $("#espera-dia").addEventListener("change", lerEspera);
    $("#espera-periodo").addEventListener("change", lerEspera);
    $("#trilha").addEventListener("click", function (e) { var li = e.target.closest("li"); if (li && +li.dataset.ir < st.passo && st.passo < 5) irPara(+li.dataset.ir); });
    $("#ficha").addEventListener("click", function (e) { var b = e.target.closest("[data-ir]"); if (b) irPara(+b.dataset.ir); });
    $("#form-dados").addEventListener("submit", function (e) { e.preventDefault(); seguir(); });
    $("#seguir").addEventListener("click", seguir);
    $("#aceite").addEventListener("change", function () { if (this.checked) $("#aceite-msg").textContent = ""; });
    $("#lembrar").addEventListener("change", function () { if (this.checked) salvarDados(); else M.tirar(K_EU); });
    $("#fim-acoes").addEventListener("click", function (e) {
      if (e.target.closest("#ics")) baixarIcs();
      if (e.target.closest("#outro-horario")) {
        var p = M.pedidos().filter(function (x) { return x.id === st.pedidoId; })[0];
        if (p) { st.servicos = p.servicos.slice(); st.primeira = p.primeira.slice(); st.dia = p.dia; st.hora = null; prepararRemarcar(p.id); montarServicos(); irPara(2); }
      }
    });
    $("#novo").addEventListener("click", function () {
      st.servicos = []; st.primeira = []; st.dia = null; st.hora = null; st.pedidoId = null; st.alcancado = 1; st.espera = false; st.esperaDia = null; st.esperaPeriodo = "qualquer";
      $("#aceite").checked = false; $("#obs").value = ""; $("#cpf").value = "";
      montarServicos(); irPara(1); lembrarPedido();
    });

    // O painel (em outra aba) confirmou ou mudou algo: atualiza sozinho.
    window.addEventListener("storage", function (e) {
      if (e.key === M.K.ajustes) { ajustes = M.ajustes(); aplicarCpf(); atualizarResumo(); if (st.passo === 4) montarFicha(); }
      if (e.key !== M.K.pedidos) return;
      if (st.passo === 5 && st.pedidoId) {
        var antes = $("#t5").textContent; montarFim();
        if ($("#t5").textContent !== antes) toast($("#t5").textContent + ".");
      } else if (st.passo === 2) montarDias();
    });
  });
})();
