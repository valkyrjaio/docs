/*
 * This file is part of the Valkyrja Docs package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { redirectPages } from '../scripts/lib/redirects.ts';

describe('redirectPages', () => {
    const pages = ['index.md', 'valkyrja/26.x/index.md', 'valkyrja/26.x/php/http/index.md', 'valkyrja/26.x/php/getting-started.md', 'valkyrja/27.x/php/index.md'];

    it('writes a page at the old address of every page in the new directory, and of no other page', () => {
        assert.deepEqual(
            redirectPages({ '26.x': 'valkyrja/26.x' }, pages, '/').map(({ file }) => file),
            ['26.x/index.html', '26.x/php/http/index.html', '26.x/php/getting-started.html'],
        );
    });

    it('sends the reader to the new address under the base path, and keeps the anchor', () => {
        const [page] = redirectPages({ '26.x/php': 'valkyrja/26.x/php' }, pages, '/docs/');

        assert.match(page!.html, /location\.replace\("\/docs\/valkyrja\/26\.x\/php\/http\/" \+ location\.search \+ location\.hash\)/);
        assert.match(page!.html, /<noscript><meta http-equiv="refresh" content="0; url=\/docs\/valkyrja\/26\.x\/php\/http\/"><\/noscript>/);
        assert.match(page!.html, /<a href="\/docs\/valkyrja\/26\.x\/php\/http\/">/);
    });
});
