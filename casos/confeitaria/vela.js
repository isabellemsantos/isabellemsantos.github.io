/* Estudo de caso 2 · Doce Vela (exemplo fictício).
   Movimento da página e simulação do formulário de encomenda, guiada por Anterior e Próximo.
   Não envia nada e não guarda nada: tudo acontece só no navegador. */
(function () {
  "use strict";
  var calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var temIO = "IntersectionObserver" in window;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  requestAnimationFrame(function () { requestAnimationFrame(function () { document.body.classList.add("pronto"); }); });

  /* ---------- títulos linha por linha ---------- */
  function partirLinhas(h) {
    var texto = h.textContent.trim();
    var palavras = texto.split(/\s+/);
    h.textContent = "";
    var spans = palavras.map(function (p, i) {
      var s = document.createElement("span");
      s.textContent = p + (i < palavras.length - 1 ? " " : "");
      h.appendChild(s);
      return s;
    });
    var linhas = [], topo = null;
    spans.forEach(function (s) {
      if (s.offsetTop !== topo) { linhas.push([]); topo = s.offsetTop; }
      linhas[linhas.length - 1].push(s.textContent);
    });
    h.textContent = "";
    h.setAttribute("aria-label", texto);
    linhas.forEach(function (l, i) {
      var fora = document.createElement("span");
      fora.className = "linha";
      fora.setAttribute("aria-hidden", "true");
      var dentro = document.createElement("span");
      dentro.textContent = l.join("");
      dentro.style.transitionDelay = (i * 0.09) + "s";
      fora.appendChild(dentro);
      h.appendChild(fora);
    });
    h._texto = texto;
  }
  function devolverTexto(h) {
    setTimeout(function () { if (h._texto) { h.textContent = h._texto; h.removeAttribute("aria-label"); } }, 1400);
  }

  var titulos = $$("[data-linhas]");
  var sobe = $$("[data-sobe]");

  function revelar(el) {
    el.classList.add("ver");
    if (el.hasAttribute("data-linhas")) devolverTexto(el);
    var n = el.querySelector("[data-conta-ate]");
    if (n) contar(n, 0, +n.getAttribute("data-conta-ate"), 1100);
  }

  function prepararMovimento() {
    if (calmo || !temIO) { titulos.concat(sobe).forEach(function (e) { e.classList.add("ver"); }); return; }
    titulos.forEach(partirLinhas);
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { revelar(e.target); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.15 });
    titulos.concat(sobe).forEach(function (e) { io.observe(e); });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(prepararMovimento); else prepararMovimento();

  /* ---------- números que contam ---------- */
  function fmt(n) { return Math.round(n).toLocaleString("pt-BR"); }
  function contar(el, de, ate, ms) {
    if (el._raf) cancelAnimationFrame(el._raf);
    if (calmo || de === ate) { el.textContent = fmt(ate); return; }
    var t0 = null;
    function passo(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / ms);
      var e = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(de + (ate - de) * e);
      if (p < 1) el._raf = requestAnimationFrame(passo);
    }
    el._raf = requestAnimationFrame(passo);
  }

  /* ---------- conversa do problema ---------- */
  var zap = $("#zap");
  if (zap) {
    if (!temIO || calmo) zap.classList.add("ver");
    else {
      var oz = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { zap.classList.add("ver"); oz.disconnect(); }
      }, { threshold: 0.35 });
      oz.observe(zap);
    }
  }

  /* ---------- capítulo atual no menu ---------- */
  var links = $$(".capitulos a");
  if (links.length && temIO) {
    var vis = {};
    var oc = new IntersectionObserver(function (es) {
      es.forEach(function (e) { vis[e.target.id] = e.isIntersecting; });
      var atual = null;
      links.forEach(function (a) { if (!atual && vis[a.getAttribute("href").slice(1)]) atual = a; });
      links.forEach(function (a) { if (a === atual) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
      if (atual) { var ol = atual.parentNode.parentNode; if (ol.scrollWidth > ol.clientWidth) ol.scrollTo({ left: atual.offsetLeft - 20, behavior: calmo ? "auto" : "smooth" }); }
    }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(function (a) { var s = document.getElementById(a.getAttribute("href").slice(1)); if (s) oc.observe(s); });
  }


  /* ================= simulação do formulário ================= */
  var sim = $("#sim");
  if (sim) iniciarSimulacao();

  function iniciarSimulacao() {
    var TAM = { pp: ["Até 10 pessoas", "1 kg", 120], p: ["Até 15 pessoas", "1,5 kg", 160], m: ["20 a 25 pessoas", "2,5 kg", 250], g: ["30 a 40 pessoas", "4 kg", 390] };
    var DIAS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
    var DIAS_LONGOS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
    var ANTECEDENCIA = 5, ENTREGA = [2, 3, 4, 5, 6];
    var ORDEM = ["ocasiao", "tamanho", "sabor", "data", "ficha"];
    var HORA = { ocasiao: "20:14", tamanho: "20:14", sabor: "20:15", data: "20:15", ficha: "20:16" };

    var vForm = $("#v-form"), vZap = $("#v-zap"), corpo = $("#f-corpo"), etapas = $$(".f-etapa");
    var fOnde = $("#f-onde"), fBarra = $("#f-barra"), fValor = $("#f-valor"), fSeguir = $("#f-seguir");
    var limite = $("#f-limite"), aviso = $("#f-aviso"), ok = $("#f-ok"), diasBox = $("#f-dias"), msgs = $("#msgs");
    var hora = $("#t-hora"), onde = $("#onde"), abas = $$(".aba"), passos = $$(".passo");
    var btAnt = $("#anterior"), btProx = $("#proximo"), btFim = $("#fim");
    var timers = [], cenaAtual = null;
    var est = { oc: "", tam: "", rec: [], dia: null };

    function depois(ms, fn) { timers.push(setTimeout(fn, calmo ? 0 : ms)); }
    function parar() { timers.forEach(clearTimeout); timers = []; }
    function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
    function ponto() { var d = el("span", "ponto"); d.setAttribute("aria-hidden", "true"); return d; }
    function tirarPontos(box) { $$(".ponto", box).forEach(function (p) { p.remove(); }); }
    function pressionar(lista, fn) { lista.forEach(function (b) { b.setAttribute("aria-pressed", String(!!fn(b))); }); }
    function animar(e, cls) { if (calmo) return; e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); }

    /* datas: a partir de amanhã, no fuso de São Paulo */
    function hoje() {
      try { var p = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date()).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
      catch (e) { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
    }
    var H = hoje(), DATAS = [];
    for (var k = 1; k <= 8; k++) { var d = new Date(H); d.setDate(H.getDate() + k); DATAS.push({ d: d, k: k, livre: ENTREGA.indexOf(d.getDay()) >= 0 }); }
    DATAS.forEach(function (x, i) {
      var b = el("button", "dia" + (x.k < ANTECEDENCIA ? " perto" : ""));
      b.type = "button";
      b.setAttribute("data-i", i);
      b.setAttribute("aria-pressed", "false");
      b.setAttribute("aria-label", DIAS_LONGOS[x.d.getDay()] + ", dia " + x.d.getDate() + (x.livre ? (x.k < ANTECEDENCIA ? ", em cima da hora" : "") : ", sem entregas"));
      if (!x.livre) b.disabled = true;
      b.appendChild(el("small", "", DIAS[x.d.getDay()]));
      b.appendChild(el("b", "", String(x.d.getDate())));
      diasBox.appendChild(b);
    });
    var botoesDia = $$(".dia", diasBox);
    function primeiraLivre(perto) { for (var i = 0; i < DATAS.length; i++) if (DATAS[i].livre && (perto ? DATAS[i].k < ANTECEDENCIA : DATAS[i].k >= ANTECEDENCIA)) return i; return -1; }
    function dataBonita(x) { return DIAS_LONGOS[x.d.getDay()] + ", " + ("0" + x.d.getDate()).slice(-2) + "/" + ("0" + (x.d.getMonth() + 1)).slice(-2); }

    function valor() {
      if (!est.tam) return 0;
      return TAM[est.tam][2] + est.rec.reduce(function (s, r) { var b = $('[data-rec="' + r + '"]'); return s + (b ? +b.getAttribute("data-mais") : 0); }, 0);
    }
    function mostrarValor(pular) {
      var v = valor(), antes = fValor._v || 0;
      fValor._v = v;
      if (!v) { fValor.textContent = "escolha o tamanho"; fValor.classList.add("vazio"); return; }
      fValor.classList.remove("vazio");
      if (pular || calmo) { fValor.textContent = "R$ " + fmt(v); return; }
      contarReal(antes, v);
      animar(fValor, "salta");
    }
    function contarReal(de, ate) {
      if (fValor._raf) cancelAnimationFrame(fValor._raf);
      var t0 = null;
      function passo(t) {
        if (!t0) t0 = t;
        var p = Math.min(1, (t - t0) / 500), e = 1 - Math.pow(1 - p, 4);
        fValor.textContent = "R$ " + fmt(de + (ate - de) * e);
        if (p < 1) fValor._raf = requestAnimationFrame(passo);
      }
      fValor._raf = requestAnimationFrame(passo);
    }

    /* ---------- cada passo do formulário ---------- */
    function pintar() {
      pressionar($$("[data-oc]"), function (b) { return b.getAttribute("data-oc") === est.oc; });
      pressionar($$("[data-tam]"), function (b) { return b.getAttribute("data-tam") === est.tam; });
      pressionar($$("[data-rec]"), function (b) { return est.rec.indexOf(b.getAttribute("data-rec")) >= 0; });
      pressionar(botoesDia, function (b) { return est.dia === +b.getAttribute("data-i"); });
      var x = est.dia === null ? null : DATAS[est.dia];
      aviso.hidden = !(x && x.k < ANTECEDENCIA);
      ok.hidden = !(x && x.k >= ANTECEDENCIA);
    }

    function mostrarEtapa(nome, anima) {
      etapas.forEach(function (e) {
        var liga = e.getAttribute("data-etapa") === nome;
        if (liga && e.hidden && anima) animar(e, "troca");
        e.hidden = !liga;
      });
      var n = ORDEM.indexOf(nome) + 1;
      fOnde.textContent = "Passo " + n + " de 5";
      fBarra.style.width = (n / 5 * 100) + "%";
      corpo.scrollTop = 0;
    }

    function trocarTela(zap, anima) {
      var mostra = zap ? vZap : vForm, esconde = zap ? vForm : vZap;
      if (mostra.hidden && anima) animar(mostra, "troca");
      mostra.hidden = false; esconde.hidden = true;
    }

    function mostrarFim() { corpo.scrollTo({ top: corpo.scrollHeight, behavior: calmo ? "auto" : "smooth" }); }
    function colocarPonto(sel) { tirarPontos(vForm); var b = $(sel, vForm); if (b) b.appendChild(ponto()); }

    function balao(nos, cls, h, anima) {
      var b = el("div", "b " + cls);
      nos.forEach(function (n) { b.appendChild(n); });
      b.appendChild(el("time", "", h));
      if (anima && !calmo) b.classList.add("chega");
      msgs.appendChild(b);
      msgs.scrollTop = msgs.scrollHeight;
      return b;
    }
    function linha(k, v) { var p = el("p"); var b = el("span", "k", k + ": "); p.appendChild(b); p.appendChild(document.createTextNode(v)); return p; }

    function montarFicha(anima) {
      msgs.textContent = "";
      var oc = est.oc || "Aniversário adulto", tam = TAM[est.tam || "m"], rec = est.rec.length ? est.rec : ["Brigadeiro"];
      var di = est.dia !== null ? est.dia : primeiraLivre(false), x = DATAS[di];
      var v = valor() || (TAM.m[2]);
      var perto = x.k < ANTECEDENCIA;
      var nos = [el("p", "tit", "Encomenda · Doce Vela"),
        linha("Ocasião", oc),
        linha("Tamanho", tam[0] + " (" + tam[1] + "), redondo"),
        linha("Massa", "Chocolate"),
        linha("Recheio", rec.join(" e ")),
        linha("Cobertura", "Ganache de chocolate"),
        linha("Data", dataBonita(x) + ", tarde" + (perto ? " (em cima da hora: confirmar)" : "")),
        linha("Como", "Retirar no ateliê"),
        linha("Valor estimado", "R$ " + fmt(v)),
        linha("Nome", "Marina"),
        el("p", "fim", "Pode confirmar o valor e a data?")];
      var resposta = perto
        ? "Oi, Marina! Anotei tudo. Para " + DIAS_LONGOS[x.d.getDay()] + " ainda consigo encaixar à tarde. Fica R$ " + fmt(v) + ", te confirmo agora."
        : "Oi, Marina! Anotei tudo. " + DIAS_LONGOS[x.d.getDay()].replace(/^./, function (c) { return c.toUpperCase(); }) + " à tarde está livre, e o valor fica R$ " + fmt(v) + ". Combinado?";
      if (!anima || calmo) {
        balao(nos, "b--in b--ficha", "20:16", false);
        balao([el("p", "", resposta)], "b--out", "20:19", false);
        return;
      }
      var dig;
      depois(350, function () { dig = el("div", "b b--in b--digitando"); dig.setAttribute("aria-hidden", "true"); dig.appendChild(el("i")); dig.appendChild(el("i")); dig.appendChild(el("i")); msgs.appendChild(dig); });
      depois(1300, function () { if (dig) dig.remove(); balao(nos, "b--in b--ficha", "20:16", true); });
      depois(3000, function () { balao([el("p", "", resposta)], "b--out", "20:19", true); });
    }

    function marcarPasso(nome) {
      var i = ORDEM.indexOf(nome);
      passos.forEach(function (p) { p.classList.toggle("ativo", p.getAttribute("data-cena") === nome); });
      abas.forEach(function (a, j) { a.setAttribute("aria-pressed", String(j === i)); if (j === i) a.classList.add("visto"); });
      var aba = abas[i]; if (aba && aba.parentNode.scrollWidth > aba.parentNode.clientWidth) aba.parentNode.scrollTo({ left: aba.offsetLeft - 20, behavior: calmo ? "auto" : "smooth" });
      onde.textContent = (i + 1) + " de 5";
      btAnt.disabled = i === 0;
      btProx.hidden = i === ORDEM.length - 1;
      btFim.hidden = i !== ORDEM.length - 1;
    }

    function rodar(nome, anima) {
      parar();
      cenaAtual = nome;
      marcarPasso(nome);
      hora.textContent = HORA[nome];
      limite.hidden = true;
      if (nome === "ficha") { trocarTela(true, anima); montarFicha(anima); return; }
      trocarTela(false, anima);
      /* quem pula direto para um passo encontra o anterior já preenchido */
      if (nome !== "ocasiao" && !est.oc) est.oc = "Aniversário adulto";
      if ((nome === "sabor" || nome === "data") && !est.tam) est.tam = "m";
      if (nome === "data" && !est.rec.length) est.rec = ["Brigadeiro"];
      var antesTam = est.tam;
      if (nome === "tamanho" && !est.tam) est.tam = "m";
      if (nome === "sabor" && !est.rec.length) est.rec = ["Brigadeiro"];
      mostrarEtapa(nome, anima);
      pintar();
      fSeguir.textContent = nome === "data" ? "Mandar no WhatsApp" : "Continuar";
      fSeguir.classList.toggle("mandar", nome === "data");
      if (nome === "tamanho" && !antesTam && anima) { fValor._v = 0; mostrarValor(false); } else mostrarValor(true);
      if (nome === "ocasiao") colocarPonto(est.oc ? null : '[data-oc="Aniversário adulto"]');
      if (nome === "tamanho") colocarPonto('[data-tam="' + (est.tam === "g" ? "p" : "g") + '"]');
      if (nome === "sabor") colocarPonto(est.rec.length < 2 ? '[data-rec="Ninho com morango"]' : '[data-rec="Frutas vermelhas"]');
      if (nome === "data") colocarPonto(est.dia === null ? '[data-i="' + primeiraLivre(true) + '"]' : null);
    }

    /* ---------- toques dentro do celular ---------- */
    sim.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b || !vForm.contains(b) || b.disabled) return;
      if (b === fSeguir) { irPara(ORDEM.indexOf(cenaAtual) + 1); return; }
      if (b.hasAttribute("data-oc")) {
        est.oc = b.getAttribute("data-oc"); tirarPontos(vForm); pintar(); animar(b, "chega");
      } else if (b.hasAttribute("data-tam")) {
        est.tam = b.getAttribute("data-tam"); tirarPontos(vForm); pintar(); mostrarValor(false);
      } else if (b.hasAttribute("data-rec")) {
        var r = b.getAttribute("data-rec"), i = est.rec.indexOf(r);
        if (i >= 0) { est.rec.splice(i, 1); limite.hidden = true; }
        else if (est.rec.length >= 2) { animar(b, "nao"); limite.hidden = false; tirarPontos(vForm); mostrarFim(); return; }
        else est.rec.push(r);
        pintar(); mostrarValor(false);
        tirarPontos(vForm);
        if (est.rec.length === 2 && limite.hidden && !sim._mostrouLimite) { sim._mostrouLimite = true; colocarPonto('[data-rec]:not([aria-pressed="true"])'); }
      } else if (b.hasAttribute("data-i")) {
        est.dia = +b.getAttribute("data-i"); tirarPontos(vForm); pintar(); mostrarFim();
        if (DATAS[est.dia].k < ANTECEDENCIA && !sim._mostrouLonge) { sim._mostrouLonge = true; colocarPonto('[data-i="' + primeiraLivre(false) + '"]'); }
      }
    });

    /* os botões comandam o celular; nada muda sozinho ao rolar */
    function irPara(i) { i = Math.max(0, Math.min(ORDEM.length - 1, i)); btProx.classList.toggle("chama", false); rodar(ORDEM[i], true); trazer(); }
    function trazer() {
      if (innerWidth >= 1000) return;
      var r = abas[0].parentNode.getBoundingClientRect();
      if (r.top < 40 || r.top > 140) window.scrollBy({ top: r.top - 64, behavior: calmo ? "auto" : "smooth" });
    }
    btProx.addEventListener("click", function () { irPara(ORDEM.indexOf(cenaAtual) + 1); });
    btAnt.addEventListener("click", function () { irPara(ORDEM.indexOf(cenaAtual) - 1); });
    abas.forEach(function (a, j) { a.addEventListener("click", function () { irPara(j); }); });
    $("#repetir").addEventListener("click", function () {
      est = { oc: "", tam: "", rec: [], dia: null }; sim._mostrouLimite = sim._mostrouLonge = false; fValor._v = 0;
      abas.forEach(function (a) { a.classList.remove("visto"); });
      irPara(0);
    });

    if (temIO && !calmo) {
      var primeira = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { primeira.disconnect(); btProx.classList.add("chama"); }
      }, { threshold: 0.5 });
      primeira.observe(sim);
    }

    rodar("ocasiao", false);
  }
})();
