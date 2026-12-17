# 016 Skill "publicar-artigo"

- **Status:** implementada
- **Atualizada em:** 2026-12-17

## Objetivo
O dono pede "um artigo sobre X" e o Claude entrega o artigo no ar, em PT, EN e FR, sempre pelo mesmo processo, gastando menos tokens a cada artigo.

## Comportamento
- Skill do projeto em `.claude/skills/publicar-artigo/` (carrega quando a sessão tem este repositório).
- `SKILL.md`: passos do journal ao deploy, com as regras do blog (spec 003), nenhum dado sem fonte aberta na sessão e testes intocáveis.
- `scripts/inserir_artigo.py`: lê `meta.json` + `pt.html`/`en.html`/`fr.html`, valida (slug e título únicos, `seoTitle` ≤ 43, `seoDescription` ≤ 160, sem `<script>`/`<iframe>`/`<style>`/`on*`/`javascript:`, links internos existentes e no idioma certo, `target=_blank` com `noopener`), escapa os blocos de código e insere o artigo no topo de `src/posts/posts.js`. `--dry-run` só valida.
- `scripts/conferir_artigo.js`: no site rodando, confere os 3 idiomas em 1280 e 375 px (status 200, `<title>` ≤ 60, descrição ≤ 160, sem rolagem lateral, axe sem violações) e se o artigo está na lista e no sitemap.

## Fora do escopo
Não muda o site nem os testes; o painel `/painel` (spec 013) continua sendo o caminho manual do dono.

## Critérios de aceite
| # | Critério | Teste que prova |
| --- | --- | --- |
| 1 | Artigo inserido pelo script passa nos testes do blog | `cypress/e2e/i18n.cy.js`, `seo.cy.js`, `content.cy.js`, `content-safety.cy.js` no CI do PR do artigo |
| 2 | Rascunho com conteúdo proibido ou link quebrado é recusado | `inserir_artigo.py --dry-run` sai com código 1 e lista os erros |

## Decisões
- Publicar o pedido do dono já autoriza PR e merge com o CI verde (pedido de 2026-12-17).
- Código no rascunho fica cru e o script escapa, para evitar escape duplo ou esquecido.
- Limites de SEO medidos no HTML bruto, como o `seo.cy.js` (`'` vira `&#x27;`); nos metadados usa-se `’`. Lição do PR #90, em que o título FR passou de 60.

## Arquivos principais
`.claude/skills/publicar-artigo/`, `src/posts/posts.js`, `specs/003-blog.md`
