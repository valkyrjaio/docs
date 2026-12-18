/*
 * This file is part of the Valkyrja Docs package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import type { Theme } from 'vitepress';
import DefaultTheme from 'vitepress/theme';
import { h, onMounted } from 'vue';

import { highlightDefault } from './outline.ts';
import VersionSwitcher from './VersionSwitcher.ts';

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
    setup: () => onMounted(watchOutline),
    Layout: () => h(DefaultTheme.Layout, null, { 'nav-bar-content-before': () => h(VersionSwitcher) }),
} satisfies Theme;
