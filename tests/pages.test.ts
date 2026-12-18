/*
 * This file is part of the Valkyrja Docs package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { isDocPage, kebab, pageFor, resolveRelative, siteFileFor, titleOf, urlFor } from '../scripts/lib/pages.ts';

describe('kebab', () => {
    it('splits camel case and lowercases it', () => {
        assert.equal(kebab('FooBar2Baz'), 'foo-bar2-baz');
    });

    it('turns underscores and spaces into hyphens', () => {
        assert.equal(kebab('GETTING_STARTED'), 'getting-started');
        assert.equal(kebab('two  words'), 'two-words');
    });
});

describe('isDocPage', () => {
    it('keeps a Markdown page', () => {
        assert.equal(isDocPage('Http/README.md', true), true);
        assert.equal(isDocPage('GETTING_STARTED.md', false), true);
    });

    it('drops a file that is not Markdown', () => {
        assert.equal(isDocPage('Http/Request.php', true), false);
    });

    it('drops a file under a hidden or skipped directory', () => {
        assert.equal(isDocPage('.github/README.md', true), false);
        assert.equal(isDocPage('vendor/foo/README.md', true), false);
        assert.equal(isDocPage('tests/README.md', true), false);
    });

    it('drops a repository meta file', () => {
        assert.equal(isDocPage('CHANGELOG.md', true), false);
        assert.equal(isDocPage('Http/AGENTS.md', true), false);
    });

    it('keeps the top-level README only when it is the docs index', () => {
        assert.equal(isDocPage('README.md', true), true);
        assert.equal(isDocPage('README.md', false), false);
    });
});

describe('siteFileFor', () => {
    it('makes a README the index of its directory', () => {
        assert.equal(siteFileFor('README.md'), 'index.md');
        assert.equal(siteFileFor('Type/Ulid/README.md'), 'type/ulid/index.md');
    });

    it('names any other page after its file', () => {
        assert.equal(siteFileFor('GETTING_STARTED.md'), 'getting-started.md');
        assert.equal(siteFileFor('Http/Middleware/STAGES.md'), 'http/middleware/stages.md');
    });
});

describe('urlFor', () => {
    it('maps the root index to the empty path', () => {
        assert.equal(urlFor('index.md'), '');
    });

    it('maps a directory index to its directory', () => {
        assert.equal(urlFor('type/ulid/index.md'), 'type/ulid/');
    });

    it('drops the extension of any other page', () => {
        assert.equal(urlFor('getting-started.md'), 'getting-started');
    });
});

describe('resolveRelative', () => {
    it('resolves a target against the directory of the file', () => {
        assert.equal(resolveRelative('Type/README.md', 'Ulid/README.md'), 'Type/Ulid/README.md');
        assert.equal(resolveRelative('Http/README.md', '../Application/README.md'), 'Application/README.md');
    });

    it('decodes the target first', () => {
        assert.equal(resolveRelative('README.md', 'Two%20Words.md'), 'Two Words.md');
    });

    it('keeps a target that does not decode as it is', () => {
        assert.equal(resolveRelative('README.md', '100%.md'), '100%.md');
        assert.equal(resolveRelative('README.md', 'a%23b.md'), 'a#b.md');
        assert.equal(resolveRelative('Http/README.md', '..%2FREADME.md'), 'Http/..\uE002README.md');
        assert.equal(resolveRelative('README.md', 'a%252Fb.md'), 'a%2Fb.md');
    });

    it('returns null for a target that leaves the docs root', () => {
        assert.equal(resolveRelative('README.md', '../composer.json'), null);
        assert.equal(resolveRelative('Http/README.md', '../..'), null);
    });
});

describe('pageFor', () => {
    const pages = new Map([
        ['Http/README.md', 'http'],
        ['GETTING_STARTED.md', 'start'],
    ]);

    it('finds the page a file names', () => {
        assert.equal(pageFor(pages, 'GETTING_STARTED.md'), 'start');
    });

    it('finds the README.md of the directory a target names', () => {
        assert.equal(pageFor(pages, 'Http'), 'http');
    });

    it('returns undefined when no page matches', () => {
        assert.equal(pageFor(pages, 'Cli'), undefined);
    });
});

describe('titleOf', () => {
    it('returns the first level-one heading', () => {
        assert.equal(titleOf('intro\n# The Title #\n# Second'), 'The Title');
    });

    it('skips a heading inside a code fence', () => {
        assert.equal(titleOf('````md\n```\n# comment\n````\n# Real'), 'Real');
    });

    it('returns null when the page has no level-one heading', () => {
        assert.equal(titleOf('## Only a section'), null);
    });
});
