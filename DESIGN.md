---
name: Isa Mendonça
description: Portfólio de soluções digitais para pequenos negócios. Claro, organizado e profissional.
colors:
  creme: "#F6F1EA"
  papel: "#FFFCF7"
  tinta: "#17141A"
  tinta-2: "#433D49"
  tinta-3: "#6A6370"
  linha: "#E4DBD0"
  linha-2: "#D6CBBE"
  linha-campo: "#958A80"
  rosa: "#C93469"
  rosa-escuro: "#A82556"
  rosa-claro: "#F8DEE7"
  salvia: "#DCE8DF"
  salvia-forte: "#355E47"
  ceu: "#DCE6F2"
  ceu-forte: "#2B5480"
  manteiga: "#F5E8C4"
  manteiga-forte: "#7A5A10"
typography:
  display:
    fontFamily: "Bricolage Grotesque, Figtree, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 4.2vw, 3.5rem)"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Bricolage Grotesque, Figtree, system-ui, sans-serif"
    fontSize: "clamp(1.75rem, 3.2vw, 2.75rem)"
    fontWeight: 800
    lineHeight: 1.04
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 700
    lineHeight: 1.1
rounded:
  raio: "20px"
  raio-p: "12px"
  pilula: "999px"
spacing:
  pad: "clamp(20px, 5vw, 56px)"
  secao: "clamp(56px, 7.5vw, 100px)"
  larg: "1200px"
components:
  button-primary:
    backgroundColor: "{colors.rosa}"
    textColor: "#FFFFFF"
    typography: "{typography.label}"
    rounded: "{rounded.pilula}"
    padding: "12px 22px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.rosa-escuro}"
  button-solid:
    backgroundColor: "{colors.tinta}"
    textColor: "#FFFFFF"
    rounded: "{rounded.pilula}"
    padding: "12px 22px"
  button-outline:
    textColor: "{colors.tinta}"
    rounded: "{rounded.pilula}"
    padding: "12px 22px"
  card:
    backgroundColor: "{colors.papel}"
    rounded: "{rounded.raio}"
    padding: "24px"
---

# Design System: Isa Mendonça

Registrado em 15/12/2026 a partir do site publicado (assets/css/portfolio.css e index.html). Vale para o portfólio da Isa. Os estudos de caso têm identidade própria de cada negócio fictício e não seguem este arquivo. A marca completa está no manual v3 (repositório isa-negocio, marca/manual/); quando houver diferença, vale o manual e o DECISOES.md.

## Overview
**Creative North Star: "A linha de produção organizada"** (nome proposto, a confirmar com a Isa)

A página se lê como um processo bem planejado, do jeito de quem trabalha com PCP: a dor, o cronograma, a entrega e os indicadores, em sequência clara. O fundo é creme e calmo, a tinta é quase preta e o rosa aparece só onde a pessoa deve olhar ou tocar. Linhas finas de desenho técnico ficam quase invisíveis no fundo, como lembrança da mecatrônica.

O movimento existe para explicar, não para enfeitar: um movimento forte por seção, preso à rolagem. Vidro só em barras e botões. Recusados pela Isa: caderno quadriculado, adesivos e letra de mão, fundo escuro, ponto guia animado, fontes finas de título, órbitas e cara de modelo pronto.

**Key Characteristics:**
- Claro, limpo e profissional, com um detalhe pessoal discreto.
- Rosa só para ação e destaque.
- Títulos pesados e legíveis em qualquer tela.
- Aparelhos (computador, tablet e celular) mostrando os casos.

## Colors
Base neutra e quente, um acento forte e três cores de apoio suaves.

