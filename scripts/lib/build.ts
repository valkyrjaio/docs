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
import { isDocPage, siteFileFor, titleOf, urlFor } from './pages.ts';
import { escapeSidebar, type Page, type SidebarGroup, sidebarFromIndex, sidebarFromPages } from './sidebar.ts';
import type { SiteData } from './site.ts';
import { supportedBranches } from './versions.ts';

export type Language = {
    /** The URL segment, for example `php`. */
    id: string;
    /** The name the site shows, for example `PHP`. */
    label: string;
    /** The repository name inside the owner. */
    repo: string;
    /** The docs root relative to the repository root, or '' for the repository root. */
    root: string;
    /** The docs index relative to the docs root, or null when the port has none. */
    index: string | null;
};

export type Sources = {
    owner: string;
    languages: Language[];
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

function checkout(options: BuildOptions, language: Language, branch: string): string {
    const target = join(options.cacheDir, language.id, branch);
    const sparse = language.root === '' ? '*.md' : `/${language.root}/**/*.md`;

    rmSync(target, { recursive: true, force: true });
    mkdirSync(dirname(target), { recursive: true });
    git(options.git, ['clone', '--quiet', '--depth=1', '--filter=blob:none', '--no-checkout', `--branch=${branch}`, `${options.repoBase}/${language.repo}.git`, target]);
    git(options.git, ['sparse-checkout', 'set', '--no-cone', sparse], target);
    git(options.git, ['checkout', '--quiet', branch], target);

    return join(target, ...language.root.split('/').filter(Boolean));
}

function writePage(file: string, content: string): void {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content.endsWith('\n') ? content : `${content}\n`);
}

function indexPage(title: string, sidebar: SidebarGroup[]): string {
    const sections = sidebar.map((group) => [`## ${group.text}`, '', ...group.items.map((item) => `- [${item.text}](${item.link})`)].join('\n'));

    return [`# ${title}`, '', ...sections.flatMap((section) => [section, ''])].join('\n');
}

function buildLanguage(options: BuildOptions, language: Language, branch: string, data: SiteData): boolean {
    const docsRoot = checkout(options, language, branch);
    const files = listMarkdown(docsRoot).filter((file) => isDocPage(file, language.index !== null));

    if (files.length === 0) {
        return false;
    }

    const base = `/${branch}/${language.id}/`;
    const repoUrl = `https://github.com/${options.sources.owner}/${language.repo}`;
    const urls = new Map(files.map((file) => [file, base + urlFor(siteFileFor(file))]));
    const pages = new Map<string, Page>();

    for (const file of files) {
        const source = posix.join(language.root, file);
        const markdown = readFileSync(join(docsRoot, file), 'utf8');
        const siteFile = posix.join(branch, language.id, siteFileFor(file));
        const fallback = file.replace(/(\/README)?\.md$/, '').split('/').pop() as string;

        pages.set(file, { file, url: urls.get(file) as string, title: titleOf(markdown) ?? fallback });
        writePage(
            join(options.siteDir, siteFile),
            rewriteLinks(markdown, {
                file,
                root: language.root,
                pages: urls,
                repoUrl,
                branch,
                onBroken: (target) => options.warn(`::warning file=${language.repo}/${source}::Broken docs link (${branch}): ${target}`),
            }),
        );
        data.editLinks[siteFile] = `${repoUrl}/edit/${branch}/${source}`;
    }

    const index = language.index === null ? undefined : pages.get(language.index);
    let sidebar = index === undefined ? [] : sidebarFromIndex(readFileSync(join(docsRoot, index.file), 'utf8'), index.file, pages);

    if (sidebar.length === 0) {
        sidebar = sidebarFromPages([...pages.values()]);
    }

    if (index === undefined) {
        writePage(join(options.siteDir, branch, language.id, 'index.md'), indexPage(`${language.label} Documentation`, sidebar));
    }

    data.sidebars[base] = escapeSidebar([{ text: 'Overview', items: [{ text: 'Introduction', link: base }] }, ...sidebar]);

    return true;
}

function homePage(data: SiteData): string {
    const languages = data.languages.filter((language) => data.matrix[data.latest]!.includes(language.id));

    return [
        '---',
        'layout: home',
        'hero:',
        '  name: Valkyrja',
        '  text: Documentation',
        '  tagline: A fast, light, and robust framework for web, console, gRPC, and queue applications.',
        '  image:',
        `    src: ${HERO_IMAGE}`,
        '    alt: Valkyrja',
        '  actions:',
        ...languages.flatMap((language, position) => [
            `    - theme: ${position === 0 ? 'brand' : 'alt'}`,
            `      text: ${language.label}`,
            `      link: /${data.latest}/${language.id}/`,
        ]),
        'features:',
        ...languages.flatMap((language) => [
            `  - title: ${language.label}`,
            `    details: The Valkyrja ${data.latest} documentation for ${language.label}.`,
            `    link: /${data.latest}/${language.id}/`,
        ]),
        '---',
        '',
    ].join('\n');
}

function versionPage(version: string, data: SiteData): string {
    const items = data.languages
        .filter((language) => data.matrix[version]!.includes(language.id))
        .map((language) => `- [${language.label}](/${version}/${language.id}/)`);

    return [`# Valkyrja ${version}`, '', 'Choose a language.', '', ...items, ''].join('\n');
}

/**
 * Check out the docs of every supported version of every port, and write them as site pages.
 *
 * Writes one directory per version into the site directory, the home page, and the site data
 * that the VitePress config reads. Throws when no supported version holds documentation.
 */
export function build(options: BuildOptions): SiteData {
    const data: SiteData = {
        versions: [],
        latest: '',
        languages: options.sources.languages.map(({ id, label }) => ({ id, label })),
        matrix: {},
        sidebars: {},
        editLinks: {},
    };

    mkdirSync(options.siteDir, { recursive: true });

    for (const entry of readdirSync(options.siteDir)) {
        if (/^\d+\.x$/.test(entry)) {
            rmSync(join(options.siteDir, entry), { recursive: true, force: true });
        }
    }

    for (const language of options.sources.languages) {
        const heads = git(options.git, ['ls-remote', '--heads', `${options.repoBase}/${language.repo}.git`]);

        for (const branch of supportedBranches(heads, options.pattern)) {
            if (buildLanguage(options, language, branch, data)) {
                (data.matrix[branch] ??= []).push(language.id);
                options.log(`${language.label} ${branch}: built`);
            } else {
                options.log(`${language.label} ${branch}: no documentation pages, skipped`);
            }
        }
    }

    data.versions = Object.keys(data.matrix).sort((left, right) => parseInt(right) - parseInt(left));

    if (data.versions.length === 0) {
        throw new Error(`No supported version branch holds documentation (SUPPORTED_VERSIONS='${options.pattern}')`);
    }

    data.latest = data.versions[0]!;

    for (const version of data.versions) {
        writePage(join(options.siteDir, version, 'index.md'), versionPage(version, data));
    }

    writePage(join(options.siteDir, 'index.md'), homePage(data));
    writePage(join(options.siteDir, '.vitepress', 'generated', 'site.json'), JSON.stringify(data, null, 4));

    return data;
}
