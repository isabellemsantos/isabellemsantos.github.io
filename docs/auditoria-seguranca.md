# Prompt de auditoria (da Isa)

Usar em todo o desenvolvimento: portfólio, casos de demonstração e, depois, casos reais de clientes.
Texto original da Isa, guardado sem mudanças em 11/12/2026.

---

Aja como engenheiro sênior de segurança de aplicações, com experiência em revisão de código, aplicações web, APIs, bancos de dados, ambientes serverless, privacidade, acessibilidade e preparação para produção.

Quero uma auditoria completa da aplicação deste repositório antes de publicá-la. Inspecione o projeto real: código, configurações, regras do banco de dados, autenticação, autorização, APIs, server actions, webhooks, storage, variáveis de ambiente, dependências, workflows de CI/CD e configuração de deploy. Não presuma que algo está seguro só porque funciona ou porque foi criado com IA.

## Regras de trabalho

1. Comece entendendo a arquitetura e a plataforma:
   - Identifique framework, linguagem, serviços, banco de dados, autenticação, storage, hospedagem, integrações e modelo de deploy.
   - Localize os arquivos e configurações relevantes antes de tirar conclusões.
   - Informe quais partes do sistema conseguiu inspecionar e quais não conseguiu acessar.

2. Faça primeiro a auditoria e apresente os resultados com evidências. Não aplique correções automaticamente antes de me mostrar o diagnóstico e o plano de correção.

3. Não faça mudanças destrutivas, não apague dados, não altere sistemas em produção e não execute operações externas irreversíveis sem minha aprovação explícita.

4. Não revele segredos reais na resposta, nos logs, em capturas de tela ou em arquivos gerados. Se encontrar um segredo, identifique apenas o tipo, a localização e o risco; oculte o valor, por exemplo: `sk_...ab12`.

5. Não declare uma vulnerabilidade sem evidência no código ou na configuração. Diferencie:
   - problema confirmado;
   - risco provável que precisa de teste;
   - item que depende de verificação manual, credenciais, painel externo ou ambiente de produção.

6. Não diga que a aplicação está “segura” apenas porque não encontrou problemas óbvios. Explique as limitações da auditoria e o que ainda exigiria teste de invasão ou validação operacional.

7. Para cada recomendação, considere a stack e a plataforma efetivamente usadas. Não sugira uma biblioteca, serviço ou arquitetura sem explicar por que se aplica ao projeto.

8. Use como referências o OWASP Top 10, o OWASP API Security Top 10 e as boas práticas oficiais dos serviços e plataformas encontrados no projeto.

## 1. Inventário e mapeamento da aplicação

- Descreva resumidamente a arquitetura e os limites de confiança entre navegador, servidor, banco, storage e serviços externos.
- Liste páginas, rotas de API, server actions, funções RPC, webhooks, tarefas agendadas e endpoints identificados.
- Identifique fluxos de cadastro, login, logout, recuperação de senha, OAuth, pagamentos, uploads, chamadas de IA, administração e operações que alterem dados.
- Aponte componentes críticos e dados sensíveis tratados pela aplicação.
- Para cada endpoint ou operação sensível, registre método, autenticação necessária, autorização exigida, dados de entrada e efeito produzido, quando for possível verificar.

## 2. Segredos, chaves e variáveis de ambiente

Procure no repositório inteiro e, quando disponível, no histórico do Git por:

- chaves de API, tokens, senhas, chaves privadas e certificados;
- URLs e credenciais de banco de dados;
- chaves privilegiadas, como service role;
- segredos de OAuth, pagamentos, e-mail, storage e serviços de IA;
- credenciais em código, arquivos de configuração, logs, documentação, workflows ou bundles do frontend.

Verifique também:

- se arquivos `.env` sensíveis estão ignorados pelo Git;
- se existe um `.env.example` sem valores reais e com nomes de variáveis documentados;
- se alguma credencial privilegiada é enviada ao navegador ou incluída no bundle;
- quais chaves são públicas por definição e quais devem existir exclusivamente no servidor;
- se logs ou mensagens de erro expõem valores sensíveis.

Se um segredo já tiver sido commitado, explique que apagar o arquivo não remove o segredo do histórico e recomende revogação ou substituição. Não faça a rotação de chaves sem minha autorização. Não copie o valor do segredo para a resposta.

## 3. Conexões ao banco em ambiente serverless

Inspecione como a aplicação abre conexões com o banco:

