/* Diagnóstico grátis: uma pergunta por vez, plano sugerido no fim e resumo aberto no WhatsApp da Isa.
   Nada é guardado no site: as respostas só vão no texto da mensagem. */
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;

  var CASOS = { "estudio-estetica": "Studio Maré (Agenda completa)", "barbearia": "Barbearia Ponto Sete (Site)", "esmalteria": "Ateliê Nácar (WhatsApp organizado)", "confeitaria": "Doce Vela (Formulário)", "banho-e-tosa": "Rabo Abanando (Site + formulário)", "instrutor": "Volante Calmo (Completo)", "oficina": "Oficina Torque Certo (Painel de gestão)" };
  var qc = new URLSearchParams(location.search).get("caso"), caso = Object.prototype.hasOwnProperty.call(CASOS, qc) ? CASOS[qc] : "";

  var PLANOS = {
    whats: { n: 1, nome: "WhatsApp organizado", preco: "A partir de R$\u00a0390 (Acompanhamento opcional: R$\u00a079/mês)", caso: ["../casos/esmalteria/", "Ver o exemplo do Ateliê Nácar"] },
    form: { n: 2, nome: "Formulário", preco: "A partir de R$\u00a0990 + R$\u00a0119/mês", caso: ["../casos/confeitaria/", "Ver o exemplo da Doce Vela"] },
    site: { n: 3, nome: "Site", preco: "A partir de R$\u00a02.490 + R$\u00a0149/mês", caso: ["../casos/barbearia/", "Ver o exemplo da Barbearia Ponto Sete"] },
    siteform: { n: 4, nome: "Site + formulário", preco: "A partir de R$\u00a02.990 + R$\u00a0179/mês", caso: ["../casos/banho-e-tosa/", "Ver o exemplo do Rabo Abanando"] },
    agenda: { n: 5, nome: "Agenda completa", preco: "A partir de R$\u00a03.990 + R$\u00a0279/mês", caso: ["../casos/estudio-estetica/", "Ver o exemplo do Studio Maré"] },
    completo: { n: 6, nome: "Completo", preco: "A partir de R$\u00a05.490 + R$\u00a0369/mês", caso: ["../casos/instrutor/", "Ver o exemplo do Volante Calmo"] },
    gestao: { n: 0, nome: "Painel de gestão", preco: "Em breve: o valor sai do diagnóstico", caso: null }
  };
  /* um degrau abaixo: para quem quer começar menor e subir depois */
  var DEGRAU = { completo: "agenda", agenda: "form", siteform: "site", site: "whats", form: "whats"
  };
  var TOTAL = 6, FIM = 7;
  var form = $("#form-diag"), etapa = 1;

  function marcados(nome) { return $$('input[name="' + nome + '"]:checked').map(function (i) { return i.value; }); }
  function um(nome) { return marcados(nome)[0] || ""; }
  function tem(lista, v) { return lista.indexOf(v) > -1; }

  function respostas() {
    var tipo = um("tipo");
    if (tipo === "Outro") tipo = $("#d-tipo-outro").value.trim() || "outro";
    var dorEls = $$('input[name="dor"]:checked');
    return {
      nome: $("#d-nome").value.trim().replace(/\s+/g, " "), negocio: $("#d-negocio").value.trim(), tipo: tipo,
      modo: um("modo"), como: marcados("como"), tem: marcados("tem"),
      dores: dorEls.map(function (i) { return i.value === "Outro" ? ($("#d-dor-outro").value.trim() || "outra coisa") : i.value; }),
      grupos: dorEls.map(function (i) { return i.getAttribute("data-plano") || ""; }),
      volume: um("volume"), equipe: um("equipe"), hora: um("hora")
    };
  }

  /* regra simples e às claras: a dor e o jeito de vender apontam o degrau da escada */
  function sugerir(r) {
    var g = r.grupos, semSite = !tem(r.tem, "Site");
    var horaMarcada = r.modo === "hora marcada" || r.modo === "um pouco de cada";
    var querSite = tem(g, "site") && semSite;
    var querAgenda = horaMarcada && (tem(g, "agenda") || (tem(g, "form") && r.volume && r.volume !== "até 20"));
    var querForm = tem(g, "form") || (tem(g, "agenda") && !horaMarcada);
    var motivos = [], id;
    if (querAgenda) motivos.push(r.modo === "hora marcada" ? "você trabalha com hora marcada" : "parte do seu trabalho é com hora marcada");
    if (tem(g, "agenda")) motivos.push("a agenda hoje depende de você");
    if (tem(g, "form")) motivos.push("muita conversa repetida no WhatsApp");
    if (querSite) motivos.push("pouca gente te encontra na internet");
    if (querAgenda && querSite) id = "completo";
    else if (querAgenda) id = "agenda";
    else if (querSite && querForm) id = "siteform";
    else if (querSite) id = "site";
    else if (querForm) id = (r.volume === "até 20" && !tem(r.tem, "WhatsApp Business")) ? "whats" : "form";
    else if (tem(g, "gestao")) id = "gestao";
    else { id = tem(r.tem, "WhatsApp Business") ? "form" : "whats"; motivos.push("organizar o WhatsApp já tira bastante coisa da sua mão"); }
    if (id === "whats" && tem(g, "form")) motivos.push("com o WhatsApp Business organizado, as respostas prontas já resolvem boa parte");
    var extra = tem(g, "gestao") && id !== "gestao" ? "Como você quer saber quanto entra no mês, também vale olhar o Painel de gestão." : "";
    return { id: id, p: PLANOS[id], motivos: motivos, extra: extra };
  }

  function texto(r) {
    var f = function (v) { return v && v.length ? v : "…"; };
    var s = sugerir(r);
    var negocio = r.negocio ? r.negocio + (r.tipo ? " (" + r.tipo + ")" : "") : f(r.tipo);
    var l = [
      "Oi, Isa! Quero o diagnóstico grátis do meu atendimento.", "",
      "Nome: " + f(r.nome),
      "Negócio: " + negocio,
      "Como vendo: " + f(r.modo),
      "Clientes chegam por: " + (r.como.length ? r.como.join(", ") : "…"),
      "Já tenho: " + (r.tem.length ? r.tem.join(", ") : "…"),
      "O que mais atrapalha: " + (r.dores.length ? r.dores.join("; ") : "…"),
      "Por semana: " + f(r.volume) + " · Quem atende: " + f(r.equipe),
      "Melhor horário para me chamar: " + f(r.hora),
      "", "Plano que o site sugeriu: " + s.p.nome
    ];
    if (caso) l.push("Vi o caso: " + caso);
    return l.join("\n");
  }

  function mostrarSugestao() {
    var r = respostas(), s = sugerir(r);
    $("#sug-plano").textContent = (s.p.n ? "Plano " + s.p.n + " · " : "") + s.p.nome;
    $("#sug-preco").textContent = s.p.preco;
    var m = s.motivos.slice(0, 3);
    $("#sug-porque").textContent = (m.length ? "Porque " + (m.length > 1 ? m.slice(0, -1).join(", ") + " e " + m[m.length - 1] : m[0]) + ". " : "") + s.extra;
    var a = $("#sug-caso");
    var d = $("#sug-degrau"), menor = PLANOS[DEGRAU[s.id]];
    if (menor) {
      d.textContent = "";
      var b = document.createElement("b");
      b.textContent = "Plano " + menor.n + " · " + menor.nome;
      d.append("Quer começar menor? Dá para começar pelo ", b, " (" + menor.preco.split(" (")[0].replace(/^A partir de/, "a partir de") + ") e subir depois.");
      d.hidden = false;
    } else d.hidden = true;
    if (s.p.caso) { a.href = s.p.caso[0]; a.textContent = s.p.caso[1] + " →"; a.hidden = false; } else a.hidden = true;
  }
  function previa() { $("#previa-txt").textContent = texto(respostas()); }

  function erro(id, msg) {
    var p = $("#" + id + "-msg");
    if (p) p.textContent = msg || "";
    var alvo = $("#" + id);
    if (alvo && alvo.tagName === "INPUT") { if (msg) alvo.setAttribute("aria-invalid", "true"); else alvo.removeAttribute("aria-invalid"); }
    return !msg;
  }

  var REGRAS = {
    1: function (r) { return erro("q-tipo", !um("tipo") ? "Escolha uma opção. Se nenhuma servir, toque em Outro." : ""); },
    2: function (r) { return erro("q-modo", !r.modo ? "Escolha a que mais parece com o seu dia a dia." : ""); },
    3: function (r) { return erro("q-como", !r.como.length ? "Marque pelo menos uma opção." : ""); },
    4: function (r) { return erro("q-tem", !r.tem.length ? "Marque o que você já tem, ou \"Nada disso ainda\"." : ""); },
    5: function (r) { return erro("q-dor", !r.dores.length ? "Escolha pelo menos uma." : ""); },
    6: function (r) { return erro("q-volume", !r.volume || !r.equipe ? "Escolha uma faixa e quem atende. Pode ser um chute." : ""); }
  };

  var AVISO = { 1: "Escolha uma opção para seguir.", 2: "Escolha uma opção para seguir.", 3: "Marque pelo menos uma opção para seguir.", 4: "Marque pelo menos uma opção para seguir.", 5: "Escolha pelo menos uma para seguir.", 6: "Escolha uma opção em cada linha para seguir." };
  function valido(n, r) {
    if (n === 1) return !!um("tipo");
    if (n === 2) return !!r.modo;
    if (n === 3) return r.como.length > 0;
    if (n === 4) return r.tem.length > 0;
    if (n === 5) return r.dores.length > 0;
    if (n === 6) return !!r.volume && !!r.equipe;
    return true;
  }
  function anima(el, cls) { if (!el || calmo) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
  function estado() {
    var b = $("#seguir"), off = etapa < FIM && !valido(etapa, respostas()), antes = b.classList.contains("off");
    b.classList.toggle("off", off);
    if (antes && !off) { anima(b, "vivo"); $("#aviso").textContent = ""; }
  }
  var tc = null;
  function contar(n) {
    var el = $("#contador"), de = parseInt((el.textContent.match(/\d+/) || [n])[0], 10);
    clearInterval(tc);
    if (n > TOTAL) { el.textContent = "Quase lá: seu plano sugerido"; return; }
    if (calmo || de === n || !/Pergunta/.test(el.textContent)) { el.textContent = "Pergunta " + n + " de " + TOTAL; return; }
    var k = de; tc = setInterval(function () { k += n > k ? 1 : -1; el.textContent = "Pergunta " + k + " de " + TOTAL; if (k === n) clearInterval(tc); }, 90);
  }

  function irPara(n, volta) {
    var mudou = n !== etapa;
    etapa = n;
    $("#aviso").textContent = "";
    $$(".etapa").forEach(function (el) {
      var atual = +el.getAttribute("data-etapa") === n;
      el.classList.toggle("atual", atual);
      el.classList.toggle("volta", atual && !!volta);
    });
    $("#barra").style.width = Math.round(((n - 1) / TOTAL) * 100) + "%";
    contar(n);
    form.classList.toggle("no-fim", n === FIM);
    if (mudou) anima($(".assist__barra"), "brilho");
    estado();
    $("#voltar").hidden = n === 1;
    $("#seguir").hidden = n === FIM;
    if (n === FIM) { mostrarSugestao(); previa(); }
    var alvo = document.querySelector('.etapa[data-etapa="' + n + '"] legend, .etapa[data-etapa="' + n + '"] h3');
    if (alvo) alvo.focus({ preventScroll: true });
    var topo = form.getBoundingClientRect().top;
    if (topo < 0 || topo > innerHeight * .4) form.scrollIntoView({ block: "start", behavior: calmo ? "auto" : "smooth" });
  }

  function seguir() {
    if (!REGRAS[etapa](respostas())) {
      $("#aviso").textContent = AVISO[etapa] || "";
      anima($("#seguir"), "treme");
      var e = document.querySelector('.etapa[data-etapa="' + etapa + '"] input'); if (e) e.focus();
      return;
    }
    irPara(etapa + 1);
  }

  function limitarDores() {
    var n = marcados("dor").length;
    $$('input[name="dor"]').forEach(function (i) { i.disabled = !i.checked && n >= 3; });
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (caso) { $("#origem").textContent = "Você veio do caso " + caso.replace(/ \(.*/, "") + ". Vou levar isso em conta."; $("#origem").hidden = false; }
    irPara(1);
    window.scrollTo(0, 0);

    $("#seguir").addEventListener("click", seguir);
    $("#voltar").addEventListener("click", function () { irPara(Math.max(1, etapa - 1), true); });

    form.addEventListener("change", function (e) {
      var t = e.target, fs = t.closest(".etapa");
      if (t.name === "tipo") { var outro = t.value === "Outro"; $("#tipo-outro").hidden = !outro; if (outro) $("#d-tipo-outro").focus(); }
      if (t.name === "dor") { limitarDores(); var o = $('input[name="dor"][value="Outro"]').checked; $("#dor-outro").hidden = !o; if (o && t.value === "Outro") $("#d-dor-outro").focus(); }
      if (t.name === "tem") {
        if (t.hasAttribute("data-sozinho") && t.checked) $$('input[name="tem"]').forEach(function (i) { if (i !== t) i.checked = false; });
        else if (t.checked) $$('input[name="tem"][data-sozinho]').forEach(function (i) { i.checked = false; });
      }
      if (fs && fs.id) erro(fs.id, "");
      if (t.name === "hora") erro("q-hora", "");
      if (t.id === "d-aceite" && t.checked) erro("d-aceite", "");
      // escolha única avança sozinha (menos o "Outro", que pede texto)
      if ((t.name === "tipo" && t.value !== "Outro") || t.name === "modo") setTimeout(function () { if (etapa === +fs.getAttribute("data-etapa")) irPara(etapa + 1); }, calmo ? 0 : 280);
      if (etapa === FIM) previa();
      estado();
    });
    form.addEventListener("input", function () { if (etapa === FIM) previa(); });
    form.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && etapa < FIM && e.target.tagName === "INPUT") { e.preventDefault(); seguir(); }
    });

    var nome = $("#d-nome");
    nome.addEventListener("blur", function () { if (this.value.trim().length === 1) erro("d-nome", "Escreva seu nome."); });
    nome.addEventListener("input", function () { if (this.getAttribute("aria-invalid")) erro("d-nome", ""); });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (etapa < FIM) { seguir(); return; }
      var r = respostas(), falhas = [];
      if (r.nome.length < 2) falhas.push(["d-nome", "Escreva seu nome."]);
      if (!r.hora) falhas.push(["q-hora", "Escolha um horário."]);
      if (!$("#d-aceite").checked) falhas.push(["d-aceite", "Para enviar, marque que leu o aviso de privacidade."]);
      falhas.forEach(function (f) { erro(f[0], f[1]); anima($("#" + f[0]), "treme"); });
      if (falhas.length) {
        var el = $("#" + falhas[0][0]); var foco = el.tagName === "FIELDSET" ? el.querySelector("input") : el;
        foco.focus({ preventScroll: true }); el.scrollIntoView({ block: "center", behavior: calmo ? "auto" : "smooth" });
        return;
      }
      var c = window.CONTATO || {}, numero = String(c.whatsapp || "").replace(/\D/g, "");
      if (numero.length === 10 || numero.length === 11) numero = "55" + numero;
      var link = "https://wa.me/" + (/^55\d{10,11}$/.test(numero) ? numero : "") + "?text=" + encodeURIComponent(texto(r));
      window.open(link, "_blank", "noopener");
      var st = $("#d-status");
      st.textContent = "Abri o WhatsApp com tudo preenchido. É só tocar em enviar, e eu respondo pessoalmente em até 1 dia útil. Não abriu? ";
      var a = document.createElement("a"); a.href = link; a.target = "_blank"; a.rel = "noopener"; a.textContent = "Abrir de novo";
      st.appendChild(a);
    });
  });
})();
