/*
 * This file is part of the Valkyrja Site package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import { withBase } from 'vitepress';
import { h, type VNode } from 'vue';

type Action = { text: string; link: string; primary?: boolean };
export type Hero = { title: string; text: string; note?: string; actions: Action[] };
export type Product = { title: string; text: string; image: string; actions: Action[] };
export type Section = { title: string; text?: string; items: { title: string; text: string }[] };

/**
 * Return the heading of a section, and the text below it.
 */
export function heading(title: string, text?: string): VNode[] {
    return [h('h2', title), ...(text === undefined ? [] : [h('p', { class: 'section-text' }, text)])];
}

/**
 * Return a row of buttons.
 */
function buttons(actions: Action[]): VNode {
    return h(
        'div',
        { class: 'hero-actions' },
        actions.map(({ text, link, primary }) => h('a', { key: text, class: ['action', { primary }], href: withBase(link) }, text)),
    );
}

/**
 * Return the artwork of a product. The size keeps its place while it loads, and every artwork of `full-logo` has it.
 */
export function artwork(image: string): VNode {
    return h('img', { class: 'hero-image', src: withBase(image), alt: '', width: 1856, height: 1082 });
}

/**
 * Return a section that introduces a product beside its artwork.
 */
export function productSection({ title, text, image, actions }: Product): VNode {
    return h('section', { key: title, class: 'product' }, [
        artwork(image),
        h('div', [...heading(title, text), buttons(actions)]),
    ]);
}

/**
 * Return the headline of a page, with its text and its buttons.
 */
export function headline({ title, text, actions, note }: Hero): VNode[] {
    return [
        h('h1', title),
        h('p', { class: 'hero-text' }, text),
        buttons(actions),
        ...(note === undefined ? [] : [h('p', { class: 'hero-note' }, note)]),
    ];
}

/**
 * Return a section that lists short texts in columns.
 */
export function featureSection(section: Section): VNode {
    return h('section', { key: section.title }, [
        ...heading(section.title, section.text),
        h(
            'div',
            { class: 'feature-grid' },
            section.items.map(({ title, text }) => h('div', { key: title, class: 'feature' }, [h('h3', title), h('p', text)])),
        ),
    ]);
}