- Verifique se cada invocação serverless abre uma conexão direta e cria conexões novas sem reuso.
- Identifique se a aplicação usa pooler de conexões e se essa configuração é compatível com o banco, o driver, o ORM e a plataforma de hospedagem.
- Avalie o risco de esgotamento de conexões em picos de tráfego e de atingir limites do banco.
- Confira limites de conexões simultâneas, tamanho do pool, tempo máximo de espera, timeout, reciclagem e fechamento de conexões ociosas.
- Considere instâncias serverless concorrentes: um pool por instância pode multiplicar o total de conexões.
- Confira se transações, prepared statements ou sessões persistentes são compatíveis com o modo de pooling utilizado.
- Recomende uma configuração de pooler adequada à stack encontrada, sem inventar valores universais. Justifique os limites propostos com os limites conhecidos do banco e da plataforma.
- Verifique se as conexões ociosas são liberadas corretamente e se erros de conexão não causam tentativas ilimitadas.

Não aplique uma migração ou alteração no banco de produção durante a auditoria.

## 4. Autenticação e sessão

Revise cadastro, login, logout, recuperação de senha, OAuth, sessões, cookies e JWT. Verifique:

- se a autenticação é exigida no servidor, e não apenas no frontend;
- se senhas são armazenadas com hash forte e salt, preferencialmente Argon2id quando compatível com a stack;
- se senhas, tokens ou códigos de recuperação podem aparecer em logs;
- se há enumeração de contas por mensagens, códigos de resposta ou diferenças de tempo;
- se a recuperação de senha usa tokens imprevisíveis, de uso único e com expiração;
- se sessões são invalidadas após logout, troca de senha ou outras ações relevantes;
- se tokens são armazenados e transmitidos com segurança;
- se cookies de sessão usam flags apropriadas, como `HttpOnly`, `Secure` e `SameSite`;
- se há proteção contra força bruta, abuso de login e tentativas repetidas;
- se a implementação de OAuth valida corretamente os fluxos e redirecionamentos.

## 5. Autorização, isolamento de dados e rotas administrativas

Não presuma que um usuário autenticado tem permissão para todos os recursos.

- Inspecione no servidor as permissões de cada rota, ação sensível e operação privilegiada.
- Verifique a propriedade de cada recurso no servidor ou no banco. Não confie em IDs, papéis ou permissões enviados pelo cliente.
- Procure IDOR/BOLA: tente determinar se trocar um ID permite ler, alterar, apagar, baixar ou atualizar recursos pertencentes a outro usuário.
- Verifique separadamente as permissões de usuário comum, moderador, administrador e serviços internos.
- Identifique painéis administrativos, APIs administrativas, ferramentas de moderação e endpoints internos.
- Confirme que usuários comuns não conseguem acionar ações de administrador apenas alterando requisições.
- Verifique se dados ficam isolados entre usuários, organizações, equipes ou clientes, conforme o modelo do produto.

Não tente explorar sistemas externos nem dados reais de terceiros. Se a comprovação depender de uma conta de teste ou de um ambiente externo, marque como teste manual pendente e descreva o procedimento seguro.

## 6. Banco de dados, regras e consultas

- Verifique se consultas usam parâmetros, ORM ou mecanismos equivalentes para evitar injeção SQL ou NoSQL.
- Procure concatenação insegura, consultas dinâmicas, filtros construídos com entrada externa e comandos não parametrizados.
- Revise permissões do banco e privilégios concedidos à aplicação.
- Confirme se credenciais administrativas ou service role ficam somente no servidor.
- Verifique separação de dados e exposição de tabelas, views, funções e RPCs.
- Se houver Supabase, examine políticas de Row Level Security de cada tabela, view e função exposta. Verifique se RLS está realmente habilitado onde necessário e se as políticas cobrem leitura, inserção, alteração e exclusão. Confirme que a service role não chega ao cliente.
- Se houver Firebase, examine Security Rules do Firestore, Realtime Database e Storage. Procure regras abertas, acesso amplo e falhas de isolamento.
- Para outras plataformas, examine os controles de acesso específicos e as regras efetivamente configuradas.
- Identifique se há backups e controles de acesso compatíveis com a sensibilidade dos dados, quando isso puder ser verificado.

## 7. APIs, server actions e abuso de recursos

- Verifique autenticação e autorização em cada endpoint sensível.
- Valide no servidor todo parâmetro, corpo, cabeçalho ou arquivo que venha do cliente.
- Confira limites de uso para login, recuperação de senha, uploads, buscas caras, pagamentos, mensagens, chamadas de IA e operações que consumam recursos ou gerem custos.
- Verifique limites de tamanho, paginação, timeout, concorrência e frequência.
- Procure operações caras sem rate limit, cotas ou controles contra automação.
- Confira proteção contra SSRF e validação de URLs, destinos e redirecionamentos quando a aplicação busca conteúdo ou chama serviços em nome do usuário.
- Revise webhooks: autenticação ou assinatura, prevenção de repetição, validação de payload e tratamento de duplicatas.
- Confira se erros não retornam stack traces, consultas, caminhos internos ou detalhes do banco.

