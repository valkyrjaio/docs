/*
 * This file is part of the Valkyrja Site package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, before, describe, it } from 'node:test';

import { build, type BuildOptions, environmentOptions, type Sources } from '../scripts/lib/build.ts';

const sources: Sources = {
    owner: 'valkyrjaio',
    languages: [
        { id: 'php', label: 'PHP' },
        { id: 'go', label: 'Go' },
        { id: 'python', label: 'Python' },
    ],
    products: [
        {
            id: 'valkyrja',
            label: 'Valkyrja',
            description: 'The framework: "fast".',
            components: [{ id: 'http', label: 'HTTP', description: 'Routes.' }],
            notes: { '26.x': 'Supported in PHP.' },
            sources: [
                { language: 'php', repo: 'valkyrja-php', root: 'src/Valkyrja', index: 'README.md' },
                { language: 'go', repo: 'valkyrja-go', root: '', index: null },
                { language: 'python', repo: 'valkyrja-python', root: 'src/valkyrja', index: 'README.md' },
            ],
        },
        {
            id: 'orm',
            label: 'Orm',
            description: 'The Orm.',
            components: [],
            notes: {},
            sources: [{ language: 'php', since: 27, repo: 'valkyrja-php', root: 'src/Orm', index: 'README.md' }],
        },
        {
            id: 'planned',
            label: 'Planned',
            description: 'Holds nothing yet.',
            components: [],
            notes: {},
            sources: [{ language: 'php', since: 28, repo: 'valkyrja-php', root: 'src/Planned', index: null }],
        },
    ],
    redirects: { 'docs/26.x': 'docs/valkyrja/26.x' },
};

let workspace: string;

// The fixtures read no host git config, so a signing key or a hook on the host cannot break a
// fixture commit, and a failed command shows git's own error.
function git(cwd: string, ...args: string[]): void {
    execFileSync('git', ['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.com', ...args], {
        cwd,
        stdio: ['ignore', 'ignore', 'pipe'],
        env: { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' },
    });
}

/**
 * Create a repository that holds one branch for each key, each with the given files.
 */
function repository(name: string, branches: Record<string, Record<string, string>>): void {
    const work = join(workspace, 'work', name);

    mkdirSync(work, { recursive: true });
    git(work, 'init', '--quiet', '--initial-branch=master');
    writeFileSync(join(work, 'LICENSE.md'), 'MIT\n');
    git(work, 'add', '.');
    git(work, 'commit', '--quiet', '--message=Initial.');

    for (const [branch, files] of Object.entries(branches)) {
        git(work, 'checkout', '--quiet', '-B', branch, 'master');

        for (const [file, content] of Object.entries(files)) {
            mkdirSync(dirname(join(work, file)), { recursive: true });
            writeFileSync(join(work, file), content);
        }

        git(work, 'add', '.');
        git(work, 'commit', '--quiet', `--message=${branch}.`);
    }

    git(workspace, 'clone', '--quiet', '--bare', work, join(workspace, 'remote', `${name}.git`));
    git(join(workspace, 'remote', `${name}.git`), 'config', 'uploadpack.allowFilter', 'true');
}

function options(overrides: Partial<BuildOptions> = {}): BuildOptions & { lines: string[]; warnings: string[] } {
    const lines: string[] = [];
    const warnings: string[] = [];

    return {
        sources,
        pattern: '2[6-9]',
        repoBase: `file://${join(workspace, 'remote')}`,
        git: environmentOptions(process.env, 'valkyrjaio').git,
        siteDir: join(workspace, 'site'),
        cacheDir: join(workspace, 'cache'),
        log: (line) => lines.push(line),
        warn: (line) => warnings.push(line),
        lines,
        warnings,
        ...overrides,
    };
}

function read(file: string): string {
    return readFileSync(join(workspace, 'site', file), 'utf8');
}

before(() => {
    workspace = mkdtempSync(join(tmpdir(), 'valkyrja-docs-'));

    repository('valkyrja-php', {
        '25.x': { 'src/Valkyrja/README.md': '# Old\n' },
        '26.x': {
            'CHANGELOG.md': '# Changes\n',
            'src/Valkyrja/README.md': '# Documentation\n\n## Basics\n\n- [Start](GETTING_STARTED.md)\n- [HTTP](Http/README.md)\n',
            'src/Valkyrja/GETTING_STARTED.md': 'No heading here.',
            'src/Valkyrja/Http/README.md': '# HTTP\n\nSee [start](../GETTING_STARTED.md), [gone](../Missing.md), and [code](Request.php).\n',
        },
        '27.x': {
            'src/Valkyrja/README.md': 'An index with no heading and no links.\n',
            'src/Valkyrja/Http/README.md': '# HTTP\n',
            'src/Orm/README.md': '# Orm\n',
        },
    });
    repository('valkyrja-go', {
        '26.x': {
            'README.md': '# Valkyrja for Go\n',
            'container/README.md': '# Container\n',
            'result/README.md': '# `Result<T>`\n',
            '.github/README.md': '# Hidden\n',
        },
        '27.x': { 'container/README.md': '# Container\n' },
    });
    repository('valkyrja-python', {
        '26.x': { 'README.md': '# Valkyrja for Python\n', 'src/valkyrja/module.py': '' },
    });
});

