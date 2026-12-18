/*
 * This file is part of the Valkyrja Docs package.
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
        { id: 'php', label: 'PHP', repo: 'valkyrja-php', root: 'src/Valkyrja', index: 'README.md' },
        { id: 'go', label: 'Go', repo: 'valkyrja-go', root: '', index: null },
        { id: 'python', label: 'Python', repo: 'valkyrja-python', root: 'src/valkyrja', index: 'README.md' },
    ],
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

        mkdirSync(join(run.siteDir, '24.x'), { recursive: true });
        mkdirSync(join(run.siteDir, 'public'), { recursive: true });

        const data = build(run);

        assert.deepEqual(data.versions, ['27.x', '26.x']);
        assert.equal(data.latest, '27.x');
        assert.deepEqual(data.matrix, { '26.x': ['php', 'go'], '27.x': ['php', 'go'] });
        assert.deepEqual(run.lines, ['PHP 27.x: built', 'PHP 26.x: built', 'Go 27.x: built', 'Go 26.x: built', 'Python 26.x: no documentation pages, skipped']);
        assert.equal(existsSync(join(run.siteDir, '24.x')), false);
        assert.equal(existsSync(join(run.siteDir, 'public')), true);
        assert.equal(existsSync(join(run.siteDir, '25.x')), false);
    });

    it('rewrites the links and reports the broken one', () => {
        const run = options();

        build(run);

        assert.equal(
            read('26.x/php/http/index.md'),
            '# HTTP\n\nSee [start](/26.x/php/getting-started), [gone](https://github.com/valkyrjaio/valkyrja-php/blob/26.x/src/Valkyrja/Missing.md), and [code](https://github.com/valkyrjaio/valkyrja-php/blob/26.x/src/Valkyrja/Http/Request.php).\n',
        );
        assert.equal(read('26.x/php/getting-started.md'), 'No heading here.\n');
        assert.deepEqual(run.warnings, ['::warning file=valkyrja-php/src/Valkyrja/Http/README.md::Broken docs link (26.x): ../Missing.md']);
    });

    it('builds the sidebar from the docs index', () => {
        const data = build(options());

        assert.deepEqual(data.sidebars['/26.x/php/'], [
            { text: 'Overview', items: [{ text: 'Introduction', link: '/26.x/php/' }] },
            {
                text: 'Basics',
                items: [
                    { text: 'Start', link: '/26.x/php/getting-started' },
                    { text: 'HTTP', link: '/26.x/php/http/' },
                ],
            },
        ]);
        assert.equal(data.editLinks['26.x/php/http/index.md'], 'https://github.com/valkyrjaio/valkyrja-php/edit/26.x/src/Valkyrja/Http/README.md');
    });

    it('falls back to the page list when the docs index links to no page', () => {
        const data = build(options());

        assert.deepEqual(data.sidebars['/27.x/php/'], [
            { text: 'Overview', items: [{ text: 'Introduction', link: '/27.x/php/' }] },
            { text: 'Components', items: [{ text: 'HTTP', link: '/27.x/php/http/' }] },
        ]);
        assert.equal(read('27.x/php/index.md'), 'An index with no heading and no links.\n');
    });

    it('writes an index for a port that has no docs index, and skips hidden directories', () => {
        const data = build(options());

        assert.equal(
            read('26.x/go/index.md'),
            '# Go Documentation\n\n## Components\n\n- [`Result<T>`](/26.x/go/result/)\n- [Container](/26.x/go/container/)\n',
        );
        assert.deepEqual(data.sidebars['/26.x/go/']!.find((group) => group.text === 'Components'), {
            text: 'Components',
            items: [
                { text: '`Result&lt;T&gt;`', link: '/26.x/go/result/' },
                { text: 'Container', link: '/26.x/go/container/' },
            ],
        });
        assert.equal(existsSync(join(workspace, 'site', '26.x', 'go', '.github')), false);
        assert.equal(existsSync(join(workspace, 'cache', 'go', '26.x', '.github', 'README.md')), true);
    });

    it('writes the home page, a landing page for each version, and the site data', () => {
        const data = build(options());

        assert.match(read('index.md'), /^---\nlayout: home\n/);
        assert.match(read('index.md'), /    - theme: brand\n      text: PHP\n      link: \/27\.x\/php\/\n/);
        assert.match(read('index.md'), /    - theme: alt\n      text: Go\n      link: \/27\.x\/go\/\n/);
        assert.doesNotMatch(read('index.md'), /Python/);
        assert.equal(read('26.x/index.md'), '# Valkyrja 26.x\n\nChoose a language.\n\n- [PHP](/26.x/php/)\n- [Go](/26.x/go/)\n');
        assert.deepEqual(JSON.parse(read('.vitepress/generated/site.json')), data);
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
