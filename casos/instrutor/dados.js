/* =========================================================
   VOLANTE CALMO (negócio fictício, projeto conceito)
   Aulas de direção com a instrutora autônoma Lu Bastos, em Campinas.
   Configuração + "banco" da demonstração.

   Para uma cliente nova: troque só o bloco VOLANTE.
   Na demonstração, tudo fica no navegador de quem testa (localStorage).
   Na versão real, fica num banco de dados na conta da instrutora (Cloudflare, V-109).
   O registro oficial das aulas continua no app CNH do Brasil: este sistema
   não fala com o Detran nem com o gov.br.
   ========================================================= */
try { if (window.top !== window.self) document.documentElement.classList.add("embutido"); } catch (e) { document.documentElement.classList.add("embutido"); }

window.VOLANTE = {
  marca: "Volante Calmo",
  instrutora: "Lu",
  completo: "Lu Bastos",
  cidade: "Campinas",
  fuso: "America/Sao_Paulo",
  diasAbertos: [1, 2, 3, 4, 5, 6],              // 0 = domingo ... 6 = sábado
  horas: [7, 8, 9, 10, 11, 14, 15, 16, 17, 18, 19], // início de cada aula de 1 hora
  horasSabado: [7, 8, 9, 10, 11],
  antecedenciaHoras: 12,     // não deixa marcar em cima da hora
  cancelaAteHoras: 12,       // desmarcou antes disso, não desconta do pacote
  diasParaFrente: 14,
  pacotes: [
    { id: "avulsa", nome: "Aula avulsa", aulas: 1, preco: { lu: 110, seu: 90 } },
    { id: "p5", nome: "Pacote de 5 aulas", aulas: 5, preco: { lu: 520, seu: 420 } },
    { id: "p10", nome: "Pacote de 10 aulas", aulas: 10, preco: { lu: 990, seu: 790 } }
  ],
  carros: {
    lu: { nome: "No carro da Lu", desc: "Hatch manual com pedal duplo do lado da instrutora." },
    seu: { nome: "No seu carro", desc: "Com documento em dia. A aula sai mais barata." }
  },
  bairros: ["Cambuí", "Centro", "Taquaral", "Barão Geraldo", "Guanabara", "Castelo", "Nova Campinas", "Jardim Proença"],
  focos: ["Primeira vez ao volante", "Embreagem e arrancada", "Baliza", "Ladeira", "Trânsito do centro", "Percurso parecido com o da prova"],
  // O que a Lu marca depois de cada aula (progresso do aluno). O app do governo registra a aula, não o que foi treinado.
  habilidades: ["Embreagem e arrancada", "Ladeira", "Rotatória", "Mudança de faixa", "Baliza", "Trânsito do centro", "Percurso da prova"]
};

