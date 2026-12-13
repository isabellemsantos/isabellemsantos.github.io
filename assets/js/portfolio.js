/* Portfólio Isa Mendonça: movimento e interações.
   Sem build. GSAP + ScrollTrigger + Lenis ficam em assets/vendor.
   Se o GSAP não carregar ou a pessoa pedir menos movimento, a página fica parada e completa. */
(function () {
  'use strict';

  var html = document.documentElement;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var temGsap = !!(window.gsap && window.ScrollTrigger);
  var anima = html.classList.contains('anima') && temGsap && !calmo;
  if (!anima) html.classList.remove('anima', 'primeira');

  var lenis = null;
  if (anima) {
    gsap.registerPlugin(ScrollTrigger);
    if (window.Lenis && window.matchMedia('(pointer: fine)').matches) {
      lenis = new Lenis({ lerp: 0.12, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    }
  }

  /* ---------- Utilitários de microinteração ---------- */
  /* Troca um texto curto com fade, desfoque leve e 4 px de deslocamento. Sem movimento: troca na hora.
     Guarda o alvo pra que duas trocas seguidas (digitando rápido) terminem sempre no texto certo. */
  function trocarTexto(el, novo) {
    if (!el) return;
    if (el._alvoTexto === undefined) el._alvoTexto = el.textContent;
    if (el._alvoTexto === novo) return;
    el._alvoTexto = novo;
    if (!anima) { el.textContent = novo; return; }
    gsap.killTweensOf(el);
    gsap.timeline()
      .to(el, { opacity: 0, y: -4, filter: 'blur(4px)', duration: 0.12, ease: 'power2.out' })
      .add(function () { el.textContent = novo; })
      .fromTo(el, { opacity: 0, y: 5, filter: 'blur(4px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.28, ease: 'expo.out', clearProps: 'opacity,transform,filter' });
  }

  /* Números entram dígito por dígito, cada um com 40 ms de atraso: sobe de baixo com um desfoque leve.
     Com texto antigo (op.de), só os dígitos que mudaram rolam: o velho sobe e sai, o novo entra por baixo.
     O valor certo fica no HTML; sem movimento, nada muda. No fim, volta a ser texto puro (leitor de tela lê normal). */
  function rolarDigitos(el, op) {
    if (!el) return;
    op = op || {};
    var novo = op.texto != null ? op.texto : (el._textoFinal || el.textContent);
    if (!anima) { el.textContent = novo; return; }
    if (el._rolo) el._rolo.kill();
    el._textoFinal = novo;
    var velho = op.de != null ? op.de : null, entra = [], sai = [];
    var frag = document.createDocumentFragment();
    var desloc = velho === null ? 0 : novo.length - velho.length;
    for (var i = 0; i < novo.length; i++) {
      var c = novo.charAt(i), j = i - desloc, cv = velho !== null && j >= 0 ? velho.charAt(j) : '';
      if (!/\d/.test(c) || (velho !== null && cv === c)) { frag.appendChild(document.createTextNode(c)); continue; }
      var vaga = document.createElement('span');
      vaga.className = 'dig';
      var n = document.createElement('span');
      n.className = 'dig__novo'; n.textContent = c;
      vaga.appendChild(n); entra.push(n);
      if (/\d/.test(cv)) {
        var v = document.createElement('span');
        v.className = 'dig__velho'; v.textContent = cv;
        vaga.appendChild(v); sai.push(v);
      }
      frag.appendChild(vaga);
    }
    el.textContent = '';
    el.appendChild(frag);
    var tl = gsap.timeline({ delay: op.delay || 0, onComplete: function () { el.textContent = novo; el._rolo = null; el._textoFinal = null; } });
    tl.fromTo(entra, { yPercent: 90, opacity: 0, filter: 'blur(3px)' }, { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 0.45, stagger: 0.04, ease: 'expo.out' }, 0);
    if (sai.length) tl.to(sai, { yPercent: -90, opacity: 0, filter: 'blur(3px)', duration: 0.28, stagger: 0.04, ease: 'power2.out' }, 0);
    el._rolo = tl;
  }

  function copiarTexto(t) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t);
    return new Promise(function (ok, erro) {
      var a = document.createElement('textarea');
      a.value = t; a.setAttribute('readonly', '');
      a.style.position = 'fixed'; a.style.opacity = '0';
      document.body.appendChild(a); a.select();
      var feito = false;
      try { feito = document.execCommand('copy'); } catch (e) { feito = false; }
      document.body.removeChild(a);
      if (feito) ok(); else erro();
    });
  }

  function irPara(alvo) {
    var el = typeof alvo === 'string' ? $(alvo) : alvo;
    if (!el) return;
    /* Pula direto, sem rolar: passar rolando pela vitrine fazia a animação travar */
    var y = el.getBoundingClientRect().top + window.scrollY - (window.innerWidth > 980 ? 96 : 16);
    /* O contato fica grudado no fim (cortina): a posição dele na tela não é a da página.
       Vai até onde o bloco calculadora+contato termina, com o contato todo à mostra. */
    var bloco = el.closest('.revela');
    if (bloco && getComputedStyle(el).position === 'sticky') {
      var r = bloco.getBoundingClientRect();
      y = r.bottom + window.scrollY - window.innerHeight;
    }
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo(0, y);
  }

  /* Links internos passam pelo Lenis, pra rolagem suave combinar com o resto */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2 || a.hasAttribute('data-fecha')) return;
      var alvo = $(id);
      if (!alvo) return;
      e.preventDefault();
      irPara(alvo);
      history.replaceState(null, '', id);
    });
  });

  /* ---------- Brilho do vidro seguindo o dedo ou o mouse ---------- */
  $$('.vidro-btn').forEach(function (b) {
    b.addEventListener('pointermove', function (e) {
      var r = b.getBoundingClientRect();
      b.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      b.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------- Menu pílula: destaque desliza até a seção lida ---------- */
  var links = $('.nav__links');
  var luzAlvo = null;
  function moverLuz(a) {
    if (!links) return;
    luzAlvo = a;
    $$('a', links).forEach(function (l) { l.removeAttribute('aria-current'); });
    if (!a) { links.style.setProperty('--luz-o', '0'); return; }
    a.setAttribute('aria-current', 'true');
    links.style.setProperty('--luz-x', a.offsetLeft + 'px');
    links.style.setProperty('--luz-w', a.offsetWidth + 'px');
    links.style.setProperty('--luz-o', '1');
  }
  if (links && 'IntersectionObserver' in window) {
    var visiveis = {};
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { visiveis[en.target.id] = en.isIntersecting; });
      var atual = null;
      $$('a[data-secao]', links).forEach(function (a) { if (visiveis[a.dataset.secao]) atual = atual || a; });
      moverLuz(atual);
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('a[data-secao]', links).forEach(function (a) { var s = document.getElementById(a.dataset.secao); if (s) io.observe(s); });
    window.addEventListener('resize', function () { if (luzAlvo) moverLuz(luzAlvo); });
  }

  /* ---------- Menu aberto: cortina em barras ---------- */
  var cortina = $('#cortina');
  var abreBtn = $('[data-abre-menu]');
  var tlMenu = null;
  var focoAntes = null;
  function montarMenu() {
    var barras = $$('.cortina__barras span', cortina);
    var itens = $$('.cortina__nav a span', cortina);
    tlMenu = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } })
      .fromTo(barras, { yPercent: 100 }, { yPercent: 0, duration: 0.5, stagger: 0.06, ease: 'power3.inOut' })
      .fromTo(itens, {
        x: function (i) { return i % 2 ? 90 : -90; }, opacity: 0, filter: 'blur(10px)'
      }, { x: 0, opacity: 1, filter: 'blur(0px)', duration: 0.6, stagger: 0.06 }, '-=0.2')
      .fromTo($$('.cortina__rodape, .cortina__fechar', cortina), { opacity: 0 }, { opacity: 1, duration: 0.3 }, '-=0.35');
  }
  function abrirMenu() {
    focoAntes = document.activeElement;
    cortina.hidden = false;
    abreBtn.setAttribute('aria-expanded', 'true');
    html.style.overflow = 'hidden';
    if (lenis) lenis.stop();
    if (anima) { if (!tlMenu) montarMenu(); tlMenu.timeScale(1).play(0); }
    var primeiro = $('.cortina__nav a', cortina);
    if (primeiro) primeiro.focus({ preventScroll: true });
  }
  function fecharMenu(depois) {
    function fim() {
      cortina.hidden = true;
      abreBtn.setAttribute('aria-expanded', 'false');
      html.style.overflow = '';
      if (lenis) lenis.start();
      if (typeof depois === 'function') depois();
      else if (focoAntes) focoAntes.focus({ preventScroll: true });
    }
    if (anima && tlMenu) { tlMenu.eventCallback('onReverseComplete', fim); tlMenu.timeScale(1.6).reverse(); }
    else fim();
  }
  if (cortina && abreBtn) {
    abreBtn.addEventListener('click', abrirMenu);
    $('[data-fecha-menu]', cortina).addEventListener('click', function () { fecharMenu(); });
    $$('[data-fecha]', cortina).forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var id = a.getAttribute('href');
        fecharMenu(function () { irPara(id); history.replaceState(null, '', id); });
      });
    });
    cortina.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { fecharMenu(); return; }
      if (e.key !== 'Tab') return;
      var f = $$('a, button', cortina);
      var i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    });
  }

  /* ---------- Pastas: o botão puxa a folha pra fora ---------- */
  $$('.pasta').forEach(function (p) {
    var btn = $('.pasta__abrir', p);
    if (!btn) return;
    btn.addEventListener('click', function () {
      var aberta = p.classList.toggle('aberta');
      btn.setAttribute('aria-expanded', aberta ? 'true' : 'false');
      if (aberta && anima) {
        gsap.fromTo($$('.folha li, .folha__case', p), { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.07, delay: 0.15, ease: 'expo.out', clearProps: 'transform,opacity' });
      }
      if (anima) setTimeout(function () { ScrollTrigger.refresh(); }, 600);
    });
  });

  /* ---------- Cronograma: escolher o plano muda a barra de construção ---------- */
  var escolha = $('.como__escolha');
  var gantt = $('[data-gantt]');
  function aplicarPlano(btn, porToque) {
    var dias = +btn.dataset.dias;
    var plano = +btn.dataset.plano;
    $$('button', escolha).forEach(function (b) { b.setAttribute('aria-checked', b === btn ? 'true' : 'false'); b.tabIndex = b === btn ? 0 : -1; });
    var ini = 2 + dias;
    $('[data-construcao]', gantt).style.setProperty('--tam', dias);
    $('[data-entrega]', gantt).style.setProperty('--ini', ini);
    $('[data-ajustes]', gantt).style.setProperty('--ini', ini + 1);
    var acomp = $('[data-acomp]', gantt);
    acomp.style.setProperty('--ini', ini + 1);
    acomp.style.setProperty('--tam', 34 - ini - 1);
    /* o prazo rola do número antigo até o novo, junto com as barras */
    var prazo = $('[data-prazo]', gantt);
    var novoPrazo = dias + ' dias úteis';
    var antigo = prazo._textoFinal || prazo.textContent;
    if (porToque && antigo !== novoPrazo) rolarDigitos(prazo, { de: antigo, texto: novoPrazo });
    else if (!prazo._rolo) prazo.textContent = novoPrazo;
    trocarTexto($('[data-acomp-texto]', gantt), plano === 1 ? 'opcional, R$ 79/mês' : '3 meses no mínimo');
  }
  if (escolha && gantt) {
    var botoes = $$('button', escolha);
    botoes.forEach(function (b) {
      b.addEventListener('click', function () { aplicarPlano(b, true); });
      b.addEventListener('keydown', function (e) {
        var i = botoes.indexOf(b), n = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = botoes[(i + 1) % botoes.length];
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = botoes[(i - 1 + botoes.length) % botoes.length];
        if (n) { e.preventDefault(); n.focus(); aplicarPlano(n, true); }
      });
    });
    aplicarPlano($('[aria-checked="true"]', escolha) || botoes[3]);
  }

  /* ---------- Calculadora ---------- */
  var form = $('[data-conta]');
  var brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  var mostrado = { horas: 0, perdido: 0 };
  var contaVista = !anima;
  function num(nome, min, max) {
    var v = parseFloat(form.elements[nome].value.replace(',', '.'));
    if (!isFinite(v)) v = 0;
    return Math.min(max, Math.max(min, v));
  }
  function calcular() {
    var conversas = num('conversas', 0, 500), minutos = num('minutos', 0, 120), mensagens = Math.round(num('mensagens', 1, 60));
    var perdidos = num('perdidos', 0, 200), valor = num('valor', 0, 20000), dias = Math.round(num('dias', 1, 31));
    var horas = conversas * minutos * dias / 60;
    var perdido = perdidos * valor * 4.3;
    var pct = Math.min(100, horas / (dias * 8) * 100);
    var ficha = mensagens <= 1 ? 'já é 1 mensagem' : '1 mensagem em vez de ' + mensagens;
    trocarTexto($('[data-saida="ficha"]'), ficha);
    if (!contaVista) return;
    $('.anel__cheio').style.strokeDashoffset = String(100 - pct);
    var alvo = { horas: horas, perdido: perdido };
    var hEl = $('[data-saida="horas"]'), pEl = $('[data-saida="perdido"]');
    function pintar() {
      hEl.textContent = Math.round(mostrado.horas) + ' h';
      pEl.textContent = brl.format(Math.round(mostrado.perdido));
    }
    if (anima) gsap.to(mostrado, { horas: alvo.horas, perdido: alvo.perdido, duration: 0.9, ease: 'power3.out', onUpdate: pintar, overwrite: true });
    else { mostrado = alvo; pintar(); }
    $('.anel').setAttribute('aria-label', Math.round(horas) + ' horas por mês no WhatsApp, ' + Math.round(pct) + '% das suas horas de trabalho');
  }
  if (form) {
    form.addEventListener('input', calcular);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    $('.anel').setAttribute('role', 'img');
    calcular();

    /* Número fora do limite: ajusta, treme (cada vez menos) e avisa em uma linha que some mais rápido do que aparece */
    var avisoConta = document.createElement('p');
    avisoConta.className = 'conta__aviso';
    avisoConta.setAttribute('aria-live', 'polite');
    form.appendChild(avisoConta);
    var someAviso = null;
    form.addEventListener('change', function (e) {
      var inp = e.target;
      if (!inp.name || inp.type !== 'number') return;
      var min = +inp.min, max = +inp.max, bruto = inp.value.trim();
      var v = parseFloat(bruto.replace(',', '.')), msg = '';
      if (bruto === '' || !isFinite(v)) { v = min; msg = 'Campo vazio: coloquei ' + min.toLocaleString('pt-BR') + '.'; }
      else if (v > max) { v = max; msg = 'Ajustei pra ' + max.toLocaleString('pt-BR') + ', que é o máximo.'; }
      else if (v < min) { v = min; msg = 'Ajustei pra ' + min.toLocaleString('pt-BR') + ', que é o mínimo.'; }
      if (!msg) return;
      inp.value = v;
      inp.classList.remove('erro');
      void inp.offsetWidth; /* reinicia o tremor se errar de novo */
      inp.classList.add('erro');
      avisoConta.textContent = msg;
      avisoConta.classList.add('mostra');
      clearTimeout(someAviso);
      someAviso = setTimeout(function () { avisoConta.classList.remove('mostra'); inp.classList.remove('erro'); }, 2600);
      calcular();
    });
  }

  /* ---------- Copiar e-mail: sucesso com check desenhado (funciona com e sem movimento) ---------- */
  $$('[data-copiar]').forEach(function (b) {
    var texto = $('.copiar__texto', b);
    var aviso = b.parentNode.querySelector('[data-aviso]');
    var volta = null;
    function mostrar(msg, ok) {
      b.classList.toggle('copiado', ok);
      trocarTexto(texto, msg);
      if (aviso) aviso.textContent = ok ? 'E-mail copiado.' : 'Não deu pra copiar. O e-mail está escrito logo acima.';
      clearTimeout(volta);
      volta = setTimeout(function () {
        b.classList.remove('copiado');
        trocarTexto(texto, 'Copiar e-mail');
        if (aviso) aviso.textContent = '';
      }, 2400);
    }
    b.addEventListener('click', function () {
      copiarTexto(b.getAttribute('data-copiar')).then(
        function () { mostrar('E-mail copiado', true); },
        function () { mostrar('Copie o e-mail acima', false); }
      );
    });
  });

  if (!anima) return;

  /* ================= A partir daqui, só com movimento ================= */

  /* ---------- Abertura e topo ---------- */
  var tlTopo = gsap.timeline({ defaults: { ease: 'expo.out' } });
  if (html.classList.contains('primeira')) {
    tlTopo.to('.abertura__barra', { yPercent: -100, duration: 0.55, stagger: 0.05, ease: 'power3.inOut' }, 0.05)
      .set('.abertura', { display: 'none' });
  }
  tlTopo.from('.topo__quem, .topo__titulo, .topo__apoio, .topo__acoes, .topo__preco', { y: 28, opacity: 0, duration: 0.9, stagger: 0.06 }, html.classList.contains('primeira') ? 0.35 : 0)
    .from('.topo__placa', { scale: 0.9, opacity: 0, duration: 1 }, '<')
    .from('.topo__retrato img', { y: 40, opacity: 0, duration: 1.1 }, '<0.05')
    .from('.topo__ficha span', { x: -20, opacity: 0, duration: 0.7, stagger: 0.08 }, '<0.3');

  var fino = window.matchMedia('(pointer: fine)').matches;

  /* Retrato acompanha o mouse, de leve. Fundo e etiquetas andam em velocidades diferentes (profundidade):
     o fundo vai pro lado contrário, as etiquetas vão mais que o retrato. Só no layout de computador. */
  var retrato = $('.topo__retrato img');
  if (retrato && fino) {
    var rx = gsap.quickTo(retrato, 'rotationY', { duration: 0.8, ease: 'power3.out' });
    var ry = gsap.quickTo(retrato, 'rotationX', { duration: 0.8, ease: 'power3.out' });
    var placa = $('.topo__placa'), ficha = $('.topo__ficha');
    var px = gsap.quickTo(placa, 'x', { duration: 1.1, ease: 'power3.out' });
    var py = gsap.quickTo(placa, 'y', { duration: 1.1, ease: 'power3.out' });
    var fx = gsap.quickTo(ficha, 'x', { duration: 0.9, ease: 'power3.out' });
    var fy = gsap.quickTo(ficha, 'y', { duration: 0.9, ease: 'power3.out' });
    var largo = function () { return window.innerWidth > 860; };
    gsap.set(retrato, { transformPerspective: 900 });
    window.addEventListener('pointermove', function (e) {
      if (window.scrollY > window.innerHeight) return;
      var nx = e.clientX / window.innerWidth - 0.5, ny = e.clientY / window.innerHeight - 0.5;
      rx(nx * 12);
      ry(-ny * 8);
      if (!largo()) return;
      px(-nx * 18); py(-ny * 12);
      fx(nx * 22); fy(ny * 14);
    }, { passive: true });
    /* no layout de celular as etiquetas são centralizadas por transform no CSS: devolve pra ele */
    window.addEventListener('resize', function () { if (!largo()) gsap.set([placa, ficha], { clearProps: 'transform' }); });
  }

  /* ---------- Cartões das dores: inclinação 3D seguindo o mouse ---------- */
  /* No toque fica o afundar do CSS (:active); aqui só mouse/caneta. O ícone anda mais que o cartão. */
  if (fino) {
    $$('.dor').forEach(function (d) {
      var ic = $('.dor__icone', d);
      d.classList.add('inclina');
      function mover(e) {
        if (e.pointerType === 'touch') return;
        var r = d.getBoundingClientRect();
        var nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
        /* brilho embaixo do cursor (só a camada do brilho repinta) */
        d.style.setProperty('--gx', ((nx + 0.5) * 100).toFixed(1) + '%');
        d.style.setProperty('--gy', ((ny + 0.5) * 100).toFixed(1) + '%');
        gsap.to(d, { rotationY: nx * 8, rotationX: -ny * 8, y: -4, transformPerspective: 900, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
        gsap.to(ic, { x: nx * 8, y: ny * 8, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
      }
      d.addEventListener('pointerenter', mover);
      d.addEventListener('pointermove', mover);
      d.addEventListener('pointerleave', function () {
        gsap.to(d, { rotationX: 0, rotationY: 0, y: 0, scale: 1, duration: 0.7, ease: 'power3.out', overwrite: 'auto', clearProps: 'transform' });
        gsap.to(ic, { x: 0, y: 0, duration: 0.7, ease: 'power3.out', overwrite: 'auto', clearProps: 'transform' });
      });
      d.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'touch') gsap.to(d, { scale: 0.98, duration: 0.1, ease: 'power2.out' }); });
      d.addEventListener('pointerup', function (e) { if (e.pointerType !== 'touch') gsap.to(d, { scale: 1, duration: 0.3, ease: 'power3.out' }); });
    });
  }

  /* ---------- Entradas simples (dores, grupos de planos) ---------- */
  /* Dores chegam como mensagens: "digitando…" e depois a frase */
  gsap.set('.dor__frase, .dor__plano', { opacity: 0, y: 10 });
  /* a entrada mexe no <li>, não no cartão: o cartão tem transição de hover e as duas brigavam,
     deixando cartões fora do lugar e um por cima do outro no tablet */
  ScrollTrigger.batch('.dores__lista > li', {
    start: 'top 88%', once: true,
    onEnter: function (els) {
      els.forEach(function (li, i) {
        var d = i * 0.1, el = $('.dor', li);
        gsap.timeline({ delay: d })
          .from(li, { y: 40, scale: 0.96, opacity: 0, duration: 0.7, ease: 'expo.out', transformOrigin: '0% 100%', clearProps: 'transform,opacity' })
          .to($('.dor__digitando', el), { opacity: 1, duration: 0.15 }, 0.1)
          .to($('.dor__digitando', el), { opacity: 0, duration: 0.15 }, 0.45)
          .to($$('.dor__frase, .dor__plano', el), { opacity: 1, y: 0, duration: 0.45, stagger: 0.06, ease: 'expo.out' }, 0.5);
      });
    }
  });
  /* Pastas chegam e balançam de leve, como papel pendurado, pra mostrar que dá pra mexer */
  ScrollTrigger.batch('.pasta', {
    start: 'top 85%', once: true,
    onEnter: function (els) {
      gsap.from(els, { y: 60, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'expo.out' });
      gsap.from(els, { rotation: function (i) { return i % 2 ? 3 : -3; }, transformOrigin: '50% 0%', duration: 1.6, stagger: 0.1, ease: 'elastic.out(1, 0.35)', clearProps: 'transform' });
    }
  });

  /* Preços contam até o valor quando o ticket aparece (o valor certo já está no HTML) */
  ScrollTrigger.batch('.ticket__valor', {
    start: 'top 92%', once: true,
    onEnter: function (els) { els.forEach(function (el, i) { rolarDigitos(el, { delay: i * 0.08 }); }); }
  });

  /* ---------- Vitrine: computador → tablet → celular ---------- */
  var palco = $('[data-palco]');
  if (palco) {
    var pc = $('[data-aparelho="0"]'), tab = $('[data-aparelho="1"]'), cel = $('[data-aparelho="2"]');
    var legendas = $$('[data-legenda]');
    function med(el) { return { w: el.offsetWidth, h: el.offsetHeight }; }
    function marcarLegenda(i) { legendas.forEach(function (l, j) { l.classList.toggle('ativa', i === j); l.classList.toggle('antes', j < i); }); }
    marcarLegenda(0);
    var tlV = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: '.vitrine', start: 'top top', end: '+=260%', pin: '.vitrine__fixa', scrub: 0.6, invalidateOnRefresh: true,
        onUpdate: function (st) { var p = st.progress; marcarLegenda(p < 0.42 ? 0 : p < 0.74 ? 1 : 2); }
      }
    });
    tlV.fromTo(pc, { rotationX: 24, scale: 0.9, transformPerspective: 1400, transformOrigin: '50% 100%' }, { rotationX: 0, scale: 1, duration: 1 })
      .to({}, { duration: 0.4 })
      /* computador vira tablet */
      .to(pc, { scaleX: function () { return med(tab).w / med(pc).w; }, scaleY: function () { return med(tab).h / med(pc).h; }, duration: 0.8, ease: 'power2.inOut' })
      .to(pc, { opacity: 0, duration: 0.3 }, '<0.35')
      .to($('.aparelho__pe', pc), { opacity: 0, duration: 0.2 }, '<-0.35')
      .fromTo(tab, { scaleX: function () { return med(pc).w / med(tab).w; }, scaleY: function () { return med(pc).h / med(tab).h; }, opacity: 0 },
        { scaleX: 1, scaleY: 1, duration: 0.8, ease: 'power2.inOut' }, '<-0.35')
      .to(tab, { opacity: 1, duration: 0.3 }, '<0.3')
      .to({}, { duration: 0.4 })
      /* tablet vira celular */
      .to(tab, { scaleX: function () { return med(cel).w / med(tab).w; }, scaleY: function () { return med(cel).h / med(tab).h; }, duration: 0.8, ease: 'power2.inOut' })
      .to(tab, { opacity: 0, duration: 0.3 }, '<0.35')
      .fromTo(cel, { scaleX: function () { return med(tab).w / med(cel).w; }, scaleY: function () { return med(tab).h / med(cel).h; }, opacity: 0 },
        { scaleX: 1, scaleY: 1, duration: 0.8, ease: 'power2.inOut' }, '<-0.35')
      .to(cel, { opacity: 1, duration: 0.3 }, '<0.3')
      .to({}, { duration: 0.5 });
  }

  /* ---------- Cronograma: o gráfico se desenha inteiro quando aparece ---------- */
  gsap.set('.gantt__trilho', { clipPath: 'inset(0% 100% 0% 0%)' });
  ScrollTrigger.create({
    trigger: '.gantt', start: 'top 75%', once: true,
    onEnter: function () { gsap.to('.gantt__trilho', { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, stagger: 0.12, ease: 'power3.out' }); }
  });

  /* ---------- Casos em camadas: o de baixo afunda quando o próximo cobre ---------- */
  var casos = $$('.caso');
  var empilha = window.matchMedia('(min-width: 761px) and (min-height: 720px)').matches;
  casos.forEach(function (c, i) {
    var prox = casos[i + 1];
    if (!prox || !empilha) return;
    gsap.to(c, {
      scale: 0.92, ease: 'none',
      scrollTrigger: { trigger: prox, start: 'top bottom', end: 'top 20%', scrub: true }
    });
  });
  casos.forEach(function (c) {
    var t = $('.caso__telas > *', c);
    /* a tela sobe uma vez quando o case chega (acompanhar a rolagem pesava no computador) */
    if (t) gsap.from(t, { y: 80, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: c, start: 'top 75%', once: true } });
    /* No celular, o texto do case entra em sequência e prazo e preço rolam dígito por dígito.
       No computador não: o case já empilha e encolhe com a rolagem, e qualquer animação no texto por cima
       derrubava de ~54 pra ~43 fps com CPU 4x mais lenta. */
    if (getComputedStyle(c).position !== 'sticky') {
      gsap.from($$('.caso__texto > *', c), {
        y: 18, opacity: 0, duration: 0.7, stagger: 0.05, ease: 'expo.out', clearProps: 'transform,opacity',
        scrollTrigger: { trigger: c, start: 'top 75%', once: true, onEnter: function () {
          $$('.caso__fatos dd', c).forEach(function (dd, i) { rolarDigitos(dd, { delay: 0.2 + i * 0.12 }); });
        } }
      });
    }
    /* a tela flutua alguns pixels na direção do mouse, separada do texto (profundidade) */
    var telas = $('.caso__telas', c);
    if (telas && fino) {
      c.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        var r = c.getBoundingClientRect();
        var nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
        gsap.to(telas, { x: nx * 18, y: ny * 14, rotation: nx * 2, duration: 0.8, ease: 'power3.out', overwrite: 'auto' });
      });
      c.addEventListener('pointerleave', function () { gsap.to(telas, { x: 0, y: 0, rotation: 0, duration: 0.9, ease: 'power3.out', overwrite: 'auto' }); });
    }
  });

  /* ---------- Blocos entram com escala, opacidade e deslocamento ---------- */
  $$('.como__escolha, .gantt, .breve, .acomp, .conta__grade').forEach(function (el) {
    gsap.from(el, { y: 36, scale: 0.98, opacity: 0, duration: 0.9, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });

  /* ---------- Calculadora: anel enche quando aparece ---------- */
  ScrollTrigger.create({ trigger: '.conta__grade', start: 'top 70%', once: true, onEnter: function () { contaVista = true; calcular(); } });

  /* ---------- Títulos entram palavra por palavra ---------- */
  function dividir(el) {
    Array.prototype.slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType === 1) { dividir(n); return; }
      if (n.nodeType !== 3) return;
      var frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(function (t) {
        if (!t) return;
        if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(t)); return; }
        var fora = document.createElement('span'), dentro = document.createElement('span');
        fora.className = 'pal'; dentro.textContent = t; fora.appendChild(dentro); frag.appendChild(fora);
      });
      n.parentNode.replaceChild(frag, n);
    });
    return $$('.pal > span', el);
  }
  $$('.cabeca h2').forEach(function (h) {
    var pals = dividir(h);
    gsap.from(pals, { yPercent: 110, duration: 0.8, stagger: 0.04, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
  });

  /* ---------- Final em cortina: a calculadora sobe e o contato aparece por baixo ---------- */
  var final = $('.final'), conta = $('.conta');
  var cortinaFinal = final && getComputedStyle(final).position === 'sticky';
  var palsFinal = dividir($('#t-final'));
  gsap.fromTo('[data-final]', { y: 90, scale: 0.92 }, {
    y: 0, scale: 1, ease: 'none',
    scrollTrigger: cortinaFinal
      ? { trigger: conta, start: 'bottom bottom', end: 'bottom 25%', scrub: 0.5 }
      : { trigger: final, start: 'top bottom', end: 'top 35%', scrub: 0.5 }
  });
  gsap.from(palsFinal, {
    yPercent: 110, duration: 0.8, stagger: 0.05, ease: 'expo.out',
    scrollTrigger: cortinaFinal ? { trigger: conta, start: 'bottom 60%', once: true } : { trigger: final, start: 'top 70%', once: true }
  });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
