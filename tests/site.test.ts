/*
 * This file is part of the Valkyrja Docs package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { type SiteData, setEditLink } from '../scripts/lib/site.ts';

const site: SiteData = {
    versions: ['26.x'],
    latest: '26.x',
    languages: [{ id: 'php', label: 'PHP' }],
    matrix: { '26.x': ['php'] },
    sidebars: {},
    editLinks: { '26.x/php/http/index.md': 'https://github.com/valkyrjaio/valkyrja-php/edit/26.x/src/Valkyrja/Http/README.md' },
};

describe('setEditLink', () => {
    it('sets the edit URL and shows the edit link for a page from a port', () => {
        const frontmatter: Record<string, unknown> = {};

        setEditLink(site, '26.x/php/http/index.md', frontmatter);

        assert.deepEqual(frontmatter, {
            editUrl: 'https://github.com/valkyrjaio/valkyrja-php/edit/26.x/src/Valkyrja/Http/README.md',
            editLink: true,
        });
    });

    it('hides the edit link for a page the build generates', () => {
        const frontmatter: Record<string, unknown> = {};

        setEditLink(site, '26.x/index.md', frontmatter);

        assert.deepEqual(frontmatter, { editUrl: undefined, editLink: false });
    });

    it('keeps the edit link setting of the page itself', () => {
        const frontmatter: Record<string, unknown> = { editLink: false };

        setEditLink(site, '26.x/php/http/index.md', frontmatter);

        assert.equal(frontmatter.editLink, false);
    });
});
