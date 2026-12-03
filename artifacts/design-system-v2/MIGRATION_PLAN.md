# Plano de migração do design system v2

## Estratégia

A migração será incremental. O CSS e o JavaScript atuais permanecerão como camada de compatibilidade enquanto componentes equivalentes são extraídos, testados e substituídos. Nenhuma remoção será feita apenas por busca textual.

## Arquivos que serão criados

- `src/styles/index.css`
- `src/styles/tokens/`
- `src/styles/generic/`
- `src/styles/elements/`
- `src/styles/objects/`
- `src/styles/components/`
- `src/styles/utilities/`
- `src/styles/legacy/`
- `src/js/core/`
- `src/js/components/`
- `tests/`
- `playwright.config.js`
- artefatos de baseline e regressão em `artifacts/design-system-v2/`

## Arquivos que poderão ser alterados

- `package.json`
- `package-lock.json`
- `build.mjs`
- `styles.css`
- `script.js`
- `theme.js`
- `index.html`
- `404.html`
- `central-de-ajuda/index.html`
- `quem-somos/index.html`
- `quiz-plano/index.html`
- `quiz-plano/quiz.css`
- `quiz-plano/quiz.js`
- `redes-sociais/index.html`
- `trabalhe-conosco/index.html`
- `politica-de-privacidade/index.html`
- `termos-de-uso/index.html`

## Ordem de migração

1. Tokens, tipografia, layout e foco.
2. Botões, campos, badges e cards base.
3. Header, navegação e busca.
4. Planos e consulta de cobertura.
5. Reviews, FAQ e footer.
6. Hero e controladores de carrossel.
7. Páginas secundárias e quiz.
8. Remoção do legado comprovadamente substituído.
9. Regressão visual, acessibilidade e teclado.

## Política de Git e publicação

Os commits serão pequenos e permanecerão na branch `refactor/design-system-v2`. Não haverá push para `main` nem deploy de produção durante a refatoração. A sequência final de publicação só será executada após validação e merge aprovado.

## Status final

As nove etapas foram concluídas em 29 de agosto de 2026. A branch possui tokens, componentes, entry points, controlador compartilhado, remoção comprovada de legado e regressões de comportamento, acessibilidade, teclado e visual.

Validação final: 20 arquivos aprovados por `node --check`, build aprovado, 139 testes Playwright aprovados e zero violações Axe nas nove rotas.

A camada `styles.css` permanece como compatibilidade explícita para as áreas específicas ainda não extraídas. Sua migração futura deve continuar de forma incremental, sempre acompanhada por testes e comparação visual.