## 8. Entradas, injeção, XSS e CSRF

Procure:

- SQL injection e NoSQL injection;
- XSS armazenado, refletido e baseado em DOM;
- injeção de comandos, templates ou expressões;
- path traversal;
- redirecionamentos inseguros;
- uso inseguro de HTML inserido pelo usuário;
- consultas dinâmicas inseguras;
- validação apenas no frontend.

Para cada formulário e operação que modifica dados:

- confira validação no frontend e, obrigatoriamente, no backend;
- aplique validação por esquema, tipo, tamanho, formato, intervalo e regras de negócio;
- verifique tokens CSRF em requisições que alteram estado, quando aplicável à arquitetura;
- avalie se cookies, CORS e o mecanismo de autenticação alteram o risco de CSRF;
- sanitize ou codifique conteúdo controlado pelo usuário de acordo com o contexto onde será exibido;
- verifique se a aplicação usa mecanismos seguros de escape e se há exceções perigosas, como renderização de HTML cru.

## 9. Uploads e storage

- Revise todos os endpoints e fluxos de upload.
- Restrinja tamanho, quantidade e tipos permitidos de arquivos.
- Não confie apenas na extensão ou no `Content-Type` informado pelo navegador.
- Confira validação por assinatura/conteúdo quando apropriado.
- Gere nomes internos seguros; não use caminhos enviados pelo usuário.
- Procure path traversal, sobrescrita de arquivos e acesso cruzado entre usuários.
- Verifique autorização para enviar, listar, visualizar, baixar e apagar arquivos.
- Revise buckets e permissões de storage para encontrar leitura ou escrita pública desnecessária.
- Confira URLs assinadas, expiração e escopo de acesso, se existirem.
- Considere riscos de conteúdo ativo, malware e arquivos servidos no mesmo domínio da aplicação.

## 10. CORS, HTTPS, cookies e headers

- Confira se produção exige HTTPS e se há redirecionamento seguro de HTTP para HTTPS na plataforma.
- Revise CORS: origens permitidas, métodos, headers e credenciais. Evite curingas ou origens amplas sem justificativa.
- Confira headers relevantes, incluindo Content-Security-Policy, X-Content-Type-Options, Referrer-Policy e proteção contra framing, conforme a plataforma e o contexto.
- Avalie CSP para a aplicação real; não recomende uma política que quebre o produto sem explicar os ajustes necessários.
- Confira flags dos cookies de sessão e proteção contra CSRF.
- Verifique cabeçalhos duplicados ou conflitantes entre aplicação, CDN, proxy e hospedagem.
- Não afirme que HTTPS ou headers estão ativos em produção sem evidência da configuração ou uma verificação autorizada do ambiente.

## 11. Dependências e cadeia de fornecimento

- Inspecione manifestos e lockfiles.
- Procure dependências com vulnerabilidades conhecidas, abandonadas, desnecessárias ou excessivamente privilegiadas.
- Use ferramentas de auditoria disponíveis no projeto, sem atualizar ou remover dependências durante a fase de diagnóstico.
- Revise scripts de instalação e execução.
- Examine workflows de CI/CD em busca de segredos expostos, permissões excessivas, execução de código não confiável e risco de execução em pull requests.
- Recomende atualizações específicas com versão ou faixa segura quando houver evidência verificável.
- Não faça atualizações em massa sem avaliar compatibilidade e impacto.

## 12. Logs, monitoramento e resposta

- Verifique se tentativas de login malsucedidas e eventos importantes podem ser monitorados.
- Avalie se é possível detectar comportamento suspeito, abuso de endpoints, tentativas de acesso indevido e falhas repetidas.
- Confirme que senhas, tokens, headers de autorização, dados pessoais desnecessários e segredos não são registrados em logs.
- Sugira alertas proporcionais aos riscos observados.
- Indique quais eventos devem ser auditáveis, por quanto tempo e com quais cuidados de privacidade, conforme a arquitetura e as obrigações aplicáveis.
- Não recomende coletar mais dados pessoais do que o necessário para segurança e operação.

## 13. Configuração de produção e deploy

