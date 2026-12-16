# Product

<!-- impeccable:product-schema 1 -->

Atualizado em 15/12/2026 a partir das decisões vigentes do negócio (DECISOES.md do repositório isa-negocio). Este arquivo resume; quando houver diferença, vale o DECISOES.md. Preço, prazo e escopo não são copiados aqui.

## Platform

web

## Stack
HTML, CSS e JavaScript puros, sem etapa de compilação, porque a Isa edita tudo pelo tablet Android. Movimento com GSAP, ScrollTrigger e Lenis, guardados em assets/vendor/. Hoje publicado no GitHub Pages; a saída para domínio próprio e hospedagem com cabeçalhos de segurança já está decidida (V-044), com passos ainda em aberto (D47). Back-end das versões reais dos clientes: Google do próprio cliente (Planilhas, Agenda, Apps Script).

## Users
- Principal: dono ou dona de pequeno negócio ou autônomo (V-002): quem vive de agenda (salão, barbearia, estética, instrutor), de encomenda (confeitaria), de pedido ou orçamento e de serviço técnico. Recebe o link pelo WhatsApp ou pelo Instagram, abre no celular, tem pouco tempo e decide se pede o diagnóstico grátis.
- Secundário: o cliente final desses negócios, que usa os sites e formulários de exemplo dos estudos de caso.
- A própria Isa, que mantém e ajusta tudo pelo tablet e confere no monitor do computador (Full HD, Windows).

## Product Purpose
Portfólio e vitrine de vendas da Isa Mendonça (V-001), que organiza o atendimento de pequenos negócios: o cliente final encontra, pede e é atendido sem depender de alguém respondendo na hora, e o dono organiza agenda, clientes, pendências e dinheiro pelo celular. Sucesso: a pessoa abre o link no celular, entende em segundos o que a Isa resolve e quanto custa a partir, vê um exemplo funcionando e pede o diagnóstico grátis.

## Positioning
A Isa vem de planejamento e controle de produção (PCP), é técnica em mecatrônica e estuda Administração (V-004): o forte dela é mapear o processo e medir. A página funciona como uma linha de produção bem organizada (dor, cronograma, entrega, indicadores). Vende a solução pronta e o resultado, não a ferramenta (V-045). O cliente é dono de tudo: domínio e dados no nome dele (V-003).

## Operating Context
- Link aberto em celular de 360 a 412 px, muitas vezes no 4G; também tablet e computador (V-118: conferir os três).
- Entrada principal: diagnóstico grátis em /diagnostico/, que termina no WhatsApp. Contato público e horários de atendimento: os do site (V-061, V-062).
- Estudos de caso em /casos/, um por plano, cada um com identidade própria do negócio fictício.

## Capabilities and Constraints
- Oferta: escada de 6 planos cumulativos em três grupos, Primeiro passo, Presença on-line e Gestão completa (V-010, V-011). Mensalidade se chama Acompanhamento. Todo preço é "a partir de"; o valor final sai do diagnóstico grátis. Valores, prazos e o que cada plano inclui: só do DECISOES.md.
- Painel de gestão aparece como "em breve", fora da escada (caso Oficina Torque Certo). O que fazer com esse caso está em aberto.
- Formulário com dado pessoal: coleta mínima, aceite desmarcado com link para o aviso de privacidade, nunca senha.
- Nunca prometer resultado, segurança absoluta, disponibilidade ilimitada ou fim do trabalho manual. Nunca dizer "seguro". LGPD sem afirmar conformidade.
- Em aberto: domínio próprio, hospedagem, Perfil da Empresa no Google (D47, D48), versões em outras línguas ou moedas (só estudo), medição de visitas.

## Brand Commitments
- Nome: Isa Mendonça. Marca pessoal com estrutura de estúdio.
- Personalidade, nesta ordem (V-033): técnica e organizada; criativa e acolhedora; sofisticada e contemporânea; autoral e expressiva; minimalista e profissional.
- Identidade fechada no manual da marca v3 (V-093, V-094): logotipo 3A.2 Início (V-043, V-052), Bricolage Grotesque nos títulos e Figtree no texto (V-030, V-035, V-084), base creme e preto, rosa só para ação e destaque, sálvia, céu e manteiga só no site e no catálogo do WhatsApp (V-034, V-060, V-091), ícones de contorno de traço 1,75 (V-085).
- Direção aprovada em 12/12: claro, limpo e profissional, um movimento forte por seção preso à rolagem, vidro só em barras e botões, pegada tecnológica com celular, tablet e computador.
- Recusado: caderno quadriculado, adesivos e letra de mão (abandonados em 10 e 11/12); fundo escuro; bolinha ou ponto guia animado (V-032); fontes finas de título; órbitas; cara de template.
- Texto: português do Brasil, direto, sem travessão, sem cara de IA; "para", nunca "pra" (V-092). Público de qualquer gênero.
- Cada caso tem a identidade do próprio negócio; a identidade da Isa nunca é molde de cliente.

## Evidence on Hand
- Nenhum cliente real ainda. Os 6 estudos de caso e o Painel de gestão são fictícios e avisam isso na página. Depoimentos e avaliações dos sites de exemplo são marcados como exemplo.
- Retrato 3D suave da Isa: assets/img/retrato-3d-suave.webp. Nenhuma foto real dela no site.
- Proibido inventar cliente, depoimento, nota, número, anos de experiência, certificação ou resultado. Estimativas de economia usam os números da própria pessoa, com premissas claras.

## Product Principles
1. Mostrar funcionando em vez de prometer.
2. Preço claro com o que inclui e o prazo; o Acompanhamento é o centro do modelo.
3. O cliente é dono de tudo.
4. Cada caso é um modelo reaproveitável para clientes parecidos.
5. Cuidado com dados visível, em linguagem simples.

## Accessibility & Inclusion
Toques de no mínimo 44 px, contraste AA, texto legível no celular, versão calma para quem pede menos movimento, carregamento rápido no 4G. Padrão completo em padroes/acessibilidade-site-leve.md do repositório isa-negocio.
