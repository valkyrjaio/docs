/*
 * This file is part of the Valkyrja Docs package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { type Page, sidebarFromIndex, sidebarFromPages } from '../scripts/lib/sidebar.ts';

const pages: Page[] = [
    { file: 'README.md', url: '/26.x/php/', title: 'Documentation' },
    { file: 'GETTING_STARTED.md', url: '/26.x/php/getting-started', title: 'Getting Started' },
    { file: 'LIFECYCLE.md', url: '/26.x/php/lifecycle', title: 'Lifecycle' },
    { file: 'Http/README.md', url: '/26.x/php/http/', title: 'HTTP' },
    { file: 'Container/README.md', url: '/26.x/php/container/', title: 'Container' },
];
const byFile = new Map(pages.map((page) => [page.file, page]));

describe('sidebarFromIndex', () => {
    it('groups the linked pages under the heading above them', () => {
        const index = [
            '# Documentation',
            '',
            '- [Start here](GETTING_STARTED.md) — first steps',
            '',
            '## Core Concepts',
            '',
            '* [The Container](Container/README.md#top)',
            '',
            '### HTTP ###',
            '',
            '+ [Routing](<Http/README.md>)',
            '- [Routing again](Http)',
            '- [Outside](https://example.com)',
            '- [Missing](Missing/README.md)',
            '- [Above](../composer.json)',
            '- [Top](#top)',
            '',
            '## Empty',
            '',
            '```md',
            '## Not a heading',
            '- [Not an item](LIFECYCLE.md)',
            '```',
        ].join('\n');

        assert.deepEqual(sidebarFromIndex(index, 'README.md', byFile), [
            { text: 'Documentation', items: [{ text: 'Start here', link: '/26.x/php/getting-started' }] },
            { text: 'Core Concepts', items: [{ text: 'The Container', link: '/26.x/php/container/' }] },
            {
                text: 'HTTP',
                items: [
                    { text: 'Routing', link: '/26.x/php/http/' },
                    { text: 'Routing again', link: '/26.x/php/http/' },
                ],
            },
        ]);
    });

    it('escapes HTML in a heading and a link label', () => {
        const index = ['## <img src=x onerror=alert(1)>', '', "- [A & B's <b>](GETTING_STARTED.md)"].join('\n');

        assert.deepEqual(sidebarFromIndex(index, 'README.md', byFile), [
            {
                text: '&lt;img src=x onerror=alert(1)&gt;',
                items: [{ text: 'A &amp; B&#39;s &lt;b&gt;', link: '/26.x/php/getting-started' }],
            },
        ]);
    });

    it('returns no groups when the index links to no page', () => {
        assert.deepEqual(sidebarFromIndex('# Documentation\n\nNothing yet.', 'README.md', byFile), []);
    });
});

describe('sidebarFromPages', () => {
    it('escapes HTML in a page title', () => {
        assert.deepEqual(sidebarFromPages([{ file: 'Http/README.md', url: '/26.x/php/http/', title: '<b>"HTTP"</b>' }]), [
            { text: 'Components', items: [{ text: '&lt;b&gt;&quot;HTTP&quot;&lt;/b&gt;', link: '/26.x/php/http/' }] },
        ]);
    });

    it('lists guides, then components, each in order of title', () => {
        assert.deepEqual(sidebarFromPages(pages), [
            {
                text: 'Prologue',
                items: [
                    { text: 'Getting Started', link: '/26.x/php/getting-started' },
                    { text: 'Lifecycle', link: '/26.x/php/lifecycle' },
                ],
            },
            {
                text: 'Components',
                items: [
                    { text: 'Container', link: '/26.x/php/container/' },
                    { text: 'HTTP', link: '/26.x/php/http/' },
                ],
            },
        ]);
    });

    it('drops a group that has no pages', () => {
        assert.deepEqual(sidebarFromPages(pages.filter((page) => page.file.includes('/'))), [
            {
                text: 'Components',
                items: [
                    { text: 'Container', link: '/26.x/php/container/' },
                    { text: 'HTTP', link: '/26.x/php/http/' },
                ],
            },
        ]);
    });
});
