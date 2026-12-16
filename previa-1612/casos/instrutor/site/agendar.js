/* =========================================================
   VOLANTE CALMO (fictício): marcar aula de direção.
   Regras e preços vêm do dados.js (window.VOLANTE), um lugar só.
   Na demonstração o pedido fica neste navegador e aparece no painel da Lu.
   ========================================================= */
(function () {
  if (!window.VC) return;
  var V = VC.V;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var esc = VC.esc, real = VC.real;
  try { if (window.top !== window.self) document.documentElement.classList.add("embutido"); } catch (e) { document.documentElement.classList.add("embutido"); }

  var q = new URLSearchParams(location.search);
  var modoAluno = q.get("aluno") === "demo";   // aluno de exemplo: Bruno, pacote de 10
  var ALUNO = "ana";
  var remarca = q.get("r"), velha = null, segFixo = 1;
  var S = VC.estado();
  var passos = modoAluno ? [3] : [1, 2, 3, 4];
  var i = 0, tentou = {};
  var P = { tipo: "", licenca: "", pacote: "", carro: "lu", dia: "", h: null, seg: 1, bairro: "", foco: [] };

  if (["avulsa", "p5", "p10"].indexOf(q.get("pacote")) > -1) P.pacote = q.get("pacote");
  if (q.get("carro") === "seu") P.carro = "seu";
  // os cartões do início já chegam com a escolha feita
  if (["primeira", "habilitado"].indexOf(q.get("tipo")) > -1) P.tipo = q.get("tipo");

  // Remarcação: o aluno chega pelo link da mensagem da Lu e só escolhe outro dia.
  if (remarca) {
    velha = S.aulas.filter(function (x) { return x.id === remarca; })[0] || null;
    if (velha) {
      var av = VC.aluno(S, velha.aluno);
      P.tipo = av.tipo; P.licenca = "sim"; P.pacote = av.pacote; P.carro = av.carro; P.bairro = velha.bairro; P.foco = (velha.foco || []).slice();
      passos = [3, 4];
      // pedido de aulas seguidas volta inteiro: o aluno escolhe um horário em que cabem todas
      segFixo = velha.seg > 1 ? velha.seg : 1; P.seg = segFixo;
    } else remarca = null;
  }

  // ---------- passo 2: carro e pacotes ----------
  function desenharPacotes() {
    $("#carros").innerHTML = Object.keys(V.carros).map(function (k) {
      return '<label><input type="radio" name="carro" value="' + k + '"' + (P.carro === k ? " checked" : "") + "><span>" + esc(V.carros[k].nome) + "</span></label>";
    }).join("");
    $("#carro-ajuda").textContent = V.carros[P.carro].desc;
    $("#pacotes").innerHTML = V.pacotes.map(function (p) {
      var v = p.preco[P.carro], por = p.aulas > 1 ? real(Math.round(v / p.aulas)) + " por aula" : "paga no dia";
      var sub = p.id === "avulsa" ? "Para treinar um ponto ou conhecer a Lu" : p.id === "p5" ? "O mínimo da regra mais três horas" : "Para quem nunca dirigiu ou quer perder o medo";
      return '<label><input type="radio" name="pacote" value="' + p.id + '"' + (P.pacote === p.id ? " checked" : "") + "><span><b>" + esc(p.nome) + "</b><i>" + esc(sub) + "</i><strong>" + real(v) + "<small>" + por + "</small></strong></span></label>";
    }).join("");
  }

  // ---------- passo 3: dias, horários, bairro, foco ----------
  function proximosDias() {
    var hoje = VC.hojeChave(), l = [];
    for (var n = 0; n <= V.diasParaFrente; n++) {
      var k = VC.somaDias(hoje, n);
      if (!VC.aberto(k)) continue;
      var livres = VC.horarios(S, k).filter(function (x) { return x.livre; }).length;
      if (n === 0 && !livres) continue;          // hoje sem vaga nem aparece
      l.push({ k: k, livres: livres });
    }
    return l;
  }
  function desenharDias() {
    var dias = proximosDias();
    if (P.dia && !dias.some(function (d) { return d.k === P.dia && d.livres; })) { P.dia = ""; P.h = null; }
    $("#dias").innerHTML = dias.map(function (d) {
      var dt = VC.deChave(d.k), rot = VC.DIAS[dt.getDay()].replace(/^./, function (c) { return c.toUpperCase(); });
      var num = String(dt.getDate()).padStart(2, "0") + "/" + String(dt.getMonth() + 1).padStart(2, "0");
      return '<label><input type="radio" name="dia" value="' + d.k + '"' + (P.dia === d.k ? " checked" : "") + (d.livres ? "" : " disabled") +
        ' aria-label="' + esc(VC.diaLongo(d.k)) + (d.livres ? "" : ", sem horário livre") + '"><span>' + rot + "<small>" + (d.livres ? num : "lotado") + "</small></span></label>";
    }).join("");
    desenharHoras();
  }
  // aulas seguidas: só com pacote e com saldo para duas
  function podeSeguidas() {
    if (remarca) return false;
    if (modoAluno) return VC.saldo(S, ALUNO).restam >= 2;
    return !!P.pacote && VC.pacote(P.pacote).aulas >= 2;
  }
  // um horário serve quando ele e os seguintes (se forem 2 aulas) estão livres
  function horasComSeg() {
    var hs = VC.horarios(S, P.dia), mapa = {};
    hs.forEach(function (x) { mapa[x.h] = x; });
    return hs.map(function (x) {
      var cabe = x.livre;
      for (var k = 1; k < P.seg && cabe; k++) cabe = !!(mapa[x.h + k] && mapa[x.h + k].livre);
      return { h: x.h, livre: cabe, cedo: x.cedo, naoCabe: x.livre && !cabe };
    });
  }
  function desenharHoras() {
    var box = $("#horas-box");
    box.hidden = !P.dia;
    if (!podeSeguidas()) P.seg = segFixo;
    $("#seg-box").hidden = !podeSeguidas();
    var r = $('input[name="seg"][value="' + P.seg + '"]'); if (r) r.checked = true;
    $("#hora-dica").textContent = P.seg > 1 ? "só os horários em que cabem as " + P.seg : "aula de 1 hora";
    if (!P.dia) return;
    var hs = horasComSeg();
    if (P.h != null && !hs.some(function (x) { return x.h === P.h && x.livre; })) P.h = null;
    $("#horas").innerHTML = hs.map(function (x) {
      return '<label><input type="radio" name="hora" value="' + x.h + '"' + (P.h === x.h ? " checked" : "") + (x.livre ? "" : " disabled") +
        ' aria-label="' + VC.hora(x.h) + (x.livre ? (P.seg > 1 ? " às " + VC.hora(x.h + P.seg) : "") : x.naoCabe ? ", não cabem " + P.seg + " aulas seguidas" : x.cedo ? ", em cima da hora" : ", ocupado") + '"><span>' + x.h + "h</span></label>";
    }).join("");
  }
  function montarFixos() {
    $("#bairro").innerHTML = '<option value="">Escolha o bairro</option>' + V.bairros.map(function (b) { return "<option" + (P.bairro === b ? " selected" : "") + ">" + esc(b) + "</option>"; }).join("");
    $("#focos").innerHTML = V.focos.map(function (f) { return '<label><input type="checkbox" name="foco" value="' + esc(f) + '"' + (P.foco.indexOf(f) > -1 ? " checked" : "") + "><span>" + esc(f) + "</span></label>"; }).join("");
    limitarFoco();
  }
  function limitarFoco() {
    var cheio = P.foco.length >= 2;
    $$('input[name="foco"]').forEach(function (c) { c.disabled = cheio && !c.checked; });
  }

  // ---------- modo aluno: o progresso que a Lu anota depois de cada aula ----------
  function progressoAluno() {
    if (!VC.progresso) return "";
    var pr = VC.progresso(S, ALUNO), ROT = { domina: "Já domina", treinando: "Treinando", falta: "A treinar" };
    return '<div class="prog-aluno"><p class="prog-aluno__t"><b>Seu progresso</b> · ' + (pr.domina ? "você já domina " + pr.domina + " de " + pr.total : "começando") + "</p>" +
      '<ul class="prog-aluno__lista">' + pr.itens.map(function (x) {
        return '<li class="prog-aluno__i prog-aluno__i--' + x.estado + '">' + esc(x.nome) + "<small>" + ROT[x.estado] + "</small></li>";
      }).join("") + "</ul>" +
      (pr.ultimaNota ? '<p class="prog-aluno__nota">Da ' + esc(V.instrutora) + ", na aula de " + esc(VC.diaCurto(pr.ultimaNota.dia)) + ": “" + esc(pr.ultimaNota.nota) + "”</p>" : "") + "</div>";
  }

  // ---------- modo aluno: o pacote que já existe ----------
  function desenharPacoteAluno() {
    var a = VC.aluno(S, ALUNO), sd = VC.saldo(S, ALUNO), p = VC.pacote(a.pacote);
    P.pacote = a.pacote; P.carro = a.carro; P.tipo = a.tipo; P.licenca = "sim"; if (!P.bairro) P.bairro = a.bairro;
    var prox = VC.aulasDo(S, ALUNO).filter(function (x) { return x.status === "confirmada" || x.status === "pendente"; })[0];
    var cont = "";
    for (var n = 0; n < sd.total; n++) cont += "<i" + (n < sd.feitas + sd.faltas ? ' class="feita"' : n < sd.feitas + sd.faltas + sd.marcadas ? ' class="marcada"' : "") + "></i>";
    $("#pacote-aluno").innerHTML =
      '<p class="pacote-aluno__t" id="t-pacote-aluno">Oi, ' + esc(VC.primeiro(a.nome)) + ". Faltam " + sd.restam + " de " + sd.total + " aulas.</p>" +
      "<p>" + esc(p.nome) + ", " + esc(V.carros[a.carro].nome.replace(/^N/, "n")) + ".</p>" +
      '<div class="contador" role="img" aria-label="' + sd.feitas + " feitas, " + sd.marcadas + " marcadas, " + sd.restam + ' para marcar">' + cont + "</div>" +
      '<p class="legenda"><span class="l-feita">' + (sd.feitas + sd.faltas) + ' feitas</span><span class="l-marcada">' + sd.marcadas + " marcada" + (sd.marcadas === 1 ? "" : "s") + "</span><span>" + sd.restam + " para marcar</span></p>" +
      '<p class="pacote-aluno__pag">' + (sd.aReceber ? "Pago " + real(a.valor - sd.aReceber) + " de " + real(a.valor) + ". Falta <b>" + real(sd.aReceber) + "</b>, por Pix, combinado com a Lu." : "Pacote pago.") + "</p>" +
      progressoAluno() +
      (prox ? '<p class="pacote-aluno__prox">Próxima: <b>' + esc(VC.quandoTexto(prox)) + "</b>, no " + esc(prox.bairro) + (prox.status === "pendente" ? " (esperando a Lu confirmar)" : "") + ".</p>" : "") +
      '<button type="button" class="sair-aluno" id="sair-aluno">Não sou ' + (a.nome.indexOf("Ana") === 0 ? "a " : "o ") + esc(VC.primeiro(a.nome)) + ', quero marcar do começo</button>';
    $("#pacote-aluno").hidden = false;
    $("#t-agenda").innerHTML = "Marcar a próxima aula <em>do seu pacote.</em>";
    $("#agenda-lead").textContent = "Aluno de exemplo da demonstração. No site de verdade, o aluno entra pelo link que a Lu manda no WhatsApp.";
    $("#cab-passos").hidden = true;
    $(".lateral__nota").textContent = "A aula já está paga no pacote. Desmarcou com " + V.cancelaAteHoras + " horas de antecedência, ela volta para o pacote.";
    if (!sd.restam) {
      $("#form").hidden = true;
      $("#pacote-aluno").insertAdjacentHTML("beforeend", '<p class="pacote-aluno__prox">As aulas do pacote já estão todas marcadas. Para comprar mais, <a class="link-claro" href="agendar.html">comece um pacote novo</a>.</p>');
    }
  }

  // ---------- valores e ficha ----------
  function preco() { return P.pacote ? VC.precoPacote(P.pacote, P.carro) : 0; }
  function linhas() {
    var L = [], p = VC.pacote(P.pacote);
    if (!modoAluno && P.tipo) L.push(["Para quê", P.tipo === "primeira" ? "Primeira habilitação" : "Já tenho CNH"]);
    if (p) L.push(["Aulas", modoAluno ? "Aula " + (VC.saldo(S, ALUNO).total - VC.saldo(S, ALUNO).restam + 1) + " de " + p.aulas + " do pacote" : p.nome]);
    if (P.pacote) L.push(["Carro", V.carros[P.carro].nome]);
    if (P.dia) L.push(["Quando", P.h != null ? VC.quandoTexto({ dia: P.dia, h: P.h, seg: P.seg }) : VC.diaLongo(P.dia)]);
    if (P.seg > 1) L.push(["Seguidas", P.seg + " aulas, " + P.seg + " horas"]);
    if (P.bairro) L.push(["Começa no", P.bairro]);
    if (P.foco.length) L.push(["Treinar", P.foco.join(", ")]);
    return L;
  }
  function htmlFicha(titulo) {
    var L = linhas();
    return '<div class="ficha__cab">' + esc(titulo || "Pedido de aula") + "<small>" + (modoAluno ? "pacote" : "prévia") + "</small></div>" +
      (L.length ? "<dl>" + L.map(function (l) { return "<div><dt>" + esc(l[0]) + "</dt><dd>" + esc(l[1]) + "</dd></div>"; }).join("") + "</dl>" : '<p class="ficha__vazio">Comece dizendo para que é a aula. O pedido vai se montando aqui.</p>') +
      (modoAluno ? '<div class="ficha__total"><small>Valor</small><b>já no pacote</b></div>' : '<div class="ficha__total"><small>Valor</small><b>' + (P.pacote ? real(preco()) : "…") + "</b></div>");
  }
  function atualizar() {
    $("#valor").textContent = modoAluno ? "já no pacote" : P.pacote ? real(preco()) + (VC.pacote(P.pacote).aulas > 1 ? " · " + VC.pacote(P.pacote).aulas + " aulas" : "") : "escolha as aulas";
    $("#ficha-lado").innerHTML = htmlFicha();
    if (passos[i] === 4) $("#ficha-4").innerHTML = htmlFicha() + '<div class="ficha__mudar"><button type="button" class="ficha__editar" data-ir="1">Mudar as aulas</button> · <button type="button" class="ficha__editar" data-ir="2">Mudar o dia</button></div>';
    $("#licenca-box").hidden = P.tipo !== "primeira";
    $("#sem-licenca").hidden = !(P.tipo === "primeira" && P.licenca === "nao");
  }

  // ---------- validação: só depois de tentar seguir ou sair do campo ----------
  function erro(id, msg, campo) {
    var el = $("#" + id); if (el) el.textContent = msg || "";
    if (campo) { if (msg) campo.setAttribute("aria-invalid", "true"); else campo.removeAttribute("aria-invalid"); }
    return !msg;
  }
  function digitos() { return $("#whats").value.replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, ""); }
  function msgWhats() {
    var d = digitos();
    if (!d) return "Diga seu WhatsApp para Lu confirmar a aula.";
    if (d.length < 10 || d.length > 11) return "Confira o número: DDD e mais 8 ou 9 dígitos.";
    return "";
  }
  function msgNome() { return $("#nome").value.trim().length >= 2 ? "" : "Diga seu nome para Lu saber com quem fala."; }
  function checar(n) {
    var ok = true;
    if (n === 1) {
      ok = erro("tipo-erro", P.tipo ? "" : "Escolha uma das duas opções.");
      if (P.tipo === "primeira") {
        if (!P.licenca) ok = erro("licenca-erro", "Diga se já tem a licença.") && ok;
        else if (P.licenca === "nao") ok = erro("licenca-erro", "A aula prática só pode acontecer com a licença. Veja o passo a passo acima.") && ok;
      }
    }
    if (n === 2) ok = erro("pacote-erro", P.pacote ? "" : "Escolha quantas aulas.");
    if (n === 3) {
      ok = erro("dia-erro", P.dia ? "" : "Escolha o dia.");
      if (P.dia) ok = erro("hora-erro", P.h != null ? "" : "Escolha o horário.") && ok;
      ok = erro("bairro-erro", P.bairro ? "" : "Escolha onde a aula começa.", $("#bairro")) && ok;
    }
    if (n === 4) {
      ok = erro("nome-erro", msgNome(), $("#nome"));
      ok = erro("whats-erro", msgWhats(), $("#whats")) && ok;
      ok = erro("aceite-erro", $("#aceite").checked ? "" : "Marque que leu os Termos e a Política para pedir a aula.") && ok;
    }
    if (!ok) {
      var p = $(".etapa.ativa .erro:not(:empty)");
      if (p) {
        var alvo = p.closest(".grupo, .aceite"), f = alvo && $("input:not([disabled]), select", alvo);
        if (f) f.focus({ preventScroll: true });
        p.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      }
    }
    return !!ok;
  }

  function ir(k, voltando) {
    i = k;
    var n = passos[i];
    if (n === 2) desenharPacotes();
    if (n === 3) { S = VC.estado(); desenharDias(); }
    $$(".etapa").forEach(function (f) { var a = +f.getAttribute("data-etapa") === n; f.classList.toggle("ativa", a); f.classList.toggle("volta", a && !!voltando); });
    $("#barra").style.width = ((i + 1) / passos.length * 100) + "%";
    $("#etapa-n").textContent = "Passo " + (i + 1) + " de " + passos.length;
    $("#voltar").hidden = i === 0;
    $("#seguir").hidden = i === passos.length - 1;
    $("#pedir").hidden = i !== passos.length - 1;
    atualizar();
    var t = $(".etapa.ativa .etapa__t");
    if (t && document.activeElement && document.activeElement !== document.body && document.activeElement.closest && document.activeElement.closest("#form")) { t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: true }); }
    var topo = $("#form").getBoundingClientRect().top + scrollY - 100;
    if (scrollY > topo) scrollTo({ top: topo, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  var fichaTexto = "";
  function codigo() { return "VC-" + Math.random().toString(36).slice(2, 6).toUpperCase(); }

  function pedir() {
    for (var k = 0; k < passos.length; k++) {
      tentou[passos[k]] = true;
      if (!checar(passos[k])) { if (k !== i) { ir(k, true); checar(passos[k]); } return; }
    }
    S = VC.estado();
    // o horário pode ter sido tomado em outra aba
    if (!horasComSeg().some(function (x) { return x.h === P.h && x.livre; })) { P.h = null; ir(passos.indexOf(3), true); desenharHoras(); erro("hora-erro", "Esse horário acabou de ser ocupado. Escolha outro."); return; }
    var id, n = 1;
    if (modoAluno) {
      id = ALUNO; var sd = VC.saldo(S, ALUNO); n = sd.total - sd.restam + 1;
    } else if (remarca) {
      id = velha.aluno; n = velha.n || 1;
    } else {
      id = VC.novoId();
      S.alunos.push({ id: id, nome: $("#nome").value.trim().replace(/\s+/g, " "), whats: digitos(), tipo: P.tipo, pacote: P.pacote, carro: P.carro, bairro: P.bairro,
        total: VC.pacote(P.pacote).aulas, valor: preco(), desde: VC.hojeChave(), novo: true, doSite: true });
    }
    var aula = { id: id + "-" + Date.now().toString(36), aluno: id, dia: P.dia, h: P.h, status: "pendente", n: n, foco: P.foco.slice(), bairro: P.bairro, criado: Date.now(), doSite: true };
    if (remarca) aula.remarcaDe = remarca;
    S.aulas.push(aula);
    // aulas seguidas: cada hora é uma aula do pacote; a segunda anda junto com a primeira no painel
    if (P.seg > 1) {
      aula.seg = P.seg;
      for (var s2 = 1; s2 < P.seg; s2++) S.aulas.push({ id: aula.id + "-" + s2, aluno: id, dia: P.dia, h: P.h + s2, status: "pendente", n: n + s2, foco: P.foco.slice(), bairro: P.bairro, criado: aula.criado, doSite: true, junto: aula.id });
    }
    var salvou = VC.salvar(S);
    var a = VC.aluno(S, id);
    $("#feito-txt").textContent = "Pedido " + codigo() + ". O horário de " + VC.quandoTexto(aula) +
      " fica guardado para você até a Lu responder. A confirmação chega no WhatsApp " + (modoAluno ? "que ela já tem." : VC.foneBonito(a.whats) + ".");
    $("#ficha-feito").innerHTML = htmlFicha("Pedido de " + VC.primeiro(a.nome));
    var cod = $("#feito-txt").textContent.match(/VC-\w+/);
    fichaTexto = ["Pedido de aula " + (cod ? cod[0] : "") + (remarca ? " (remarcação)" : ""), ""].concat(linhas().map(function (l) { return l[0] + ": " + l[1]; }))
      .concat(["Nome: " + a.nome, "WhatsApp: " + VC.foneBonito(a.whats)]).join("\n");
    $("#zap-texto").textContent = fichaTexto;
    if (!salvou) $(".feito__demo").innerHTML = "<b>Isto é uma demonstração.</b> Nada foi enviado, e este navegador não deixou guardar o pedido, então ele não vai aparecer no painel.";
    $("#form").hidden = true; $("#pacote-aluno").hidden = true; $(".agenda__cab").hidden = true; $(".lateral").hidden = true;
    var f = $("#feito"); f.hidden = false; f.focus({ preventScroll: true });
    scrollTo({ top: 0, behavior: "auto" });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var form = $("#form");
    if (modoAluno) desenharPacoteAluno();
    if (remarca) {
      var ar = VC.aluno(S, velha.aluno);
      $("#t-agenda").innerHTML = "Escolha outro horário. <em>O pacote continua o mesmo.</em>";
      $("#agenda-lead").textContent = VC.quandoTexto(velha).replace(/^./, function (c) { return c.toUpperCase(); }) + " não deu para a Lu. Escolha outro dia e horário" + (segFixo > 1 ? " em que caibam as " + segFixo + " aulas seguidas" : "") + "; seus dados já estão aqui.";
      $("#nome").value = ar.nome; $("#whats").value = VC.foneBonito(ar.whats);
      $("#aceite").checked = true;
    }
    montarFixos();
    if (P.tipo) { var rt = $('input[name="tipo"][value="' + P.tipo + '"]'); if (rt) rt.checked = true; }
    ir(0);

    form.addEventListener("change", function (e) {
      var el = e.target, nm = el.name;
      if (nm === "tipo") { P.tipo = el.value; erro("tipo-erro", ""); if (P.tipo !== "primeira") { P.licenca = ""; erro("licenca-erro", ""); } }
      if (nm === "licenca") { P.licenca = el.value; erro("licenca-erro", ""); }
      if (nm === "carro") { P.carro = el.value; desenharPacotes(); }
      if (nm === "pacote") { P.pacote = el.value; erro("pacote-erro", ""); desenharHoras(); }
      if (nm === "seg") { P.seg = +el.value; erro("hora-erro", ""); desenharHoras(); }
      if (nm === "dia") { P.dia = el.value; P.h = null; erro("dia-erro", ""); erro("hora-erro", ""); desenharHoras(); }
      if (nm === "hora") { P.h = +el.value; erro("hora-erro", ""); }
      if (el.id === "bairro") { P.bairro = el.value; erro("bairro-erro", "", el); }
      if (nm === "foco") { P.foco = $$('input[name="foco"]:checked').map(function (x) { return x.value; }); limitarFoco(); }
      if (el.id === "aceite") erro("aceite-erro", "");
      atualizar();
    });
    form.addEventListener("input", function (e) {
      if (e.target.getAttribute("aria-invalid") === "true") { e.target.removeAttribute("aria-invalid"); var m = $("#" + e.target.id + "-erro"); if (m) m.textContent = ""; }
    });
    form.addEventListener("focusout", function (e) {
      if (e.target.id === "nome" && (tentou[4] || e.target.value)) erro("nome-erro", msgNome(), e.target);
      if (e.target.id === "whats" && (tentou[4] || e.target.value)) erro("whats-erro", msgWhats(), e.target);
    });
    form.addEventListener("click", function (e) {
      var b = e.target.closest("[data-ir]");
      if (b) ir(passos.indexOf(+b.getAttribute("data-ir") === 1 ? 2 : 3), true);
    });
    $("#perguntar").addEventListener("click", function () {
      var t = "Oi, Lu! Vim pelo site do " + V.marca + ". Ainda não tenho a Licença de Aprendizagem. Posso já deixar as aulas combinadas para depois da prova teórica?";
      window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank", "noopener");
    });
    $("#seguir").addEventListener("click", function () { tentou[passos[i]] = true; if (checar(passos[i])) ir(i + 1); });
    $("#voltar").addEventListener("click", function () { ir(i - 1, true); });
    $("#pedir").addEventListener("click", pedir);
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    form.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && e.target.tagName === "INPUT" && e.target.type !== "checkbox" && e.target.type !== "radio") { e.preventDefault(); (i < passos.length - 1 ? $("#seguir") : $("#pedir")).click(); }
    });
    $("#mandar-ficha").addEventListener("click", function () {
      var emb = document.documentElement.classList.contains("embutido");
      $("#zap-previa").hidden = false;
      if (!emb) window.open("https://wa.me/?text=" + encodeURIComponent(fichaTexto), "_blank", "noopener");
      $("#mandar-ficha").textContent = "Ficha enviada para a Lu";
      $("#mandar-ficha").disabled = true;
    });
    var sair = $("#sair-aluno");
    if (sair) sair.addEventListener("click", function () { location.href = "agendar.html"; });
  });
})();
