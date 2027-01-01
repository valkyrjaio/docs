/*
 * This file is part of the Valkyrja Site package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { SiteData } from '../scripts/lib/site.ts';
import { entryOf, isProductDocumentation, productOf, selectionOf, switchTarget } from '../site/.vitepress/theme/switch.ts';

const page = { source: '', edit: '' };
const site: SiteData = {
    products: [
        {
            id: 'valkyrja',
            label: 'Valkyrja',
            description: '',
            components: [{ id: 'http', label: 'HTTP', description: 'Routes.' }],
            notes: { '26.x': 'Supported in PHP.' },
            versions: ['27.x', '26.x'],
            matrix: { '26.x': ['php', 'go'], '27.x': ['php'] },
        },
        { id: 'sindri', label: 'Sindri', description: '', components: [], notes: {}, versions: ['27.x'], matrix: { '27.x': ['php'] } },
    ],
    languages: [
        { id: 'php', label: 'PHP' },
        { id: 'go', label: 'Go' },
    ],
    sidebars: {},
    pages: {
        'docs/valkyrja/26.x/php/index.md': page,
        'docs/valkyrja/26.x/php/http/index.md': page,
        'docs/valkyrja/26.x/php/getting-started.md': page,
        'docs/valkyrja/27.x/php/http/index.md': page,
        'docs/sindri/27.x/php/getting-started.md': page,
    },
    redirects: {},
};

describe('isProductDocumentation', () => {
    it('separates the documentation of a product from the overview and every other page', () => {
        assert.equal(isProductDocumentation('docs/valkyrja/26.x/php/index.md'), true);
        assert.equal(isProductDocumentation('docs/index.md'), false);
        assert.equal(isProductDocumentation('index.md'), false);
        assert.equal(isProductDocumentation('docsearch.md'), false);
    });
});

describe('productOf', () => {
    it('finds a product, and gives an unknown id the first product', () => {
        assert.equal(productOf('sindri', site).label, 'Sindri');
        assert.equal(productOf('missing', site).label, 'Valkyrja');
    });
});

describe('selectionOf', () => {
    it('reads the product, the version and the language from the page path', () => {
        assert.deepEqual(selectionOf('docs/valkyrja/26.x/go/index.md', site), { product: 'valkyrja', version: '26.x', language: 'go' });
    });

    it('gives a version landing page no language', () => {
        assert.deepEqual(selectionOf('docs/valkyrja/26.x/index.md', site), { product: 'valkyrja', version: '26.x', language: null });
    });

    it('gives a product landing page the newest version', () => {
        assert.deepEqual(selectionOf('docs/sindri/index.md', site), { product: 'sindri', version: '27.x', language: null });
    });

    it('gives a page outside any product the first product and its newest version', () => {
        assert.deepEqual(selectionOf('docs/index.md', site), { product: 'valkyrja', version: '27.x', language: null });
        assert.deepEqual(selectionOf('docs/missing/26.x/php/index.md', site), { product: 'valkyrja', version: '27.x', language: null });
    });
});

describe('switchTarget', () => {
    it('opens the version landing page when no language is chosen', () => {
        assert.equal(switchTarget('docs/valkyrja/index.md', { product: 'valkyrja', version: '26.x', language: null }, site), '/docs/valkyrja/26.x/');
    });

    it('opens the version landing page when the version does not hold the language', () => {
        assert.equal(switchTarget('docs/valkyrja/26.x/go/index.md', { product: 'valkyrja', version: '27.x', language: 'go' }, site), '/docs/valkyrja/27.x/');
    });

    it('stays on the same page when the target holds it', () => {
        assert.equal(
            switchTarget('docs/valkyrja/26.x/php/http/index.md', { product: 'valkyrja', version: '27.x', language: 'php' }, site),
            '/docs/valkyrja/27.x/php/http/',
        );
    });

    it('opens the language index when the target does not hold the page', () => {
        assert.equal(
            switchTarget('docs/valkyrja/26.x/php/http/index.md', { product: 'valkyrja', version: '26.x', language: 'go' }, site),
            '/docs/valkyrja/26.x/go/',
        );
    });

    it('opens the language index from a page outside any language', () => {
        assert.equal(switchTarget('docs/valkyrja/26.x/index.md', { product: 'valkyrja', version: '26.x', language: 'php' }, site), '/docs/valkyrja/26.x/php/');
    });

    it('opens the newest version of a product that does not hold the current one', () => {
        assert.equal(
            switchTarget('docs/valkyrja/26.x/php/getting-started.md', { product: 'sindri', version: '26.x', language: 'php' }, site),
            '/docs/sindri/27.x/php/getting-started',
        );
    });
});

describe('entryOf', () => {
    it('shows every product, with the languages of its newest version', () => {
        assert.deepEqual(entryOf('docs/index.md', site), {
            title: 'Documentation',
            text: 'Choose a language to start reading.',
            sections: [
                { title: 'Valkyrja', link: '/docs/valkyrja/', text: '', languages: [{ label: 'PHP', link: '/docs/valkyrja/27.x/php/' }] },
                { title: 'Sindri', link: '/docs/sindri/', text: '', languages: [{ label: 'PHP', link: '/docs/sindri/27.x/php/' }] },
            ],
            components: [],
            versions: [],
        });
    });

    it('shows the languages of one version, and marks that version in the list', () => {
        assert.deepEqual(entryOf('docs/valkyrja/26.x/index.md', site), {
            title: 'Valkyrja',
            version: '26.x',
            text: '',
            note: 'Supported in PHP.',
            sections: [
                {
                    title: 'Choose a language',
                    languages: [
                        { label: 'PHP', link: '/docs/valkyrja/26.x/php/' },
                        { label: 'Go', link: '/docs/valkyrja/26.x/go/' },
                    ],
                },
            ],
            components: [{ id: 'http', label: 'HTTP', description: 'Routes.', languages: [{ label: 'PHP', link: '/docs/valkyrja/26.x/php/http/' }] }],
            versions: [
                { label: '27.x', link: '/docs/valkyrja/27.x/', current: false },
                { label: '26.x', link: '/docs/valkyrja/26.x/', current: true },
            ],
        });
    });

    it('shows the newest version on the page of a product', () => {
        assert.equal(entryOf('docs/valkyrja/index.md', site).version, '27.x');
    });

    it('shows a note only for the version that it belongs to', () => {
        assert.equal(entryOf('docs/valkyrja/26.x/index.md', site).note, 'Supported in PHP.');
        assert.equal(entryOf('docs/valkyrja/index.md', site).note, undefined);
    });
});
