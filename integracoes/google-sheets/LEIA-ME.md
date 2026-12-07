# Atualização do envio HBnets

1. Substitua o código atual do formulário no Apps Script pelo arquivo HBnets-Apps-Script.gs. Mantenha somente uma cópia.
2. Execute configurarIntegracaoHBnets. A função remove as 13 colunas X até AJ somente se os títulos corresponderem exatamente às colunas criadas pela integração. A até W e os dados dos clientes são preservados. Não remova as colunas manualmente antes da execução, pois a função migra os identificadores técnicos para as propriedades do Apps Script.
3. Atualize a implantação para uma nova versão. Mantenha executar como sua conta e acesso para Qualquer pessoa.
4. Envie a URL /exec para concluir a atualização do Site.

O envio usa somente as 23 colunas existentes. CPF/CNPJ é uma string contendo apenas dígitos, e a coluna C é configurada como texto para preservar zeros iniciais. RG vai para F, email para L, plano e streaming escolhido juntos para M. O endereço completo continua em H, e os telefones juntos em K. O preço e os campos técnicos não aparecem em novas colunas.

O controle de repetição fica nas propriedades do Apps Script, contendo apenas identificador, hash, número da linha e horário. Mantém até 1500 registros recentes por até 30 dias. Não cria abas nem colunas. A confirmação verifica a linha gravada, inclusive após uma resposta perdida. Se uma linha tiver sido excluída ou modificada, ela não é considerada uma confirmação válida de outro pedido.

RG e email dos testes anteriores estavam vazios porque não foram fornecidos. A atualização será validada com estes campos preenchidos em ambiente simulado, sem gerar novos registros técnicos na planilha.

Em 03/10/2026, a nova implantação fornecida respondeu com status ready, schema_version 2 e columns 23. O Site usa essa implantação. A remoção física das colunas é executada pela função de configuração na conta Google, sem acesso direto à planilha pelo Codex. A validação desta atualização não acrescentou registros à planilha.

# Proteção contra robôs (precisa de nova implantação)

O site novo já manda quatro campos a mais: campo_armadilha, tempo_preenchimento_s, cf_turnstile_token e cf_turnstile_token_2. O script que está no ar hoje ignora esses campos, então o envio continua funcionando antes da nova implantação.

O que muda no HBnets-Apps-Script.gs desta pasta:

* Recusa o pedido quando o campo armadilha vem preenchido (só robôs preenchem esse campo, ele fica escondido para as pessoas).
* Recusa o pedido feito em menos de 15 segundos (TEMPO_MINIMO_PREENCHIMENTO_S).
* Confere o Cloudflare Turnstile quando existe a propriedade TURNSTILE_SECRET. Sem ela, essa conferência fica desligada.
* Aceita no máximo 30 pedidos novos a cada 10 minutos, somando todos os visitantes (LIMITE_ENVIOS_POR_JANELA e JANELA_LIMITE_ENVIOS_S). Reenvios de um pedido que já foi gravado não contam.
* Recusa envios sem schema_version 2. O formulário antigo, de antes da versão 2, deixa de ser aceito.
* A senha do Wi-Fi passa a precisar só de letras e números, sem exigir letra maiúscula.
* Os campos de proteção não vão para a planilha e não entram no hash do pedido.

Ordem para ativar, sem quebrar o envio:

1. Publique primeiro o site novo, com TURNSTILE_SITE_KEY vazio em formulario/review.js. Ele funciona com o script atual.
2. Substitua o código do Apps Script pelo HBnets-Apps-Script.gs. No editor, rode a função doGet uma vez e aceite a nova permissão de acesso a serviços externos, usada para conferir o Turnstile. Se o projeto tiver a lista de permissões no appsscript.json, inclua https://www.googleapis.com/auth/script.external_request.
3. Atualize a implantação para uma nova versão, mantendo a mesma URL /exec. Ainda não crie TURNSTILE_SECRET.
4. No painel da Cloudflare da HBnets, crie um widget do Turnstile para hbnets.com.br. Coloque a chave do site (site key) em TURNSTILE_SITE_KEY, no começo de formulario/review.js, e publique o site de novo. A caixa "Confirme que você não é um robô" passa a aparecer na revisão.
5. No Apps Script, abra Configurações do projeto, Propriedades do script, e crie TURNSTILE_SECRET com a chave secreta do widget. Vale na hora, sem nova implantação. Nunca coloque a chave secreta em arquivos do site, no código ou em commits.
6. Opcional: com o script novo no ar, mude WIFI_SENHA_MAIUSCULA_OBRIGATORIA para false em formulario/formulario.js para deixar de pedir letra maiúscula na senha do Wi-Fi.

Se TURNSTILE_SECRET for criado antes de o site mandar o código do Turnstile, todos os pedidos serão recusados. Para desligar a conferência, apague a propriedade TURNSTILE_SECRET.
