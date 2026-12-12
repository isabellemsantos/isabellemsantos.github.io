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

  function irPara(alvo) {
    var el = typeof alvo === 'string' ? $(alvo) : alvo;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -24, duration: 1.1 });
    else el.scrollIntoView({ behavior: calmo ? 'auto' : 'smooth', block: 'start' });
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

  /* ---------- Pastas: toque abre a folha (no mouse, o hover já abre) ---------- */
  $$('.pasta').forEach(function (p) {
    var aba = $('.pasta__aba', p);
    aba.addEventListener('click', function () {
      var aberta = p.classList.toggle('aberta');
      aba.setAttribute('aria-expanded', aberta ? 'true' : 'false');
    });
  });

  /* ---------- Cronograma: escolher o plano muda a barra de construção ---------- */
  var escolha = $('.como__escolha');
  var gantt = $('[data-gantt]');
  function aplicarPlano(btn) {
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
    $('[data-prazo]', gantt).textContent = dias + ' dias úteis';
    $('[data-acomp-texto]', gantt).textContent = plano === 1 ? 'opcional, R$ 79/mês' : '3 meses no mínimo';
  }
  if (escolha && gantt) {
    var botoes = $$('button', escolha);
    botoes.forEach(function (b) {
      b.addEventListener('click', function () { aplicarPlano(b); });
      b.addEventListener('keydown', function (e) {
        var i = botoes.indexOf(b), n = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = botoes[(i + 1) % botoes.length];
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = botoes[(i - 1 + botoes.length) % botoes.length];
        if (n) { e.preventDefault(); n.focus(); aplicarPlano(n); }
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
    $('[data-saida="ficha"]').textContent = ficha;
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
  }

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

  /* Retrato acompanha o mouse, de leve */
  var retrato = $('.topo__retrato img');
  if (retrato && window.matchMedia('(pointer: fine)').matches) {
    var rx = gsap.quickTo(retrato, 'rotationY', { duration: 0.8, ease: 'power3.out' });
    var ry = gsap.quickTo(retrato, 'rotationX', { duration: 0.8, ease: 'power3.out' });
    gsap.set(retrato, { transformPerspective: 900 });
    window.addEventListener('pointermove', function (e) {
      if (window.scrollY > window.innerHeight) return;
      rx((e.clientX / window.innerWidth - 0.5) * 12);
      ry(-(e.clientY / window.innerHeight - 0.5) * 8);
    }, { passive: true });
  }

  /* ---------- Entradas simples (dores, grupos de planos) ---------- */
  ScrollTrigger.batch('.dor', {
    start: 'top 88%', once: true,
    onEnter: function (els) { gsap.from(els, { y: 40, opacity: 0, duration: 0.8, stagger: 0.07, ease: 'expo.out' }); }
  });
  ScrollTrigger.batch('.pasta', {
    start: 'top 85%', once: true,
    onEnter: function (els) { gsap.from(els, { y: 60, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'expo.out' }); }
  });

  /* No toque não existe hover: a folha sai da pasta quando ela passa pelo meio da tela */
  if (window.matchMedia('(hover: none)').matches) {
    $$('.pasta').forEach(function (p) {
      ScrollTrigger.create({
        trigger: p, start: 'top 65%', end: 'bottom 35%',
        onToggle: function (st) { p.classList.toggle('aberta', st.isActive); $('.pasta__aba', p).setAttribute('aria-expanded', st.isActive ? 'true' : 'false'); }
      });
    });
  }

  /* ---------- Vitrine: computador → tablet → celular ---------- */
  var palco = $('[data-palco]');
  if (palco) {
    var pc = $('[data-aparelho="0"]'), tab = $('[data-aparelho="1"]'), cel = $('[data-aparelho="2"]');
    var legendas = $$('[data-legenda]');
    function med(el) { return { w: el.offsetWidth, h: el.offsetHeight }; }
    function marcarLegenda(i) { legendas.forEach(function (l, j) { l.classList.toggle('ativa', i === j); }); }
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

  /* ---------- Cronograma: barras crescem com a rolagem ---------- */
  $$('.gantt__trilho').forEach(function (t, i) {
    gsap.fromTo(t, { clipPath: 'inset(0% 100% 0% 0%)' }, {
      clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
      scrollTrigger: { trigger: '.gantt', start: 'top ' + (80 - i * 6) + '%', end: 'top ' + (40 - i * 6) + '%', scrub: 0.5 }
    });
  });

  /* ---------- Casos em camadas: o de baixo afunda quando o próximo cobre ---------- */
  var casos = $$('.caso');
  var empilha = window.matchMedia('(min-width: 761px) and (min-height: 720px)').matches;
  casos.forEach(function (c, i) {
    var prox = casos[i + 1];
    if (!prox || !empilha) return;
    gsap.to(c, {
      scale: 0.92, rotationX: 4, transformPerspective: 1200, ease: 'none',
      scrollTrigger: { trigger: prox, start: 'top bottom', end: 'top 20%', scrub: true }
    });
  });
  casos.forEach(function (c) {
    var t = $('.caso__telas > *', c);
    if (t) gsap.from(t, { y: 80, rotation: 0, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'top 30%', scrub: true } });
  });

  /* ---------- Calculadora: anel enche quando aparece ---------- */
  ScrollTrigger.create({ trigger: '.conta__grade', start: 'top 70%', once: true, onEnter: function () { contaVista = true; calcular(); } });

  /* ---------- Final: a página entra no computador, no tablet e no celular ---------- */
  var mini = $('[data-mini]'), cartao = $('[data-final]');
  if (mini && cartao) {
    function caixa(tipo) {
      var vw = window.innerWidth, vh = window.innerHeight, w, h, r;
      if (tipo === 'pc') { w = Math.min(900, vw * 0.84); h = w * 10 / 16; r = 16; }
      else if (tipo === 'tab') { w = Math.min(460, vw * 0.7); h = Math.min(w * 1.38, vh * 0.72); r = 28; }
      else { h = Math.min(vh * 0.7, 560); w = Math.min(h / 2.1, vw * 0.62); r = 40; }
      var t = (vh - h) / 2, l = (vw - w) / 2;
      return 'inset(' + t + 'px ' + l + 'px ' + t + 'px ' + l + 'px round ' + r + 'px)';
    }
    function caixaTela(tipo) {
      var b = tipo === 'pc' ? 10 : tipo === 'tab' ? 14 : 9;
      var vw = window.innerWidth, vh = window.innerHeight, w, h, r;
      if (tipo === 'pc') { w = Math.min(900, vw * 0.84); h = w * 10 / 16; r = 8; }
      else if (tipo === 'tab') { w = Math.min(460, vw * 0.7); h = Math.min(w * 1.38, vh * 0.72); r = 16; }
      else { h = Math.min(vh * 0.7, 560); w = Math.min(h / 2.1, vw * 0.62); r = 31; }
      var t = (vh - h) / 2 + b, l = (vw - w) / 2 + b;
      return 'inset(' + t + 'px ' + l + 'px ' + t + 'px ' + l + 'px round ' + r + 'px)';
    }
    var pagina = $('.final__mini-pagina', mini);
    var tlF = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      scrollTrigger: { trigger: '.final', start: 'top top', end: '+=220%', pin: '.final__fixa', scrub: 0.6, invalidateOnRefresh: true }
    });
    tlF.set(cartao, { autoAlpha: 0, y: 40 })
      .fromTo(mini, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { clipPath: function () { return caixa('pc'); }, duration: 1 })
      .fromTo(pagina, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { clipPath: function () { return caixaTela('pc'); }, duration: 1 }, '<')
      .to(mini, { clipPath: function () { return caixa('tab'); }, duration: 0.8 }, '+=0.2')
      .to(pagina, { clipPath: function () { return caixaTela('tab'); }, duration: 0.8 }, '<')
      .to(mini, { clipPath: function () { return caixa('cel'); }, duration: 0.8 }, '+=0.2')
      .to(pagina, { clipPath: function () { return caixaTela('cel'); }, duration: 0.8 }, '<')
      .to(mini, { opacity: 0, scale: 0.94, duration: 0.6 }, '+=0.1')
      .to(cartao, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'expo.out' }, '<0.1')
      .to({}, { duration: 0.4 });
    /* Quem chega pelo teclado vai direto pro contato aberto */
    cartao.addEventListener('focusin', function () {
      var st = tlF.scrollTrigger;
      if (st && st.progress < 0.95) window.scrollTo(0, st.end);
    });
  }

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