(function () {
  var V = window.VOLANTE;
  var K = "volante.v2"; // v2: progresso de cada aluno (treino e anotação de cada aula)
  var DIAS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  var DIAS_LONGOS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  var MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  var MESES_LONGOS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

  function ler() { try { return JSON.parse(localStorage.getItem(K)); } catch (e) { return null; } }
  function gravar(v) { try { localStorage.setItem(K, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function zerar() { try { localStorage.removeItem(K); } catch (e) { /* navegador bloqueou */ } }

  var real = function (n) { return "R$ " + Number(n).toLocaleString("pt-BR"); };
  var hora = function (h) { return String(h).padStart(2, "0") + ":00"; };
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var pacote = function (id) { return V.pacotes.filter(function (p) { return p.id === id; })[0]; };
  var precoPacote = function (pid, carro) { var p = pacote(pid); return p ? p.preco[carro] : 0; };
  var primeiro = function (nome) { return String(nome || "").trim().split(/\s+/)[0]; };

  // "Agora" no fuso da instrutora, não no do aparelho de quem abre.
  function agora() {
    try {
      var p = {};
      new Intl.DateTimeFormat("en-US", { timeZone: V.fuso, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" })
        .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
      return new Date(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
    } catch (e) { return new Date(); }
  }
  function chave(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function deChave(k) { var p = k.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function hojeChave() { return chave(agora()); }
  function somaDias(k, n) { var d = deChave(k); d.setDate(d.getDate() + n); return chave(d); }
  function aberto(k) { return V.diasAbertos.indexOf(deChave(k).getDay()) > -1; }
  function horasDoDia(k) { return deChave(k).getDay() === 6 ? V.horasSabado : V.horas; }
  function diaLongo(k) { var d = deChave(k); return DIAS_LONGOS[d.getDay()] + ", " + d.getDate() + " de " + MESES[d.getMonth()]; }
  function diaCurto(k) { var d = deChave(k); return DIAS[d.getDay()] + ", " + String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0"); }
  // aula com seg = 2 são duas aulas seguidas (a segunda fica guardada com "junto" apontando para a primeira)
  function quandoTexto(a) { return diaLongo(a.dia) + (a.seg > 1 ? ", das " + hora(a.h) + " às " + hora(a.h + a.seg) : ", às " + hora(a.h)); }

  function semente(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return function () { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }

  /* ---------- alunos fictícios da demonstração ----------
     feitas: aulas já dadas · faltas: faltou sem avisar · futuras: aulas já marcadas
     hoje: horário da aula de hoje (se o dia estiver aberto) · pago: quanto já entrou */
  var BASE = [
    { id: "bruno", nome: "Bruno Siqueira", tipo: "primeira", pacote: "p10", carro: "lu", bairro: "Taquaral", feitas: 6, faltas: 0, futuras: 1, hoje: null, pago: 990 },
    { id: "ana", nome: "Ana Paula Ribeiro", tipo: "primeira", pacote: "p10", carro: "lu", bairro: "Cambuí", feitas: 2, faltas: 0, futuras: 0, hoje: 7, pago: 495, seguidas: true },
    { id: "carla", nome: "Carla Menezes", tipo: "habilitado", pacote: "p5", carro: "seu", bairro: "Barão Geraldo", feitas: 0, faltas: 0, futuras: 1, hoje: 14, pago: 420 },
    { id: "diego", nome: "Diego Rocha", tipo: "primeira", pacote: "p10", carro: "lu", bairro: "Guanabara", feitas: 8, faltas: 1, futuras: 0, hoje: 16, pago: 660 },
    { id: "elis", nome: "Elis Fonseca", tipo: "habilitado", pacote: "p5", carro: "seu", bairro: "Nova Campinas", feitas: 3, faltas: 0, futuras: 1, hoje: 9, pago: 420 },
    { id: "fabio", nome: "Fábio Nunes", tipo: "primeira", pacote: "p5", carro: "lu", bairro: "Castelo", feitas: 4, faltas: 0, futuras: 0, hoje: null, pago: 520 },
    { id: "gabi", nome: "Gabriela Torres", tipo: "primeira", pacote: "p5", carro: "lu", bairro: "Centro", feitas: 1, faltas: 0, futuras: 1, hoje: null, pago: 260 },
    { id: "heitor", nome: "Heitor Lima", tipo: "habilitado", pacote: "p10", carro: "seu", bairro: "Jardim Proença", feitas: 9, faltas: 0, futuras: 1, hoje: null, pago: 790 }
  ];
  // Sequência de treino da demonstração, aula por aula, e algumas anotações da Lu.
  var TREINO = {
    primeira: [["Embreagem e arrancada"], ["Embreagem e arrancada", "Ladeira"], ["Ladeira", "Rotatória"], ["Rotatória", "Mudança de faixa"], ["Baliza"], ["Baliza", "Trânsito do centro"], ["Trânsito do centro", "Mudança de faixa"], ["Percurso da prova", "Baliza"], ["Percurso da prova"]],
    habilitado: [["Trânsito do centro"], ["Mudança de faixa", "Rotatória"], ["Baliza"], ["Trânsito do centro", "Baliza"], ["Ladeira"], ["Mudança de faixa", "Trânsito do centro"], ["Baliza", "Ladeira"], ["Percurso da prova"], ["Trânsito do centro"]]
  };
  var NOTAS = {
    "Embreagem e arrancada": "Arrancou sem deixar o carro morrer. Na próxima, mais tempo em subida leve.",
    "Ladeira": "Ladeira com freio de mão já sai. Ainda solta a embreagem rápido.",
    "Rotatória": "Entrou bem nas rotatórias pequenas. Falta olhar a esquerda mais cedo.",
    "Mudança de faixa": "Seta e espelho na ordem certa. Repetir na avenida.",
    "Baliza": "Baliza saiu na segunda tentativa. Treinar a referência do retrovisor.",
    "Trânsito do centro": "Centro com movimento, sem susto. Manter distância do carro da frente.",
    "Percurso da prova": "Percurso parecido com o da prova, sem erro grave."
  };
  function treinoDe(tipo, i) { var l = TREINO[tipo] || TREINO.primeira; return l[Math.min(i, l.length - 1)].slice(); }
  // Pedidos novos, esperando a instrutora confirmar.
  var PEDIDOS = [
    { id: "iris", nome: "Íris Campos", tipo: "primeira", pacote: "p5", carro: "lu", bairro: "Taquaral", dias: 2, h: 15, min: 40, foco: ["Primeira vez ao volante"] },
    { id: "joao", nome: "João Pedro Alves", tipo: "habilitado", pacote: "avulsa", carro: "seu", bairro: "Cambuí", dias: 3, h: 18, min: 190, foco: ["Trânsito do centro"] }
  ];

  function fone(id) { return "1990" + String(Math.floor(1000000 + semente("fone" + id)() * 8999999)); }

  function gerar() {
    var hoje = hojeChave(), agoraH = agora().getHours(), rnd = semente("volante" + hoje);
    var ocup = {}, aulas = [], pagamentos = [], alunos = [];
    function livre(k, h) { return !(ocup[k] && ocup[k][h]); }
    function prende(k, h) { (ocup[k] = ocup[k] || {})[h] = 1; }
    function achar(passo, de) {
      for (var t = 0; t < 400; t++) {
        var k = somaDias(hoje, de + passo * t);
        if (!aberto(k)) continue;
        var hs = horasDoDia(k), h = hs[Math.floor(rnd() * hs.length)];
        if (livre(k, h) && rnd() < 0.55) { prende(k, h); return { dia: k, h: h }; }
      }
      return null;
    }
    var hojeAberto = aberto(hoje);
    BASE.forEach(function (b) {
      var a = { id: b.id, nome: b.nome, whats: fone(b.id), tipo: b.tipo, pacote: b.pacote, carro: b.carro, bairro: b.bairro, total: pacote(b.pacote).aulas, valor: precoPacote(b.pacote, b.carro), desde: somaDias(hoje, -30 - Math.floor(rnd() * 20)), demo: true };
      alunos.push(a);
      var n = 0, passadas = [];
      for (var i = 0; i < b.feitas + b.faltas; i++) { var s = achar(-1, -1 - i * 2); if (s) passadas.push(s); }
      passadas.sort(function (x, y) { return x.dia < y.dia ? -1 : x.dia > y.dia ? 1 : x.h - y.h; });
      passadas.forEach(function (s, i) {
        var faltou = b.faltas && i === passadas.length - 2;
        var au = { id: b.id + "-p" + i, aluno: b.id, dia: s.dia, h: s.h, status: faltou ? "faltou" : "feita", n: faltou ? null : ++n, foco: [], bairro: b.bairro };
        if (!faltou) { au.treino = treinoDe(b.tipo, n - 1); if (n === b.feitas || n % 3 === 1) au.nota = NOTAS[au.treino[au.treino.length - 1]]; }
        aulas.push(au);
      });
      // O que a Lu já marcou como "já domina": o que foi treinado em pelo menos duas aulas, tirando as duas últimas.
      var vezes = {};
      aulas.filter(function (x) { return x.aluno === b.id && x.treino && x.n <= n - 2; }).forEach(function (x) { x.treino.forEach(function (t) { vezes[t] = (vezes[t] || 0) + 1; }); });
      a.domina = V.habilidades.filter(function (t) { return vezes[t] >= 2; });
      if (b.hoje != null && hojeAberto && horasDoDia(hoje).indexOf(b.hoje) > -1 && livre(hoje, b.hoje)) {
        prende(hoje, b.hoje);
        var feita = b.hoje < agoraH;
        aulas.push({ id: b.id + "-h", aluno: b.id, dia: hoje, h: b.hoje, status: feita ? "feita" : "confirmada", n: ++n, foco: feita ? [] : treinoDe(b.tipo, n - 1).slice(0, 1), bairro: b.bairro });
      }
      // duas aulas seguidas no próximo dia de trabalho (aparece em Amanhã como um bloco só)
      if (b.seguidas) {
        var am = hoje; do { am = somaDias(am, 1); } while (!aberto(am));
        var hs2 = horasDoDia(am).filter(function (x) { return horasDoDia(am).indexOf(x + 1) > -1 && livre(am, x) && livre(am, x + 1); });
        var h2 = hs2.indexOf(8) > -1 ? 8 : hs2[0];
        if (h2 != null) {
          prende(am, h2); prende(am, h2 + 1);
          aulas.push({ id: b.id + "-s", aluno: b.id, dia: am, h: h2, seg: 2, status: "confirmada", n: ++n, foco: ["Rotatórias"], bairro: b.bairro });
          aulas.push({ id: b.id + "-s-1", aluno: b.id, dia: am, h: h2 + 1, status: "confirmada", n: ++n, foco: ["Rotatórias"], bairro: b.bairro, junto: b.id + "-s" });
        }
      }
      for (var j = 0; j < b.futuras; j++) { var f = achar(1, 1 + j * 2); if (f) aulas.push({ id: b.id + "-f" + j, aluno: b.id, dia: f.dia, h: f.h, status: "confirmada", n: ++n, foco: [], bairro: b.bairro }); }
      // Pagamentos: pacote pago de uma vez ou em duas partes.
      if (b.pago) {
        var metade = b.pago < a.valor;
        pagamentos.push({ aluno: b.id, valor: b.pago, dia: somaDias(hoje, -(2 + Math.floor(rnd() * 26))), obs: metade ? "Metade do pacote, Pix" : "Pacote, Pix" });
      }
    });
    PEDIDOS.forEach(function (p) {
      var a = { id: p.id, nome: p.nome, whats: fone(p.id), tipo: p.tipo, pacote: p.pacote, carro: p.carro, bairro: p.bairro, total: pacote(p.pacote).aulas, valor: precoPacote(p.pacote, p.carro), desde: hoje, demo: true, novo: true };
      alunos.push(a);
      var k = hoje, cont = 0;
      while (cont < p.dias) { k = somaDias(k, 1); if (aberto(k)) cont++; }
      var h = horasDoDia(k).indexOf(p.h) > -1 ? p.h : horasDoDia(k)[0];
      if (!livre(k, h)) { var alt = horasDoDia(k).filter(function (x) { return livre(k, x); })[0]; if (alt != null) h = alt; }
      prende(k, h);
      aulas.push({ id: p.id + "-1", aluno: p.id, dia: k, h: h, status: "pendente", n: 1, foco: p.foco, bairro: p.bairro, criado: Date.now() - p.min * 60000 });
    });
    return { gerado: hoje, alunos: alunos, aulas: aulas, pagamentos: pagamentos };
  }

  // Monta a demonstração uma vez por dia (as datas andam junto com o calendário).
  // O que quem testa criou (pedidos, confirmações) continua até o dia seguinte.
  function estado() {
    var s = ler();
    if (!s || s.gerado !== hojeChave() || !s.alunos) { s = gerar(); gravar(s); }
    return s;
  }
  function salvar(s) { return gravar(s); }

  function aluno(s, id) { return s.alunos.filter(function (a) { return a.id === id; })[0]; }
  function aulasDo(s, id) { return s.aulas.filter(function (a) { return a.aluno === id; }).sort(function (x, y) { return x.dia < y.dia ? -1 : x.dia > y.dia ? 1 : x.h - y.h; }); }
  function pagoDo(s, id) { return s.pagamentos.filter(function (p) { return p.aluno === id; }).reduce(function (t, p) { return t + p.valor; }, 0); }

  // Saldo do pacote: feitas + marcadas + o que ainda dá para marcar.
  function saldo(s, id) {
    var a = aluno(s, id), l = aulasDo(s, id);
    var feitas = l.filter(function (x) { return x.status === "feita"; }).length;
    var marcadas = l.filter(function (x) { return x.status === "confirmada" || x.status === "pendente"; }).length;
    var faltas = l.filter(function (x) { return x.status === "faltou"; }).length;
    var usadas = feitas + marcadas + faltas; // falta sem aviso desconta do pacote
    return { total: a.total, feitas: feitas, marcadas: marcadas, faltas: faltas, restam: Math.max(0, a.total - usadas), aReceber: Math.max(0, a.valor - pagoDo(s, id)) };
  }

  // Progresso: para cada habilidade, em quantas aulas foi treinada e se a Lu já marcou "já domina".
  function progresso(s, id) {
    var a = aluno(s, id), dadas = aulasDo(s, id).filter(function (x) { return x.status === "feita"; });
    var dom = a.domina || [];
    var itens = V.habilidades.map(function (t) {
      var v = dadas.filter(function (x) { return (x.treino || []).indexOf(t) > -1; }).length;
      return { nome: t, vezes: v, domina: dom.indexOf(t) > -1, estado: dom.indexOf(t) > -1 ? "domina" : v ? "treinando" : "falta" };
    });
    var anotadas = dadas.filter(function (x) { return x.nota; });
    return { itens: itens, domina: itens.filter(function (x) { return x.domina; }).length, total: itens.length, ultimaNota: anotadas.length ? anotadas[anotadas.length - 1] : null, semRegistro: dadas.filter(function (x) { return !x.treino && !x.junto; }).length };
  }
  function listaE(l) { return l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " e " + l[l.length - 1]; }
  function msgResumoAula(s, aula) {
    var a = aluno(s, aula.aluno), sd = saldo(s, aula.aluno), pr = progresso(s, aula.aluno);
    var dom = pr.itens.filter(function (x) { return x.domina; }).map(function (x) { return x.nome.toLowerCase(); });
    var linhas = ["Oi, " + primeiro(a.nome) + "! Resumo da aula de hoje:", ""];
    linhas.push((aula.treino && aula.treino.length ? "Treinamos " + listaE(aula.treino.map(function (t) { return t.toLowerCase(); })) + "." : "Aula registrada."));
    if (aula.nota) linhas.push(aula.nota);
    if (dom.length) linhas.push("", "Você já domina: " + listaE(dom) + ".");
    if (a.total > 1) linhas.push("", sd.restam + sd.marcadas === 1 ? "Falta 1 aula do seu pacote." : sd.restam + sd.marcadas ? "Faltam " + (sd.restam + sd.marcadas) + " aulas do seu pacote." : "Esta foi a última aula do pacote.");
    linhas.push("Até a próxima!");
    return linhas.join("\n");
  }

  // Horário ocupado = aula pendente ou confirmada (o pedido segura o horário até a Lu responder).
  function horarios(s, k) {
    var limite = new Date(agora().getTime() + V.antecedenciaHoras * 3600000);
    return horasDoDia(k).map(function (h) {
      var q = deChave(k); q.setHours(h, 0, 0, 0);
      var tomado = s.aulas.some(function (a) { return a.dia === k && a.h === h && (a.status === "pendente" || a.status === "confirmada" || a.status === "feita"); }) ||
        (s.fechados || []).some(function (f) { return f.dia === k && f.h === h; });
      return { h: h, livre: q >= limite && !tomado, cedo: q < limite };
    });
  }

  function linhaWhats(n) {
    var d = String(n || "").replace(/\D/g, "");
    if (d.length === 10 || d.length === 11) d = "55" + d;
    return d;
  }
  function foneBonito(n) {
    var d = String(n || "").replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "");
    return d.replace(/^(\d{2})(\d{4,5})(\d{4})$/, "($1) $2-$3");
  }
  function novoId() { return "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  function msgConfirmacao(s, aula) {
    var a = aluno(s, aula.aluno), sd = saldo(s, aula.aluno), p = pacote(a.pacote);
    var linhas = [
      "Oi, " + primeiro(a.nome) + "! Aqui é a " + V.instrutora + ", do " + V.marca + ". Sua aula está confirmada:",
      "",
      quandoTexto(aula) + (aula.seg > 1 ? " (" + aula.seg + " aulas seguidas)" : " (1 hora)"),
      "Começa no " + aula.bairro + ". Me manda o ponto exato por aqui.",
      V.carros[a.carro].nome + (a.carro === "seu" ? " (traz o documento do carro)" : ""),
      p.aulas > 1 ? (aula.seg > 1 ? "Aulas " + aula.n + " e " + (aula.n + 1) : "Aula " + aula.n) + " de " + p.aulas + " do seu pacote." : "Aula avulsa."
    ];
    if (a.tipo === "primeira") linhas.push("", "Traz a Licença de Aprendizagem aberta no app CNH do Brasil.");
    linhas.push("", "Se precisar desmarcar, me avisa com " + V.cancelaAteHoras + " horas de antecedência e a aula não sai do pacote.");
    return linhas.join("\n");
  }
  // Remarcação: a Lu não pode no horário pedido. Vai com 3 horários livres e o link para o aluno escolher.
  // seg = quantas aulas seguidas o pedido tem: só entra o horário em que cabem todas.
  function livresPerto(s, k, quantos, seg) {
    var l = [], g = seg || 1;
    // um horário por dia, para o aluno ter dias diferentes para escolher
    for (var n = 0; n < 10 && l.length < (quantos || 3); n++) {
      var d = somaDias(k, n); if (!aberto(d)) continue;
      var hs = horarios(s, d), mapa = {};
      hs.forEach(function (y) { mapa[y.h] = y; });
      var x = hs.filter(function (y) {
        for (var j = 0; j < g; j++) if (!(mapa[y.h + j] && mapa[y.h + j].livre)) return false;
        return true;
      })[0];
      if (x) l.push(diaCurto(d) + (g > 1 ? ", das " + hora(x.h) + " às " + hora(x.h + g) : " às " + hora(x.h)));
    }
    return l;
  }
  function msgRemarcar(s, aula, link) {
    var a = aluno(s, aula.aluno), sug = livresPerto(s, aula.dia, 3, aula.seg);
    return ["Oi, " + primeiro(a.nome) + "! Aqui é a " + V.instrutora + ". " + quandoTexto(aula).replace(/^./, function (c) { return c.toUpperCase(); }) + " não vai dar para mim, desculpa.",
      "", sug.length ? (aula.seg > 1 ? "Tenho estes horários livres para as " + aula.seg + " aulas seguidas:\n" : "Tenho estes horários livres:\n") + sug.join("\n") : "Esta semana está cheia, mas a próxima já tem horário.",
      "", "Escolha o que fica melhor por este link, seus dados já estão lá:", link,
      "", "Seu pacote continua o mesmo."].join("\n");
  }
  function msgCobranca(s, id) {
    var a = aluno(s, id), sd = saldo(s, id);
    return "Oi, " + primeiro(a.nome) + "! Aqui é a " + V.instrutora + ". Passando para lembrar da segunda parte do seu pacote: " + real(sd.aReceber) + ". Pode ser por Pix, a chave é a de sempre. Obrigada!";
  }
  function msgLembrete(s, aula) {
    var a = aluno(s, aula.aluno);
    return "Oi, " + primeiro(a.nome) + "! Lembrete da sua aula amanhã " + (aula.seg > 1 ? "das " + hora(aula.h) + " às " + hora(aula.h + aula.seg) + " (" + aula.seg + " aulas seguidas)" : "às " + hora(aula.h)) + ", no " + aula.bairro + ". Até lá!";
  }

  window.VC = {
    V: V, K: K, DIAS: DIAS, DIAS_LONGOS: DIAS_LONGOS, MESES: MESES, MESES_LONGOS: MESES_LONGOS,
    real: real, hora: hora, esc: esc, pacote: pacote, precoPacote: precoPacote, primeiro: primeiro,
    agora: agora, chave: chave, deChave: deChave, hojeChave: hojeChave, somaDias: somaDias, aberto: aberto, horasDoDia: horasDoDia,
    diaLongo: diaLongo, diaCurto: diaCurto, quandoTexto: quandoTexto,
    estado: estado, salvar: salvar, zerar: zerar, aluno: aluno, aulasDo: aulasDo, pagoDo: pagoDo, saldo: saldo, horarios: horarios,
    linhaWhats: linhaWhats, foneBonito: foneBonito, novoId: novoId, msgConfirmacao: msgConfirmacao, msgLembrete: msgLembrete, livresPerto: livresPerto, msgRemarcar: msgRemarcar, msgCobranca: msgCobranca,
    progresso: progresso, msgResumoAula: msgResumoAula
  };
})();
