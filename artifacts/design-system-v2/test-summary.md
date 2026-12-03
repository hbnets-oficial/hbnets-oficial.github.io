# Resumo dos testes da refatoração

## Consulta de cobertura

Comando: `npm run test:coverage`

Resultado inicial antes da remoção do código morto: 5 testes aprovados.

Resultado após a remoção do código morto: 5 testes aprovados em 18,5 segundos.

Resultado após a migração para componentes e hooks `data-js`: 5 testes aprovados no lote conjunto de planos e cobertura.

Cenários cobertos:

- CEP inválido e foco no campo do CEP.
- Número vazio e foco no campo do número.
- Resposta válida do ViaCEP.
- Erro do ViaCEP.
- Timeout do ViaCEP.
- Conteúdo da URL final do WhatsApp.
- Mensagem textual de erro ligada aos campos por `aria-describedby`.

## Planos

Comando: `npm run test:plans`

Resultado: 2 testes aprovados no lote conjunto de 12 testes funcionais.

Cenários cobertos:

- Seis cards usando o componente base compartilhado.
- Cinco ações comerciais usando o botão compartilhado.
- Hooks de comportamento separados das classes visuais.
- Abertura dos detalhes com foco movido para o painel.
- Fechamento com Escape e foco devolvido ao botão correto.
- Regiões inativas mantidas com `inert`.

Evidência visual:

- `current/plans-light-1440x900.png`

## Cabeçalho, menu e busca

Comando: `npm run test:header`

Resultado após a separação dos estados: 5 testes aprovados em 42,1 segundos.

Cenários cobertos:

- Estrutura e hooks consistentes nas nove rotas principais.
- Relação correta entre o gatilho da busca e o painel controlado.
- Estados independentes para menu e busca.
- Foco devolvido ao gatilho correto após fechar com Escape.
- Região de navegação móvel inerte enquanto fechada.
- Transferência segura do menu aberto para a busca aberta.

Evidências visuais:

- `current/header-desktop-default-1440x900.png`
- `current/header-mobile-default-390x844.png`
- `current/header-mobile-menu-390x844.png`
- `current/header-mobile-search-390x844.png`

## Tipografia, foco e acessibilidade automatizada

Comandos:

- `npm run test:design-system`
- `npm run test:a11y`

Resultados:

- 2 testes de arquitetura aprovados.
- 10 testes de acessibilidade aprovados em 45 segundos.
- 10 testes de acessibilidade aprovados novamente em 44,1 segundos após o lote de planos e cobertura.
- Nenhuma violação automatizada WCAG 2.2 AA encontrada pelo Axe nas nove rotas.
- Foco visível confirmado nos controles principais da home.

Correções cobertas:

- Pesos tipográficos limitados a 400, 500, 600, 700 e 800.
- Remoção de 37 declarações legadas que anulavam `outline`.
- Contraste AA dos botões azuis, verdes e laranjas identificados pela auditoria.
- Remoção de controles interativos aninhados nos vídeos da página de redes sociais.
- Contraste dos metadados nas páginas legais.

## Estatísticas, avaliações, FAQ e rodapé

Comando: `npm run test:sections`

Resultado: 13 testes de seção e 6 testes de arquitetura aprovados em conjunto, totalizando 19 testes aprovados em 21,3 segundos.

Cenários cobertos:

- Indicadores da home estruturados como `dl`, `dt` e `dd`.
- Doze depoimentos estruturados como artigos independentes.
- Controles de avaliações preparados com hooks compartilháveis de carrossel.
- FAQ preservado com `details` e `summary` nativos.
- Somente uma pergunta aberta por vez.
- Abertura efetivamente instantânea em redução de movimento.
- Quatro navegações nomeadas e um bloco `address` no rodapé das nove rotas.
- Ausência das antigas seções genéricas usadas como grupos de navegação.

Validação complementar:

- 10 testes de acessibilidade aprovados novamente em 32,5 segundos.
- Nenhuma violação automatizada WCAG 2.2 AA encontrada após a migração semântica.

Evidências visuais:

- `current/typography-home-light-390x844.png`
- `current/typography-ajuda-light-1440x900.png`
- `current/typography-quiz-dark-390x844.png`

## Carrosséis e hero

Comando: `npm run test:carousel`

Resultado: 7 testes aprovados, incluindo carregamento do bundle sem exceções no navegador.

Cenários cobertos:

- Um único controlador compartilhado para hero, planos e avaliações.
- Controles anterior e próximo, indicadores, teclado e gesto horizontal.
- Tabulação preservada sem interceptar `Tab`.
- Slides inativos com `aria-hidden` e `inert` no hero.
- Autoplay opcional, com duração máxima de 8 segundos por banner.
- Pausa ao receber foco ou hover e pausa persistente após interação manual.
- Retomada somente pelo controle explícito de reprodução.
- Autoplay e vídeos desativados em redução de movimento.
- Ausência de clones e de IDs duplicados no hero.
- Avanço por coluna visível no carrossel de avaliações.

Validação complementar:

- Suíte completa com 57 testes aprovados em 4,2 minutos.
- Verificação estrutural do cabeçalho isolada por rota para evitar um timeout coletivo e facilitar o diagnóstico de falhas.
- Nenhuma violação automatizada WCAG 2.2 AA encontrada nas nove rotas.
- `node --check` aprovado para o controlador, entry point, script legado, tema, quiz e build.
- `npm run build` aprovado com CSS e JavaScript gerados pelos entry points do esbuild.

