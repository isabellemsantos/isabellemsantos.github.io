/* =========================================================
   STUDIO MARÉ ESTÉTICA (negócio fictício, projeto conceito)
   Configuração do estúdio + "banco" da demonstração.

   Para um cliente novo: troque só o bloco ESTUDIO.
   Na demonstração, os pedidos ficam no navegador de quem testa
   (localStorage). Na versão real, ficam num banco de dados na conta do estúdio (V-109).
   ========================================================= */
try { if (window.top !== window.self) document.documentElement.classList.add("embutido"); } catch (e) { document.documentElement.classList.add("embutido"); }

window.ESTUDIO = {
  nome: "Studio Maré",
  completo: "Studio Maré Estética",
  bairro: "Vila Mariana, São Paulo",
  fuso: "America/Sao_Paulo",
  diasAbertos: [2, 3, 4, 5, 6],      // 0 = domingo ... 6 = sábado
  abre: "09:00",
  fecha: "19:00",
  almoco: ["12:30", "13:30"],
  intervaloMin: 30,                  // de quanto em quanto tempo começa um horário
  antecedenciaMin: 60,               // não deixa marcar em cima da hora
  diasParaFrente: 14,
  avaliacaoMin: 15,                  // avaliação antes de serviço especializado, na 1ª vez
  categorias: [
    { id: "rosto", nome: "Rosto" },
    { id: "sobrancelha", nome: "Sobrancelha" },
    { id: "cilios", nome: "Cílios" },
    { id: "corpo", nome: "Corpo" },
    { id: "pes", nome: "Pés" }
  ],
  // avaliacao: true = na primeira vez, entram 15 min de avaliação antes (sem custo)
  // junto: serviços que fazem sentido no mesmo horário (aparecem como sugestão)
  servicos: [
    { id: "limpeza", cat: "rosto", nome: "Limpeza de pele", min: 60, preco: 140, desc: "Extração, máscara calmante e protetor solar.", junto: ["sobrancelha"] },
    { id: "peeling", cat: "rosto", nome: "Limpeza com peeling", min: 90, preco: 220, desc: "Limpeza completa com peeling suave para renovar a pele.", avaliacao: true },
    { id: "hidratacao", cat: "rosto", nome: "Hidratação facial", min: 45, preco: 110, desc: "Máscara e massagem facial para pele ressecada." },
    { id: "sobrancelha", cat: "sobrancelha", nome: "Design de sobrancelha", min: 30, preco: 55, desc: "Pinça e linha, com mapeamento do formato.", junto: ["lifting"] },
    { id: "henna", cat: "sobrancelha", nome: "Design com henna", min: 45, preco: 75, desc: "Design mais henna, dura de 7 a 15 dias." },
    { id: "brow", cat: "sobrancelha", nome: "Brow lamination", min: 60, preco: 150, desc: "Fios alinhados e penteados para cima.", avaliacao: true },
    { id: "lifting", cat: "cilios", nome: "Lash lifting", min: 60, preco: 140, desc: "Curvatura dos seus fios, sem extensão.", avaliacao: true, junto: ["sobrancelha"] },
    { id: "extensao", cat: "cilios", nome: "Extensão fio a fio", min: 120, preco: 220, desc: "Um fio sintético em cada fio natural.", avaliacao: true },
    { id: "drenagem", cat: "corpo", nome: "Drenagem linfática", min: 60, preco: 120, desc: "Pressão leve, corpo todo." },
    { id: "relaxante", cat: "corpo", nome: "Massagem relaxante", min: 60, preco: 130, desc: "Pressão média, com óleo morno." },
    { id: "pes", cat: "pes", nome: "Spa dos pés", min: 45, preco: 70, desc: "Esfoliação, hidratação e massagem." }
  ],
  // Ajustes que a dona muda no painel (aqui só o padrão)
  padrao: {
    fim: "sistema",   // "sistema": o pedido entra no painel | "whatsapp": a ficha vai pelo WhatsApp
    cpf: "opcional"   // "nao" | "opcional" | "obrigatorio"
  }
};

