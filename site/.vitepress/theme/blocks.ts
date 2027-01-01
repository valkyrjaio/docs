/*
 * This file is part of the Valkyrja Site package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import { withBase } from 'vitepress';
import { h, type VNode } from 'vue';

export type Hero = { title: string; text: string; note?: string; actions: { text: string; link: string; primary?: boolean }[] };
export type Section = { title: string; text?: string; items: { title: string; text: string }[] };

/**
 * Return the heading of a section, and the text below it.
 */
export function heading(title: string, text?: string): VNode[] {
    return [h('h2', title), ...(text === undefined ? [] : [h('p', { class: 'section-text' }, text)])];
}

/**
 * Return the headline of a page, with its text and its buttons.
 */
export function headline({ title, text, actions, note }: Hero): VNode[] {
    return [
        h('h1', title),
        h('p', { class: 'hero-text' }, text),
        h(
            'div',
            { class: 'hero-actions' },
            actions.map((action) => h('a', { key: action.text, class: ['action', { primary: action.primary }], href: withBase(action.link) }, action.text)),
        ),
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
