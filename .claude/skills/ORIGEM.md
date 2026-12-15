# Origem das habilidades deste repositório

As 18 primeiras vieram da conta antiga (ver skills-lock.json e o LICENSE de cada pasta). As abaixo entraram em 15/12/2026, conferidas arquivo por arquivo pelo Claude antes de entrar (sem comando automático, sem download). O mapa de quem faz o quê fica em isa-negocio/padroes/ferramentas-design.md.

| Habilidade | Origem | Licença | Baixada em | Resumo do conteúdo (sha256) |
|---|---|---|---|---|
| frontend-design | github.com/anthropics/skills, skills/frontend-design | Apache 2.0 (LICENSE.txt) | 15/12/2026 | 53e4dd2ca42141e3 |
| webapp-testing | github.com/anthropics/skills, skills/webapp-testing | Apache 2.0 (LICENSE.txt) | 15/12/2026 | b520caf9b375dedf |
| tdd | github.com/mattpocock/skills, skills/engineering/tdd | MIT (LICENSE) | 15/12/2026 | 0cc1840e2c7b8268 |
| codebase-design | github.com/mattpocock/skills, skills/engineering/codebase-design | MIT (LICENSE) | 15/12/2026 | 65ecf13cb2adbed1 |
| improve-codebase-architecture | github.com/mattpocock/skills, skills/engineering/improve-codebase-architecture | MIT (LICENSE) | 15/12/2026 | 6bf5c6286b6e165f |
| padrao-seo-sites-isa | da Isa, conta antiga do Claude (ZIP da migração) | da Isa | 15/12/2026 | 61adf209aae281aa |

Observações:
- webapp-testing ensina com o Playwright de Python, que não vem pronto neste ambiente. Aqui, usar o Playwright de Node (require('playwright')), que já está instalado. Não rodar "playwright install".
- improve-codebase-architecture só roda quando chamada pelo nome (/improve-codebase-architecture).