(function () {
  var E = window.ESTUDIO;
  var K = { pedidos: "mare.pedidos", dias: "mare.diasDemo", ajustes: "mare.ajustes", espera: "mare.espera" };
  var DIAS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  var DIAS_LONGOS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  var MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

  function ler(k, padrao) {
    try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? padrao : v; } catch (e) { return padrao; }
  }
  function gravar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function tirar(k) { try { localStorage.removeItem(k); } catch (e) { /* navegador bloqueou */ } }

  var min = function (t) { var p = String(t).split(":"); return +p[0] * 60 + +p[1]; };
  var hhmm = function (m) { return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };
  var real = function (n) { return "R$ " + Number(n).toLocaleString("pt-BR"); };
  var duracao = function (m) { var h = Math.floor(m / 60), r = m % 60; return h ? h + "h" + (r ? String(r).padStart(2, "0") : "") : r + " min"; };
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var servico = function (id) { return E.servicos.filter(function (s) { return s.id === id; })[0]; };

  // "Hoje" no fuso do estúdio, não no do aparelho de quem abre.
  function agora() {
    try {
      var p = {};
      new Intl.DateTimeFormat("en-US", { timeZone: E.fuso, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" })
        .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
      return new Date(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
    } catch (e) { return new Date(); }
  }
  function chave(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function deChave(k) { var p = k.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function diaLongo(k) { var d = deChave(k); return DIAS_LONGOS[d.getDay()] + ", " + d.getDate() + " de " + MESES[d.getMonth()]; }
  function diaCurto(k) { var d = deChave(k); return DIAS[d.getDay()] + ", " + String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0"); }

  /* ---------- agenda de demonstração (clientes fictícias) ---------- */
  var NOMES = ["Camila Rocha", "Juliana Prado", "Bianca Lemos", "Fernanda Alves", "Larissa Duarte", "Patrícia Moura", "Renata Campos", "Tatiane Freitas", "Aline Nogueira", "Beatriz Souza", "Carolina Dias", "Daniela Reis", "Gabriela Torres", "Helena Castro", "Isabela Pires", "Mariana Lopes", "Natália Ramos", "Paula Mendes", "Sabrina Costa", "Vanessa Lima"];
  function semente(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return function () { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }

  function gerarDia(k, hoje) {
    var rnd = semente("mare" + k), lista = [], ini = min(E.abre), fim = min(E.fecha), a0 = min(E.almoco[0]), a1 = min(E.almoco[1]);
    var m = ini + Math.floor(rnd() * 3) * 30, qtd = 0;
    while (m < fim && qtd < 5) {
      if (rnd() < 0.45) { m += 30 * (1 + Math.floor(rnd() * 4)); continue; }
      var s = E.servicos[Math.floor(rnd() * E.servicos.length)], ids = [s.id], total = s.min;
      if (s.junto && rnd() < 0.4) { ids.push(s.junto[0]); total += servico(s.junto[0]).min; }
      if (m < a1 && m + total > a0) { m = a1; continue; }
      if (m + total > fim) break;
      var nome = NOMES[Math.floor(rnd() * NOMES.length)];
      var diff = (deChave(k) - hoje) / 864e5;
      var status = diff < 0 ? "confirmado" : diff <= 2 && rnd() < 0.3 ? "pendente" : "confirmado";
      lista.push({
        id: "D" + k.replace(/-/g, "") + qtd, demo: true, criado: Date.now(), nome: nome,
        whats: "1190000" + String(Math.floor(1000 + semente(nome)() * 8999)), email: "", cpf: "",
        canal: rnd() < 0.7 ? "whatsapp" : "email", servicos: ids, primeira: [], dia: k, ini: m, fim: m + total,
        status: status, origem: "sistema", obs: ""
      });
      m += total + (rnd() < 0.5 ? 0 : 30); qtd++;
    }
    return lista;
  }

  // Garante agenda de demonstração do começo do mês (ou da semana passada) até o fim da janela de agendamento.
  function prepararDemo() {
    var hoje = agora(); hoje.setHours(0, 0, 0, 0);
    var feitos = ler(K.dias, {}), pedidos = ler(K.pedidos, []), mudou = false;
    // da semana passada (ou do dia 1 do mês, o que vier antes) até o fim da janela: o resumo do mês usa o mês inteiro
    var desde = Math.min(-7, 1 - hoje.getDate());
    for (var i = desde; i <= E.diasParaFrente; i++) {
      var d = new Date(hoje); d.setDate(hoje.getDate() + i);
      if (E.diasAbertos.indexOf(d.getDay()) === -1) continue;
      var k = chave(d);
      if (feitos[k]) continue;
      pedidos = pedidos.concat(gerarDia(k, hoje)); feitos[k] = 1; mudou = true;
    }
    if (mudou) { gravar(K.pedidos, pedidos); gravar(K.dias, feitos); }
    // Lista de espera de demonstração: duas clientes que queriam um dia já cheio (só na primeira visita).
    if (ler(K.espera, null) === null) {
      var dias = [];
      for (var j = 2; j <= E.diasParaFrente && dias.length < 2; j++) {
        var dd = new Date(hoje); dd.setDate(hoje.getDate() + j);
        if (E.diasAbertos.indexOf(dd.getDay()) > -1) dias.push(chave(dd));
      }
      gravar(K.espera, [
        { id: "E1", demo: true, criado: Date.now() - 26 * 3600e3, nome: "Mariana Teles", whats: "11900001234", servicos: [E.servicos[0].id], primeira: [], dia: dias[0] || null, periodo: "tarde", status: "esperando" },
        { id: "E2", demo: true, criado: Date.now() - 5 * 3600e3, nome: "Sônia Ribeiro", whats: "11900005678", servicos: [E.servicos[1].id], primeira: [], dia: null, periodo: "manha", status: "esperando" }
      ]);
    }
  }

  /* ---------- lista de espera ---------- */
  var PERIODOS = { qualquer: [0, 1440, "qualquer horário"], manha: [0, 720, "de manhã"], tarde: [720, 1020, "à tarde"], fim: [1020, 1440, "no fim do dia"] };
  function espera() { return ler(K.espera, []); }
  function salvarEspera(l) { return gravar(K.espera, l); }
  function periodoTxt(p) { return (PERIODOS[p] || PERIODOS.qualquer)[2]; }
  // Horários livres que servem para quem está na lista: no dia pedido (ou em qualquer dia) e no período escolhido.
  function livresEspera(e, qtd) {
    var t = totais(e.servicos, e.primeira || []).min, faixa = PERIODOS[e.periodo] || PERIODOS.qualquer, hoje = agora(), out = [];
    hoje.setHours(0, 0, 0, 0);
    for (var i = 0; i <= E.diasParaFrente && out.length < qtd; i++) {
      var d = new Date(hoje); d.setDate(hoje.getDate() + i);
      var k = chave(d);
      if (E.diasAbertos.indexOf(d.getDay()) === -1 || (e.dia && e.dia !== k)) continue;
      horarios(k, t).forEach(function (h) { if (h.livre && h.m >= faixa[0] && h.m < faixa[1] && out.length < qtd) out.push({ dia: k, m: h.m }); });
    }
    return out;
  }
  function msgEspera(e, livres, link) {
    var nomes = e.servicos.map(function (id) { return servico(id).nome; }).join(" + ");
    return "Oi, " + e.nome.split(" ")[0] + "! Abriu horário no " + E.completo + " para " + nomes + ":\n" +
      livres.map(function (s) { return "• " + diaCurto(s.dia) + " às " + hhmm(s.m); }).join("\n") +
      "\n\nSe quiser, é só escolher neste link, com o serviço já marcado:\n" + link;
  }

  function pedidos() { return ler(K.pedidos, []); }
  function salvarPedidos(l) { return gravar(K.pedidos, l); }
  function ajustes() { var a = ler(K.ajustes, {}); return { fim: a.fim || E.padrao.fim, cpf: a.cpf || E.padrao.cpf }; }
  function salvarAjustes(a) { gravar(K.ajustes, a); }

  // Horário ocupado = pedido pendente ou confirmado (pendente segura o horário até a dona responder).
  function ocupados(k, ignorarId) {
    return pedidos().filter(function (p) { return p.dia === k && p.id !== ignorarId && (p.status === "pendente" || p.status === "confirmado" || (p.status === "recusado" && p.fechado)); });
  }

  // Lista de horários de início que cabem a duração total, sem bater em almoço, outro atendimento ou fechamento.
  function horarios(k, total) {
    var d = deChave(k), limite = new Date(agora().getTime() + E.antecedenciaMin * 60000);
    var ini = min(E.abre), fim = min(E.fecha), a0 = min(E.almoco[0]), a1 = min(E.almoco[1]);
    var ocup = ocupados(k), lista = [];
    for (var m = ini; m + total <= fim; m += E.intervaloMin) {
      var q = new Date(d); q.setHours(0, m, 0, 0);
      if (q < limite) continue;
      var bate = (m < a1 && m + total > a0) || ocup.some(function (p) { return m < p.fim && m + total > p.ini; });
      lista.push({ m: m, livre: !bate });
    }
    return lista;
  }

  function codigo(id) { return "MAR-" + String(id).slice(-4).toUpperCase(); }
  function novoId() { return "P" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  function linhaWhats(n) {
    var d = String(n || "").replace(/\D/g, "");
    if (d.length === 10 || d.length === 11) d = "55" + d;
    return d;
  }
  function foneBonito(n) {
    var d = String(n || "").replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "");
    return d.replace(/^(\d{2})(\d{4,5})(\d{4})$/, "($1) $2-$3");
  }
  function cpfValido(c) {
    c = String(c).replace(/\D/g, "");
    if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return false;
    for (var t = 9; t < 11; t++) {
      var s = 0;
      for (var i = 0; i < t; i++) s += +c[i] * (t + 1 - i);
      if (((s * 10) % 11) % 10 !== +c[t]) return false;
    }
    return true;
  }
  function cpfMascarado(c) { c = String(c || "").replace(/\D/g, ""); return c.length === 11 ? "***." + c.slice(3, 6) + "." + c.slice(6, 9) + "-**" : ""; }

  function totais(ids, primeira) {
    var t = { min: 0, preco: 0, aval: 0 };
    ids.forEach(function (id) { var s = servico(id); if (!s) return; t.min += s.min; t.preco += s.preco; if (s.avaliacao && primeira.indexOf(id) > -1) t.aval = E.avaliacaoMin; });
    t.min += t.aval;
    return t;
  }

  // Mensagem de confirmação que a dona manda para a cliente.
  function msgConfirmacao(p) {
    var nomes = p.servicos.map(function (id) { return servico(id).nome; }).join(" + ");
    return "Oi, " + p.nome.split(" ")[0] + "! Seu horário no " + E.completo + " está confirmado:\n\n" +
      nomes + "\n" + diaLongo(p.dia) + ", das " + hhmm(p.ini) + " às " + hhmm(p.fim) + "\nPedido " + codigo(p.id) + "\n\n" +
      "Se precisar remarcar, é só responder esta mensagem. Até lá!";
  }

  // Até "qtd" horários livres em que os serviços cabem, a partir de hoje (para a mensagem de remarcar).
  function sugestoes(ids, primeira, qtd) {
    var t = totais(ids, primeira || []).min, hoje = agora(), out = [];
    hoje.setHours(0, 0, 0, 0);
    for (var i = 0; i <= E.diasParaFrente && out.length < qtd; i++) {
      var d = new Date(hoje); d.setDate(hoje.getDate() + i);
      if (E.diasAbertos.indexOf(d.getDay()) === -1) continue;
      var k = chave(d), livres = horarios(k, t).filter(function (h) { return h.livre; });
      if (livres.length) out.push({ dia: k, m: livres[0].m });
      if (livres.length > 2 && out.length < qtd) out.push({ dia: k, m: livres[livres.length - 1].m });
    }
    return out.slice(0, qtd);
  }

  // Mensagem pronta quando a dona não consegue o horário: pede desculpa, sugere horários e manda o link para remarcar.
  function msgRemarcar(p, link) {
    var nomes = p.servicos.map(function (id) { return servico(id).nome; }).join(" + ");
    var sug = sugestoes(p.servicos, p.primeira, 3).map(function (s) { return "• " + diaCurto(s.dia) + " às " + hhmm(s.m); }).join("\n");
    return "Oi, " + p.nome.split(" ")[0] + "! Infelizmente não vou conseguir te atender " + diaLongo(p.dia) + " às " + hhmm(p.ini) + " (" + nomes + ").\n\n" +
      (sug ? "Tenho estes horários livres:\n" + sug + "\n\n" : "") +
      "Para remarcar, é só escolher o melhor horário neste link, com os mesmos serviços já marcados:\n" + link + "\n\nDesculpe o transtorno!";
  }

  // Primeiro horário livre em que cabe o tempo pedido, a partir de hoje (para o site mostrar "próximo: sáb 10h30").
  function proximoLivre(ids) {
    var t = totais(ids, []).min, hoje = agora(); hoje.setHours(0, 0, 0, 0);
    for (var i = 0; i <= E.diasParaFrente; i++) {
      var d = new Date(hoje); d.setDate(hoje.getDate() + i);
      if (E.diasAbertos.indexOf(d.getDay()) === -1) continue;
      var k = chave(d), h = horarios(k, t).filter(function (x) { return x.livre; })[0];
      if (h) return { k: k, m: h.m, i: i };
    }
    return null;
  }
  function quandoCurto(x) {
    if (!x) return "";
    var d = deChave(x.k), rot = x.i === 0 ? "hoje" : x.i === 1 ? "amanhã" : DIAS[d.getDay()];
    return rot + " " + hhmm(x.m).replace(":00", "h").replace(/^0/, "").replace(/:(\d\d)$/, "h$1");
  }

  window.MARE = {
    K: K, ler: ler, gravar: gravar, tirar: tirar, min: min, hhmm: hhmm, real: real, duracao: duracao, esc: esc, servico: servico,
    agora: agora, chave: chave, deChave: deChave, diaLongo: diaLongo, diaCurto: diaCurto, DIAS: DIAS, DIAS_LONGOS: DIAS_LONGOS, MESES: MESES,
    prepararDemo: prepararDemo, pedidos: pedidos, salvarPedidos: salvarPedidos, espera: espera, salvarEspera: salvarEspera, periodoTxt: periodoTxt, livresEspera: livresEspera, msgEspera: msgEspera, ajustes: ajustes, salvarAjustes: salvarAjustes,
    horarios: horarios, codigo: codigo, novoId: novoId, linhaWhats: linhaWhats, foneBonito: foneBonito, cpfValido: cpfValido,
    cpfMascarado: cpfMascarado, totais: totais, msgConfirmacao: msgConfirmacao, msgRemarcar: msgRemarcar, sugestoes: sugestoes, proximoLivre: proximoLivre, quandoCurto: quandoCurto
  };
})();
