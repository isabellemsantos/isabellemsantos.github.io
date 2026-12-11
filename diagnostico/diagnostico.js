/* Diagnóstico grátis: monta o resumo e abre no WhatsApp da Isa. Nada é guardado no site. */
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var CASOS = { "estudio-estetica": "Studio Maré (Agenda completa)", "barbearia": "Barbearia Ponto Sete (link da bio)", "oficina": "Oficina Torque Certo (Painel de gestão)" };
  var qc = new URLSearchParams(location.search).get("caso"), caso = Object.prototype.hasOwnProperty.call(CASOS, qc) ? CASOS[qc] : "";
  var form = $("#form-diag");

  function marcados(nome) { return $$('input[name="' + nome + '"]:checked').map(function (i) { return i.value; }); }
  function um(nome) { return marcados(nome)[0] || ""; }

  function respostas() {
    var tipo = um("tipo");
    if (tipo === "Outro") tipo = $("#d-tipo-outro").value.trim() || "outro";
    var dores = marcados("dor").map(function (d) { return d === "Outro" ? ($("#d-dor-outro").value.trim() || "outra coisa") : d; });
    return {
      nome: $("#d-nome").value.trim().replace(/\s+/g, " "), negocio: $("#d-negocio").value.trim(), tipo: tipo,
      como: marcados("como"), volume: um("volume"), equipe: um("equipe"), dores: dores, hora: um("hora")
    };
  }

  function texto(r) {
    var f = function (v) { return v && (v.length === undefined || v.length) ? v : "…"; };
    var negocio = r.negocio ? r.negocio + (r.tipo ? " (" + r.tipo + ")" : "") : f(r.tipo);
    var l = [
      "Oi, Isa! Quero o diagnóstico grátis do meu atendimento.", "",
      "Nome: " + f(r.nome),
      "Negócio: " + negocio,
      "Como marcam hoje: " + (r.como.length ? r.como.join(", ") : "…"),
      "Atendimentos por semana: " + f(r.volume),
      "Quem atende: " + f(r.equipe),
      "O que mais atrapalha: " + (r.dores.length ? r.dores.join("; ") : "…"),
      "Melhor horário pra me chamar: " + f(r.hora)
    ];
    if (caso) l.push("", "Vi o caso: " + caso);
    return l.join("\n");
  }

  function previa() { $("#previa-txt").textContent = texto(respostas()); }

  function erro(id, msg) {
    var p = $("#" + id + "-msg");
    if (p) { p.textContent = msg || ""; if (p.id === "d-nome-msg") p.className = msg ? "erro" : "ajuda"; }
    var alvo = $("#" + id);
    if (alvo && alvo.tagName === "INPUT") { if (msg) alvo.setAttribute("aria-invalid", "true"); else alvo.removeAttribute("aria-invalid"); }
    return !msg;
  }

  function validar() {
    var r = respostas(), ok = [];
    ok.push(["d-nome", erro("d-nome", r.nome.length < 2 ? "Escreva seu nome." : "")]);
    ok.push(["q-tipo", erro("q-tipo", !um("tipo") ? "Escolha o tipo de negócio." : "")]);
    ok.push(["q-como", erro("q-como", !r.como.length ? "Marque pelo menos uma opção." : "")]);
    ok.push(["q-volume", erro("q-volume", !r.volume ? "Escolha uma faixa, mesmo que seja um chute." : "")]);
    ok.push(["q-equipe", erro("q-equipe", !r.equipe ? "Escolha uma opção." : "")]);
    ok.push(["q-dor", erro("q-dor", !r.dores.length ? "Escolha pelo menos uma." : "")]);
    ok.push(["q-hora", erro("q-hora", !r.hora ? "Escolha um horário." : "")]);
    ok.push(["d-aceite", erro("d-aceite", !$("#d-aceite").checked ? "Pra enviar, marque que leu e aceita os Termos de Uso e a Política de Privacidade." : "")]);
    var primeiro = ok.filter(function (x) { return !x[1]; })[0];
    if (primeiro) {
      var el = $("#" + primeiro[0]);
      var foco = el.tagName === "FIELDSET" ? el.querySelector("input") : el;
      el.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      validar.focando = true; foco.focus({ preventScroll: true }); validar.focando = false;
      return false;
    }
    return true;
  }

  // no máximo 3 dores
  function limitarDores() {
    var n = marcados("dor").length;
    $$('input[name="dor"]').forEach(function (i) { i.disabled = !i.checked && n >= 3; });
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (caso) { $("#origem").textContent = "Você veio do caso " + caso.replace(/ \(.*/, "") + ". Vou levar isso em conta."; $("#origem").hidden = false; }
    previa();
    form.addEventListener("input", previa);
    form.addEventListener("change", function (e) {
      var t = e.target;
      if (t.name === "tipo") { var outro = t.value === "Outro"; $("#tipo-outro").hidden = !outro; if (outro) $("#d-tipo-outro").focus(); }
      if (t.name === "dor") { limitarDores(); var o = $('input[name="dor"][value="Outro"]').checked; $("#dor-outro").hidden = !o; if (o && t.value === "Outro") $("#d-dor-outro").focus(); }
      var fs = t.closest("fieldset.q"); if (fs) erro(fs.id, "");
      if (t.id === "d-aceite" && t.checked) erro("d-aceite", "");
      previa();
    });
    $("#d-nome").addEventListener("blur", function () { if (this.value.trim().length && this.value.trim().length < 2) erro("d-nome", "Escreva seu nome."); });
    $("#d-nome").addEventListener("input", function () { if (this.getAttribute("aria-invalid")) erro("d-nome", ""); });
    $("#d-nome").addEventListener("focus", function () { if (!validar.focando) erro("d-nome", ""); });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validar()) return;
      var c = window.CONTATO || {}, numero = String(c.whatsapp || "").replace(/\D/g, "");
      if (numero.length === 10 || numero.length === 11) numero = "55" + numero;
      var link = "https://wa.me/" + (/^55\d{10,11}$/.test(numero) ? numero : "") + "?text=" + encodeURIComponent(texto(respostas()));
      window.open(link, "_blank", "noopener");
      $("#d-status").textContent = "Abri o WhatsApp com tudo preenchido. É só tocar em enviar. Não abriu? ";
      var a = document.createElement("a"); a.href = link; a.target = "_blank"; a.rel = "noopener"; a.textContent = "Abrir de novo";
      $("#d-status").appendChild(a);
    });
  });
})();
