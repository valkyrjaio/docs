/*
 * This file is part of the Valkyrja Docs package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, posix, relative, sep } from 'node:path';

import { rewriteLinks } from './links.ts';
import { isDocPage, siteFileFor, titleOf } from './pages.ts';
import { escapeSidebar, type Page, type SidebarGroup, sidebarFromIndex, sidebarFromPages } from './sidebar.ts';
import { languagesOf, type ProductData, type SiteData, urlFor } from './site.ts';
import { supportedBranches } from './versions.ts';

export type Source = {
    /** The id of the language. */
    language: string;
    /** The first major version this source holds. The newest source that holds a version is the one used. */
    since?: number;
    /** The repository name inside the owner. */
    repo: string;
    /** The docs root relative to the repository root, or '' for the repository root. */
    root: string;
    /** The docs index relative to the docs root, or null when the port has none. */
    index: string | null;
};

export type Product = {
    /** The URL segment, for example `valkyrja`. */
    id: string;
    /** The name the site shows, for example `Valkyrja`. */
    label: string;
    /** One sentence for the home page. */
    description: string;
    sources: Source[];
};

export type Sources = {
    owner: string;
    languages: { id: string; label: string }[];
    products: Product[];
    /** The directory each old directory became, keyed by the old one. */
    redirects: Record<string, string>;
};

export type BuildOptions = {
    sources: Sources;
    /** The SUPPORTED_VERSIONS regular expression. */
    pattern: string;
    /** The URL or path that holds every repository, without a trailing slash. */
    repoBase: string;
    /** The absolute path of the git executable. */
    git: string;
    /** The VitePress source directory. */
    siteDir: string;
    /** The directory that holds the checkouts. */
    cacheDir: string;
    /** Receives a progress line. */
    log: (line: string) => void;
    /** Receives a broken link warning. */
    warn: (line: string) => void;
};

/**
 * Read the version pattern, the repository base, and the git executable from the environment.
 *
 * `DOCS_REPO_BASE` replaces the GitHub organization URL, so a test can point the build at local repositories.
 * `DOCS_GIT` replaces `/usr/bin/git` on a machine that keeps git elsewhere.
 */
export function environmentOptions(
    env: Record<string, string | undefined>,
    owner: string,
): Pick<BuildOptions, 'pattern' | 'repoBase' | 'git'> {
    // An empty value counts as unset, because `$(command -v git)` is empty where git is missing.
    const git = env.DOCS_GIT || '/usr/bin/git';

    if (!posix.isAbsolute(git)) {
        throw new Error(`DOCS_GIT must be an absolute path, so PATH cannot choose git (DOCS_GIT='${git}')`);
    }

    return {
        pattern: env.SUPPORTED_VERSIONS ?? '',
        repoBase: env.DOCS_REPO_BASE ?? `https://github.com/${owner}`,
        git,
    };
}

const HERO_IMAGE = 'https://raw.githubusercontent.com/valkyrjaio/art/26.x/full-logo/orange/default.png';

