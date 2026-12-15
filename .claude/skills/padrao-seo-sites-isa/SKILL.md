---
name: "padrao-seo-sites-isa"
description: "Use ao criar ou publicar qualquer site da Isa (portfólio ou cliente): SEO no HTML, sitemap, Search Console, dados estruturados, avaliações, conversão e privacidade."
---

<!-- Texto completo, igual a isa-negocio/padroes/site.md (fonte oficial). Se um dia divergirem, vale o padroes/site.md e esta cópia é atualizada. -->

# Padrão de todo site (portfólio e clientes)

Pedido da Isa em 12/12/2026: todo site sai pronto para ser encontrado no Google. Em 15/12/2026 entraram aqui as regras que estavam só na habilidade padrao-seo-sites-isa (conta antiga), para este arquivo ser a fonte única. A habilidade aponta para cá. Preço, prazo e escopo continuam só no DECISOES.md.

## Em cada página
- Texto real no HTML (nada de conteúdo principal só injetado por JavaScript), `lang="pt-BR"`, um `h1` só e títulos em ordem (h2, h3).
- `title` único (até ~60 caracteres: serviço + lugar | marca) e `meta description` única (até ~155).
- `link rel="canonical"` com o endereço completo.
- Open Graph: `og:title`, `og:description`, `og:image` (1200x630), `og:url`, `og:type`.
- Favicon e `alt` em toda imagem que informa (decorativa com `alt=""`).
- Links internos com texto que diz o destino ("Ver preços do corte", nunca "clique aqui"); toda página recebe link de pelo menos uma outra.
- Breadcrumbs só em site com mais de um nível, com `BreadcrumbList`. Site de uma página não precisa.

## Na raiz do site
- `sitemap.xml` só com as páginas que devem aparecer no Google, com `lastmod`.
- `robots.txt` liberando o site e apontando para o sitemap. Não bloquear robôs de busca (Googlebot, Bingbot, OAI-SearchBot) em site que quer aparecer no Google e no ChatGPT. Bloquear robô de treino de IA (GPTBot, Google-Extended) é escolha do cliente e não muda a busca.
- Página com `noindex` não pode estar bloqueada no `robots.txt`: se o robô não entra, não lê o noindex.
- `404.html` na raiz com menu, link para o início e botão de contato.

## Dados estruturados (JSON-LD)
- Cliente com endereço: `LocalBusiness` no subtipo certo (BeautySalon, HairSalon, Bakery...) com nome, endereço, horário e `sameAs` do Perfil da Empresa no Google.
- Portfólio: `Person` + `ProfessionalService`, com a foto real da Isa no campo `image` do `Person`.
- Nunca `AggregateRating` ou `Review` do próprio negócio.
- Perguntas frequentes: seção visível com dúvidas reais do cliente. `FAQPage` é opcional, porque o Google mostra pouco esse resultado; conferir a regra atual antes de prometer.

## O que fica fora do Google
- Demos fictícias dos casos (`site/`, `agendar/`, `encomenda/`, `painel/`, oficina): `noindex`, fora do sitemap e sem `LocalBusiness`. Os estudos de caso aparecem.
- Prévias (`/previa/`): `noindex` até virarem a página principal.
- Página de obrigado do formulário: `noindex` e fora do sitemap.
- Resultado em número ("+30% de agendamentos") só de cliente real e com autorização; caso de exemplo é chamado de exemplo.

## Search Console
- Portfólio: propriedade "Prefixo do URL" verificada por tag HTML no `<head>` da raiz; enviar o sitemap depois de publicar.
- Cliente: propriedade de domínio verificada por DNS (TXT), na conta Google do próprio cliente, com a Isa como usuária. Enviar o sitemap e conferir a indexação.
- Lembrar o cliente de manter o Perfil da Empresa no Google com endereço, horário e link do site.

## Avaliações (sites de cliente, não no portfólio)
- Padrão: botão "Avaliar no Google" (link de avaliação com o Place ID) e "Ver avaliações no Google" (V-124).
- Nota e avaliações ao vivo dentro do site: seguir a V-124 (só quando der tecnicamente, sem prometer antes de o Claude validar). Pela Places API oficial: chave restrita ao domínio, sem copiar avaliações para o código, com a atribuição do Google; tem cota grátis por mês e depois cobra, conferir o preço atual.
- Widgets pagos de avaliação colocam cookies de terceiros: evitar.
- Depoimento só real e com autorização por escrito. Nunca inventar nota, depoimento ou número.

## Conversão (sites de cliente)
- Botão principal (WhatsApp ou agendar) visível na primeira tela, sem rolar.
- No celular, botão fixo no rodapé da tela, sem cobrir texto nem menu.
- Prazo de resposta perto do botão ("respondemos em até 24h") só se o cliente cumpre.
- Endereço em texto e link "Como chegar" para o Perfil da Empresa no Google. Mapa embutido só carrega ao toque (o mapa do Google põe cookies).

## Privacidade e medição
- Política de privacidade linkada no rodapé de todo site com formulário, medição ou anúncio.
- Medir sem cookie por padrão: Search Console e uma ferramenta sem cookies (ex.: Cloudflare Web Analytics). GA4 só se o cliente for anunciar no Google, e aí com aviso de cookies.
- WhatsApp: link com mensagem pronta ("Olá, vim pelo site...") para o cliente saber quantos contatos vieram do site; com GA4, medir o clique como evento.

## Confiança
- Foto real do dono ou da equipe, com autorização de uso de imagem por escrito. Nunca banco de imagem fingindo ser a equipe.

## Antes de publicar
- Títulos e descrições únicos em todas as páginas.
- Sitemap abre e só lista o que deve aparecer no Google.
- Dados estruturados sem erro no teste de resultados aprimorados do Google.
- Demos com noindex.
- Teste no celular, tablet e computador (V-118): botão aparece sem rolar, botão fixo não cobre nada, endereço errado abre a 404.
- Política de privacidade no rodapé se tiver formulário ou medição.
