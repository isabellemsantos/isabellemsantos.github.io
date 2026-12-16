/* =========================================================
   RABO ABANANDO (fictício): agendamento de banho e tosa.
   Para um cliente novo, troque só o bloco RABO.
   Nada fica guardado: a ficha sai do celular do tutor direto para o WhatsApp.
   Aceita ?porte=p|m|g|gg|gato e ?bairro=Nome vindos da régua, da galeria e do cartão do bairro.
   ========================================================= */
var RABO = {
  nome: "Rabo Abanando",
  whatsapp: "",                     // só números com DDI e DDD. Vazio = escolhe o contato (demonstração)
  maxPets: 3,
  horarios: { 2: ["8h", "10h", "13h", "15h"], 3: ["8h", "10h", "13h", "15h"], 4: ["8h", "10h", "13h", "15h"], 5: ["8h", "10h", "13h", "15h"], 6: ["8h", "10h"] },
  gatos: { dias: [2, 4], horarios: ["8h", "10h"] },
  portes: [
    { id: "p", nome: "Pequeno", peso: "até 10 kg" }, { id: "m", nome: "Médio", peso: "10 a 25 kg" },
    { id: "g", nome: "Grande", peso: "25 a 40 kg" }, { id: "gg", nome: "Gigante", peso: "acima de 40 kg" }
  ],
  pelagens: ["Curta", "Média", "Longa", "Com subpelo"],
  pelagemMais: { "Longa": 15, "Com subpelo": 15 },   // só cachorro
  pelagemTexto: { "Curta": "pelo curto", "Média": "pelo médio", "Longa": "pelo longo", "Com subpelo": "com subpelo" },
  servicos: {
    cao: [
      { nome: "Só banho", desc: "Xampu, secador e escovação", precos: { p: 55, m: 70, g: 90, gg: 120 } },
      { nome: "Banho + tosa higiênica", desc: "Banho completo e tosa da barriga, patas e região íntima", precos: { p: 70, m: 85, g: 105, gg: 135 } },
      { nome: "Banho + tosa na máquina", desc: "Banho completo e pelo curto e igual no corpo todo, com a higiênica", precos: { p: 85, m: 110, g: 140, gg: 180 } },
      { nome: "Banho + tosa na tesoura", desc: "Banho completo e acabamento à mão, do jeito da raça, com a higiênica", precos: { p: 110, m: 140, g: 180, gg: null } }
    ],
    gato: [
      { nome: "Só banho", desc: "Xampu neutro e secagem calma", preco: 90 },
      { nome: "Banho + tosa higiênica", desc: "Banho completo e tosa da barriga, patas e região íntima", preco: 110 },
      { nome: "Banho + tosa na máquina", desc: "Banho completo e tosa leão, com a higiênica", preco: 150 }
    ]
  },
  extras: [
    { nome: "Hidratação", mais: 25 }, { nome: "Escovação de dentes", mais: 15 },
    { nome: "Remoção de subpelo", mais: 40, so: "Com subpelo" }, { nome: "Desembolo", mais: 30, aPartir: true },
    { nome: "Lacinho ou bandana", mais: 0 }
  ],
  saber: ["Primeira vez aqui", "Medo de secador", "Não gosta que mexa nas patas", "Pode morder se assustar", "Idoso", "Filhote"],
  levaTraz: { preco: 20, bairros: ["Água Verde", "Batel", "Rebouças", "Vila Izabel", "Portão"] }
};

