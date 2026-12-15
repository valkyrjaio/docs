/*
 * This file is part of the Valkyrja Docs package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import { readFileSync } from 'node:fs';

import { defineConfig } from 'vitepress';

import type { SiteData } from '../../scripts/lib/site.ts';
import { safeHtml } from './theme/html.ts';
import { style } from './theme/style.ts';

const data = JSON.parse(readFileSync(new URL('./generated/site.json', import.meta.url), 'utf8')) as SiteData;
const logo = 'https://raw.githubusercontent.com/valkyrjaio/art/26.x/thumbnail-logo/orange/default.png';

export default defineConfig({
    title: 'Valkyrja',
    description: 'Documentation for the Valkyrja framework.',
    base: process.env.DOCS_BASE ?? '/',
    cleanUrls: true,
    lastUpdated: false,
    head: [
        ['link', { rel: 'icon', type: 'image/png', href: logo }],
        ['style', {}, style],
    ],
    markdown: {
        config(md) {
            md.renderer.rules.html_block = (tokens, index) => safeHtml(tokens[index].content);
            md.renderer.rules.html_inline = (tokens, index) => safeHtml(tokens[index].content);

            // A view document shows template syntax such as {{ name }} in its prose, which Vue
            // would otherwise read as an expression.
            const render = md.render.bind(md);

            md.render = (source, env) => `<div v-pre>${render(source, env)}</div>`;
        },
    },
    transformPageData(pageData) {
        const editUrl = data.editLinks[pageData.relativePath];

        pageData.frontmatter.editUrl = editUrl;
        pageData.frontmatter.editLink ??= editUrl !== undefined;
    },
    themeConfig: {
        logo,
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
