---
name: "padrao-seo-sites-isa"
description: "Use ao criar ou publicar qualquer site da Isa (portfólio ou cliente): SEO no HTML, sitemap, Search Console, dados estruturados, avaliações, conversão e privacidade."
---

# Padrão de SEO e presença no Google (todo site)

Fonte oficial: padroes/site.md no repositório isa-negocio. Em conflito, vale o padrão oficial e as decisões do DECISOES.md.

Vale para todo site que a Isa criar, dela ou de cliente. Aplicar sem ela pedir e conferir antes de publicar.

## Em cada página
- Texto real no HTML (nada de conteúdo principal injetado por JavaScript).
- `<html lang="pt-BR">`, um único `h1`, títulos em ordem (h2, h3).
- `<title>` único, até ~60 caracteres (serviço + lugar | marca).
- `<meta name="description">` única, até ~155 caracteres.
- `<link rel="canonical">` com URL absoluta.
- Open Graph: og:title, og:description, og:image (1200x630), og:url, og:type. Favicon.
- `alt` descritivo em toda imagem que informa algo; `alt=""` nas decorativas.
- Links internos com texto que diz o destino ("Ver preços do corte", nunca "clique aqui"); toda página recebe link de pelo menos uma outra.
- Breadcrumbs só em site com mais de um nível (início › serviços › corte), com `BreadcrumbList`. Site de uma página não precisa.

## Na raiz
- `sitemap.xml` só com páginas indexáveis, com `lastmod`.
- `robots.txt` apontando para o sitemap. Não bloquear robôs de busca (Googlebot, Bingbot, OAI-SearchBot) em site que quer aparecer no Google e no ChatGPT. Bloquear robô de treino de IA (GPTBot, Google-Extended) é escolha do cliente e não muda a busca.
- Página com `noindex` não pode estar bloqueada no `robots.txt`: se o robô não entra, não lê o noindex.
- `404.html` na raiz com menu, link para o início e botão de contato (no GitHub Pages funciona sozinho).

## Dados estruturados (JSON-LD)
- Negócio local do cliente: `LocalBusiness` no subtipo certo (BeautySalon, HairSalon, Bakery...) com nome, endereço, horário e `sameAs` do Perfil da Empresa no Google.
- Portfólio da Isa: `Person` + `ProfessionalService`.
- Nunca `AggregateRating` ou `Review` das avaliações do próprio negócio: o Google não mostra estrela de autoavaliação.
- FAQ: seção de perguntas visível, com dúvidas reais do cliente. O Google parou de mostrar resultado de FAQ em maio de 2026, então `FAQPage` é opcional.

## Demonstrações fictícias
- Sites, formulários e painéis de negócios inventados levam `<meta name="robots" content="noindex">`, ficam fora do sitemap e não usam `LocalBusiness`. Estudos de caso podem ser indexados. Resultado em número ("+30% de agendamentos") só de cliente real e com autorização; caso de exemplo é chamado de exemplo.

## Search Console
- Site do cliente: propriedade de domínio verificada por DNS (TXT) na conta Google do próprio cliente; a Isa entra como usuária. Enviar o sitemap depois de publicar e conferir a indexação.
- Site da Isa em subdomínio (github.io): propriedade "Prefixo do URL" verificada por tag HTML no `head` da raiz.
- Lembrar o cliente de manter o Perfil da Empresa no Google com endereço, horário e link do site.

## Avaliações e depoimentos (sites de cliente)
- Padrão: botão "Avaliar no Google" (link de escrever avaliação com o Place ID) e link "Ver avaliações" para o perfil.
- Nota e avaliações ao vivo dentro do site: adicional, pela Places API oficial (chave restrita ao domínio, sem copiar avaliações para o código, com atribuição do Google; tem cota grátis mensal e depois cobra, conferir preço atual).
- Widgets prontos de terceiros põem cookies de rastreamento e pedem banner: não recomendar.
- Depoimento só real e com autorização escrita do cliente dele. Nunca inventar nota, depoimento ou número.

## Conversão (sites de cliente)
- Botão principal (WhatsApp ou agendar) visível na primeira tela, sem rolar.
- No celular, botão fixo no rodapé da tela, sem cobrir texto nem menu.
- Prazo de resposta perto do botão ("respondemos em até 24h") só se o cliente cumpre.
- Endereço em texto e link "Como chegar" para o Perfil da Empresa no Google. Mapa embutido só carrega ao toque (o iframe do Maps põe cookies).

## Privacidade e medição
- Política de privacidade linkada no rodapé de todo site com formulário, analytics ou anúncio.
- Medir sem cookie por padrão: Search Console + ferramenta sem cookies (ex.: Cloudflare Web Analytics). GA4 só se o cliente for anunciar no Google, e aí com banner de cookies.
- WhatsApp: link com mensagem pronta ("Olá, vim pelo site...") pro cliente saber quantos contatos vieram do site; com GA4, medir o clique como evento.
- Formulário: mandar para página de obrigado com `noindex`, fora do sitemap.

## Confiança
- Foto real do dono ou da equipe, com autorização de uso de imagem por escrito. Nunca banco de imagem fingindo ser a equipe.
- Portfólio da Isa: foto real dela, também no campo `image` do `Person`.

## Antes de publicar
- Títulos e descrições únicos em todas as páginas.
- Sitemap abre e só lista o que deve aparecer no Google.
- Dados estruturados sem erro no teste de resultados aprimorados do Google.
- Demos com noindex.
- Teste no celular: botão aparece sem rolar, botão fixo não cobre nada, endereço errado abre a 404.
- Política de privacidade no rodapé se tiver formulário ou analytics.