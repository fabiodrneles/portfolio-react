---
name: publicar-artigo
description: Escreve e publica um artigo técnico no blog do site (fabiodorneles.com.br) em PT, EN e FR, do rascunho ao deploy em produção. Use quando o dono pedir um artigo, post ou texto para o blog/site sobre qualquer assunto.
---

# Publicar artigo no blog

O dono pede "um artigo sobre X" e espera, no fim, o artigo **no ar** nos três idiomas. Pedir para publicar já é a autorização para PR e merge com o CI verde. O público é de recrutadores, desenvolvedores, testadores e engenheiros.

Economia: leia só o que está aqui, `specs/003-blog.md` se precisar de detalhe, e o artigo anterior apenas para pegar o formato. Não explore o repositório.

## Regras que não se negociam

- **Nenhum dado inventado.** Todo número, data, nome de estudo ou citação vem de uma fonte que você abriu **nesta sessão** (web-fetch, repositório, arquivo do dono). Fonte que não abriu → não cite o número; reescreva a frase sem ele. Contas suas (ex.: 0,95^10) você confere rodando.
- **Três idiomas.** Artigo só em PT não vai para produção. EN e FR são traduções completas, com a mesma estrutura, não resumos.
- **Testes soberanos.** Nada em `cypress/` muda. Se um teste falhar, o artigo é que está errado.

## Passos

### 1. Journal
Leia no Claude Docs o journal (link no `CLAUDE.md`), só as pendências e as 2–3 últimas entradas. O resultado é grande: salve em arquivo e use `grep -n "Pendências\|Histórico"`.

**Pronto quando:** você sabe se há pendência que afeta o blog.

### 2. Pauta
Do pedido do dono, defina: tese em uma frase, título PT (o dono pode já ter dado; use o dele, literal), slug kebab-case sem acentos, data de hoje. Pergunte ao dono só se o tema for ambíguo; tom e público já estão definidos acima.

### 3. Fontes
Liste as afirmações factuais que o texto vai fazer e confira cada uma (agente `web-fetch` em segundo plano enquanto você escreve). Anote o que foi confirmado e o que falhou.

**Pronto quando:** toda afirmação com número ou data tem fonte confirmada ou saiu do texto.

### 4. Escrever o PT
Pasta de rascunho no scratchpad com `pt.html`. Formato do site (HTML do editor):

- abre com `<blockquote><p><strong>Em resumo.</strong> ...</p></blockquote>`;
- seções em `<h2>` (subseções `<h3>`), parágrafos curtos, listas `<ul>/<ol>`;
- código em `<pre data-language="plain">` com o código **cru** (o script escapa);
- termina com "Leia também" (lista com link interno `/pt/blog/<slug>` para um artigo existente e relacionado, se houver) e "Referências";
- 2.000 a 3.500 palavras; linguagem prática e amigável, com pelo menos um exemplo de código ou caso concreto, e uma parte "o que isso muda para cada perfil" quando couber.

### 5. Traduzir
`en.html` e `fr.html` com a mesma estrutura; links internos trocam o prefixo para `/en/blog/` e `/fr/blog/`; comentários do código traduzidos, identificadores iguais. Títulos do "Leia também" pegam o título já traduzido do artigo em `src/posts/posts.js`.

### 6. Metadados
`meta.json` com `slug`, `date` e, para `pt`, `en`, `fr`: `title`, `excerpt` (2 frases), `seoTitle` (até 43 caracteres), `seoDescription` (até 160). Os limites valem no HTML bruto, onde `'` vira `&#x27;` (+5 cada): nos metadados use o apóstrofo tipográfico `’`, sobretudo em francês e inglês.

### 7. Inserir
```bash
git checkout -b claude/artigo-<slug-curto> origin/master
python3 .claude/skills/publicar-artigo/scripts/inserir_artigo.py <pasta> --dry-run
python3 .claude/skills/publicar-artigo/scripts/inserir_artigo.py <pasta>
```
O script valida limites de SEO, título e slug únicos, conteúdo proibido, links internos e escapa o código. Corrija o rascunho até passar.

### 8. Conferir no navegador
```bash
CYPRESS_INSTALL_BINARY=0 npm ci --no-audit --no-fund   # só se não houver node_modules
npm run build && (npm run start &) && sleep 6
node .claude/skills/publicar-artigo/scripts/conferir_artigo.js <slug>
```
Olhe o print de 375 px que o script salva em `$TMPDIR`. Pare o servidor com `pkill -f next-server` antes de outro build: um servidor velho na porta 3000 continua servindo o build antigo e o script confere a versão errada.

**Pronto quando:** o script termina com `ok` e o print está legível.

### 9. Publicar
1. Commit só de `src/posts/posts.js`, push da branch.
2. PR pela API REST (o GraphQL é bloqueado na sessão): `gh api repos/fabiodrneles/portfolio-react/pulls -f title=... -f head=... -f base=master -F body=@arquivo`.
3. Espere todos os check-runs do commit terminarem (`gh api repos/.../commits/<sha>/check-runs`), em segundo plano.
4. Tudo verde → merge squash: `gh api -X PUT repos/.../pulls/<n>/merge -f merge_method=squash`. Algo vermelho → leia o log, corrija o artigo, repita.
5. Confirme o deploy: `gh api "repos/.../deployments?environment=Production&per_page=1"` com o SHA do merge, e `.../deployments/<id>/statuses` com `state: success`.

**Pronto quando:** o deploy de produção do SHA do merge está `success`.

### 10. Fechar
- Entrada no topo do histórico do journal (UTC, pedido, PR e commit, fontes conferidas, pendências).
- Ao dono: diga que é **artigo novo** (não atualização), o link `https://www.fabiodorneles.com.br/pt/blog/<slug>` e os de EN/FR, e ofereça um texto curto para o LinkedIn.
