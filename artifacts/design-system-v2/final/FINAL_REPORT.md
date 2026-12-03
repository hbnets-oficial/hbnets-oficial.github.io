# Relatório final do design system v2

Status: implementação e validação concluídas na branch `refactor/design-system-v2`. A branch está pronta para revisão e merge. Nenhum push para `main` e nenhum deploy de produção foram executados, conforme a exceção explícita desta refatoração.

## 1. Resumo das mudanças arquiteturais

- O CSS agora parte de `src/styles/index.css`, usa as camadas `tokens`, `reset`, `base`, `objects`, `components`, `utilities` e `legacy`, e é empacotado pelo esbuild.
- A hierarquia de tokens cobre primitive, semantic, component e state. O tema escuro redefine tokens semânticos em vez de duplicar componentes completos.
- A camada de compatibilidade continua em `styles.css`, importada por último. Ela foi reduzida com análise de fonte, testes e comparação visual.
- A home e o quiz possuem entry points próprios. O JavaScript compartilhado de carrossel fica em `src/js/components/carousel.mjs`.
- Classes visuais seguem a base BEM `hb-*`. Estados usam `is-*` e os hooks novos de comportamento usam `data-js-*`.
- Header, menu e busca possuem estados independentes. Regiões fechadas usam `inert`, `aria-hidden` e devolução de foco.
- FAQ preserva `details` e `summary`; estatísticas usam `dl`, `dt` e `dd`; avaliações usam `article`; rodapés usam `footer`, `nav` nomeadas e `address`.

## 2. Arquivos criados

Fundação CSS, 20 arquivos:

- `src/styles/index.css` e `src/styles/quiz.css`.
- Tokens: `primitives.css`, `semantic.css`, `typography.css`, `layout.css` e `components.css`.
- Base: `generic/reset.css`, `elements/base.css` e `objects/layout.css`.
- Componentes: `foundation.css`, `plans.css`, `coverage.css`, `reviews.css`, `accordion.css`, `stats.css`, `footer.css` e `carousel.css`.
- Utilitários: `accessibility.css` e `typography.css`.

JavaScript modular:

- `src/js/index.mjs`.
- `src/js/quiz.mjs`.
- `src/js/components/carousel.mjs`.

Testes e infraestrutura:

- `playwright.config.js`.
- `tests/accessibility.spec.js`, `carousel.spec.js`, `coverage.spec.js`, `design-system.spec.js`, `header.spec.js`, `keyboard.spec.js`, `plans.spec.js`, `quiz.spec.js`, `secondary-pages.spec.js`, `sections.spec.js` e `visual.spec.js`.
- `tests/support/static-server.mjs`.
- 57 imagens de referência em `tests/__snapshots__/visual.spec.js/`.

Artefatos:

- Baseline com métricas e 48 screenshots.
- 50 screenshots de marcos intermediários em `artifacts/design-system-v2/current/`.
- Métricas e este relatório em `artifacts/design-system-v2/final/`.

## 3. Arquivos alterados

- Pipeline e dependências: `build.mjs`, `package.json`, `package-lock.json` e `.gitignore`.
- Núcleo de produção: `styles.css`, `script.js`, `index.html` e `404.html`.
- Quiz: `quiz-plano/index.html`, `quiz-plano/quiz.css` e `quiz-plano/quiz.js`.
- Rotas: `central-de-ajuda/index.html`, `quem-somos/index.html`, `redes-sociais/index.html`, `trabalhe-conosco/index.html`, `politica-de-privacidade/index.html` e `termos-de-uso/index.html`.

## 4. Tokens criados

Foram definidos 130 nomes de tokens `--hb-*`:

| Grupo | Tokens únicos | Conteúdo |
| --- | ---: | --- |
| Primitive | 51 | Cores, escala de 4 px, seis raios, três sombras e cinco durações |
| Semantic | 24 | Superfícies, texto, bordas, ações, feedback, foco e estados |
| Typography | 29 | Famílias, cinco pesos, display, headings, body, label e caption |
| Layout | 13 | Breakpoints, containers, larguras de texto, gutter, seção e grid |
| Component | 13 | Alturas, paddings e raios de controles, campos e cards |

## 5. Componentes migrados

- Botão, campo, badge e card base.
- Header, navegação principal, navegação móvel e modo de busca.
- Card de plano, detalhes de plano e consulta de cobertura.
- Hero, carrossel compartilhado e controle explícito de reprodução.
- Card de avaliação, estatísticas, accordion e FAQ.
- Rodapé e CTA do rodapé.
- Fluxo do quiz e componentes principais das páginas secundárias.

## 6. Código legado removido

- Segunda implementação inalcançável da consulta de cobertura, removida somente após testes de regressão.
- 718 linhas de JavaScript de seções desativadas e experiências antigas da página institucional.
- Navegação empresarial e serviço desativados, incluindo CSS e JavaScript sem consumidor.
- 1.151 regras CSS inalcançáveis e 1.415 ramos de seletores, removidos com evidência de fonte, suíte completa e comparação visual.
- Todas as 424 ocorrências de `!important` do `styles.css` legado.
- 37 regras legadas que anulavam o `outline` de foco.
- Typewriter, cursores, brilhos contínuos, confete e esperas artificiais removidos dos fluxos migrados.
- O diff dos 37 arquivos de produção soma 6.154 inserções e 15.330 remoções, resultado líquido de 9.176 linhas a menos mesmo após a inclusão da arquitetura modular.

