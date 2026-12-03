# Regras do projeto HBnets

## Prioridade de execução

1. Priorize concluir a alteração solicitada com poucas operações, mantendo a qualidade proporcional ao risco. Não amplie o escopo com refatorações, auditorias ou testes sem relação com o pedido.
2. Faça buscas e leituras direcionadas. Agrupe operações independentes e execute em paralelo quando seguro. Edição, commit, push, salvamento e publicação devem respeitar suas dependências.
3. Reutilize informações, ferramentas, seletores e resultados já confirmados nesta conversa enquanto continuarem válidos. Não redescubra todo o projeto ou releia arquivos e esquemas completos a cada alteração pequena.
4. Consolide pedidos compatíveis recebidos durante o trabalho em uma única entrega. Faça um build, um commit e uma publicação para o conjunto final, salvo quando uma correção posterior invalidar o resultado anterior.

## Fonte do projeto

1. Preserve arquivos e alterações existentes. Nunca sobrescreva alterações locais do usuário.
2. O único Site deste projeto é o `HBnets`, com slug `hbnets-site` e endereço `https://hbnets-site.lucaacsd.chatgpt.site`.
3. Use a fonte atual do Site existente. Se o checkout já foi confirmado nesta conversa e não houver indício de atualização externa, reutilize essa confirmação. Caso contrário, consulte uma vez a última versão do Sites e compare com o histórico local. Não repita a mesma consulta por outros endpoints. Se houver divergência, reconcilie o histórico preservando alterações locais e commits de documentação ainda não publicados. Não crie outro Site nem substitua o projeto por arquivos externos ou versões antigas.
4. Use somente o fluxo nativo do ChatGPT Sites para versionar e publicar. Não publique por Workers, Wrangler, GitHub pessoal ou outro serviço.
5. Use o repositório gerenciado pelo ChatGPT Sites. Nunca grave credenciais em arquivos, URLs, configurações, remotos ou saídas do terminal.
6. Leia o `project_id` de `.openai/hosting.json`. Preserve o público atual do Site. Não use operações de publicação privada para tentar acelerar a publicação deste Site público.

## Autenticação Git no Windows

1. Não use autenticação Git interativa neste projeto e não abra prompts gráficos do Git Credential Manager.
2. No Windows, configure este repositório localmente com `git config --local credential.interactive false` caso essa configuração ainda não esteja definida como `false`.
3. Essa configuração deve ser aplicada somente ao repositório atual. Nunca use `git config --global credential.interactive false`.
4. Use somente credenciais fornecidas pelo fluxo nativo do ChatGPT Sites para operações de leitura ou escrita que exijam autenticação.
5. Quando uma credencial temporária válida já tiver sido obtida durante a execução atual, reutilize a mesma credencial enquanto ela permanecer válida.
6. Nunca solicite usuário ou senha por meio do Git Credential Manager, navegador, popup do Windows ou prompt interativo do Git.
7. Se uma operação como `fetch`, `pull` ou `push` exigir autenticação e nenhuma credencial válida do ChatGPT Sites estiver disponível, interrompa essa operação e solicite uma credencial pelo fluxo apropriado do ChatGPT Sites.
8. Não use uma falha de autenticação como motivo para alterar o remote, migrar o repositório para GitHub ou adicionar credenciais manualmente à URL.
9. Nunca exponha tokens ou credenciais em comandos, logs, mensagens, arquivos, commits ou respostas finais.
10. Uma falha de autenticação bloqueia apenas as etapas que dependem dela. Preserve todas as alterações locais já realizadas e continue somente depois que uma credencial válida estiver disponível.

## Fluxo de entrega e publicação

1. Para alterações que afetem o Site ou seu pacote publicado:
   1. Faça as verificações focadas descritas abaixo e execute `npm.cmd run build` uma vez após a última edição relevante.
   2. Revise o diff e o status. Adicione ao commit apenas arquivos relacionados ao pedido, incluindo referências de cache necessárias. Preserve arquivos e mudanças preexistentes fora desse escopo.
   3. Crie um commit descritivo e envie esse SHA para a branch configurada do repositório gerenciado. Confirme o sucesso do push antes de salvar a versão.
   4. Empacote a saída desse mesmo estado. No Windows, use `tar.exe` diretamente com `.openai/hosting.json` e `dist` na raiz do arquivo, conforme o manifesto atual. Evite copiar todo o `dist` para outra pasta apenas para criar o arquivo. Inclua o pacote local ao salvar a versão.
   5. Salve uma versão e publique o ID retornado pelo fluxo nativo do Sites. Para este Site público, use `sites_save_site_version` e `sites_deploy_site_version`.
   6. Se o deploy retornar `succeeded`, a publicação está confirmada: não consulte novamente versão, Site e status para provar o mesmo resultado. Se ainda estiver em andamento, consulte o status até concluir, sem consultas em sequência sem necessidade. Em falhas, reutilize a versão salva quando possível.
   7. Após cada publicação, confirme que `https://hbnets.com.br` entrega a versão recém-publicada. Compare um recurso ou trecho alterado com o pacote dessa versão e confira o mesmo resultado no endereço `chatgpt.site`. Quando a plataforma servir o recurso sem transformações, compare o hash do arquivo.
      - Confirme que `https://www.hbnets.com.br` redireciona para `https://hbnets.com.br` com o código configurado. Teste a página inicial e uma página interna com parâmetros para conferir a preservação do caminho e da consulta.
      - Se algum domínio falhar ou servir uma versão anterior, consulte o status dos domínios personalizados no próprio Site. Se houver pendência, revalide o vínculo pelo fluxo nativo, aguarde a ativação do domínio e do HTTPS e repita os testes públicos. A equipe de TI da HBnets é responsável por qualquer alteração na zona DNS.
      - Considere a confirmação pública concluída quando o domínio principal entregar a versão recém-publicada, o endereço `chatgpt.site` estiver acessível e o `www` redirecionar corretamente. Se um bloqueio da plataforma persistir, informe o endereço afetado e o status observado.
