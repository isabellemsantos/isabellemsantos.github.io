# Plano do portfólio novo (aprovado pela Isa em 12/12/2026, 01h23)

Escopo: só a página do portfólio (raiz). Os estudos de caso vêm depois, um por conversa.
Antes de construir: o site atual só muda quando essa página estiver pronta e ela aprovar a prévia.

## Regras de visual e movimento

- Fundo claro (creme), cara profissional e séria. Nada de caderno, adesivo, rabisco à mão, órbita nem fundo escuro.
- Rosa só no destaque (palavra-chave, botão principal, estado ativo).
- Detalhe pessoal no fundo: linhas finas de desenho técnico, quase invisíveis (mecatrônica). Hairline (`.claude/skills/hairline-create`) pode desenhar as figuras.
- Um movimento forte por seção, sempre preso à rolagem. Nada de enfeite espalhado.
- Vidro só nas barras e nos botões, feito em CSS (`backdrop-filter`). expo-glass-effect não serve pra web.
- Stack: HTML + CSS + JS puro, GSAP + ScrollTrigger + Lenis via CDN. Sem React, sem build (ela edita pelo tablet).
- Animar só `transform` e `opacity`. `prefers-reduced-motion` recebe a versão calma.
- Antes de entregar: testar no Playwright com CPU 4x mais lenta, em 390px, 768px e 1440px, e medir FPS. Ela quer que rode liso no celular.
- Skills a usar: impeccable, taste-skill, gsap-*, animate, review-animations, animation-performance. Auditoria de segurança (docs/auditoria-seguranca.md) em toda entrega.

## Esqueleto (de cima pra baixo)

1. **Menu** — pílula de vidro flutuando no topo, com um destaque que desliza até a seção que está sendo lida (ref.: Floating Glassmorphic Navbar, themeocean, 21st.dev). No celular, barra embaixo, perto do polegar.
   Ao abrir o menu: barras sobem cobrindo a tela e as palavras entram de lados alternados, deixando um rastro que some (ref.: mariavasilyeva.com). SEM os riscos escritos à mão.
2. **Topo** — a Isa: foto, uma frase pela dor do cliente e o preço de partida à vista (ref.: evanalmond.com). Abertura rápida, menos de 1 s e só na primeira visita, com barras subindo (ref.: mariavasilyeva.com).
3. **"O que está te travando?"** — cartões por dor ("perco cliente no WhatsApp", "minha agenda é bagunçada", "não sei quanto entra no mês"), cada um leva pro plano certo. Só a ideia de ruslanmakaev.com; o visual dele NÃO.
4. **Vitrine tecnológica** (destaque da página) — um aparelho que vira computador, depois tablet, depois celular enquanto a pessoa rola, trocando as telas dos casos (ref.: dylanbrouwer.design + Container Scroll Animation, Aceternity; ela AMOU essa).
5. **Planos** — os 6 da escada em pastas de vidro; ao passar o dedo/mouse, as folhas com o que está incluso saem da pasta (ref.: Glassmorphism Folder Cards, kedhareswer; Icon Folder, romanvasnev). Preço no rodapé em forma de ticket com picote e código de barras (ref.: neutomni.com, seção de pacotes).
6. **Como funciona** — cronograma em barras tipo Gantt, com o prazo de cada plano e a etapa do contrato no meio (ref.: olyablack.com). É o lado PCP dela.
7. **Casos** — cartões entrando em camadas, com profundidade (ref.: velizardelyanov.com, "My Work"; o efeito de texto dele NÃO). Cada cartão: carrossel de telas, 3 números (ganho em R$, tempo poupado, prazo), "o que mudou" e "abrir a demo ao vivo" (refs.: evanalmond.com, fomenko.store, Reading Morph Card).
8. **Números e calculadora** — números contando ao aparecer; na calculadora, um anel que enche até a economia mensal enquanto a pessoa digita os números dela (inspirado no Savings Goal Ring do 21st, que é vídeo Remotion; aqui é ao vivo).
9. **Final** — a página encolhe pra dentro de um computador, depois tablet, depois celular, e abre o contato (ref.: neutomni.com, final). Contato público: WhatsApp +55 11 91034-0810, isamendonca.digital@gmail.com.

Linha de fundo da página: funciona como uma linha de produção bem organizada (dor → processo → entrega → indicadores).

## Fica pros estudos de caso (não entra no portfólio)

Expand Map ("Como chegar"), Orbit Slider (galeria), Arrival Palace Scroll (vídeo que anda com a rolagem), Pestle Hero, Dart Send Button (botão Enviar), Date Range Picker (só pra hospedagem), Interactive Hover List, gomore.studio (barbearia).

## Dados que a página usa

Preços e ordem da escada: conferir em `docs/plano.md` e na memória do projeto antes de escrever. Última escada combinada: WhatsApp 390 · Formulário 990 + 119/mês · Site 2.490 + 149 · Site + Formulário 2.990 + 179 · Agenda completa 3.990 + 279 · Completo 5.490 + 369. Acompanhamento opcional no WhatsApp: 79/mês.
