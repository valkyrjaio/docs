# AGENTS.md

**valkyrja `site`** — the Valkyrja website. Its documentation, under `/docs`,
builds from the Markdown in each language port. `README.md` tells how.

This is **not** a framework code repo, so only part of the canonical guide
applies.

## Read first

**Cross-language canonical** —
<https://github.com/valkyrjaio/architecture/blob/26.x/AGENTS.md>

It governs the parts that **do** apply here:

- The `[Root] type:` commit and PR-title format.
- The branch → commit → push → open-PR workflow, with confirmation before each
  write action.
- The current-working-branch policy. This repo uses `26.x`.
- The license header in every TypeScript file.
- 100% line and branch coverage for each file that `npm test` measures.
- Simplified Technical English in every document.
- Trailing newlines, and American English.

## What does NOT apply

- The structure and naming taxonomy, the provider conventions, and the
  binding-key conventions. This repo holds no framework code.
- The per-language CI gates. `ci.yml` runs this repo's own checks.

## Where a fix goes

**Fix a documentation page in the port that holds it, never here.** This repo
holds no documentation page. The next build overwrites a page in `site/docs/`.

Fix any other page in `site/`.

Fix the build here: how the site collects the pages, how it rewrites links,
how it builds the sidebar, and how it looks.

## CI

`ci.yml` runs the trailing newline check, the Markdown check, the copyright
header check, and the site check. The site check runs the tests, collects the
docs, runs the type check, and builds the site. `pr.yml` runs the commit
message check. `deploy.yml` builds and publishes the site.

## Roots

Most relevant here: `[Home]`, `[Page]`, `[Gather]`, `[Sidebar]`, `[Outline]`,
`[Link]`, `[Theme]`, `[Workflow]`, `[GitHub]`, and `[Dependency]`.

**`[Docs]` is a retired root.** The type `docs` carries that meaning. For a change
to the pages that open the documentation, name the part of the site, such as
`[Page]` or `[Sidebar]`.

**`[Site]` is not a root in this repo.** A root is never the repo's own
identity. Name the part of the site instead.
