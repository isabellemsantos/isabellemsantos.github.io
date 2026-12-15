# Origem, licença e versão das habilidades deste repositório

Conferido pelo Claude em 15/12/2026. "Commit" é o estado exato da origem usado na cópia. O mapa de quem faz o quê fica em isa-negocio/padroes/ferramentas-design.md. Nada aqui vira página do site (pastas com ponto ficam fora do GitHub Pages).

## Entraram em 15/12/2026 (PR #36)
| Habilidade | Origem | Licença | Versão exata | Mudança local |
|---|---|---|---|---|
| frontend-design | github.com/anthropics/skills, skills/frontend-design | Apache 2.0 | commit c82f95bc9d46711013adb11f692bcd915f559ce0 (04/12/2026) | nenhuma |
| webapp-testing | github.com/anthropics/skills, skills/webapp-testing | Apache 2.0 | commit c82f95bc9d46711013adb11f692bcd915f559ce0 | nenhuma |
| tdd | github.com/mattpocock/skills, skills/engineering/tdd | MIT | plugin 1.3.2, commit 4cf254eb8ad1036500595515332f8b3030c25cce (15/12/2026) | sem agents/openai.yaml (só serve ao Codex) |
| codebase-design | github.com/mattpocock/skills, skills/engineering/codebase-design | MIT | plugin 1.3.2, commit 4cf254e | sem agents/openai.yaml |
| improve-codebase-architecture | github.com/mattpocock/skills, skills/engineering/improve-codebase-architecture | MIT | plugin 1.3.2, commit 4cf254e | sem agents/openai.yaml; nota local: relatório HTML original (CDN) também entregue como Artifact privado ou captura de tela |
| padrao-seo-sites-isa | da Isa, conta antiga do Claude | da Isa | 15/12/2026 | texto completo, igual a isa-negocio/padroes/site.md (que vale se divergirem) |

## Já estavam (conta antiga)
| Habilidade | Origem | Licença | Versão exata |
|---|---|---|---|
| animate, animation-performance, review-animations | github.com/emilkowalski/skills | sem arquivo de licença na pasta; conferir na origem | commit 8191efe18fc813cc77854c0b7dc10960d18130fa |
| gsap-core, gsap-timeline, gsap-scrolltrigger, gsap-plugins, gsap-utils, gsap-performance, gsap-frameworks, gsap-react | github.com/greensock/gsap-skills | MIT | commit aed9cfd3277740755f6bfc1155c7aa645403b760 |
| hairline-create, hairline-adopt | github.com/lucasmarkes/hairline | sem arquivo de licença na pasta; conferir na origem | commit 034f4bf9902c6adcf3cf39d82f85e6010cb4e094 |
| copywriting | github.com/coreyhaines31/marketingskills | MIT | 2.4.1 |
| copy-editing | github.com/coreyhaines31/marketingskills | MIT | 2.2.4 (a origem já está na 2.2.5) |
| product-marketing | github.com/coreyhaines31/marketingskills | MIT | 2.4.0 |
| web-design-guidelines | Vercel, regras de github.com/vercel-labs/web-interface-guidelines | sem arquivo de licença na pasta; conferir na origem | 1.1.0, regras no commit 434b7f91364665f2f733b310ec54809bf8f37937 |
| ui-ux-pro-max | Next Level Builder | MIT | não registrada na conta antiga |

## Quando cada arquivo de código roda
- webapp-testing: scripts/with_server.py liga um servidor local, espera a porta responder, roda o teste e desliga tudo. Os três arquivos em examples/ são modelos para copiar. Nenhum roda sozinho: só quando o Claude chama, e nenhum acessa a internet. Eles usam o Playwright de Python, que não vem pronto neste ambiente; aqui, usar o Playwright de Node (require('playwright')), que já está instalado. Não rodar "playwright install".
- ui-ux-pro-max: scripts/ de busca nos dados locais; só rodam quando chamados.
- hairline-create: build.mjs e kernel.js, só quando chamados.
- Nenhuma habilidade deste repositório tem gancho (hook) que rode sozinho.