// Git runs from an absolute path, so a directory on PATH cannot replace it.
function git(executable: string, args: string[], cwd?: string): string {
    return execFileSync(executable, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}

function listMarkdown(directory: string): string[] {
    // The sparse checkout creates no directory for a docs root that holds no Markdown.
    if (!existsSync(directory)) {
        return [];
    }

    return readdirSync(directory, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
        .map((entry) => relative(directory, join(entry.parentPath, entry.name)).split(sep).join('/'));
}

function checkout(options: BuildOptions, product: Product, source: Source, branch: string): string {
    const target = join(options.cacheDir, product.id, source.language, branch);
    const sparse = source.root === '' ? '*.md' : `/${source.root}/**/*.md`;

    rmSync(target, { recursive: true, force: true });
    mkdirSync(dirname(target), { recursive: true });
    git(options.git, ['clone', '--quiet', '--depth=1', '--filter=blob:none', '--no-checkout', `--branch=${branch}`, `${options.repoBase}/${source.repo}.git`, target]);
    git(options.git, ['sparse-checkout', 'set', '--no-cone', sparse], target);
    git(options.git, ['checkout', '--quiet', branch], target);

    return join(target, ...source.root.split('/').filter(Boolean));
}

function writePage(file: string, content: string): void {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content.endsWith('\n') ? content : `${content}\n`);
}

function indexPage(title: string, sidebar: SidebarGroup[]): string {
    const sections = sidebar.map((group) => [`## ${group.text}`, '', ...group.items.map((item) => `- [${item.text}](${item.link})`)].join('\n'));

    return [`# ${title}`, '', ...sections.flatMap((section) => [section, ''])].join('\n');
}

/**
 * Return the source that holds one version of a language: the one with the newest `since` the version reaches.
 */
function sourceFor(product: Product, language: string, branch: string): Source | undefined {
    const since = (source: Source): number => source.since ?? 0;

    return product.sources
        .filter((source) => source.language === language && since(source) <= parseInt(branch))
        .sort((left, right) => since(right) - since(left))[0];
}

function buildSource(options: BuildOptions, product: Product, source: Source, label: string, branch: string, data: SiteData): boolean {
    const docsRoot = checkout(options, product, source, branch);
    const files = listMarkdown(docsRoot).filter((file) => isDocPage(file, source.index !== null));

    if (files.length === 0) {
        return false;
    }

    const directory = posix.join(product.id, branch, source.language);
    const base = `/${directory}/`;
    const repoUrl = `https://github.com/${options.sources.owner}/${source.repo}`;
    const urls = new Map(files.map((file) => [file, base + urlFor(siteFileFor(file))]));
    const pages = new Map<string, Page>();

    for (const file of files) {
        const path = posix.join(source.root, file);
        const markdown = readFileSync(join(docsRoot, file), 'utf8');
        const siteFile = posix.join(directory, siteFileFor(file));
        const fallback = file.replace(/(\/README)?\.md$/, '').split('/').pop() as string;

        pages.set(file, { file, url: urls.get(file) as string, title: titleOf(markdown) ?? fallback });
        writePage(
            join(options.siteDir, siteFile),
            rewriteLinks(markdown, {
                file,
                root: source.root,
                pages: urls,
                repoUrl,
                branch,
                onBroken: (target) => options.warn(`::warning file=${source.repo}/${path}::Broken docs link (${branch}): ${target}`),
            }),
        );
        data.pages[siteFile] = { source: `${repoUrl}/blob/${branch}/${path}`, edit: `${repoUrl}/edit/${branch}/${path}` };
    }

    const index = source.index === null ? undefined : pages.get(source.index);
    let sidebar = index === undefined ? [] : sidebarFromIndex(readFileSync(join(docsRoot, index.file), 'utf8'), index.file, pages);

    if (sidebar.length === 0) {
        sidebar = sidebarFromPages([...pages.values()]);
    }

    if (index === undefined) {
        writePage(join(options.siteDir, directory, 'index.md'), indexPage(`${label} Documentation`, sidebar));
    }

    data.sidebars[base] = escapeSidebar([{ text: 'Overview', items: [{ text: 'Introduction', link: base }] }, ...sidebar]);

    return true;
}

function buildProduct(options: BuildOptions, product: Product, data: SiteData): ProductData {
    const matrix: Record<string, string[]> = {};

    for (const source of product.sources) {
        const language = data.languages.find(({ id }) => id === source.language);

        if (language === undefined) {
            throw new Error(`${product.label} names an unknown language: ${source.language}`);
        }

        const heads = git(options.git, ['ls-remote', '--heads', `${options.repoBase}/${source.repo}.git`]);
        const branches = supportedBranches(heads, options.pattern).filter(
            (branch) => sourceFor(product, source.language, branch) === source,
        );

        for (const branch of branches) {
            if (buildSource(options, product, source, language.label, branch, data)) {
                (matrix[branch] ??= []).push(language.id);
                options.log(`${product.label} ${language.label} ${branch}: built`);
            } else {
                options.log(`${product.label} ${language.label} ${branch}: no documentation pages, skipped`);
            }
        }
    }

    return {
        id: product.id,
        label: product.label,
        description: product.description,
        versions: Object.keys(matrix).sort((left, right) => parseInt(right) - parseInt(left)),
        matrix,
    };
}

/** The home page picks a product. Its buttons open the first product, the framework itself. */
function homePage(data: SiteData): string {
    const main = data.products[0]!;
    const latest = main.versions[0]!;

    return [
        '---',
        'layout: home',
        'hero:',
        '  name: Valkyrja',
        '  text: Documentation',
        `  tagline: ${JSON.stringify(main.description)}`,
        '  image:',
        `    src: ${HERO_IMAGE}`,
        '    alt: Valkyrja',
        '  actions:',
        ...languagesOf(main, latest, data).flatMap((language, position) => [
            `    - theme: ${position === 0 ? 'brand' : 'alt'}`,
            `      text: ${language.label}`,
            `      link: /${main.id}/${latest}/${language.id}/`,
        ]),
        'features:',
        ...data.products.flatMap((product) => [
            `  - title: ${JSON.stringify(product.label)}`,
            `    details: ${JSON.stringify(product.description)}`,
            `    link: /${product.id}/`,
            '    linkText: Choose a version',
        ]),
        '---',
        '',
    ].join('\n');
}

function languageList(product: ProductData, version: string, data: SiteData): string[] {
    return languagesOf(product, version, data).map((language) => `- [${language.label}](/${product.id}/${version}/${language.id}/)`);
}

function productPage(product: ProductData, data: SiteData): string {
    const versions = product.versions.flatMap((version) => [`## ${version}`, '', ...languageList(product, version, data), '']);

    return [`# ${product.label}`, '', product.description, '', ...versions].join('\n');
}

function versionPage(product: ProductData, version: string, data: SiteData): string {
    return [`# ${product.label} ${version}`, '', 'Choose a language.', '', ...languageList(product, version, data), ''].join('\n');
}

/**
 * Check out the docs of every supported version of every product, and write them as site pages.
 *
 * Writes one directory per product into the site directory, the home page, and the site data
 * that the VitePress config reads. A product that holds no documentation is left out. Throws
 * when no product holds any.
 */
export function build(options: BuildOptions): SiteData {
    const data: SiteData = {
        products: [],
        languages: options.sources.languages,
        sidebars: {},
        pages: {},
        redirects: options.sources.redirects,
    };

    mkdirSync(options.siteDir, { recursive: true });

    // Every other entry is a page from an earlier build, which would stay on the site.
    for (const entry of readdirSync(options.siteDir)) {
        if (entry !== '.vitepress' && entry !== 'public') {
            rmSync(join(options.siteDir, entry), { recursive: true, force: true });
        }
    }

    data.products = options.sources.products
        .map((product) => buildProduct(options, product, data))
        .filter((product) => product.versions.length > 0);

    if (data.products.length === 0) {
        throw new Error(`No supported version branch holds documentation (SUPPORTED_VERSIONS='${options.pattern}')`);
    }

    for (const product of data.products) {
        writePage(join(options.siteDir, product.id, 'index.md'), productPage(product, data));

        for (const version of product.versions) {
            writePage(join(options.siteDir, product.id, version, 'index.md'), versionPage(product, version, data));
        }
    }

    writePage(join(options.siteDir, 'index.md'), homePage(data));
    writePage(join(options.siteDir, '.vitepress', 'generated', 'site.json'), JSON.stringify(data, null, 4));

    return data;
}