after(() => {
    rmSync(workspace, { recursive: true, force: true });
});

describe('build', () => {
    it('builds every supported version of every port that holds docs', () => {
        const run = options();

        mkdirSync(join(run.siteDir, 'docs', '24.x'), { recursive: true });
        writeFileSync(join(run.siteDir, 'index.md'), '# Written by hand\n');

        const data = build(run);

        assert.deepEqual(
            data.products.map(({ id, versions, matrix }) => ({ id, versions, matrix })),
            [
                { id: 'valkyrja', versions: ['27.x', '26.x'], matrix: { '26.x': ['php', 'go'], '27.x': ['php', 'go'] } },
                { id: 'orm', versions: ['27.x'], matrix: { '27.x': ['php'] } },
            ],
        );
        assert.deepEqual(data.redirects, sources.redirects);
        assert.deepEqual(run.lines, [
            'Valkyrja PHP 27.x: built',
            'Valkyrja PHP 26.x: built',
            'Valkyrja Go 27.x: built',
            'Valkyrja Go 26.x: built',
            'Valkyrja Python 26.x: no documentation pages, skipped',
            'Orm PHP 27.x: built',
        ]);
        assert.equal(existsSync(join(run.siteDir, 'docs', '24.x')), false);
        assert.equal(read('index.md'), '# Written by hand\n');
        assert.equal(existsSync(join(run.siteDir, 'docs', 'valkyrja', '25.x')), false);
    });

    it('rewrites the links and reports the broken one', () => {
        const run = options();

        build(run);

        assert.equal(
            read('docs/valkyrja/26.x/php/http/index.md'),
            '# HTTP\n\nSee [start](/docs/valkyrja/26.x/php/getting-started), [gone](https://github.com/valkyrjaio/valkyrja-php/blob/26.x/src/Valkyrja/Missing.md), and [code](https://github.com/valkyrjaio/valkyrja-php/blob/26.x/src/Valkyrja/Http/Request.php).\n',
        );
        assert.equal(read('docs/valkyrja/26.x/php/getting-started.md'), 'No heading here.\n');
        assert.deepEqual(run.warnings, ['::warning file=valkyrja-php/src/Valkyrja/Http/README.md::Broken docs link (26.x): ../Missing.md']);
    });

    it('builds the sidebar from the docs index', () => {
        const data = build(options());

        assert.deepEqual(data.sidebars['/docs/valkyrja/26.x/php/'], [
            { text: 'Overview', items: [{ text: 'Introduction', link: '/docs/valkyrja/26.x/php/' }] },
            {
                text: 'Basics',
                items: [
                    { text: 'Start', link: '/docs/valkyrja/26.x/php/getting-started' },
                    { text: 'HTTP', link: '/docs/valkyrja/26.x/php/http/' },
                ],
            },
        ]);
        assert.deepEqual(data.pages['docs/valkyrja/26.x/php/http/index.md'], {
            source: 'https://github.com/valkyrjaio/valkyrja-php/blob/26.x/src/Valkyrja/Http/README.md',
            edit: 'https://github.com/valkyrjaio/valkyrja-php/edit/26.x/src/Valkyrja/Http/README.md',
        });
    });

    it('falls back to the page list when the docs index links to no page', () => {
        const data = build(options());

        assert.deepEqual(data.sidebars['/docs/valkyrja/27.x/php/'], [
            { text: 'Overview', items: [{ text: 'Introduction', link: '/docs/valkyrja/27.x/php/' }] },
            { text: 'Components', items: [{ text: 'HTTP', link: '/docs/valkyrja/27.x/php/http/' }] },
        ]);
        assert.equal(read('docs/valkyrja/27.x/php/index.md'), 'An index with no heading and no links.\n');
    });

    it('writes an index for a port that has no docs index, and skips hidden directories', () => {
        const data = build(options());

        assert.equal(
            read('docs/valkyrja/26.x/go/index.md'),
            '# Go Documentation\n\n## Components\n\n- [`Result<T>`](/docs/valkyrja/26.x/go/result/)\n- [Container](/docs/valkyrja/26.x/go/container/)\n',
        );
        assert.deepEqual(data.sidebars['/docs/valkyrja/26.x/go/']!.find((group) => group.text === 'Components'), {
            text: 'Components',
            items: [
                { text: '`Result&lt;T&gt;`', link: '/docs/valkyrja/26.x/go/result/' },
                { text: 'Container', link: '/docs/valkyrja/26.x/go/container/' },
            ],
        });
        assert.equal(existsSync(join(workspace, 'site', 'docs', 'valkyrja', '26.x', 'go', '.github')), false);
        assert.equal(existsSync(join(workspace, 'cache', 'valkyrja', 'go', '26.x', '.github', 'README.md')), true);
    });

    it('writes the home page, a landing page for each version, and the site data', () => {
        const data = build(options());

        assert.equal(read('docs/index.md'), '---\ntitle: "Documentation"\nlayout: DocumentationPage\nsearch: false\n---\n');
        assert.equal(
            read('docs/valkyrja/26.x/index.md'),
            '---\ntitle: "Valkyrja 26.x documentation"\nlayout: DocumentationPage\nsearch: false\n---\n',
        );
        assert.deepEqual(JSON.parse(read('.vitepress/generated/site.json')), data);
    });

    it('writes a landing page for each product that holds documentation', () => {
        build(options());

        assert.equal(read('docs/valkyrja/index.md'), '---\ntitle: "Valkyrja documentation"\nlayout: DocumentationPage\nsearch: false\n---\n');
        assert.equal(read('docs/orm/index.md'), '---\ntitle: "Orm documentation"\nlayout: DocumentationPage\nsearch: false\n---\n');
        assert.equal(existsSync(join(workspace, 'site', 'docs', 'planned')), false);
    });

    it('takes each version from the newest source that holds it', () => {
        const moved: Sources = {
            ...sources,
            products: [
                {
                    ...sources.products[0]!,
                    sources: [
                        { language: 'php', repo: 'valkyrja-php', root: 'src/Valkyrja', index: 'README.md' },
                        { language: 'php', since: 27, repo: 'valkyrja-php', root: 'src/Orm', index: 'README.md' },
                    ],
                },
            ],
        };
        const data = build(options({ sources: moved }));

        assert.deepEqual(data.products[0]!.matrix, { '26.x': ['php'], '27.x': ['php'] });
        assert.match(data.pages['docs/valkyrja/26.x/php/index.md']!.source, /src\/Valkyrja\/README\.md$/);
        assert.match(data.pages['docs/valkyrja/27.x/php/index.md']!.source, /src\/Orm\/README\.md$/);
    });

    it('warns about a component that no version documents', () => {
        const product = { ...sources.products[0]!, components: [...sources.products[0]!.components, { id: 'htpt', label: 'HTTP', description: 'Routes.' }] };
        const run = options({ sources: { ...sources, products: [product] } });

        build(run);

        assert.deepEqual(
            run.warnings.filter((line) => line.includes('sources.json')),
            ['::warning file=sources.json::No version of Valkyrja documents the component: htpt'],
        );
    });

    it('throws when a source names an unknown language', () => {
        const [product] = sources.products;
        const wrong: Sources = { ...sources, products: [{ ...product!, sources: [{ ...product!.sources[0]!, language: 'phq' }] }] };

        assert.throws(() => build(options({ sources: wrong })), /Valkyrja names an unknown language: phq/);
    });

    it('throws when no supported version holds documentation', () => {
        assert.throws(() => build(options({ pattern: '3[0-9]' })), /No supported version branch holds documentation \(SUPPORTED_VERSIONS='3\[0-9\]'\)/);
    });
});

describe('environmentOptions', () => {
    it('reads the version pattern, the repository base, and git from the environment', () => {
        assert.deepEqual(
            environmentOptions({ SUPPORTED_VERSIONS: '2[6-9]', DOCS_REPO_BASE: '/tmp/repos', DOCS_GIT: '/opt/git' }, 'valkyrjaio'),
            { pattern: '2[6-9]', repoBase: '/tmp/repos', git: '/opt/git' },
        );
    });

    it('reads an empty DOCS_GIT as unset, and rejects a relative one', () => {
        assert.equal(environmentOptions({ DOCS_GIT: '' }, 'valkyrjaio').git, '/usr/bin/git');
        assert.throws(() => environmentOptions({ DOCS_GIT: 'git' }, 'valkyrjaio'), /DOCS_GIT must be an absolute path/);
    });

    it('uses an empty pattern, the GitHub organization, and /usr/bin/git when the environment sets none', () => {
        assert.deepEqual(environmentOptions({}, 'valkyrjaio'), {
            pattern: '',
            repoBase: 'https://github.com/valkyrjaio',
            git: '/usr/bin/git',
        });
    });
});
