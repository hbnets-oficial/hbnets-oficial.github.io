# Regras do projeto HBnets

## Prioridade de execução

1. Priorize concluir a alteração solicitada com poucas operações, mantendo a qualidade proporcional ao risco. Não amplie o escopo com refatorações, auditorias ou testes sem relação com o pedido.
2. Faça buscas e leituras direcionadas. Agrupe operações independentes e execute em paralelo quando seguro. Edição, commit, push, salvamento e publicação devem respeitar suas dependências.
3. Reutilize informações, ferramentas, seletores e resultados já confirmados nesta conversa enquanto continuarem válidos. Não redescubra todo o projeto ou releia arquivos e esquemas completos a cada alteração pequena.
4. Consolide pedidos compatíveis recebidos durante o trabalho em uma única entrega. Faça um build, um commit e uma publicação para o conjunto final, salvo quando uma correção posterior invalidar o resultado anterior.

## Fonte do projeto

1. Preserve arquivos e alterações existentes. Nunca sobrescreva alterações locais do usuário.
2. O código do site fica neste repositório Git, cuja cópia oficial está no GitHub. Ele não usa mais o ChatGPT Sites: não tente publicar por lá.
3. O site é estático. `npm run build` gera a pasta `dist/client/_hbnets_content/`, que é exatamente o que vai ao ar.
4. Nunca grave credenciais em arquivos, URLs, configurações, remotos, commits ou saídas do terminal.
5. Preços e planos são escritos só em `src/planos.mjs`. Nas páginas, use `{{preco 700-tv}}` ou `{{menor-preco}}`. Depois de mudar, rode `npm run planos:planilha` e peça a implantação da cópia no Apps Script antes de publicar.
6. O JavaScript das páginas fica em módulos dentro de `src/js/`. Um módulo novo entra em `src/js/features.mjs`, com a marca do HTML que diz em que páginas ele é usado.
7. Não acrescente `!important`: um teste impede que a quantidade volte a crescer. Use um seletor mais específico ou mude a regra antiga.
8. Mudança no formulário ou nos cartões de plano também precisa passar em `tests/iphone.spec.js` (motor do Safari, com o estilo chegando atrasado). Não guarde cores ou medidas lidas na abertura da página: leia na hora de usar.

## Hospedagem e domínio

1. O site é publicado pelo GitHub Pages. O workflow `.github/workflows/publicar.yml` gera e publica o site automaticamente a cada push na branch `main`.
2. O endereço principal é `https://hbnets.com.br`. O `www.hbnets.com.br` redireciona para ele (feito pelo GitHub Pages).
3. O DNS fica na Hurricane Electric (he.net) e o domínio no Registro.br. A equipe da HBnets é responsável por qualquer alteração na zona DNS. Nunca altere ou remova registros de e-mail (MX, SPF, DKIM, DMARC) nem o `central.hbnets.com.br`.
4. Os links canônicos, `og:url`, `robots.txt` e `sitemap.xml` devem sempre usar `https://hbnets.com.br`.
5. Pendências conhecidas da migração:
   - A coleta interna de métricas foi removida (o painel antigo ficava no ChatGPT Sites; o código antigo está no histórico do Git). `src/js/hb-metrics.js` agora é só o aviso de cookies. O Google Tag Manager é carregado apenas por `src/js/consent.js`, depois do aceite, e nunca no formulário; a constante `GTM_RESPECTS_CONSENT` só pode virar `true` depois que o contêiner do GTM respeitar o consentimento.
6. O formulário grava na planilha por um Google Apps Script. A cópia de referência fica em `integracoes/google-sheets/`. Se o site mudar de endereço, a lista `ORIGENS_PERMITIDAS` do Apps Script precisa receber o novo endereço, senão os cadastros falham.

## Fluxo de entrega e publicação

1. Para alterações que afetem o site:
   1. Faça as verificações focadas descritas abaixo e execute `npm run build` uma vez após a última edição relevante.
   2. Revise o diff e o status. Adicione ao commit apenas arquivos relacionados ao pedido.
   3. Crie um commit descritivo. Faça push para `main` somente quando o usuário pedir para publicar: o push publica o site automaticamente.
   4. Depois do push, acompanhe o workflow "Publicar site" (`gh run watch` ou aba Actions) e confirme que `https://hbnets.com.br` entrega a nova versão.
2. Nunca afirme que uma validação, commit, push ou publicação terminou sem confirmar o resultado correspondente. Falha em uma etapa bloqueia as etapas dependentes.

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

1. Se o site for publicado com sucesso, finalize a resposta com `✅ PUBLICADO`.
2. Se houve alteração do site mas ela não foi publicada, finalize com `❌ NÃO PUBLICADO`.
3. Responda de forma breve: o que mudou, a verificação relevante e a URL quando houver publicação.
