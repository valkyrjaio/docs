/*
 * This file is part of the Valkyrja Site package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import type { Theme } from 'vitepress';
import DefaultTheme from 'vitepress/theme';
import { h, onMounted } from 'vue';

import DocumentationPage from './DocumentationPage.ts';
import HomePage from './HomePage.ts';
import LandingPage from './LandingPage.ts';
import { highlightDefault } from './outline.ts';
import SubHeader from './SubHeader.ts';

/**
 * Keep a default outline link highlighted while the outline or its highlight changes.
 */
function watchOutline(): void {
    const sync = (): void => {
        const outline = document.querySelector('.VPDocAsideOutline');

        if (outline !== null) {
            highlightDefault(
                [...outline.querySelectorAll<HTMLAnchorElement>('a.outline-link')],
                outline.querySelector<HTMLElement>('.outline-marker'),
                location.hash,
                document.documentElement,
            );
        }
    };

    new MutationObserver(sync).observe(document.body, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['class', 'style'],
    });
    window.addEventListener('hashchange', sync);
    window.addEventListener('load', sync);
    window.addEventListener('resize', sync);
    sync();
}

export default {
    extends: DefaultTheme,
    enhanceApp({ app }) {
        // A page names one of these components as the layout in its frontmatter.
        app.component('DocumentationPage', DocumentationPage);
        app.component('HomePage', HomePage);
        app.component('LandingPage', LandingPage);
    },
    setup: () => onMounted(watchOutline),
    Layout: () => h(DefaultTheme.Layout, null, { 'nav-bar-content-after': () => h(SubHeader) }),
} satisfies Theme;
