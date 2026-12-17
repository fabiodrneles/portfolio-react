// Dados do portfólio que não dependem de idioma (links, stack, projetos, datas).
// Os textos traduzidos ficam em src/i18n/dictionaries.

export const EMAIL = "fabiodrneles@gmail.com";
export const WHATSAPP_URL = "https://api.whatsapp.com/send?phone=5555992109068";
// Currículo por idioma: português para quem lê em português, inglês para os demais (en e fr).
export const CV_URLS = { pt: "/CV-FABIO-DARCI-DORNELES.pdf", en: "/CV-FABIO-DARCI-DORNELES-EN.pdf" };
export const cvUrl = (lang) => (lang === "pt" ? CV_URLS.pt : CV_URLS.en);
export const GITHUB_URL = "https://github.com/fabiodrneles";
export const LINKEDIN_URL = "https://www.linkedin.com/in/fabiodrneles/";
// Identificador de pesquisador (specs/015). Fica fora de socialLinks: a home exige dois links em .hero__social.
export const ORCID_ID = "0009-0000-4820-5265";
export const ORCID_URL = `https://orcid.org/${ORCID_ID}`;

export const socialLinks = [
  { platform: "github", label: "GitHub", url: GITHUB_URL },
  { platform: "linkedin", label: "LinkedIn", url: LINKEDIN_URL },
  // YouTube escondido até existir um canal de verdade (antes apontava para youtube.com).
  // Para reativar: { platform: "youtube", label: "YouTube", url: "<URL do canal>" },
];

export const stack = ["Cypress", "Selenium", "Java", "Kotlin", "Spring", "Go", "TypeScript", "React", "Angular", "React Native"];

/** `id` liga cada projeto aos textos traduzidos em `work.projects`. */
export const projects = [
  {
    id: "sdd-kit",
    title: "sdd-kit",
    tags: ["Claude Code", "GitHub Actions", "Go"],
    lang: "go",
    cmd: "adopt.sh",
    url: "https://github.com/fabiodrneles/sdd-kit",
    caseStudy: true,
  },
  {
    id: "go-release-manager",
    title: "Go Release Manager",
    tags: ["Go", "CLI", "GitHub Actions"],
    lang: "go",
    cmd: "go-release-manager",
    url: "https://github.com/fabiodrneles/Go-Release-Manager",
    // Página de estudo de caso (specs/014): o cartão abre /projects/<id> em vez do GitHub.
    caseStudy: true,
  },
  {
    id: "go-checker",
    title: "Go Checker",
    tags: ["Go", "SRE", "CI/CD"],
    lang: "go",
    cmd: "go-checker",
    url: "https://github.com/fabiodrneles/go-checker",
    caseStudy: true,
  },
  {
    id: "cv-craft",
    title: "CV Craft",
    tags: ["Go", "PDF", "CLI"],
    lang: "go",
    cmd: "cv-craft",
    url: "https://github.com/fabiodrneles/cv-craft",
    caseStudy: true,
  },
  {
    id: "spring-api",
    title: "API REST · Spring Boot",
    tags: ["Java", "Spring"],
    lang: "java",
    cmd: "mvn test",
    url: "https://github.com/fabiodrneles/api-java-spring-boot",
  },
];

/** Datas no formato "AAAA-MM" (ou só "AAAA"); `to: null` significa "atual". */
/**
 * Fatos dos estudos de caso que não dependem de idioma (specs/014): links e a saída real da
 * ferramenta. Os textos traduzidos ficam em `caseStudies` nos dicionários.
 */
