/*
 * This file is part of the Valkyrja Site package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { componentLinks, languageLinks, languagesOf, type SiteData, setEditLink, urlFor, versionLinks } from '../scripts/lib/site.ts';

const REPO = 'https://github.com/valkyrjaio/valkyrja-php';
const site: SiteData = {
    products: [{ id: 'valkyrja', label: 'Valkyrja', description: '', components: [], notes: {}, versions: ['27.x', '26.x'], matrix: { '26.x': ['go', 'php'], '27.x': ['php'] } }],
    languages: [
        { id: 'php', label: 'PHP' },
        { id: 'go', label: 'Go' },
    ],
    sidebars: {},
    pages: {
        'docs/valkyrja/26.x/php/http/index.md': {
            source: `${REPO}/blob/26.x/src/Valkyrja/Http/README.md`,
            edit: `${REPO}/edit/26.x/src/Valkyrja/Http/README.md`,
        },
    },
    redirects: {},
};

describe('languagesOf', () => {
    it('lists the languages a version holds, in site order', () => {
        assert.deepEqual(languagesOf(site.products[0]!, '26.x', site), site.languages);
        assert.deepEqual(languagesOf(site.products[0]!, '27.x', site), [{ id: 'php', label: 'PHP' }]);
    });
});

describe('languageLinks', () => {
    it('opens each language of a version', () => {
        assert.deepEqual(languageLinks(site.products[0]!, site, '26.x'), [
            { label: 'PHP', link: '/docs/valkyrja/26.x/php/' },
            { label: 'Go', link: '/docs/valkyrja/26.x/go/' },
        ]);
    });

    it('opens the newest version when none is named', () => {
        assert.deepEqual(languageLinks(site.products[0]!, site), [{ label: 'PHP', link: '/docs/valkyrja/27.x/php/' }]);
    });
});

describe('componentLinks', () => {
    it('opens a component in each language that documents it, and leaves out every other component', () => {
        const http = { id: 'http', label: 'HTTP', description: 'Routes.' };
        const product = { ...site.products[0]!, components: [http, { id: 'mail', label: 'Mail', description: 'Messages.' }] };

        assert.deepEqual(componentLinks(product, site, '26.x'), [{ ...http, languages: [{ label: 'PHP', link: '/docs/valkyrja/26.x/php/http/' }] }]);
    });
});

describe('versionLinks', () => {
    it('opens each version, and offers no choice when there is one version', () => {
        const product = site.products[0]!;

        assert.deepEqual(versionLinks(product, '26.x'), [
            { label: '27.x', link: '/docs/valkyrja/27.x/', current: false },
            { label: '26.x', link: '/docs/valkyrja/26.x/', current: true },
        ]);
        assert.deepEqual(versionLinks({ ...product, versions: ['26.x'] }, '26.x'), []);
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

describe('setEditLink', () => {
    it('sets the edit URL and shows the edit link for a page from a port', () => {
        const frontmatter: Record<string, unknown> = {};

        setEditLink(site, 'docs/valkyrja/26.x/php/http/index.md', frontmatter);

        assert.deepEqual(frontmatter, {
            editUrl: 'https://github.com/valkyrjaio/valkyrja-php/edit/26.x/src/Valkyrja/Http/README.md',
            editLink: true,
        });
    });

    it('hides the edit link for a page the build generates', () => {
        const frontmatter: Record<string, unknown> = {};

        setEditLink(site, 'docs/valkyrja/26.x/index.md', frontmatter);

        assert.deepEqual(frontmatter, { editUrl: undefined, editLink: false });
    });

    it('keeps the edit link setting of the page itself', () => {
        const frontmatter: Record<string, unknown> = { editLink: false };

        setEditLink(site, 'docs/valkyrja/26.x/php/http/index.md', frontmatter);

        assert.equal(frontmatter.editLink, false);
    });
});
