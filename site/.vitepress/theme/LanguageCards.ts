/*
 * This file is part of the Valkyrja Site package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import { withBase } from 'vitepress';
import { h, type VNode } from 'vue';

/**
 * Return one card for each language link.
 */
export function languageCards(links: { label: string; link: string }[]): VNode {
    return h(
        'div',
        { class: 'language-cards' },
        links.map(({ label, link }) =>
            h('a', { key: link, class: 'card language-card', href: withBase(link) }, [
                h('span', { class: 'card-title' }, label),
                h('span', { class: 'card-arrow', 'aria-hidden': 'true' }, '→'),
            ]),
        ),
    );
}