2. Publique automaticamente ao concluir alterações do Site, sem pedir outra confirmação, salvo pedido explícito de trabalho local, salvamento sem publicação ou nenhuma publicação.
3. Para mudanças exclusivamente em `AGENTS.md`, documentação ou instruções que não entrem no pacote nem alterem o build: revise o diff, crie um commit e envie ao repositório gerenciado. Não execute build, não empacote, não salve uma versão no Sites e não republique páginas idênticas. Informe que a publicação era desnecessária. Se houver também alterações do Site, siga o ciclo completo.
4. Solicite uma credencial de escrita somente quando for necessário sincronizar e nenhuma credencial válida estiver disponível. Use a mesma credencial durante sua validade; nunca a exponha ou persista. Se houver bloqueio de autenticação, informe a ação necessária.
5. Nunca afirme que uma validação, commit, push ou publicação terminou sem confirmar o resultado correspondente. Falha em uma etapa bloqueia as etapas dependentes.

## Validação e segurança

1. Valide arquivos JavaScript modificados com `node --check`; para outras linguagens, use a checagem apropriada. Execute `git diff --check` antes do commit. Essas verificações podem ocorrer em paralelo com o build quando independentes.
2. Dimensione a validação ao pedido: texto ou cor pontual exige conferir o trecho e seu estilo; alteração de layout exige inspecionar a região e a resolução afetadas; lógica de formulário exige percorrer o cenário alterado. Não percorra todo o formulário para validar uma copy ou um ícone.
3. Não execute suítes completas ou checagens exploratórias por padrão. Use testes direcionados quando úteis. Execute uma suíte completa apenas se houver risco amplo de regressão ou pedido explícito. Não crie testes que apenas repitam a implementação para alterações simples e reversíveis.
4. Não repita verificações aprovadas sem nova edição, falha ou preocupação concreta. Se um comando de teste já executar o build do estado final, aproveite esse resultado em vez de compilar novamente.
5. Ao alterar um recurso com versão de cache manual, atualize somente suas referências reais. Não altere versões de recursos sem mudanças.
6. Para inspeções visuais, reutilize o navegador e os seletores já conhecidos. Capture apenas a região necessária. HTTP 200 comprova disponibilidade, não aparência ou funcionamento.
7. Não execute `git reset --hard`, `git checkout --` ou outros comandos destrutivos.

## Regras visuais e de conteúdo

1. Não use textos de apoio em caixa alta, pequenos, acima de uma headline, também chamados de `eyebrow`, `overline`, `kicker` ou `supertítulo`.
2. Não use hífen em textos novos ou revisados. Reescreva a frase usando pontuação ou outras palavras.
3. Se uma seta for necessária em uma interface, use um ícone visual, como SVG, em vez de uma seta escrita no texto.
4. Em hovers interativos de botões, cards ou links, não faça o elemento subir. Alterações de cor devem ser instantâneas, sem transição gradual.
5. Não adicione numeração decorativa no canto dos cards.

## Paleta HBnets

Sempre que escolher cores semelhantes, siga esta paleta:

1. Preto: `#010101`
2. Roxo 1: `#6A00B8` para `#E400D0`
3. Verde: `#C4F20A` para `#438C12`
4. Azul: `#0168EE`
5. Roxo 2: `#A400C3` para `#FF00D5`

## Sinalização de publicação na resposta final

1. Se o Site for publicado com sucesso, finalize a resposta exatamente com `✅ PUBLICADO`.
2. Se o Site não for publicado, finalize a resposta exatamente com `❌ NÃO PUBLICADO`.
3. Em entregas apenas de documentação ou instruções, explique que o arquivo foi atualizado no repositório e que não havia alteração do Site a publicar. Não apresente isso como uma falha de publicação.
4. Responda de forma breve: o que mudou, a verificação relevante e a URL quando houver publicação. Evite listar cada comando e etapa interna.