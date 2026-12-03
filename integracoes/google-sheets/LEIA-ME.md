# Atualização do envio HBnets

1. Substitua o código atual do formulário no Apps Script pelo arquivo HBnets-Apps-Script.gs. Mantenha somente uma cópia.
2. Execute configurarIntegracaoHBnets. A função remove as 13 colunas X até AJ somente se os títulos corresponderem exatamente às colunas criadas pela integração. A até W e os dados dos clientes são preservados. Não remova as colunas manualmente antes da execução, pois a função migra os identificadores técnicos para as propriedades do Apps Script.
3. Atualize a implantação para uma nova versão. Mantenha executar como sua conta e acesso para Qualquer pessoa.
4. Envie a URL /exec para concluir a atualização do Site.

O envio usa somente as 23 colunas existentes. CPF/CNPJ é uma string contendo apenas dígitos, e a coluna C é configurada como texto para preservar zeros iniciais. RG vai para F, email para L, plano e streaming escolhido juntos para M. O endereço completo continua em H, e os telefones juntos em K. O preço e os campos técnicos não aparecem em novas colunas.

O controle de repetição fica nas propriedades do Apps Script, contendo apenas identificador, hash, número da linha e horário. Mantém até 1500 registros recentes por até 30 dias. Não cria abas nem colunas. A confirmação verifica a linha gravada, inclusive após uma resposta perdida. Se uma linha tiver sido excluída ou modificada, ela não é considerada uma confirmação válida de outro pedido.

RG e email dos testes anteriores estavam vazios porque não foram fornecidos. A atualização será validada com estes campos preenchidos em ambiente simulado, sem gerar novos registros técnicos na planilha.

Em 03/10/2026, a nova implantação fornecida respondeu com status ready, schema_version 2 e columns 23. O Site usa essa implantação. A remoção física das colunas é executada pela função de configuração na conta Google, sem acesso direto à planilha pelo Codex. A validação desta atualização não acrescentou registros à planilha.