(function () {
  var C = RABO;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var real = function (n) { return "R$ " + n.toLocaleString("pt-BR"); };
  var DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  var etapa = 1, TOTAL = 4, tentou = {};
  var pets = [novoPet()];
  try { if (window.top !== window.self) document.documentElement.classList.add("embutido"); } catch (e) { document.documentElement.classList.add("embutido"); }

  function novoPet() { return { nome: "", especie: "", porte: "", pelagem: "", saber: [], servico: -1, extras: [] }; }

  // ---------- datas no fuso de São Paulo ----------
  function hoje() {
    try { var p = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date()).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
    catch (e) { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  }
  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function lerData(v) { var p = (v || "").split("-"); return p.length === 3 ? new Date(+p[0], +p[1] - 1, +p[2]) : null; }
  function dataBonita(d) { return DIAS[d.getDay()] + ", " + ("0" + d.getDate()).slice(-2) + "/" + ("0" + (d.getMonth() + 1)).slice(-2); }
  var temGato = function () { return pets.some(function (p) { return p.especie === "gato"; }); };

  // ---------- passo 1: os pets ----------
  function radios(nome, itens, atual, rotulo) {
    return itens.map(function (it) {
      var v = typeof it === "string" ? it : it.id;
      return '<label><input type="radio" name="' + nome + '" value="' + esc(v) + '"' + (atual === v ? " checked" : "") + "><span>" + rotulo(it) + "</span></label>";
    }).join("");
  }
  function desenharPets() {
    $("#pets").innerHTML = pets.map(function (p, i) {
      var n = "p" + i;
      return '<div class="pet" data-pet="' + i + '">' +
        '<div class="pet__cab"><h2><i aria-hidden="true">' + (i + 1) + "</i>" + (pets.length > 1 ? "Pet " + (i + 1) : "Seu pet") + "</h2>" +
        (pets.length > 1 ? '<button type="button" class="tirar" data-tirar="' + i + '">Tirar do pedido</button>' : "") + "</div>" +
        '<div class="grupo"><label class="grupo__t" for="' + n + '-nome">Nome</label>' +
        '<input class="campo" id="' + n + '-nome" data-campo="nome" type="text" maxlength="30" autocomplete="off" value="' + esc(p.nome) + '" aria-describedby="' + n + '-nome-erro"><p class="erro" id="' + n + '-nome-erro" role="alert"></p></div>' +
        '<div class="grupo"><p class="grupo__t" id="' + n + '-g-esp">É um</p><div class="chips" role="radiogroup" aria-labelledby="' + n + '-g-esp">' +
        radios(n + "-especie", [{ id: "cao", t: "Cachorro" }, { id: "gato", t: "Gato" }], p.especie, function (x) { return x.t; }) +
        '</div><p class="erro" id="' + n + '-especie-erro" role="alert"></p></div>' +
        '<div class="grupo"' + (p.especie === "cao" ? "" : " hidden") + ' data-so-cao><p class="grupo__t" id="' + n + '-g-porte">Porte</p><div class="chips" role="radiogroup" aria-labelledby="' + n + '-g-porte">' +
        radios(n + "-porte", C.portes, p.porte, function (x) { return esc(x.nome) + " <small>" + esc(x.peso) + "</small>"; }) +
        '</div><p class="erro" id="' + n + '-porte-erro" role="alert"></p></div>' +
        '<div class="grupo"><p class="grupo__t" id="' + n + '-g-pel">Pelagem <small>Opcional</small></p><div class="chips" role="radiogroup" aria-labelledby="' + n + '-g-pel">' +
        radios(n + "-pelagem", C.pelagens, p.pelagem, esc) + "</div></div>" +
        '<details class="recolhe"' + (p.saber.length ? " open" : "") + '><summary><span>Bom a gente saber<small>medo de secador, primeira vez, idade · opcional</small></span></summary><div class="grupo"><p class="sr" id="' + n + '-g-saber">Bom a gente saber</p><div class="chips" role="group" aria-labelledby="' + n + '-g-saber">' +
        C.saber.map(function (s) { return '<label><input type="checkbox" name="' + n + '-saber" value="' + esc(s) + '"' + (p.saber.indexOf(s) >= 0 ? " checked" : "") + "><span>" + esc(s) + "</span></label>"; }).join("") +
        "</div></div></details></div>";
    }).join("");
    $("#add-pet").hidden = pets.length >= C.maxPets;
  }

  // ---------- passo 2: serviço de cada pet ----------
  function precoServ(p, s) {
    if (p.especie === "gato") return s.preco;
    return p.porte ? s.precos[p.porte] : null;
  }
  function listaServ(p) { return p.especie === "gato" ? C.servicos.gato : C.servicos.cao; }
  function extrasDo(p) { return C.extras.filter(function (x) { return !x.so || x.so === p.pelagem; }); }
  function desenharServicos() {
    $("#servicos").innerHTML = pets.map(function (p, i) {
      var n = "p" + i, porte = C.portes.filter(function (x) { return x.id === p.porte; })[0];
      var sub = p.especie === "gato" ? "gato" : "cachorro " + (porte ? porte.nome.toLowerCase() : "");
      var extras = extrasDo(p);
      p.extras = p.extras.filter(function (e) { return extras.some(function (x) { return x.nome === e; }); });
      return '<div class="servico-pet" data-pet="' + i + '"><h2>' + esc(p.nome || "Pet " + (i + 1)) + "<small>" + esc(sub) + "</small></h2>" +
        '<div class="grupo"><p class="grupo__t" id="' + n + '-g-serv">Serviço <small>Escolha um</small></p><div class="opcoes" role="radiogroup" aria-labelledby="' + n + '-g-serv">' +
        listaServ(p).map(function (s, k) {
          var v = precoServ(p, s);
          return '<label><input type="radio" name="' + n + '-servico" value="' + k + '"' + (p.servico === k ? " checked" : "") + "><span><b>" + esc(s.nome) + "</b><i>" + esc(s.desc) + "</i><strong>" +
            (v ? "<small>a partir de</small>" + real(v) : "<small>valor</small>sob consulta") + "</strong></span></label>";
        }).join("") +
        '</div><p class="erro" id="' + n + '-servico-erro" role="alert"></p>' +
        (p.especie === "cao" && C.pelagemMais[p.pelagem] ? '<p class="ajuda">' + esc(C.pelagemTexto[p.pelagem].replace(/^./, function (c) { return c.toUpperCase(); })) + ": mais " + real(C.pelagemMais[p.pelagem]) + " no serviço.</p>" : "") + "</div>" +
        '<div class="grupo"><p class="grupo__t" id="' + n + '-g-ext">Extras <small>Opcional</small></p><div class="chips" role="group" aria-labelledby="' + n + '-g-ext">' +
        extras.map(function (x) {
          return '<label><input type="checkbox" name="' + n + '-extra" value="' + esc(x.nome) + '"' + (p.extras.indexOf(x.nome) >= 0 ? " checked" : "") + "><span>" + esc(x.nome) +
            " <small>" + (x.mais ? (x.aPartir ? "a partir de " : "+ ") + real(x.mais) : "sem custo") + "</small></span></label>";
        }).join("") + "</div></div></div>";
    }).join("");
  }

  // ---------- passo 3: dia, horário e leva e traz ----------
  function desenharHorarios() {
    var d = lerData($("#data").value), box = $("#horario"), atual = ($('input[name="horario"]:checked') || {}).value;
    if (!d || !C.horarios[d.getDay()]) { box.innerHTML = '<p class="ajuda">Escolha o dia para ver os horários.</p>'; return; }
    var lista = C.horarios[d.getDay()];
    if (temGato()) lista = lista.filter(function (h) { return C.gatos.horarios.indexOf(h) >= 0; });
    box.innerHTML = lista.map(function (h) { return '<label><input type="radio" name="horario" value="' + h + '"' + (h === atual ? " checked" : "") + "><span>" + h + "</span></label>"; }).join("");
  }
  function montarFixos() {
    var mAtual = ($('input[name="modo"]:checked') || {}).value || "", bAtual = $("#bairro").value;
    $("#modo").innerHTML = radios("modo", [{ id: "eu", t: "Eu levo e busco" }, { id: "leva", t: "Quero leva e traz" }], mAtual, function (x) { return x.t + (x.id === "leva" ? " <small>+ " + real(C.levaTraz.preco) + "</small>" : ""); });
    $("#bairro").innerHTML = '<option value="">Escolha o bairro</option>' + C.levaTraz.bairros.map(function (b) { return "<option>" + esc(b) + "</option>"; }).join("") + '<option value="outro">Outro bairro</option>';
    $("#bairro").value = bAtual;
    $("#data").min = iso(hoje());
    $("#data-ajuda").textContent = temGato() ? "Com gato no pedido: terça ou quinta, de manhã." : "De terça a sábado. Domingo e segunda a casa fecha.";
  }

  // ---------- valores e ficha ----------
  function geral() {
    return {
      data: lerData($("#data").value), horario: ($('input[name="horario"]:checked') || {}).value || "",
      modo: ($('input[name="modo"]:checked') || {}).value || "", bairro: $("#bairro").value, nome: $("#nome").value.trim()
    };
  }
  function contaPet(p) {
    var s = listaServ(p)[p.servico]; if (!s) return { v: 0, consulta: false, ok: false };
    var v = precoServ(p, s); if (v === null) return { v: 0, consulta: true, ok: true };
    if (p.especie === "cao") v += C.pelagemMais[p.pelagem] || 0;
    p.extras.forEach(function (e) { var x = C.extras.filter(function (k) { return k.nome === e; })[0]; if (x) v += x.mais; });
    return { v: v, consulta: false, ok: true };
  }
  function estimativa() {
    var t = 0, algum = false, consulta = false, g = geral();
    pets.forEach(function (p) { var c = contaPet(p); if (c.ok) algum = true; t += c.v; consulta = consulta || c.consulta; });
    if (!algum) return null;
    if (g.modo === "leva") t += C.levaTraz.preco;
    if (!t && consulta) return "sob consulta";
    return "a partir de " + real(t) + (consulta ? " + tosa sob consulta" : "");
  }
  function descPet(p) {
    var porte = C.portes.filter(function (x) { return x.id === p.porte; })[0];
    return [p.especie === "gato" ? "gato" : p.especie === "cao" ? "cachorro" : "", porte ? porte.nome.toLowerCase() : "", p.pelagem ? C.pelagemTexto[p.pelagem] : ""].filter(Boolean).join(", ");
  }
  function linhas() {
    var g = geral(), L = [];
    pets.forEach(function (p, i) {
      var s = listaServ(p)[p.servico], t = [];
      var d = descPet(p); if (d) t.push(d);
      if (s) t.push(s.nome + (p.extras.length ? " + " + p.extras.join(", ").toLowerCase() : ""));
      if (p.saber.length) t.push("Bom saber: " + p.saber.join(", ").toLowerCase());
      L.push([p.nome || "Pet " + (i + 1), t.join("\n")]);
    });
    if (g.data) L.push(["Dia", dataBonita(g.data) + (g.horario ? ", às " + g.horario : "") + (emCimaDaHora(g.data) ? " (para hoje: confirmar a vaga)" : "")]);
    if (g.modo) L.push(["Leva e traz", g.modo === "leva" ? (g.bairro ? (g.bairro === "outro" ? "sim, outro bairro (confirmar se atende)" : "sim, bairro " + g.bairro) : "sim") : "não, eu levo e busco"]);
    return L;
  }
  function htmlFicha() {
    var L = linhas(), e = estimativa(), tem = pets.some(function (p) { return p.nome || p.especie; });
    return '<div class="ficha__cab">Agendamento · ' + esc(C.nome) + "<small>prévia</small></div>" +
      (tem ? "<dl>" + L.map(function (l) { return "<div><dt>" + esc(l[0]) + "</dt><dd>" + esc(l[1] || "…") + "</dd></div>"; }).join("") + "</dl>" : '<p class="ficha__vazio">Comece dizendo o nome do seu pet. A ficha vai se montando aqui.</p>') +
      '<div class="ficha__total"><small>Valor estimado</small><b>' + esc(e || "…") + "</b></div>";
  }
  function mensagem() {
    var g = geral(), t = "*Agendamento · " + C.nome + "*\n";
    pets.forEach(function (p, i) {
      var s = listaServ(p)[p.servico];
      t += "\n" + (pets.length > 1 ? "Pet " + (i + 1) + ": " : "Pet: ") + p.nome + " (" + descPet(p) + ")\n";
      t += "Serviço: " + s.nome + "\n";
      if (p.extras.length) t += "Extras: " + p.extras.join(", ") + "\n";
      if (p.saber.length) t += "Bom saber: " + p.saber.join(", ").toLowerCase() + "\n";
    });
    linhas().slice(pets.length).forEach(function (l) { t += "\n" + l[0] + ": " + l[1]; });
    t += "\nValor estimado: " + estimativa();
    t += "\nNome: " + g.nome;
    if (pets.some(function (p) { return p.saber.indexOf("Primeira vez aqui") >= 0; })) t += "\n\nÉ a primeira vez, vou levar a carteirinha de vacinação.";
    return t + "\n\nPode confirmar o horário?";
  }
  function atualizar() {
    var e = estimativa();
    $("#valor").textContent = e || "escolha o serviço";
    var f = htmlFicha();
    $("#ficha-lado").innerHTML = f;
    if (etapa === 4) $("#ficha-4").innerHTML = f + '<div class="ficha__acoes"><button type="button" class="ficha__editar" data-ir="1">Mudar os pets</button> · <button type="button" class="ficha__editar" data-ir="2">Mudar o serviço</button> · <button type="button" class="ficha__editar" data-ir="3">Mudar o dia</button></div>';
    $("#bairro-box").hidden = geral().modo !== "leva";
    $("#bairro-aviso").hidden = $("#bairro").value !== "outro" || geral().modo !== "leva";
  }

  // ---------- validação: só depois de tentar seguir ou sair do campo ----------
  function erro(id, msg, campo) {
    var el = $("#" + id); if (el) el.textContent = msg || "";
    if (campo) { if (msg) campo.setAttribute("aria-invalid", "true"); else campo.removeAttribute("aria-invalid"); }
    return !msg;
  }
  function emCimaDaHora(d) { return !!d && d.getTime() === hoje().getTime(); }
  function checarData() {
    var d = lerData($("#data").value), c = $("#data");
    $("#data-aviso").hidden = true;
    if (!d) return erro("data-erro", "Escolha o dia.", c);
    if (d < hoje()) return erro("data-erro", "Esse dia já passou. Escolha a partir de hoje.", c);
    if (!C.horarios[d.getDay()]) return erro("data-erro", "Domingo e segunda a casa fecha. Escolha de terça a sábado.", c);
    if (temGato() && C.gatos.dias.indexOf(d.getDay()) < 0) return erro("data-erro", "Com gato no pedido, escolha uma terça ou uma quinta.", c);
    $("#data-aviso").hidden = !emCimaDaHora(d);
    return erro("data-erro", "", c);
  }
  function checar(n) {
    var ok = true, g = geral();
    if (n === 1) pets.forEach(function (p, i) {
      var k = "p" + i;
      ok = erro(k + "-nome-erro", p.nome ? "" : "Diga o nome do pet.", $("#" + k + "-nome")) & ok;
      ok = erro(k + "-especie-erro", p.especie ? "" : "Diga se é cachorro ou gato.") & ok;
      if (p.especie === "cao") ok = erro(k + "-porte-erro", p.porte ? "" : "Escolha o porte. Ele muda o preço.") & ok;
    });
    if (n === 2) pets.forEach(function (p, i) { ok = erro("p" + i + "-servico-erro", p.servico >= 0 ? "" : "Escolha o serviço " + (pets.length > 1 ? "de " + (p.nome || "Pet " + (i + 1)) : "") + ".") & ok; });
    if (n === 3) {
      ok = checarData() & erro("horario-erro", g.horario || !g.data ? "" : "Escolha o horário de entrada.") & erro("modo-erro", g.modo ? "" : "Diga se vai trazer ou se quer o leva e traz.");
      if (g.data && !g.horario && !$("#data-erro").textContent) ok = erro("horario-erro", "Escolha o horário de entrada.") && ok;
      if (g.modo === "leva") ok = erro("bairro-erro", g.bairro ? "" : "Escolha o bairro.", $("#bairro")) && ok;
    }
    if (n === 4) ok = erro("nome-erro", g.nome ? "" : "Diga seu nome para a gente saber com quem fala.", $("#nome")) & erro("aceite-erro", $("#aceite").checked ? "" : "Marque que leu os Termos e a Política para mandar.");
    if (!ok) {
      var p = $(".etapa.ativa .erro:not(:empty)");
      if (p) { var alvo = p.closest(".grupo, .aceite"); var f = alvo && $("input:not([disabled]), select", alvo); if (f) f.focus(); p.scrollIntoView({ block: "center", behavior: "smooth" }); }
    }
    return !!ok;
  }

  function ir(n, voltando) {
    etapa = n;
    if (n === 2) desenharServicos();
    if (n === 3) { montarFixos(); desenharHorarios(); if ($("#data").value) checarData(); }
    $$(".etapa").forEach(function (f) { var a = +f.getAttribute("data-etapa") === n; f.classList.toggle("ativa", a); f.classList.toggle("volta", a && !!voltando); });
    $("#barra").style.width = (n / TOTAL * 100) + "%";
    $("#etapa-n").textContent = "Passo " + n + " de " + TOTAL;
    $("#voltar").hidden = n === 1;
    $("#seguir").hidden = n === TOTAL;
    $("#mandar").hidden = n !== TOTAL;
    $("#pos-envio").hidden = true;
    atualizar();
    var t = $(".etapa.ativa .etapa__t");
    if (t && document.activeElement && document.activeElement !== document.body) { t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: true }); }
    var topo = $("#form").getBoundingClientRect().top + scrollY - 100;
    if (scrollY > topo) scrollTo({ top: topo, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  function petDe(el) { var c = el.closest("[data-pet]"); return c ? +c.getAttribute("data-pet") : -1; }

  document.addEventListener("DOMContentLoaded", function () {
    document.documentElement.classList.add("js");
    var q = new URLSearchParams(location.search), qp = q.get("porte"), qb = q.get("bairro");
    if (qp === "gato") pets[0].especie = "gato";
    else if (C.portes.some(function (x) { return x.id === qp; })) { pets[0].especie = "cao"; pets[0].porte = qp; }
    desenharPets(); montarFixos();
    if (qb && C.levaTraz.bairros.indexOf(qb) >= 0) {
      var mLeva = $('input[name="modo"][value="leva"]'); if (mLeva) mLeva.checked = true;
      $("#bairro").value = qb;
    }
    ir(1);
    var form = $("#form");

    form.addEventListener("input", function (e) {
      var i = petDe(e.target);
      if (i >= 0 && e.target.getAttribute("data-campo") === "nome") pets[i].nome = e.target.value.trim();
      if (e.target.getAttribute("aria-invalid") === "true") { e.target.removeAttribute("aria-invalid"); var m = $("#" + e.target.id + "-erro"); if (m) m.textContent = ""; }
      atualizar();
    });
    form.addEventListener("focusout", function (e) {
      var i = petDe(e.target);
      if (i >= 0 && e.target.getAttribute("data-campo") === "nome" && tentou[1]) erro("p" + i + "-nome-erro", pets[i].nome ? "" : "Diga o nome do pet.", e.target);
      if (e.target.id === "nome" && tentou[4]) erro("nome-erro", e.target.value.trim() ? "" : "Diga seu nome para a gente saber com quem fala.", e.target);
    });
    form.addEventListener("change", function (e) {
      var el = e.target, i = petDe(el), nm = el.name || "";
      if (i >= 0) {
        var p = pets[i], campo = nm.replace(/^p\d+-/, "");
        if (campo === "especie") {
          p.especie = el.value; if (p.especie === "gato") p.porte = "";
          p.servico = -1;
          $('[data-so-cao]', el.closest(".pet")).hidden = p.especie !== "cao";
          erro("p" + i + "-especie-erro", "");
        }
        if (campo === "porte") { p.porte = el.value; erro("p" + i + "-porte-erro", ""); }
        if (campo === "pelagem") p.pelagem = el.value;
        if (campo === "saber") p.saber = $$('input[name="' + nm + '"]:checked').map(function (x) { return x.value; });
        if (campo === "servico") { p.servico = +el.value; erro("p" + i + "-servico-erro", ""); }
        if (campo === "extra") p.extras = $$('input[name="' + nm + '"]:checked').map(function (x) { return x.value; });
      }
      if (nm === "horario") erro("horario-erro", "");
      if (nm === "modo") erro("modo-erro", "");
      if (el.id === "bairro") erro("bairro-erro", "", el);
      if (el.id === "aceite") erro("aceite-erro", "");
      if (el.id === "data") { if (el.value) checarData(); desenharHorarios(); }
      atualizar();
    });
    $("#data").addEventListener("blur", function () { if ($("#data").value) checarData(); });

    form.addEventListener("click", function (e) {
      var t = e.target.closest("[data-tirar]"), b = e.target.closest("[data-ir]");
      if (t) {
        pets.splice(+t.getAttribute("data-tirar"), 1); desenharPets(); atualizar();
        var h = $(".pet:last-child h2"); if (h) { h.setAttribute("tabindex", "-1"); h.focus(); }
      }
      if (b) ir(+b.getAttribute("data-ir"), true);
    });
    $("#add-pet").addEventListener("click", function () {
      if (pets.length >= C.maxPets) return;
      pets.push(novoPet()); desenharPets(); atualizar();
      var c = $("#p" + (pets.length - 1) + "-nome"); if (c) c.focus();
    });
    $("#consultar").addEventListener("click", function () {
      var num = String(C.whatsapp || "").replace(/\D/g, "");
      var t = "Oi! Vim pelo site do " + C.nome + ". Queria saber se ainda tem vaga para banho hoje" + (pets[0] && pets[0].nome ? " para o " + pets[0].nome : "") + ".";
      window.open("https://wa.me/" + num + "?text=" + encodeURIComponent(t), "_blank", "noopener");
    });
    $("#seguir").addEventListener("click", function () { tentou[etapa] = true; if (checar(etapa)) ir(etapa + 1); });
    $("#voltar").addEventListener("click", function () { ir(etapa - 1, true); });
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    form.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && e.target.tagName === "INPUT" && e.target.type !== "checkbox" && e.target.type !== "radio") { e.preventDefault(); (etapa < TOTAL ? $("#seguir") : $("#mandar")).click(); }
    });
    $("#mandar").addEventListener("click", function () {
      tentou[4] = true;
      for (var n = 1; n <= TOTAL; n++) { if (n !== etapa) { if (n === 2) desenharServicos(); if (n === 3) desenharHorarios(); } if (!checar(n)) { if (n !== etapa) { ir(n, true); tentou[n] = true; checar(n); } return; } }
      var num = String(C.whatsapp || "").replace(/\D/g, "");
      window.open("https://wa.me/" + num + "?text=" + encodeURIComponent(mensagem()), "_blank", "noopener");
      $("#pos-envio").hidden = false;
    });

    requestAnimationFrame(function () { requestAnimationFrame(function () { document.body.classList.add("pronto"); }); });
  });
})();
