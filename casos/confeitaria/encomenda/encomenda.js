/* =========================================================
   DOCE VELA (fictícia): formulário de encomenda.
   Para um cliente novo, troque só o bloco DOCE_VELA.
   Nada fica guardado: a ficha sai do celular de quem encomenda direto para o WhatsApp.
   ========================================================= */
var DOCE_VELA = {
  nome: "Doce Vela",
  whatsapp: "",            // só números com DDI e DDD. Vazio = escolhe o contato (demonstração)
  antecedencia: 5,         // dias
  dias: [2, 3, 4, 5, 6],   // 0 = domingo ... 6 = sábado
  ocasioes: ["Aniversário infantil", "Aniversário adulto", "Casamento", "Noivado", "Chá de bebê ou revelação", "Batizado", "Formatura", "Empresa ou evento", "Só porque sim", "Outra ocasião"],
  tamanhos: [
    { id: "b", nome: "Bento cake", peso: "para 2 pessoas, na marmitinha", preco: 60 },
    { id: "pp", nome: "Até 10 pessoas", peso: "1 kg", preco: 120 },
    { id: "p", nome: "Até 15 pessoas", peso: "1,5 kg", preco: 160 },
    { id: "m", nome: "20 a 25 pessoas", peso: "2,5 kg", preco: 250 },
    { id: "g", nome: "30 a 40 pessoas", peso: "4 kg", preco: 390 },
    { id: "a", nome: "Mais de 50 pessoas", peso: "bolo de andares", preco: null }
  ],
  formatos: [{ nome: "Redondo", mais: 0 }, { nome: "Quadrado", mais: 0 }, { nome: "Coração", mais: 20 }, { nome: "Número ou letra", mais: 40 }],
  massas: ["Baunilha", "Chocolate", "Red velvet", "Cenoura", "Formigueiro", "Coco", "Limão"],
  recheios: [
    { nome: "Brigadeiro", mais: 0 }, { nome: "Brigadeiro branco", mais: 0 }, { nome: "Doce de leite", mais: 0 }, { nome: "Limão siciliano", mais: 0 },
    { nome: "Maracujá", mais: 0 }, { nome: "Prestígio", mais: 0 }, { nome: "Abacaxi com coco", mais: 0 },
    { nome: "Ninho com morango", mais: 20 }, { nome: "Doce de leite com nozes", mais: 20 }, { nome: "Ganache meio amargo", mais: 20 }, { nome: "Frutas vermelhas", mais: 30 }
  ],
  coberturas: [{ nome: "Chantininho", mais: 0 }, { nome: "Ganache de chocolate", mais: 0 }, { nome: "Buttercream liso", mais: 0 }, { nome: "Naked cake", mais: 0 }, { nome: "Pasta americana", mais: 60 }],
  extras: [{ nome: "Topo de papel personalizado", mais: 25 }, { nome: "Flores naturais", mais: 40 }, { nome: "Velas de número", mais: 12 }, { nome: "Caixa para presente", mais: 15 }],
  docinhos: [{ nome: "Sem docinhos", n: 0, mais: 0 }, { nome: "25 unidades", n: 25, mais: 55 }, { nome: "50 unidades", n: 50, mais: 105 }, { nome: "100 unidades", n: 100, mais: 200 }],
  periodos: ["Manhã", "Tarde"],
  modos: ["Retirar no ateliê", "Entrega"]
};