## 7. Métricas de CSS antes e depois

| Métrica em `styles.css` | Antes | Depois | Redução |
| --- | ---: | ---: | ---: |
| Bytes | 719.381 | 529.759 | 26,4% |
| Linhas não vazias | 26.936 | 19.794 | 26,5% |
| `!important` | 424 | 0 | 100% |
| Media queries | 235 | 199 | 15,3% |
| Condições principais únicas | 35 | 21 | 40,0% |
| Declarações de `font-size` | 693 | 440 | 36,5% |
| Valores únicos de `font-size` | 227 | 151 | 33,5% |
| Declarações de radius | 435 | 285 | 34,5% |
| Valores únicos de radius | 68 | 62 | 8,8% |
| Declarações de shadow | 258 | 193 | 25,2% |
| Valores únicos de shadow | 150 | 87 | 42,0% |

O bundle final tem 411.991 bytes e sete `!important`, limitados às exceções intencionais de acessibilidade, foco, redução de movimento e conteúdo inativo. O legado de origem tem zero.

Em JavaScript, a comparação equivalente caiu de 8.138 para 6.604 linhas, redução de 1.534 linhas ou 18,8%. Incluindo os novos entry points e o controlador compartilhado, o total é 7.122 linhas.

## 8. Resultado do node check

Comando aplicado a todos os arquivos `.js` e `.mjs`, excluindo dependências, build e artefatos.

Resultado: 20 de 20 arquivos aprovados.

## 9. Resultado do build

Comando: `npm run build`.

Resultado: aprovado. A saída foi criada em `dist/` pelos entry points de CSS e JavaScript, incluindo o bundle próprio do quiz.

## 10. Resultado dos testes

Comando final: `npm test`.

Resultado: 139 testes aprovados, zero falhas, em 4,3 minutos.

| Grupo | Testes aprovados |
| --- | ---: |
| Acessibilidade e foco | 10 |
| Carrosséis | 7 |
| Consulta de cobertura | 7 |
| Regras do design system | 10 |
| Header, menu e busca | 13 |
| Smoke test de teclado | 4 |
| Planos | 2 |
| Quiz | 2 |
| Páginas secundárias | 14 |
| Seções e rodapé | 13 |
| Regressão visual | 57 |

## 11. Resultado do Axe

O Axe não encontrou violações WCAG 2.2 AA nas nove rotas testadas. O foco visível também foi verificado separadamente. Esse resultado automatizado é evidência de regressão, não substitui uma auditoria manual completa com tecnologias assistivas.

## 12. Rotas visualmente verificadas

- `/`
- `/central-de-ajuda/`
- `/quem-somos/`
- `/quiz-plano/`
- `/redes-sociais/`
- `/trabalhe-conosco/`
- `/politica-de-privacidade/`
- `/termos-de-uso/`
- `/404.html`

A home foi comparada em 360x800, 390x844, 430x932, 768x1024, 1024x768, 1280x800, 1440x900 e 1920x1080, nos temas claro e escuro. As rotas secundárias foram comparadas em 390x844 e 1440x900, nos dois temas.

## 13. Screenshots e artefatos

- Referências automatizadas: `tests/__snapshots__/visual.spec.js/`.
- Baseline: `artifacts/design-system-v2/baseline/screenshots/`.
- Marcos da migração: `artifacts/design-system-v2/current/`.
- Métricas estruturadas: `artifacts/design-system-v2/final/metrics.json`.

Os nove estados automatizados da home são: header padrão, menu móvel, busca, detalhes de plano, erro de cobertura, carregamento de cobertura, avaliações, FAQ aberto e modal de contato.

## 14. Git status final

Antes do commit deste relatório, a branch estava limpa em `94aaa1c242dbf8cda533597d32dc46d805cb7bc3`. O commit de documentação será a única alteração posterior e deverá deixar o status novamente limpo.

## 15. Commits criados

Foram criados 20 commits de baseline, implementação e testes antes deste relatório. A lista completa pode ser obtida com:

`git log --oneline --reverse main..refactor/design-system-v2`

Os lotes cobrem tokens, cobertura, header, tipografia, componentes, planos, FAQ, rodapé, carrosséis, quiz, páginas secundárias, remoção de legado, eliminação de `!important`, breakpoints, formulário, teclado e regressão visual.

## 16. Itens que ainda precisam de migração

- Continuar a extração gradual das seções específicas que permanecem em `styles.css`. O arquivo segue como camada legada explícita e testada.
- Reduzir os valores arbitrários restantes de radius, shadow, font size, gap e transition nas áreas ainda legadas. Os módulos novos já usam a escala oficial.
- Considerar Stylelint em um lote próprio, com configuração compatível com a camada legada, para não gerar uma migração mecânica arriscada.
- Atualizar Wrangler, Miniflare e Undici em manutenção separada. `npm audit --omit=dev` encontrou zero vulnerabilidades de produção; o audit completo ainda registra duas moderadas e uma alta na cadeia de desenvolvimento.
- Fazer auditoria manual com leitor de tela e aparelhos reais antes de declarar conformidade WCAG completa.
- Revisar e fazer merge da branch. Somente depois do merge em `main` devem ocorrer push e deploy do Worker `round-cell-a50d`.
