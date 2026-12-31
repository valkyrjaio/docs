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
import { productOf, selectionOf, switchTarget } from '../site/.vitepress/theme/switch.ts';

const page = { source: '', edit: '' };
const site: SiteData = {
    products: [
        {
            id: 'valkyrja',
            label: 'Valkyrja',
            description: '',
            versions: ['27.x', '26.x'],
            matrix: { '26.x': ['php', 'go'], '27.x': ['php'] },
        },
        { id: 'sindri', label: 'Sindri', description: '', versions: ['27.x'], matrix: { '27.x': ['php'] } },
    ],
    languages: [
        { id: 'php', label: 'PHP' },
        { id: 'go', label: 'Go' },
    ],
    sidebars: {},
    pages: {
        'valkyrja/26.x/php/index.md': page,
        'valkyrja/26.x/php/http/index.md': page,
        'valkyrja/26.x/php/getting-started.md': page,
        'valkyrja/27.x/php/http/index.md': page,
        'sindri/27.x/php/getting-started.md': page,
    },
    redirects: {},
};

describe('productOf', () => {
    it('finds a product, and gives an unknown id the first product', () => {
        assert.equal(productOf('sindri', site).label, 'Sindri');
        assert.equal(productOf('missing', site).label, 'Valkyrja');
    });
});

describe('selectionOf', () => {
    it('reads the product, the version and the language from the page path', () => {
        assert.deepEqual(selectionOf('valkyrja/26.x/go/index.md', site), { product: 'valkyrja', version: '26.x', language: 'go' });
    });

    it('gives a version landing page no language', () => {
        assert.deepEqual(selectionOf('valkyrja/26.x/index.md', site), { product: 'valkyrja', version: '26.x', language: null });
    });

    it('gives a product landing page the newest version', () => {
        assert.deepEqual(selectionOf('sindri/index.md', site), { product: 'sindri', version: '27.x', language: null });
    });

    it('gives a page outside any product the first product and its newest version', () => {
        assert.deepEqual(selectionOf('index.md', site), { product: 'valkyrja', version: '27.x', language: null });
        assert.deepEqual(selectionOf('missing/26.x/php/index.md', site), { product: 'valkyrja', version: '27.x', language: null });
    });
});

describe('switchTarget', () => {
    it('opens the version landing page when no language is chosen', () => {
        assert.equal(switchTarget('valkyrja/index.md', { product: 'valkyrja', version: '26.x', language: null }, site), '/valkyrja/26.x/');
    });

    it('opens the version landing page when the version does not hold the language', () => {
        assert.equal(switchTarget('valkyrja/26.x/go/index.md', { product: 'valkyrja', version: '27.x', language: 'go' }, site), '/valkyrja/27.x/');
    });

    it('stays on the same page when the target holds it', () => {
        assert.equal(
            switchTarget('valkyrja/26.x/php/http/index.md', { product: 'valkyrja', version: '27.x', language: 'php' }, site),
            '/valkyrja/27.x/php/http/',
        );
    });

    it('opens the language index when the target does not hold the page', () => {
        assert.equal(
            switchTarget('valkyrja/26.x/php/http/index.md', { product: 'valkyrja', version: '26.x', language: 'go' }, site),
            '/valkyrja/26.x/go/',
        );
    });

    it('opens the language index from a page outside any language', () => {
        assert.equal(switchTarget('valkyrja/26.x/index.md', { product: 'valkyrja', version: '26.x', language: 'php' }, site), '/valkyrja/26.x/php/');
    });

    it('opens the newest version of a product that does not hold the current one', () => {
        assert.equal(
            switchTarget('valkyrja/26.x/php/getting-started.md', { product: 'sindri', version: '26.x', language: 'php' }, site),
            '/sindri/27.x/php/getting-started',
        );
    });
});
