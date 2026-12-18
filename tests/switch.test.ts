/*
 * This file is part of the Valkyrja Docs package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { SiteData } from '../scripts/lib/site.ts';
import { languagesOf, selectionOf, switchTarget } from '../site/.vitepress/theme/switch.ts';

const site: SiteData = {
    versions: ['27.x', '26.x'],
    latest: '27.x',
    languages: [
        { id: 'php', label: 'PHP' },
        { id: 'go', label: 'Go' },
    ],
    matrix: { '26.x': ['php', 'go'], '27.x': ['php'] },
    sidebars: {},
    editLinks: {
        '26.x/php/index.md': '',
        '26.x/php/http/index.md': '',
        '26.x/php/getting-started.md': '',
        '26.x/go/index.md': '',
        '27.x/php/index.md': '',
        '27.x/php/http/index.md': '',
        '27.x/php/getting-started.md': '',
    },
};

describe('selectionOf', () => {
    it('reads the version and the language from the page path', () => {
        assert.deepEqual(selectionOf('26.x/go/index.md', site), { version: '26.x', language: 'go' });
    });

    it('gives a version landing page no language', () => {
        assert.deepEqual(selectionOf('26.x/index.md', site), { version: '26.x', language: null });
    });

    it('gives a page outside any version the newest version and no language', () => {
        assert.deepEqual(selectionOf('index.md', site), { version: '27.x', language: null });
        assert.deepEqual(selectionOf('php/index.md', site), { version: '27.x', language: null });
    });
});

describe('languagesOf', () => {
    it('lists the languages a version holds, in site order', () => {
        assert.deepEqual(languagesOf('26.x', site), site.languages);
        assert.deepEqual(languagesOf('27.x', site), [{ id: 'php', label: 'PHP' }]);
    });
});

describe('switchTarget', () => {
    it('opens the version landing page when no language is chosen', () => {
        assert.equal(switchTarget('index.md', { version: '26.x', language: null }, site), '/26.x/');
    });

    it('opens the version landing page when the version does not hold the language', () => {
        assert.equal(switchTarget('26.x/go/index.md', { version: '27.x', language: 'go' }, site), '/27.x/');
    });

    it('stays on the same page when the target holds it', () => {
        assert.equal(switchTarget('26.x/php/http/index.md', { version: '27.x', language: 'php' }, site), '/27.x/php/http/');
        assert.equal(switchTarget('27.x/php/getting-started.md', { version: '26.x', language: 'php' }, site), '/26.x/php/getting-started');
    });

    it('opens the language index when the target does not hold the page', () => {
        assert.equal(switchTarget('26.x/php/http/index.md', { version: '26.x', language: 'go' }, site), '/26.x/go/');
    });

    it('opens the language index from a page outside any language', () => {
        assert.equal(switchTarget('26.x/index.md', { version: '26.x', language: 'php' }, site), '/26.x/php/');
    });
});