export const caseStudies = {
  "go-checker": {
    links: [
      { key: "repo", url: "https://github.com/fabiodrneles/go-checker" },
      { key: "readme", url: "https://github.com/fabiodrneles/go-checker#readme" },
      { key: "releases", url: "https://github.com/fabiodrneles/go-checker/releases" },
    ],
    // Saída real da v1.0.0 contra o ambiente de demonstração do README (sete serviços).
    terminal: [
      "$ go-checker check",
      "✓ UP    Storefront    200 OK  37ms",
      "✓ UP    Orders API    200 OK  43ms",
      "✗ DOWN  Checkout API  200 OK  63ms",
      '        → $.status is "degraded", want "ok"',
      "        → $.db.ok is false, want true",
      "! WARN  Search        200 OK  1.24s",
      "        → latency 1.243s above max_latency 800ms",
      "✗ DOWN  Payments      503 Service Unavailable  9ms  (2 attempts)",
      "! WARN  Auth service  200 OK  45ms",
      "        → certificate expires in 9 days (minimum 14)",
      "✓ UP    Postgres      connected to 127.0.0.1:5432  498µs",
      "",
      "7 checks: 3 up, 2 warn, 2 down in 1.24s",
      "",
      "$ go-checker check -f typo.yaml",
      'error: typo.yaml: line 4: unknown key "timout" (did you mean "timeout"?)',
    ],
  },
  "go-release-manager": {
    // `key` liga cada link ao rótulo traduzido em `caseStudies.<id>.links`.
    links: [
      { key: "repo", url: "https://github.com/fabiodrneles/Go-Release-Manager" },
      { key: "readme", url: "https://github.com/fabiodrneles/Go-Release-Manager#readme" },
      { key: "releases", url: "https://github.com/fabiodrneles/Go-Release-Manager/releases" },
    ],
    // Saída real da v1.3.0: três commits depois de v1.3.0, um deles com "!", e o check-pr
    // reprovando um título que perderia a quebra no squash merge.
    terminal: [
      "$ git log --oneline",
      "fa4ed96 docs: usage examples",
      "1be5e0c feat(cli)!: drop --legacy",
      "57bc93a fix(parser): handle empty input",
      "43d79e8 (tag: v1.3.0) feat: first command",
      "",
      "$ go-release-manager create --dry-run --explain",
      "No .go-releaserc.yml found. Using the default rules (feat/fix).",
      "Latest stable version: v1.3.0",
      "Analyzing 3 commit(s) since tag v1.3.0...",
      "Analysis done. Highest increment: Major",
      "Increment: Major. Next version: v2.0.0",
      "",
      "--- DRY RUN ---",
      "Latest tag: v1.3.0",
      "Commits analyzed: 3",
      "Increment: Major",
      "Decided by:",
      '  Major  feat(cli)!: drop --legacy  ("!" in the header)',
      "Tag that would be created: v2.0.0",
      "--- END OF DRY RUN ---",
      "",
      '$ go-release-manager check-pr --title "feat: drop --legacy" \\',
      '    --body "BREAKING CHANGE: --legacy was removed"',
      "Pull request: feat: drop --legacy",
      "Breaking change announced in: PR description",
      '✗ [breaking-not-in-title] the pull request announces a breaking change (PR description), but the title has no "!", and the title is what a squash merge keeps: use "feat!: drop --legacy"',
      "1 error, 0 warnings",
    ],
  },
  "sdd-kit": {
    links: [
      { key: "repo", url: "https://github.com/fabiodrneles/sdd-kit" },
      { key: "readme", url: "https://github.com/fabiodrneles/sdd-kit#readme" },
      { key: "demo", url: "https://github.com/fabiodrneles/sdd-kit-demo" },
    ],
    // Saída real da v1.24.0: adoção num repositório Go vazio e o primeiro make ci (linhas do meio omitidas).
    terminal: [
      "$ sh adopt.sh --lang go --skeleton",
      "criado: CLAUDE.md",
      "criado: .github/workflows/ci.yml",
      "criado: .github/workflows/sdd-on-merge.yml",
      "criado: specs/constitution.md",
      "criado: specs/ROADMAP.md",
      "…",
      "sdd-kit go em my-app: 59 criados, 0 ignorados, 0 sobrescritos",
      "",
      "$ make ci",
      "golangci-lint run",
      "0 issues.",
      "ok   github.com/you/my-app   coverage: 100.0% of statements",
      "cobertura: 100.0% (mínimo 80%)",
      "go build ./...",
    ],
  },
  "cv-craft": {
    links: [
      { key: "repo", url: "https://github.com/fabiodrneles/cv-craft" },
      { key: "readme", url: "https://github.com/fabiodrneles/cv-craft#readme" },
      { key: "releases", url: "https://github.com/fabiodrneles/cv-craft/releases" },
    ],
    // Saída real da v1.0.0: criar o modelo, gerar os três formatos e validar um YAML com erros.
    terminal: [
      "$ cv-craft init",
      "Criado: curriculum.yaml",
      "Edite o arquivo e gere o currículo com: cv-craft build curriculum.yaml",
      "",
      "$ cv-craft build curriculum.yaml --format all -o dist/",
      "Gerado: dist/curriculum.pdf (43.3 KB)",
      "Gerado: dist/curriculum.md (1.1 KB)",
      "Gerado: dist/curriculum.txt (1.0 KB)",
      "",
      "$ cv-craft validate ruim.yaml",
      "erro: ruim.yaml tem 6 problema(s):",
      "  - contact.name: campo obrigatório",
      '  - contact.email: e-mail inválido "nao-e-email"',
      "  - professional_title: campo obrigatório",
      "  - skills: informe pelo menos uma categoria de habilidades",
      "  - experience: informe pelo menos uma experiência",
      "  - education: informe pelo menos uma formação",
    ],
  },
};

export const experience = [
  { id: "pismo", place: "Visa / Pismo", from: "2025-02", to: null },
  { id: "stone", place: "Stone Co.", from: "2024-02", to: "2024-11" },
  { id: "soujunior", place: "SouJunior Labs", from: "2023-11", to: null },
  { id: "capgemini", place: "Capgemini", from: "2023-08", to: "2024-04" },
  { id: "ibm-dev", place: "IBM", from: "2022-09", to: "2023-08" },
  { id: "ibm-intern", place: "IBM", from: "2022-05", to: "2022-08" },
  { id: "freelancer", placeKey: "freelancer", from: "2019", to: null },
];

export const education = [
  { id: "bachelor", place: "Estácio", from: "2025-01", to: null },
  { id: "postgrad-fullstack", place: "Unifecaf", from: "2025-01", to: "2026-01" },
  { id: "postgrad-law", place: "Unifecaf", from: "2025-01", to: "2026-01" },
  { id: "mba", place: "Unifecaf", from: "2025-01", to: "2026-01" },
  { id: "associate", place: "Estácio", from: "2021-08", to: "2024-12" },
  { id: "dio", placeKey: "brazil", from: "2019-01", to: null },
];
