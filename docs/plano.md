# Plano do portfólio (histórico, 11/12/2026)

> Superado. Este era o documento de trabalho anterior ao portfólio novo de 13/12. Não usar como referência. Valem o PRODUCT.md, o DESIGN.md e, no repositório isa-negocio, o DECISOES.md e o negocio/plano-portfolio.md.

Documento de trabalho. Resume o que foi decidido e por quê. Atualizado a cada etapa.

## 1. Observar: dores por caso

### Barbearia (só o site / link da bio)
Cliente final (18 a 30, vem do Instagram):
- Não acha preço nem endereço sem mandar mensagem.
- O link da bio leva pro perfil de novo, ou pra um Linktree genérico.
- Não sabe qual barbeiro faz o corte que ele quer.

Dono:
- Responde "quanto é?" e "onde fica?" o dia inteiro no direct.
- Tabela de preço desatualizada em três lugares diferentes.

### Estúdio de estética (só o agendamento)
Cliente final:
- Não sabe quanto tempo dura cada procedimento nem se precisa de preparo.
- Manda "tem horário?" e espera horas pela resposta.
- Esquece o horário marcado.

Dono:
- Vai e volta no WhatsApp até fechar dia e hora (5 a 10 mensagens por agendamento).
- Pedido chega incompleto (sem procedimento, sem preferência de horário).
- Faltas sem aviso, e ninguém mede quantas.

### Oficina mecânica (só o sistema interno)
Cliente final:
- Liga pra saber "e o meu carro?" porque não tem status.
- Orçamento chega por áudio e se perde.

Dono:
- Ordem de serviço em papel ou caderno, sem saber o que está parado esperando peça ou aprovação.
- Não sabe quanto tem a receber nem quem está devendo.
- Não sabe quantos boxes ou horas da semana ficaram ociosos.

## 2. Orientar

### Os 3 casos
| Caso | Solução | Por quê |
|---|---|---|
| Studio de estética (fictício) | Agendamento online | Mostra o fluxo inteiro "cliente agenda sozinho". É o mais parecido com o instrutor de direção (fase 2) e com barbearia, salão, personal. Recebe o mapa do atendimento desenhado. |
| Barbearia (fictícia) | Site / link da bio | Venda mais fácil e mais barata, porta de entrada. Identidade forte, bem diferente do estúdio. |
| Oficina mecânica (fictícia) | Sistema interno | Mostra o lado do dono: ordem de serviço, status do carro, dinheiro. Recebe o exemplo de resumo mensal de ocupação. Conversa com a formação em mecatrônica. |

Primeiro a fazer: o estúdio de estética (agendamento). É o que mais prova a proposta e vira modelo pros próximos negócios de agenda.

### Preços de entrada (justificativa em uma linha)
Referências: freelancer iniciante de landing page cobra R$ 300 a 800 (template editado, sem texto); intermediário R$ 900 a 2.500. Automação de WhatsApp básica R$ 700 a 1.200, com manutenção de R$ 150 a 500/mês. Booksy cobra R$ 99,99/mês por agenda online pronta.

| Solução | A partir de | Prazo | Manutenção | Por quê |
|---|---|---|---|---|
| Site ou link da bio | R$ 690 | 5 dias úteis | R$ 49/mês (opcional) | Topo da faixa de iniciante, porque é feito sob medida e com texto pronto, não template editado. |
| Agendamento online | R$ 890 | 7 dias úteis | R$ 79/mês | Formulário guiado + integração com o Google Agenda do cliente; mensalidade abaixo de app pronto (R$ 100/mês) e o cliente é dono de tudo. |
| Sistema interno | R$ 1.490 | 15 dias úteis | R$ 149/mês | Planilha + Apps Script + login Google + backup; fica no piso da faixa de Apps Script (R$ 800 a 3.000) e inclui o resumo mensal de ocupação. |
| WhatsApp Business | R$ 290 | 2 dias úteis | sem | Configuração dos recursos gratuitos do app (saudação, ausência, respostas rápidas, catálogo, etiquetas), sem robô nem API, por isso bem abaixo dos R$ 1.500. |
| Sistema completo | R$ 2.490 | 20 dias úteis | R$ 189/mês | Tudo junto com cerca de 25% de desconto; a mensalidade é o centro: suporte, ajustes, backup e resumo mensal. |

Observações:
- Valor final depende do escopo, sempre.
- Domínio (cerca de R$ 40/ano no registro.br) é pago pelo cliente e fica no nome dele.
- O protótipo do portfólio não é o produto: a versão real inclui login, dados no Google do cliente, backup e suporte, e isso está no preço.

### Arquitetura
```
/index.html                 portfólio
/privacidade.html           modelo
/termos.html                modelo
/casos/estudio-estetica/    caso 1 (agendamento)
/casos/barbearia/           caso 2 (site)
/casos/oficina/             caso 3 (sistema interno)
/assets/                    CSS e JS compartilhados mínimos
/docs/checklist-seguranca-lgpd.md
/docs/plano.md              este arquivo
```
Cada caso é uma pasta independente com `index.html`, `style.css`, `app.js` e um bloco `config` no topo do JS (nome, serviços, preços, horários, WhatsApp). Pra um cliente novo parecido, copia a pasta e troca o `config`.

### Fluxos
- Agendamento: serviço → dia → horário → nome e WhatsApp → aceite → resumo → abre o WhatsApp com o pedido pronto.
- Site: tudo numa rolagem: o que faz, preço, onde fica, botão de WhatsApp fixo.
- Sistema interno: login → hoje (carros no pátio por status) → ordem de serviço → dinheiro → resumo do mês.

### Direções visuais do portfólio
A. **Caderno de processo**: fundo papel claro, texto em tinta azul-escura, um acento terracota. Títulos em serif, corpo em sans. Diagramas finos de fluxo (cara de PCP). Sério e acolhedor.
B. **Quadro de produção**: branco, grade visível, números em fonte mono, acento âmbar. Parece um painel de controle, bem "produto". Mais técnico.
C. **Editorial quente**: fundo areia, tipografia grande, muito espaço, acento ameixa. Mais pessoal e menos técnico.

Recomendação: A.