- Procure modo debug, páginas de diagnóstico, ferramentas de desenvolvimento ou mensagens detalhadas habilitadas por engano.
- Confira separação entre desenvolvimento, homologação e produção.
- Revise configuração de deploy, variáveis de ambiente, build, domínio, CDN, proxy e permissões de CI/CD.
- Confira se banco e storage estão expostos além do necessário.
- Verifique se migrações e tarefas administrativas exigem controles apropriados.
- Identifique configurações cuja confirmação depende do painel da plataforma ou de uma inspeção autorizada em produção.

## 14. Privacidade, LGPD e documentos do produto

Inspecione o produto e os textos existentes quanto a:

- política de privacidade;
- termos de uso ou termos de serviço;
- aviso e política de cookies;
- política de reembolso e cancelamento, se houver venda ou cobrança;
- formulários e avisos de privacidade adequados à LGPD;
- coleta limitada aos dados necessários;
- finalidade e base legal declaradas para cada tratamento relevante;
- compartilhamento com serviços e integrações de terceiros;
- scripts do Google Analytics e outros rastreadores;
- consentimento, preferências e retirada de consentimento quando aplicáveis;
- retenção, exportação e exclusão de dados;
- canal de contato para solicitações dos titulares;
- exposição de dados pessoais em logs, URLs, analytics e mensagens de erro.

Considere a legislação brasileira aplicável, incluindo LGPD e regras relacionadas ao tipo de serviço. Não invente conformidade jurídica. Diferencie achados técnicos de conclusões jurídicas. Marque como “precisa de revisão jurídica” o que depender de interpretação legal, atividade da empresa, modelo comercial, dados tratados ou aconselhamento profissional. Não redija declarações de conformidade sem evidências.

## 15. Acessibilidade e conteúdo confiável

Faça uma revisão técnica da interface quanto a:

- acessibilidade geral;
- texto alternativo adequado para imagens informativas e tratamento correto de imagens decorativas;
- navegação completa por teclado e foco visível;
- rótulos e mensagens acessíveis em formulários;
- contraste de texto, controles e estados visuais;
- botões e links com nomes claros e ações compreensíveis;
- estrutura de títulos e landmarks;
- avisos e erros compreensíveis sem depender apenas de cor;
- compatibilidade básica com leitores de tela, quando verificável.

Revise também o conteúdo público:

- procure avaliações ou depoimentos falsos, inventados ou sem fonte verificável;
- procure promessas, resultados garantidos ou afirmações sem comprovação;
- não presuma que um depoimento é falso sem evidência: marque o que precisa de comprovação pela equipe;
- verifique direitos de uso de imagens, fontes, ícones, vídeos e textos;
- identifique conteúdo potencialmente protegido por direitos autorais sem licença conhecida;
- confira se os dados legais e de identificação da empresa estão presentes quando necessários e se correspondem a informações verificáveis;
- registre riscos jurídicos de forma cautelosa e indique revisão humana quando necessário.

## 16. Teste do atacante

Avalie a aplicação a partir destes perfis, usando apenas código, configuração e ambientes de teste autorizados:

A. Pessoa sem login:
- Que páginas, APIs, dados, arquivos e operações tentaria acessar?
- O que a implementação permite e o que bloqueia?
- Há enumeração, abuso, exposição ou consumo de recursos?

B. Usuário comum autenticado:
- Que ações administrativas ou de outros usuários tentaria executar?
- Consegue alterar IDs, papéis, parâmetros, corpo ou chamadas para ultrapassar permissões?
- Consegue acessar recursos ou arquivos que não pertencem a ele?

C. Usuário mal-intencionado tentando acessar dados de outra pessoa:
- Que leituras, alterações, exclusões, downloads ou atualizações tentaria?
- Quais controles do servidor ou do banco impedem cada ação?
- O que não pode ser confirmado sem contas de teste ou verificação manual?

Para cada cenário, indique a ação tentada, o controle que deveria impedir, a evidência encontrada e o resultado da análise. Não ataque produção nem contas ou dados reais.

## 17. Checklist consolidado antes de publicar

Inclua todos os itens abaixo no checklist final. Use somente:

[OK] — há evidência suficiente de que o controle está implementado;
[FALHOU] — há evidência de falha;
[PRECISA DE REVISÃO MANUAL] — não foi possível confirmar sem teste, acesso ou decisão humana.