(function () {
  var C = DOCE_VELA;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var real = function (n) { return "R$ " + n.toLocaleString("pt-BR"); };
  var DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  var etapa = 1, TOTAL = 5;
  try { if (window.top !== window.self) document.documentElement.classList.add("embutido"); } catch (e) { document.documentElement.classList.add("embutido"); }

  function opcoes(id, nome, tipo, itens, rotulo) {
    $("#" + id).innerHTML = itens.map(function (it, i) {
      return '<label><input type="' + tipo + '" name="' + nome + '" value="' + i + '"><span>' + rotulo(it) + "</span></label>";
    }).join("");
  }
  var mais = function (m) { return m ? " <small>+ " + real(m) + "</small>" : ""; };

  function montar() {
    opcoes("ocasiao", "ocasiao", "radio", C.ocasioes, esc);
    opcoes("tamanho", "tamanho", "radio", C.tamanhos, function (t) {
      return "<b>" + esc(t.nome) + "</b><i>" + esc(t.peso) + "</i><strong>" + (t.preco ? "<small>a partir de</small>" + real(t.preco) : "<small>valor</small>sob consulta") + "</strong>";
    });
    opcoes("massa", "massa", "radio", C.massas, esc);
    opcoes("recheio", "recheio", "checkbox", C.recheios, function (r) { return esc(r.nome) + mais(r.mais); });
    opcoes("formato", "formato", "radio", C.formatos, function (r) { return esc(r.nome) + mais(r.mais); });
    opcoes("cobertura", "cobertura", "radio", C.coberturas, function (r) { return esc(r.nome) + mais(r.mais); });
    opcoes("docinhos", "docinhos", "radio", C.docinhos, function (r) { return esc(r.nome) + mais(r.mais); });
    opcoes("extras", "extra", "checkbox", C.extras, function (r) { return esc(r.nome) + mais(r.mais); });
    opcoes("periodo", "periodo", "radio", C.periodos, esc);
    opcoes("modo", "modo", "radio", C.modos, esc);
    $('input[name="periodo"]').checked = true;
    $('input[name="formato"]').checked = true;
    $('input[name="docinhos"]').checked = true;
    $("#data").min = iso(hoje());
  }

  // datas no fuso de São Paulo
  function hoje() {
    try { var p = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date()).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
    catch (e) { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  }
  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function primeiroDia() { var d = hoje(); d.setDate(d.getDate() + C.antecedencia); while (C.dias.indexOf(d.getDay()) < 0) d.setDate(d.getDate() + 1); return d; }
  function lerData(v) { var p = (v || "").split("-"); return p.length === 3 ? new Date(+p[0], +p[1] - 1, +p[2]) : null; }
  function dataBonita(d) { return DIAS[d.getDay()] + ", " + ("0" + d.getDate()).slice(-2) + "/" + ("0" + (d.getMonth() + 1)).slice(-2); }

  function valores() {
    var pega = function (n) { var i = $('input[name="' + n + '"]:checked'); return i ? +i.value : -1; };
    var marcados = function (n) { return $$('input[name="' + n + '"]:checked').map(function (i) { return +i.value; }); };
    return {
      ocasiao: C.ocasioes[pega("ocasiao")], tamanho: C.tamanhos[pega("tamanho")], massa: C.massas[pega("massa")],
      recheios: marcados("recheio").map(function (i) { return C.recheios[i]; }), cobertura: C.coberturas[pega("cobertura")],
      formato: C.formatos[pega("formato")], docinhos: C.docinhos[pega("docinhos")], tema: $("#tema").value.trim(),
      extras: marcados("extra").map(function (i) { return C.extras[i]; }), escrita: $("#escrita").value.trim(), fotoRef: $("#foto-ref").checked,
      data: lerData($("#data").value), periodo: C.periodos[pega("periodo")], modo: C.modos[pega("modo")], bairro: $("#bairro").value.trim(), nome: $("#nome").value.trim()
    };
  }

  function estimativa(v) {
    if (!v.tamanho) return null;
    if (v.tamanho.preco === null) return "sob consulta";
    var t = v.tamanho.preco;
    v.recheios.concat(v.extras, [v.formato, v.cobertura, v.docinhos]).forEach(function (x) { if (x) t += x.mais; });
    return "a partir de " + real(t);
  }

  function linhas(v) {
    var L = [];
    L.push(["Ocasião", v.ocasiao]);
    L.push(["Tamanho", v.tamanho ? v.tamanho.nome + " (" + v.tamanho.peso + ")" : ""]);
    L.push(["Formato", v.formato ? v.formato.nome : ""]);
    L.push(["Massa", v.massa]);
    L.push(["Recheio", v.recheios.map(function (r) { return r.nome; }).join(" + ")]);
    L.push(["Cobertura", v.cobertura ? v.cobertura.nome : ""]);
    if (v.tema) L.push(["Tema ou cores", v.tema]);
    if (v.escrita) L.push(["Escrita no topo", "“" + v.escrita + "”"]);
    if (v.extras.length) L.push(["Extras", v.extras.map(function (r) { return r.nome; }).join(", ")]);
    if (v.docinhos && v.docinhos.n) L.push(["Docinhos", v.docinhos.nome]);
    L.push(["Data", v.data ? dataBonita(v.data) + ", " + (v.periodo || "").toLowerCase() + (emCimaDaHora(v.data) ? " (em cima da hora: confirmar disponibilidade)" : "") : ""]);
    L.push(["Como", v.modo === "Entrega" ? "Entrega" + (v.bairro ? " em " + v.bairro : "") : v.modo]);
    L.push(["Valor estimado", (estimativa(v) || "") + (v.modo === "Entrega" && v.tamanho && v.tamanho.preco ? " + entrega" : "")]);
    return L;
  }

  function mensagem(v) {
    var t = "*Encomenda · " + C.nome + "*\n";
    linhas(v).forEach(function (l) { t += l[0] + ": " + l[1] + "\n"; });
    t += "Nome: " + v.nome;
    if (v.fotoRef) t += "\n\nTenho uma foto de referência, mando aqui na conversa.";
    return t + "\n\nPode confirmar o valor e a data?";
  }

  function ficha() {
    var v = valores();
    $("#ficha").innerHTML = '<div class="ficha__cab">Encomenda · ' + esc(C.nome) + '<small>prévia da mensagem</small></div><dl>' +
      linhas(v).map(function (l) { return "<div><dt>" + esc(l[0]) + "</dt><dd>" + esc(l[1]) + "</dd></div>"; }).join("") +
      (v.fotoRef ? "<div><dt>Foto</dt><dd>Você manda na conversa</dd></div>" : "") +
      '</dl><div style="padding:0 20px 12px"><button type="button" class="ficha__editar" data-ir="2">Tamanho</button> · <button type="button" class="ficha__editar" data-ir="3">Sabor</button> · <button type="button" class="ficha__editar" data-ir="4">Data</button></div>';
  }

  function atualizar() {
    var v = valores(), e = estimativa(v);
    $("#valor").textContent = e || "escolha o tamanho";
    // até 2 recheios
    var r = $$('input[name="recheio"]'), n = r.filter(function (i) { return i.checked; }).length;
    r.forEach(function (i) { i.disabled = !i.checked && n >= 2; });
    $("#bairro-box").hidden = v.modo !== "Entrega";
    if (etapa === 5) ficha();
  }

  // validação por etapa: mensagem só depois de tentar seguir ou sair do campo
  function erro(id, msg, campo) {
    $("#" + id).textContent = msg || "";
    if (campo) { if (msg) campo.setAttribute("aria-invalid", "true"); else campo.removeAttribute("aria-invalid"); }
    return !msg;
  }
  function emCimaDaHora(d) { return !!d && d < primeiroDia(); }
  function checarData() {
    var d = lerData($("#data").value), c = $("#data"), av = $("#data-aviso");
    av.hidden = true;
    if (!d) return erro("data-erro", "Escolha a data da festa.", c);
    if (d < hoje()) return erro("data-erro", "Essa data já passou. Escolha a partir de hoje.", c);
    if (C.dias.indexOf(d.getDay()) < 0) return erro("data-erro", "Nesse dia o ateliê não entrega. Escolha de terça a sábado.", c);
    av.hidden = !emCimaDaHora(d);
    return erro("data-erro", "", c);
  }
  function checar(n) {
    var v = valores(), ok = true;
    if (n === 1) ok = erro("e1-erro", v.ocasiao ? "" : "Escolha a ocasião para continuar.");
    if (n === 2) ok = erro("tamanho-erro", v.tamanho ? "" : "Escolha o tamanho.");
    if (n === 3) {
      ok = erro("massa-erro", v.massa ? "" : "Escolha a massa.") &
        erro("recheio-erro", v.recheios.length ? "" : "Escolha pelo menos um recheio.") & erro("cobertura-erro", v.cobertura ? "" : "Escolha a cobertura.");
    }
    if (n === 4) {
      ok = checarData() & erro("modo-erro", v.modo ? "" : "Diga se vai retirar ou receber.");
      if (v.modo === "Entrega") ok = erro("bairro-erro", v.bairro ? "" : "Diga o bairro da entrega.", $("#bairro")) && ok;
    }
    if (n === 5) ok = erro("nome-erro", v.nome ? "" : "Diga seu nome para a confeitaria saber com quem fala.", $("#nome")) & erro("aceite-erro", $("#aceite").checked ? "" : "Marque que leu os Termos e a Política para mandar.");
    if (!ok) { var p = $('.etapa.ativa .erro:not(:empty)'); if (p) { var alvo = p.closest(".grupo, .aceite, fieldset"); var f = alvo && $("input:not([disabled])", alvo); if (f) f.focus(); } }
    return !!ok;
  }

  function ir(n, voltando) {
    etapa = n;
    $$(".etapa").forEach(function (f) { var a = +f.getAttribute("data-etapa") === n; f.classList.toggle("ativa", a); f.classList.toggle("volta", a && !!voltando); });
    $("#barra").style.width = (n / TOTAL * 100) + "%";
    $("#etapa-n").textContent = "Passo " + n + " de " + TOTAL;
    $("#voltar").hidden = n === 1;
    $("#seguir").hidden = n === TOTAL;
    $("#mandar").hidden = n !== TOTAL;
    $("#pos-envio").hidden = true;
    if (n === 5) ficha();
    var v0 = valores(); if (n === 3 && (v0.tema || v0.escrita || v0.extras.length || (v0.docinhos && v0.docinhos.n) || v0.fotoRef)) $("#personalizar").open = true;
    var t = $(".etapa.ativa .etapa__t");
    if (t && document.activeElement && document.activeElement !== document.body) { t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: true }); }
    var topo = $("#form").getBoundingClientRect().top + scrollY - 16;
    if (scrollY > topo) scrollTo({ top: topo, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  document.addEventListener("DOMContentLoaded", function () {
    montar();
    document.documentElement.classList.add("js");
    requestAnimationFrame(function () { requestAnimationFrame(function () { document.body.classList.add("pronto"); }); });
    ir(1);
    var form = $("#form");
    form.addEventListener("change", function (e) {
      atualizar();
      if (e.target.name === "ocasiao") { erro("e1-erro", ""); setTimeout(function () { if (etapa === 1) ir(2); }, 260); }
      if (e.target.name && $("#" + e.target.name + "-erro")) erro(e.target.name + "-erro", "");
      if (e.target.name === "extra" || e.target.name === "recheio") erro("recheio-erro", "");
      if (e.target.id === "aceite") erro("aceite-erro", "");
    });
    form.addEventListener("input", function (e) {
      if (e.target.getAttribute("aria-invalid") === "true") { e.target.removeAttribute("aria-invalid"); var m = $("#" + e.target.id + "-erro"); if (m) m.textContent = ""; }
      if (etapa === 5) ficha();
    });
    $("#data").addEventListener("blur", function () { if ($("#data").value) checarData(); });
    $("#data").addEventListener("change", function () { if ($("#data").value) checarData(); });
    $("#consultar").addEventListener("click", function () {
      var d = lerData($("#data").value), num = String(C.whatsapp || "").replace(/\D/g, "");
      var t = "Oi! Vim pelo site da " + C.nome + ". Preciso de um bolo para " + (d ? dataBonita(d) : "uma data próxima") + ". Vocês ainda têm disponibilidade?";
      window.open("https://wa.me/" + num + "?text=" + encodeURIComponent(t), "_blank", "noopener");
    });
    $("#seguir").addEventListener("click", function () { if (checar(etapa)) ir(etapa + 1); });
    $("#voltar").addEventListener("click", function () { ir(etapa - 1, true); });
    form.addEventListener("click", function (e) { var b = e.target.closest("[data-ir]"); if (b) ir(+b.getAttribute("data-ir"), true); });
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    form.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && e.target.tagName === "INPUT" && e.target.type !== "checkbox" && e.target.type !== "radio") { e.preventDefault(); (etapa < TOTAL ? $("#seguir") : $("#mandar")).click(); }
    });
    $("#mandar").addEventListener("click", function () {
      for (var n = 1; n <= TOTAL; n++) if (!checar(n)) { if (n !== etapa) { ir(n, true); checar(n); } return; }
      var num = String(C.whatsapp || "").replace(/\D/g, "");
      window.open("https://wa.me/" + num + "?text=" + encodeURIComponent(mensagem(valores())), "_blank", "noopener");
      $("#pos-envio").hidden = false;
    });
  });
})();