Evidências visuais:

- `current/carousel-hero-light-1440x900.png`
- `current/carousel-hero-light-390x844.png`
- `current/carousel-plans-light-1440x900.png`
- `current/carousel-reviews-light-1440x900.png`

## Quiz de plano

Comandos:

- `npm run test:quiz`
- `npm run test:design-system`
- `npm run test:a11y -- --grep "quiz de plano"`

Resultados:

- 2 testes funcionais do quiz aprovados.
- 8 testes de arquitetura do design system aprovados.
- Axe sem violações WCAG 2.2 AA no estado inicial e no resultado dinâmico.
- Navegação por Enter e Espaço validada nos controles principais do fluxo.
- Foco movido para cada pergunta e para o resultado recomendado.
- Detalhes do plano abertos e fechados com o foco devolvido ao controle correto.
- Redução de movimento validada no fluxo.

Mudanças verificadas:

- CSS próprio reduzido de 1.852 para 539 linhas.
- CSS e JavaScript do quiz agora passam por entry points do esbuild.
- Hooks antigos substituídos por `data-js-*`.
- Botões e card inicial migrados para componentes compartilhados.
- Remoção de confete, brilho contínuo, efeitos de escala e espera artificial de três segundos.
- Correção de contraste no preço do card recomendado.

Evidências visuais:

- `current/quiz-start-light-1440x900.png`
- `current/quiz-question-light-1440x900.png`
- `current/quiz-result-light-1440x900.png`
- `current/quiz-start-light-390x844.png`
- `current/quiz-start-dark-390x844.png`

## Páginas secundárias

Comando: `npm run test:secondary`

Resultado: 14 testes aprovados.

Validação complementar: 13 testes de seções e 10 testes de acessibilidade aprovados, sem violações automatizadas WCAG 2.2 AA nas nove rotas.

Cenários cobertos:

- Um único `h1` visível nas oito rotas secundárias.
- Título institucional renderizado imediatamente, sem typewriter, cursor ou brilho textual.
- CTAs e cards principais ligados aos componentes base compartilhados.
- Últimas setas de texto do rodapé substituídas por SVG.
- Alvos principais com pelo menos 44 por 44 px.
- Hover sem elevação e com mudança de cor instantânea.

Evidências visuais:

- `current/secondary-about-light-1440x900.png`
- `current/secondary-about-light-390x844.png`
- `current/secondary-help-light-1440x900.png`
- `current/secondary-social-light-1440x900.png`
- `current/secondary-career-light-1440x900.png`
- `current/secondary-privacy-light-1440x900.png`
- `current/secondary-404-light-1440x900.png`

## Remoção do legado e consolidação responsiva

Resultados:

- 718 linhas de JavaScript morto removidas de seções desativadas.
- 1.151 regras CSS sem consumidor e 1.415 ramos de seletores removidos após análise de fonte, testes e inspeção visual.
- 424 ocorrências de `!important` removidas do CSS legado. O arquivo de origem terminou com zero; o bundle mantém sete exceções controladas.
- Breakpoints principais consolidados em 640, 768, 1024, 1280 e 1536 px.
- Nove comparações antes e depois em 768, 1024 e 1280 px ficaram idênticas pixel a pixel.
- Suíte intermediária aprovada com 76 testes antes da inclusão da regressão visual final.

Evidências visuais:

- `current/legacy-prune-home-light-1440x900.png`
- `current/legacy-prune-about-light-1440x900.png`
- `current/important-free-reviews-light-1440x900.png`
- `current/important-free-contact-light-390x844.png`
- `current/breakpoint-after-home-768x1024.png`
- `current/breakpoint-after-help-1024x768.png`
- `current/breakpoint-after-about-1280x800.png`

## Formulário e teclado

Resultados:

- 7 testes da consulta de cobertura aprovados.
- Labels, `autocomplete`, `inputmode`, `required`, `aria-describedby`, `aria-invalid`, foco após erro, `aria-busy`, bloqueio durante carregamento, sucesso, erro e timeout validados.
- 4 smoke tests de teclado aprovados com Tab, Shift+Tab, Enter, Espaço e Escape.
- Header, menu, busca, tema, hero, planos, cobertura, avaliações, FAQ, modal e rodapé percorridos por teclado.

## Regressão visual final

Comando: `npm run test:visual`.

Resultado: 57 comparações aprovadas.

Cobertura:

- Home em oito viewports, nos temas claro e escuro.
- Oito rotas secundárias em mobile e desktop, nos temas claro e escuro.
- Nove estados interativos da home: header, menu, busca, plano, erro e carregamento da cobertura, avaliações, FAQ e modal.
- Vídeos e carrossel contínuo da página social são congelados somente no ambiente de screenshot para evitar comparação de frames não determinísticos.

Referências: `tests/__snapshots__/visual.spec.js/`.

## Validação final

- `node --check`: 20 de 20 arquivos JavaScript e MJS aprovados.
- `npm run build`: aprovado.
- `npm test`: 139 testes aprovados, zero falhas, em 4,3 minutos.
- Axe: zero violações WCAG 2.2 AA nas nove rotas.
- `npm audit --omit=dev`: zero vulnerabilidades de produção.
- Audit completo: duas vulnerabilidades moderadas e uma alta na cadeia de desenvolvimento do Wrangler.
- Push: não executado.
- Deploy: não executado.