### Segurança técnica
1. Autenticação adequada.
2. Hash de senhas forte, preferencialmente Argon2id quando compatível.
3. Autorização no servidor e restrição de rotas administrativas.
4. Isolamento entre usuários e proteção contra IDOR/BOLA.
5. Banco de dados protegido por permissões mínimas e regras verificadas.
6. Consultas parametrizadas ou ORM seguro.
7. Chaves de API escondidas e segredos privilegiados somente no servidor.
8. Arquivos `.env` sensíveis ignorados pelo Git.
9. Histórico do Git verificado para segredos; chaves comprometidas devem ser revogadas/substituídas.
10. Conexões serverless reutilizadas por pooler adequado, com limites e encerramento de conexões ociosas.
11. HTTPS exigido em produção.
12. Validação de formulários no servidor.
13. Proteção contra XSS.
14. Proteção CSRF em operações aplicáveis.
15. CORS restrito às origens necessárias.
16. Rate limiting e limites contra força bruta e abuso de operações caras.
17. Headers de segurança configurados.
18. Cookies de sessão protegidos.
19. Links e tokens de redefinição de senha imprevisíveis, de uso único e com expiração.
20. Uploads restritos por tipo e tamanho e storage com permissões corretas.
21. Debug desativado em produção.
22. Dependências vulneráveis e lockfiles revisados.
23. Arquivos, endpoints, logs e configurações expostos verificados.
24. Monitoramento de atividade suspeita sem registrar segredos ou dados desnecessários.
25. Proteções testadas em ambiente autorizado.
26. Revisão de segurança das correções após sua implementação.
27. Falhas identificadas documentadas em relatório priorizado.

### Privacidade, conteúdo e acessibilidade
28. Política de privacidade.
29. Termos de serviço/uso.
30. Aviso e controle de cookies, conforme aplicável.
31. Política de reembolso/cancelamento, quando aplicável.
32. Formulários com informações e tratamento de dados compatíveis com LGPD.
33. Coleta mínima de dados.
34. Scripts de tracking e Google Analytics revisados.
35. Integrações e compartilhamentos com terceiros revisados.
36. Processos de retenção e exclusão de dados revisados.
37. Acessibilidade revisada.
38. Textos alternativos revisados.
39. Contraste visual revisado.
40. Navegação por teclado revisada.
41. Botões, links, formulários e mensagens com rótulos claros.
42. Depoimentos e avaliações comprováveis; nenhum depoimento inventado.
43. Promessas e afirmações públicas comprováveis.
44. Direitos autorais e licenças de imagens e outros materiais verificados.
45. Dados legais da empresa verificados.
46. Legislação brasileira aplicável e riscos jurídicos encaminhados para revisão adequada.

Não marque [OK] apenas porque não encontrou uma falha. Use [PRECISA DE REVISÃO MANUAL] quando não houver evidência suficiente.

## Formato obrigatório da resposta

Comece exatamente assim:

RESUMO DA AUDITORIA DE SEGURANÇA
Crítico:
Alto:
Médio:
Baixo:

Informe o total de problemas encontrados em cada gravidade. Não conte como problema confirmado um item que só precisa de revisão manual; contabilize-o separadamente.

Depois, apresente cada problema encontrado neste formato:

Problema:
Gravidade: Crítica / Alta / Média / Baixa / Informativa
Status: Confirmado / Provável / Precisa de verificação manual
Local/Arquivo:
Evidência:
Por que importa:
Como poderia ser explorado:
Correção recomendada:
Teste de verificação:

Se a evidência estiver em linhas ou configurações específicas, indique o caminho e o trecho relevante sem copiar segredos. Para itens que não forem vulnerabilidades, mas que exigem decisão operacional, jurídica ou de produto, explique o motivo e a pessoa ou equipe que deve confirmar.

Depois dos problemas, inclua:

CHECKLIST DE SEGURANÇA ANTES DE PUBLICAR

Liste todos os itens do checklist consolidado, com [OK], [FALHOU] ou [PRECISA DE REVISÃO MANUAL] e uma justificativa curta para cada status. Preserve a distinção entre segurança técnica, privacidade, acessibilidade, conteúdo e revisão jurídica.

Em seguida, inclua:

AS 5 COISAS QUE EU PRECISO CORRIGIR ANTES DE PUBLICAR

Priorize problemas exploráveis envolvendo:
- segredos expostos;
- autenticação quebrada;
- autorização quebrada;
- acesso a dados de outros usuários;
- banco de dados ou storage expostos;
- acesso administrativo indevido;
- injeção;
- operações caras sem limites.

Se não houver cinco falhas confirmadas, não invente problemas para completar a lista. Inclua apenas os riscos confirmados e indique os itens de verificação manual mais importantes.

Finalize com:
- o que foi possível auditar;
- o que depende de credenciais, painel ou ambiente de produção;
- quais testes de invasão manuais ainda são recomendados;
- limitações da análise;
- uma frase explícita dizendo que a auditoria não certifica que a aplicação está segura.

Não faça alterações durante a auditoria. Após apresentar o relatório, proponha uma ordem de correção para minha revisão. Só implemente mudanças quando eu autorizar.
