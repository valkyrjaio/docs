<p align="center"><a href="https://valkyrja.io" target="_blank">
    <img src="https://raw.githubusercontent.com/valkyrjaio/art/refs/heads/26.x/long-banner/orange/default.png" width="100%">
</a></p>

# Valkyrja Site

The [Valkyrja][valkyrja url] website, with the documentation of each Valkyrja
product at <https://valkyrja.io/docs>.

A page written by hand goes in `site/`, for example `site/index.md`. The build
owns `site/docs/`, and git ignores that directory. The renderer sanitizes the
HTML of every page and shows Vue syntax as text, so a page written by hand
holds only Markdown and the HTML on the allowlist in
`site/.vitepress/theme/html.ts`.

A page that introduces a product uses the `LandingPage` layout, as
`site/valkyrja.md` does. The home page, `site/index.md`, uses the `HomePage`
layout. Write the words of such a page in its frontmatter, and its code
examples in its Markdown. The layout in `site/.vitepress/theme/` lists the fields, and
`blocks.ts` beside it lists the fields that the layouts share. Every field is
required except the `note` of the hero, the `text` of a section, and the `primary`
of an action.

This repository holds no documentation. Each product keeps the documentation of
each language port as Markdown beside its code. This repository collects that
Markdown from every supported version of every port, and builds the site with
[VitePress][vitepress url].

## How the site is built

1. `scripts/gather.ts` reads `sources.json`, which lists each product, and the
   repository and docs root of each of its ports.
2. For each port, the script lists the `??.x` branches. It keeps each branch
   whose major version matches the `SUPPORTED_VERSIONS` variable, the same
   pattern that the release sweep uses.
3. The script checks out only the Markdown files of each branch, and writes
   each page to `site/docs/<product>/<version>/<language>/`.
4. VitePress builds `site/` into static HTML, and the `Deploy` workflow
   publishes it to GitHub Pages. The custom domain comes from the repository's
   Pages settings, not from a file in this repository.

The `Deploy` workflow runs every day, on each push to `26.x`, and on a
`docs-updated` repository dispatch. A change to the documentation in a port
therefore reaches the site within one day.

A push that a merged pull request made reports its deploy on that pull request.
One comment links the run, and the run edits that comment with the result. A
newer run replaces a deploy that still waits for the one before it, so the
replaced deploy posts no comment.

## How a port's documentation becomes a page

| In the port                         | On the site                                            |
| ----------------------------------- | ------------------------------------------------------ |
| `<root>/README.md` (the docs index) | `/docs/<product>/<version>/<language>/`                |
| `<root>/GETTING_STARTED.md`         | `/docs/<product>/<version>/<language>/getting-started` |
| `<root>/Http/README.md`             | `/docs/<product>/<version>/<language>/http/`           |
| `<root>/Type/Ulid/README.md`        | `/docs/<product>/<version>/<language>/type/ulid/`      |

- **The docs index sets the sidebar.** Each heading in the index starts a
  sidebar group. Each list item that links to a docs page, or to a directory
  that holds a `README.md`, becomes an entry in that group. A port with no docs index gets a sidebar of its guides and its
  components, in order of title.
- **Links between docs pages keep working.** A relative link to another docs
  page becomes a link to that page on the site. A relative link to any other
  file becomes a link to the file on GitHub, at the same branch.
- **HTML in a page is sanitized.** Tags and attributes on the allowlist in
  `site/.vitepress/theme/html.ts` stay, and every other tag shows as text. A
  comment, an event handler, and a relative URL are dropped. A link may still
  point at an anchor on the same page. A centered diagram renders as it does on
  GitHub. Write emphasis and links in
  Markdown, because inline HTML that wraps text loses its wrapping.
- **A broken link is reported.** A link to a Markdown file or a directory that
  has no docs page shows as a warning in the workflow log.
