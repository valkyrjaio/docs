/*
 * This file is part of the Valkyrja Site package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import { useData, withBase } from 'vitepress';
import { defineComponent, h } from 'vue';

import type { SiteData } from '../../../scripts/lib/site.ts';
import json from '../generated/site.json' with { type: 'json' };
import { languageCards } from './LanguageCards.ts';
import { entryOf } from './switch.ts';

const site = json as SiteData;

/**
 * A page that opens documentation: every product, or one version of one product.
 */
export default defineComponent({
    name: 'DocumentationPage',
    setup() {
        const { page } = useData();

        return () => {
            const { title, version, text, note, sections, components, versions } = entryOf(page.value.relativePath, site);

            return h('main', { class: 'landing docs-page' }, [
                h('h1', [title, version && [' ', h('span', { class: 'version' }, version)]]),
                h('p', { class: 'hero-text' }, text),
                note && h('p', { class: 'hero-note' }, note),
                ...sections.map((section) =>
                    h('section', { key: section.title }, [
                        h('h2', section.link ? h('a', { href: withBase(section.link) }, section.title) : section.title),
                        section.text && h('p', { class: 'section-text' }, section.text),
                        languageCards(section.languages),
                    ]),
                ),
                h('section', { class: 'components' }, [
                    h('h2', 'Go to a component'),
                    h('p', { class: 'section-text' }, 'A language can hold a part of a component. The page of the component says what it holds.'),
                    h(
                        'div',
                        { class: 'feature-grid' },
                        components.map(({ id, label, description, languages }) =>
                            h('div', { key: id, class: 'feature' }, [
                                h('h3', label),
                                h('p', description),
                                h(
                                    'ul',
                                    { class: 'component-links' },
                                    languages.map((language) =>
                                        h(
                                            'li',
                                            { key: language.link },
                                            h('a', { href: withBase(language.link), 'aria-label': `${label} in ${language.label}` }, language.label),
                                        ),
                                    ),
                                ),
                            ]),
                        ),
                    ),
                ]),
                h(
                    'ul',
                    { class: 'versions', 'aria-label': 'Versions' },
                    versions.map(({ label, link, current }) =>
                        h('li', { key: link }, h('a', { href: withBase(link), 'aria-current': current ? 'page' : undefined }, label)),
                    ),
                ),
            ]);
        };
    },
});