### Primary
- **Rosa de ação** (#C93469): botão principal, palavra-chave em título grande, estado ativo, contorno de foco.
- **Rosa escuro** (#A82556): rosa em texto pequeno e estado de toque do botão principal.
- **Rosa claro** (#F8DEE7): seleção de texto e halos discretos.

### Secondary
- **Sálvia, céu e manteiga** (#DCE8DF, #DCE6F2, #F5E8C4): fundos de apoio em cartões e etiquetas, sempre com o tom forte da mesma cor por cima (#355E47, #2B5480, #7A5A10).

### Neutral
- **Creme** (#F6F1EA): fundo da página.
- **Papel** (#FFFCF7): cartões e superfícies elevadas.
- **Tinta** (#17141A), **tinta 2** (#433D49) e **tinta 3** (#6A6370): texto principal, texto de apoio e legendas.
- **Linhas** (#E4DBD0, #D6CBBE, #958A80): divisórias, bordas e borda de campo.

### Named Rules
**A regra do rosa raro.** Se mais de um elemento rosa disputa a atenção na mesma tela, um deles está errado.

**A regra do apoio com dono.** Sálvia, céu e manteiga nunca aparecem sozinhas: o texto ou ícone por cima usa o tom forte da mesma cor.

## Typography
**Títulos:** Bricolage Grotesque, peso 800 no computador e 700 no celular na abertura, com espaçamento levemente fechado. **Texto:** Figtree, em texto corrido, rótulos e botões.

### Hierarchy
- **Display** (800, clamp de 36 a 56 px, altura de linha 0,98): só o título da abertura.
- **Headline** (800, clamp de 28 a 44 px, altura 1,04): títulos de seção (V-118: 44 px no computador, 28 px no celular).
- **Body** (400, 17 px, altura 1,55, até 60 caracteres por linha nos textos de abertura de seção).
- **Label** (700, 16 px): botões e rótulos.

## Layout
Largura máxima de 1200 px, margem lateral de 20 a 56 px e seções com 56 a 100 px de respiro vertical. Mobile primeiro, conferido em celular, tablet e computador (V-118). Menu em pílula de vidro no topo; no celular, perto do polegar.

## Elevation & Depth
Sombras suaves e quentes, sempre com duas camadas: uma linha curta e uma sombra longa difusa.

**Shadow Vocabulary**
- `0 1px 2px rgba(23,20,26,.06), 0 12px 32px -12px rgba(23,20,26,.18)`: cartões em repouso.
- `0 2px 4px rgba(23,20,26,.06), 0 30px 60px -24px rgba(23,20,26,.32)`: elemento em destaque ou levantado.

**A regra do vidro contido.** Desfoque de fundo só no menu e nos botões; nunca em cartões ou blocos de texto.

## Shapes
Cantos generosos de 20 px em cartões e 12 px em peças menores; botões e menu em pílula. Ícones de contorno com traço de 1,75 (manual v3).

## Components
- **Botão principal:** pílula rosa com texto branco, 48 px de altura, afunda levemente ao toque (escala 0,97 em 100 ms) e escurece no hover.
- **Botão cheio e botão de contorno:** mesma forma, em tinta ou só com borda, para ações secundárias.
- **Menu:** pílula de vidro fixa no topo, com um destaque que desliza até a seção lida.
- **Cartão de dor:** cartão de cantos de 20 px, com cor de apoio, que leva ao plano certo.
- **Pasta de plano:** cartão com aba, que abre as folhas com o que o plano inclui.
- **Aparelhos da vitrine:** computador, tablet e celular trocando as telas dos casos com a rolagem.

## Do's and Don'ts
### Do:
- **Do** animar só transform e opacity e oferecer a versão calma para quem pede menos movimento.
- **Do** manter toques de pelo menos 44 px e contraste AA.
- **Do** escrever "para", nunca "pra".

### Don't:
- **Don't** usar fundo escuro, papel quadriculado, adesivo ou letra de mão.
- **Don't** usar ponto ou bolinha guia animada (V-032).
- **Don't** usar título em peso fino.
- **Don't** usar degradê decorativo, emoji como ícone ou cartões todos iguais.
