#!/usr/bin/env python3
"""Insere um artigo novo no topo de src/posts/posts.js, já validado.

Uso: python3 inserir_artigo.py <pasta-do-rascunho> [--dry-run]

A pasta tem:
  meta.json  {"slug": "...", "date": "AAAA-MM-DD",
              "pt": {"title", "excerpt", "seoTitle", "seoDescription"},
              "en": {...}, "fr": {...}}
  pt.html, en.html, fr.html  corpo do artigo (HTML do editor: p, h2, h3, ul, ol, li,
                             blockquote, strong, em, a, code, pre)

Blocos de código: escreva o código CRU dentro de <pre data-language="plain"> ... </pre>;
o script escapa <, > e & sozinho. Não escape à mão.
"""
import html, json, re, sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[4]
POSTS = REPO / "src" / "posts" / "posts.js"
LANGS = ("pt", "en", "fr")
SEO_TITLE_MAX, SEO_DESC_MAX = 43, 160  # specs/003-blog.md (src/lib/postDraft.js)
ANCHOR = "const posts = [\n"
PRE = re.compile(r'(<pre data-language="plain">)(.*?)(</pre>)', re.S)
FORBIDDEN = [r"<script", r"<iframe", r"<style", r"<[^>]*\son\w+\s*=", r"javascript:"]

errors = []
def err(msg): errors.append(msg)

def escape_code(body):
    return PRE.sub(lambda m: m.group(1) + html.escape(m.group(2).strip("\n"), quote=False) + m.group(3), body)

def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    dry = "--dry-run" in sys.argv
    if len(args) != 1:
        sys.exit(__doc__)
    d = Path(args[0])
    meta = json.loads((d / "meta.json").read_text(encoding="utf-8"))
    src = POSTS.read_text(encoding="utf-8")

    slug, date = meta.get("slug", ""), meta.get("date", "")
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", slug): err(f"slug inválido: {slug!r}")
    if f'slug: "{slug}"' in src: err(f"slug já existe em posts.js: {slug}")
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", date): err(f"date inválida: {date!r}")

    existing_slugs = set(re.findall(r'slug: "([^"]+)"', src)) | {slug}
    existing_titles = set(re.findall(r'title: "((?:[^"\\]|\\.)*)"', src))
    bodies = {}
    for l in LANGS:
        m = meta.get(l) or {}
        for k in ("title", "excerpt", "seoTitle", "seoDescription"):
            if not m.get(k, "").strip(): err(f"[{l}] falta {k}")
        # O teste seo.cy.js mede o HTML bruto: ' vira &#x27; e & vira &amp;. Use ’ (tipográfico) no texto.
        for k, mx in (("seoTitle", SEO_TITLE_MAX), ("seoDescription", SEO_DESC_MAX)):
            n = len(html.escape(m.get(k, ""), quote=True))
            if n > mx: err(f"[{l}] {k} com {n} caracteres no HTML (máx. {mx}); troque ' por ’ ou encurte")
        if json.dumps(m.get("title", ""), ensure_ascii=False)[1:-1] in existing_titles: err(f"[{l}] título já usado por outro artigo")
        f = d / f"{l}.html"
        if not f.exists(): err(f"falta {f.name}"); continue
        body = escape_code(f.read_text(encoding="utf-8").replace("\u00a0", " ").replace("&nbsp;", " ")).strip()
        if len(re.sub(r"<[^>]+>", " ", body).split()) < 300: err(f"[{l}] corpo curto demais (< 300 palavras)")
        for pat in FORBIDDEN:
            if re.search(pat, body, re.I): err(f"[{l}] conteúdo proibido: {pat}")
        for tgt in re.findall(r'<a [^>]*target="_blank"[^>]*>', body):
            if "noopener" not in tgt: err(f"[{l}] link target=_blank sem rel=\"noopener noreferrer\": {tgt}")
        for lang_l, s in re.findall(r'href="/(pt|en|fr)/blog/([^"#?]+)"', body):
            if lang_l != l: err(f"[{l}] link interno aponta para outro idioma: /{lang_l}/blog/{s}")
            if s not in existing_slugs: err(f"[{l}] link interno para artigo que não existe: {s}")
        if "{{" in body: err(f"[{l}] sobrou marcador {{{{ }}}} no corpo")
        bodies[l] = body

    if errors:
        print("ERROS:\n- " + "\n- ".join(errors)); sys.exit(1)

    J = lambda s: json.dumps(s, ensure_ascii=False)
    pt = meta["pt"]
    out = ["  {\n", f"    slug: {J(slug)},\n", f"    title: {J(pt['title'])},\n", f"    date: {J(date)},\n",
           f"    excerpt: {J(pt['excerpt'])},\n", f"    seoTitle: {J(pt['seoTitle'])},\n",
           f"    seoDescription: {J(pt['seoDescription'])},\n", f"    contentHtml: {J(bodies['pt'])},\n", "    translations: {\n"]
    for l in ("en", "fr"):
        m = meta[l]
        out += [f"      {l}: {{\n", f"        title: {J(m['title'])},\n", f"        excerpt: {J(m['excerpt'])},\n",
                f"        seoTitle: {J(m['seoTitle'])},\n", f"        seoDescription: {J(m['seoDescription'])},\n",
                f"        contentHtml: {J(bodies[l])},\n", "      },\n"]
    out += ["    },\n", "  },\n"]
    for l in LANGS:
        print(f"{l}: {len(re.sub(r'<[^>]+>', ' ', bodies[l]).split())} palavras, seoTitle {len(html.escape(meta[l]['seoTitle']))}, seoDescription {len(html.escape(meta[l]['seoDescription']))} (medidos no HTML)")
    if dry:
        print("dry-run: nada gravado"); return
    if src.count(ANCHOR) != 1: sys.exit("não achei 'const posts = [' em posts.js")
    POSTS.write_text(src.replace(ANCHOR, ANCHOR + "".join(out), 1), encoding="utf-8")
    print(f"ok: {slug} inserido no topo de src/posts/posts.js")

if __name__ == "__main__":
    main()
