# Checklist de segurança e LGPD (toda entrega real)

Marque cada item antes de entregar. Se algum não der, anote o motivo e combine com o cliente por escrito.

## 1. Contrato e papéis
- [ ] Contrato assinado com cláusula de proteção de dados: o cliente é o **controlador** (dono dos dados) e eu sou **operadora** (só trato os dados pra fazer o sistema funcionar, seguindo as instruções dele).
- [ ] O contrato diz o que acontece com os dados se a gente parar de trabalhar junto (tudo continua com o cliente; eu removo meus acessos).
- [ ] O cliente sabe que precisa revisar os Termos e a Política com um advogado.

## 2. Consentimento
- [ ] Todo formulário que coleta dado pessoal tem a caixa **desmarcada** "Li e aceito os Termos de Uso e a Política de Privacidade", com link pros dois.
- [ ] O envio é bloqueado sem o aceite (testei no celular).
- [ ] Mensagem de divulgação/promoção tem caixa separada e opcional.
- [ ] Termos e Política preenchidos com os dados do cliente (nada de `[lacuna]` sobrando).

## 3. Coleta mínima
- [ ] Só nome, contato e o que o serviço precisa.
- [ ] Sem CPF, a menos que seja obrigatório pro serviço (ex.: nota fiscal) e esteja explicado na Política.
- [ ] **Nunca** senha de ninguém, incluindo gov.br. Se o serviço depende do gov.br, a pessoa entra sozinha.
- [ ] Campo de observação avisa pra não escrever dado de saúde (ou, se precisar, existe consentimento específico).

## 4. Quem acessa o quê
- [ ] Painel com login de conta Google; só os e-mails que o cliente autorizou.
- [ ] Planilha compartilhada só com quem precisa, como "Leitor" ou "Editor" conforme a função.
- [ ] Meu acesso é como convidada, na conta do cliente. Nada fica na minha conta pessoal.
- [ ] Verificação em duas etapas ativa na conta Google do cliente (oriento e confiro junto).
- [ ] Lista escrita: quem acessa, o quê e por quê.

## 5. Backup
- [ ] Cópia semanal automática da planilha, salva no Drive do próprio cliente.
- [ ] Testei restaurar uma cópia pelo menos uma vez.
- [ ] Backups com mais de 12 meses são apagados.

## 6. Exclusão
- [ ] Sei apagar os dados de uma pessoa na planilha e na agenda quando ela pedir.
- [ ] Os backups seguintes já saem sem esses dados.
- [ ] Prazo de guarda combinado e escrito na Política (ex.: 12 meses após o último atendimento).
- [ ] Pedidos de acesso, correção ou exclusão respondidos em até 15 dias.

## 7. Site e domínio
- [ ] HTTPS ativo ("Enforce HTTPS" ligado no GitHub Pages).
- [ ] Domínio registrado **no nome e no CPF/CNPJ do cliente** (Registro.br), com o e-mail dele.
- [ ] Repositório do site na conta do cliente ou transferível pra ele.
- [ ] Sem ferramenta de rastreamento/cookies de publicidade. Se o cliente quiser, atualizo a Política antes.
- [ ] Nenhuma chave, senha ou token escrito no código do site.

## 8. Apps Script (quando tiver)
- [ ] Script criado na conta do cliente.
- [ ] Permissões pedidas são só as necessárias (ex.: Agenda e Planilha, não Gmail).
- [ ] Web app só aceita os campos esperados e confere tamanho e formato.

## 9. Entrega
- [ ] Testei no celular (360 a 412 px) e no tablet, no 4G.
- [ ] Cliente sabe mudar preço e horário (ou pedir na manutenção).
- [ ] Entreguei por escrito: onde ficam os dados, quem acessa, como pedir exclusão e como me desligar.
