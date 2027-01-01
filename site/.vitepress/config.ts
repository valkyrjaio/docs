/*
 * This file is part of the Valkyrja Site package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { defineConfig } from 'vitepress';

import { redirectPages } from '../../scripts/lib/redirects.ts';
import { DOCS_DIRECTORY, setEditLink, type SiteData } from '../../scripts/lib/site.ts';
import { configureMarkdown } from './theme/html.ts';
import { pagesStyle } from './theme/pages-style.ts';
import { style } from './theme/style.ts';

const data = JSON.parse(readFileSync(new URL('./generated/site.json', import.meta.url), 'utf8')) as SiteData;
const base = process.env.DOCS_BASE ?? '/';
const logo = 'https://raw.githubusercontent.com/valkyrjaio/art/26.x/thumbnail-logo/orange/default.png';

export default defineConfig({
    title: 'Valkyrja',
    description: 'Documentation for the Valkyrja framework.',
    base,
    cleanUrls: true,
    lastUpdated: false,
    // The theme's style gives this element the height of the bars that cover the top of the page.
    scrollOffset: { selector: '.scroll-offset', padding: 24 },
    head: [
        ['link', { rel: 'icon', type: 'image/png', href: logo }],
        ['style', {}, style + pagesStyle],
    ],
    markdown: {
        config: configureMarkdown,
    },
    transformPageData(pageData) {
        setEditLink(data, pageData.relativePath, pageData.frontmatter);
    },
    buildEnd({ outDir, pages, site }) {
        for (const { file, html } of redirectPages(data.redirects, pages, site.base)) {
            mkdirSync(dirname(join(outDir, file)), { recursive: true });
            writeFileSync(join(outDir, file), html);
        }
    },
    themeConfig: {
        nav: [
            { text: 'Framework', link: '/valkyrja' },
            { text: 'Docs', link: `/${DOCS_DIRECTORY}/`, activeMatch: `^/${DOCS_DIRECTORY}/` },
        ],
        logo,
        // VitePress uses this link as it is, without the base path.
        logoLink: `${base}${DOCS_DIRECTORY}/`,
        siteTitle: 'Valkyrja',
        sidebar: data.sidebars,
        search: { provider: 'local' },
        outline: { level: [2, 3], label: 'On this page' },
        editLink: {
            // VitePress serializes this function into the client, so it reads only its argument.
            pattern: ({ frontmatter }) => frontmatter.editUrl,
            text: 'Edit this page on GitHub',
        },
        socialLinks: [{ icon: 'github', link: 'https://github.com/valkyrjaio' }],
        footer: {
            message: 'Released under the MIT License.',
            copyright: 'Copyright © 2016-present Melech Mizrachi',
        },
    },
});