- **The site skips files that are not documentation.** These are
  `CHANGELOG.md`, `LICENSE.md`, `AGENTS.md`, and the other repository files,
  and every file under a hidden, `vendor`, or `tests` directory.

## Add a language

Add the language to `languages` in `sources.json`:

```json
{ "id": "kotlin", "label": "Kotlin" }
```

Then add a source to each product that has a port in that language:

```json
{
    "language": "kotlin",
    "repo": "valkyrja-kotlin",
    "root": "src/main/kotlin/io/valkyrja",
    "index": "README.md"
}
```

Set `index` to `null` when the port has no docs index. Set `root` to `""` when
the docs start at the repository root.

## Add a product

Add the product to `products` in `sources.json`:

```json
{
    "id": "sindri",
    "label": "Sindri",
    "description": "The build tool that generates the cache.",
    "components": [],
    "notes": {},
    "sources": [
        {
            "language": "php",
            "repo": "sindri-php",
            "root": "",
            "index": "README.md"
        }
    ]
}
```

The product menu lists a product only when one of its supported versions holds
documentation. The home page of the documentation lists each of those products
with its description, and a card for each language of its newest version.

`components` lists the parts of the product that its page links to, in that
order. Set `id` to the directory of the component in the address, for example
`http` or `type/model`. The page links each component in every language that documents it, and it
leaves out a component that no language documents. The gather command warns about
a component that no version documents:

```json
{ "id": "http", "label": "HTTP", "description": "Routes, requests, and responses." }
```

`notes` holds what a reader must know about one version, keyed by version. The
page of that version shows the note, and so does the page of the product while
that version is the newest:

```json
{ "26.x": "Version 26 is supported in PHP." }
```

## Move the documentation of a port

Add a second source for the same language, and set `since` to the first major
version in the new place. The versions below it keep the first source:

```json
[
    { "language": "php", "repo": "valkyrja-php", "root": "src/Valkyrja", "index": "README.md" },
    { "language": "php", "since": 27, "repo": "valkyrja-php", "root": "src/New", "index": "README.md" }
]
```

## Keep an old address working

Add the old directory and the new one to `redirects` in `sources.json`:

```json
{ "docs/orm/26.x": "docs/valkyrja/26.x" }
```

The build then writes a page at the old address of every page in the new
directory, and that page sends the reader to the new address.
`npm run dev` does not serve these pages.

## Run the site locally

```bash
npm ci
SUPPORTED_VERSIONS='2[6-9]' npm run gather
npm run dev
```

The build runs git from `/usr/bin/git`, so a directory on `PATH` cannot replace
it. Set `DOCS_GIT` to the absolute path of git when git is in another place:

```bash
DOCS_GIT="$(command -v git)" SUPPORTED_VERSIONS='2[6-9]' npm run gather
```

## Checks

```bash
npm test
SUPPORTED_VERSIONS='2[6-9]' npm run gather
npm run typecheck
npm run build
```

Run `gather` before `typecheck` and `build`. The theme imports
`site/.vitepress/generated/site.json`, and `gather` writes that file.

`npm test` fails when line, branch, or function coverage of `scripts/lib/`,
`site/.vitepress/theme/switch.ts`, `site/.vitepress/theme/html.ts`, or
`site/.vitepress/theme/outline.ts` is below 100%. The coverage gate does not
measure the other files:

- `scripts/gather.ts` only reads the environment and calls `build()`, which the
  gate measures.
- `site/.vitepress/config.ts` and the rest of `site/.vitepress/theme/` only
  pass the measured code to VitePress and Vue. For example, `index.ts` finds
  the outline in the page and passes it, with the page's size, to
  `highlightDefault` in `outline.ts`.
  No test checks that they do, so keep every rule out of them. Put new theme
  logic in a file that the gate measures, and add that file to the `test`
  script in `package.json`.

[valkyrja url]: https://valkyrja.io
[vitepress url]: https://vitepress.dev
