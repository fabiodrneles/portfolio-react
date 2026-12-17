# 015 ORCID: identificador de pesquisador

- **Status:** implementada
- **Atualizada em:** 2026-12-17

## Objetivo
Ligar o site ao ORCID do dono (`0009-0000-4820-5265`), o identificador internacional de pesquisador. Quem lê um artigo ou a home confere, num clique, o registro público com as publicações (o LoopSettle, DOI 10.5281/zenodo.25313836), e buscadores ligam a pessoa do site ao mesmo registro.

## Comportamento
- **Home:** o ícone verde oficial do ORCID (iD) aparece ao lado do GitHub e do LinkedIn, como link para `https://orcid.org/0009-0000-4820-5265`, com `aria-label` "ORCID iD 0009-0000-4820-5265". Fica fora de `.hero__social`, que continua com dois links (teste de identidade).
- **Rodapé:** o mesmo ícone ao lado das redes, em todas as páginas.
- **Artigos:** abaixo da data, a assinatura "Fabio Dorneles" seguida do ícone iD e do endereço completo `https://orcid.org/0009-0000-4820-5265`, como pedem as diretrizes de marca do ORCID. Igual nos três idiomas (não tem texto a traduzir).
- **Dados estruturados:** o `Person` ganha o ORCID em `sameAs` e um `identifier` (`PropertyValue`, `propertyID` "ORCID").

## Fora do escopo
Lista de publicações puxada do ORCID (exigiria chamada externa), selo em outras páginas, mudança no texto da home.

## Critérios de aceite
| # | Critério | Teste que prova |
| --- | --- | --- |
| 1 | Home tem um link para o ORCID com rótulo acessível, nos 3 idiomas | `cypress/e2e/orcid.cy.js` (novo) |
| 2 | Rodapé tem o link do ORCID | `cypress/e2e/orcid.cy.js` (novo) |
| 3 | Artigo mostra a assinatura com o endereço ORCID completo, nos 3 idiomas | `cypress/e2e/orcid.cy.js` (novo) |
| 4 | `Person` tem o ORCID em `sameAs` e `identifier` | `cypress/e2e/orcid.cy.js` (novo) |
| 5 | Nenhum teste existente foi alterado (`.hero__social` segue com 2 links) | pipelines existentes |

## Decisões
- Ícone oficial colorido (verde `#A6CE39`) em vez de um traço monocromático, porque as diretrizes do ORCID pedem o iD reconhecível.
- Fora de `.hero__social` para não mudar a contagem que `identity.cy.js` exige; visualmente fica na mesma linha.

## Arquivos principais
`src/data/portfolio.js`, `src/components/ui/OrcidIcon.jsx`, `src/components/home/Hero.jsx`, `src/components/footer/Footer.jsx`, `src/components/blog/BlogPost.jsx`, `src/app/[lang]/layout.jsx`
