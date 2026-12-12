# Padrão de todo site (portfólio e clientes)

Pedido da Isa em 12/12/2026: todo site sai pronto pra ser encontrado no Google.

## Em cada página
- Texto real no HTML (nada de conteúdo só injetado por JavaScript), `lang="pt-BR"`, um `h1` só e títulos em ordem.
- `title` único (até ~60 caracteres) e `meta description` única (até ~155).
- `link rel="canonical"` com o endereço completo.
- Open Graph: `og:title`, `og:description`, `og:image` (1200x630), `og:url`, `og:type`.
- Favicon e `alt` em toda imagem que informa (decorativa com `alt=""`).

## Na raiz do site
- `sitemap.xml` só com as páginas que devem aparecer no Google, com `lastmod`.
- `robots.txt` liberando o site e apontando pro sitemap.

## Dados estruturados (JSON-LD)
- Cliente com endereço: `LocalBusiness` (ou o subtipo certo) com nome, endereço, horário e link do Perfil da Empresa no Google.
- Portfólio: `ProfessionalService` / `Person`.
- Nunca `AggregateRating` ou `Review` do próprio negócio.

## O que fica fora do Google
- Demos fictícias dos casos (`site/`, `agendar/`, `encomenda/`, `painel/`, oficina): `noindex` e fora do sitemap. Os estudos de caso aparecem.
- Prévias (`/previa/`): `noindex` até virarem a página principal.

## Search Console
- Portfólio: propriedade "Prefixo do URL" verificada por tag HTML no `<head>` da raiz; enviar o sitemap depois de publicar.
- Cliente: propriedade de domínio verificada por DNS, na conta Google do próprio cliente, com a Isa como usuária.

## Avaliações (sites de cliente, não no portfólio)
- Padrão: botão "Avaliar no Google" (link de avaliação com o Place ID) e "Ver avaliações no Google".
- Nota e avaliações ao vivo pela Places API: adicional (tem cota grátis por mês e depois cobra; chave restrita ao domínio; não copiar avaliações pro código; mostrar a atribuição do Google).
- Widgets pagos de avaliação colocam cookies de terceiros: evitar.
- Depoimento só real e com autorização por escrito.
