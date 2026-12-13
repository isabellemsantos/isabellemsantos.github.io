/* Simulação do WhatsApp Business organizado da Ateliê Nácar (fictícia).
   Mostra o que cada configuração faz: saudação, ausência, resposta rápida, catálogo e etiquetas.
   Não envia nada e não guarda nada: é só uma encenação no navegador. */
(function () {
  var sim = document.getElementById("sim");
  if (!sim) return;
  var calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;

  var SAUDACAO = "Oi! Que bom que você chamou o Ateliê Nácar 💅 Atendemos de terça a sábado, das 9h às 19h. Os serviços e preços estão no catálogo. Me diz o serviço e o dia que prefere que eu vejo um horário.";
  var AUSENCIA = "Oi! O Ateliê Nácar está fechado agora, mas sua mensagem chegou. Amanhã, a partir das 9h, a gente responde por ordem de chegada. Enquanto isso, os serviços e preços estão no catálogo.";
  var PRECOS = "Pé e mão: R$ 70 (1h20). Mão: R$ 35. Pé: R$ 40. Esmaltação em gel: R$ 90. O resto está no catálogo 💅";

  var CENAS = {
    saudacao: {
      nota: ["Saudação", "Vai sozinha pra quem escreve pela primeira vez, ou depois de 14 dias sem conversa. Já diz o horário e aponta o catálogo. Toque em Ver catálogo."],
      contato: ["J", "Juliana", "cliente nova"],
      passos: [
        { cliente: "Oi, boa tarde! Vocês fazem esmaltação em gel?", hora: "14:12" },
        { auto: SAUDACAO, hora: "14:12", catalogo: true }
      ]
    },
    ausencia: {
      nota: ["Mensagem de ausência", "Liga sozinha fora do horário que está no perfil. A dona estava em casa e não precisou pegar o celular. A cliente sabe quando vai ter resposta."],
      contato: ["P", "Patrícia", "cliente nova"],
      passos: [
        { cliente: "Tem horário amanhã cedo?", hora: "21:40" },
        { auto: AUSENCIA, hora: "21:40", catalogo: true }
      ]
    },
    atalho: {
      nota: ["Resposta rápida", "Não é robô. Ela digita a barra, escolhe o atalho e envia, e dá pra editar antes. Dois toques em vez de um parágrafo."],
      contato: ["R", "Renata", "cliente"],
      passos: [
        { cliente: "Quanto tá pé e mão?", hora: "15:02" },
        { atalho: PRECOS, hora: "15:03" }
      ]
    },
    etiquetas: {
      nota: ["Etiquetas", "Cada conversa ganha uma etiqueta: Nova cliente, Agendada ou A cobrar. No fim do dia, um filtro mostra só quem ainda falta pagar. Toque nos filtros pra testar."],
      lista: "cobrar"
    }
  };

  var botoes = [].slice.call(sim.querySelectorAll(".sim__op"));
  var nota = document.getElementById("sim-nota");
  var views = { conversa: document.getElementById("v-conversa"), catalogo: document.getElementById("v-catalogo"), lista: document.getElementById("v-lista") };
  var msgs = document.getElementById("msgs");
  var campo = document.getElementById("campo");
  var campoTxt = document.getElementById("campo-txt");
  var atalhos = document.getElementById("atalhos");
  var filtros = [].slice.call(sim.querySelectorAll(".t-filtros button"));
  var linhas = [].slice.call(sim.querySelectorAll(".t-lista li"));
  var total = document.getElementById("lista-total");
  var timers = [];

  function depois(ms, fn) { timers.push(setTimeout(fn, calmo ? 0 : ms)); }
  function parar() { timers.forEach(clearTimeout); timers = []; }

  function mostrar(nome) {
    Object.keys(views).forEach(function (k) { views[k].hidden = k !== nome; });
  }

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt) e.textContent = txt;
    return e;
  }

  function rolar() { msgs.scrollTop = msgs.scrollHeight; }

  function balao(passo, animar) {
    var b;
    if (passo.cliente) {
      b = el("p", "b b--in", passo.cliente);
    } else {
      b = el("div", "b b--out");
      if (passo.auto) b.appendChild(el("span", "b__tag", "Automática"));
      b.appendChild(el("p", "", passo.auto || passo.atalho));
      if (passo.catalogo) {
        var bt = el("button", "b__card", "Ver catálogo");
        bt.type = "button";
        bt.setAttribute("data-ir", "catalogo");
        b.appendChild(bt);
      }
    }
    b.appendChild(el("time", "", passo.hora));
    if (animar && !calmo) b.classList.add("entra");
    msgs.appendChild(b);
    rolar();
  }

  function digitando() {
    var d = el("div", "b b--out b--digitando");
    d.setAttribute("aria-hidden", "true");
    d.appendChild(el("i")); d.appendChild(el("i")); d.appendChild(el("i"));
    msgs.appendChild(d); rolar();
    return d;
  }

  function campoVazio() { campoTxt.textContent = "Mensagem"; campo.classList.remove("cheio"); atalhos.hidden = true; marcarAtalho(false); }
  function marcarAtalho(on) { var li = atalhos.querySelector("[data-atalho]"); if (li) li.classList.toggle("ativo", on); }

  function filtrar(f, animar) {
    var n = 0;
    filtros.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-f") === f)); });
    linhas.forEach(function (li) {
      var ok = f === "todas" || li.getAttribute("data-et") === f;
      li.classList.toggle("some", !ok);
      li.classList.remove("entra");
      if (ok) { n++; if (animar && !calmo) { void li.offsetWidth; li.classList.add("entra"); } }
    });
    total.textContent = f === "todas" ? n + " conversas" : n + (n === 1 ? " conversa" : " conversas") + " com essa etiqueta";
  }

  function rodar(nome, animar) {
    var c = CENAS[nome];
    parar();
    botoes.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-cena") === nome)); });
    nota.innerHTML = "";
    nota.appendChild(el("b", "", c.nota[0]));
    nota.appendChild(el("p", "", c.nota[1]));

    if (c.lista) {
      mostrar("lista");
      filtrar("todas", false);
      if (animar) depois(700, function () { filtrar(c.lista, true); });
      else filtrar(c.lista, false);
      return;
    }

    mostrar("conversa");
    campoVazio();
    document.getElementById("c-av").textContent = c.contato[0];
    document.getElementById("c-nome").textContent = c.contato[1];
    document.getElementById("c-sub").textContent = c.contato[2];
    msgs.innerHTML = "";

    if (!animar) { c.passos.forEach(function (p) { balao(p, false); }); return; }

    var t = 300;
    c.passos.forEach(function (p) {
      if (p.cliente) { depois(t, function () { balao(p, true); }); t += 900; return; }
      if (p.auto) {
        var d;
        depois(t, function () { d = digitando(); });
        depois(t + 1100, function () { if (d) d.remove(); balao(p, true); });
        t += 1400; return;
      }
      if (p.atalho) {
        depois(t, function () { campoTxt.textContent = "/"; campo.classList.add("cheio"); atalhos.hidden = false; });
        depois(t + 900, function () { marcarAtalho(true); });
        depois(t + 1600, function () { atalhos.hidden = true; marcarAtalho(false); campoTxt.textContent = p.atalho.slice(0, 34) + "…"; });
        depois(t + 2500, function () { campoVazio(); balao(p, true); });
        t += 2800;
      }
    });
  }

  botoes.forEach(function (b) {
    b.addEventListener("click", function () {
      rodar(b.getAttribute("data-cena"), true);
      if (innerWidth < 1000) {
        var r = document.querySelector(".sim__fone").getBoundingClientRect();
        if (r.bottom > innerHeight) window.scrollBy({ top: r.bottom - innerHeight + 12, behavior: calmo ? "auto" : "smooth" });
      }
    });
  });

  filtros.forEach(function (b) {
    b.addEventListener("click", function () { parar(); filtrar(b.getAttribute("data-f"), true); });
  });

  sim.addEventListener("click", function (e) {
    var ir = e.target.closest("[data-ir]");
    if (!ir) return;
    var alvo = ir.getAttribute("data-ir");
    mostrar(alvo);
    if (alvo === "catalogo") {
      nota.innerHTML = "";
      nota.appendChild(el("b", "", "Catálogo"));
      nota.appendChild(el("p", "", "Cada serviço com foto, preço e duração, em três grupos. Quando o preço muda, muda aqui e vale pra todas as conversas."));
      views.catalogo.querySelector(".t-volta").focus();
    } else {
      var card = msgs.querySelector(".b__card");
      if (card) card.focus();
    }
  });

  rodar("saudacao", false);
})();
