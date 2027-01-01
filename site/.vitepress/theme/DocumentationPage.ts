/*
 * This file is part of the Valkyrja Site package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import { useData, withBase } from 'vitepress';
import { defineComponent, h } from 'vue';

import { DOCS_DIRECTORY, languageLinks, type SiteData } from '../../../scripts/lib/site.ts';
import json from '../generated/site.json' with { type: 'json' };
import { languageCards } from './LanguageCards.ts';
import { isProductDocumentation, productOf, selectionOf } from './switch.ts';

const site = json as SiteData;

/**
 * A page that opens documentation: every product, or one version of one product.
 */
export default defineComponent({
    name: 'DocumentationPage',
    setup() {
        const { page } = useData();

        return () => {
            if (!isProductDocumentation(page.value.relativePath)) {
                return h('div', { class: 'landing docs-page' }, [
                    h('h1', 'Documentation'),
                    h('p', { class: 'hero-text' }, 'Choose a language to start reading.'),
                    ...site.products.map((product) =>
                        h('section', { key: product.id }, [
                            h('h2', h('a', { href: withBase(`/${DOCS_DIRECTORY}/${product.id}/`) }, product.label)),
                            h('p', { class: 'section-text' }, product.description),
                            languageCards(languageLinks(product, site)),
                        ]),
                    ),
                ]);
            }

            const { product: id, version } = selectionOf(page.value.relativePath, site);
            const product = productOf(id, site);

            return h('div', { class: 'landing docs-page' }, [
                h('h1', [product.label, ' ', h('span', { class: 'version' }, version)]),
                h('p', { class: 'hero-text' }, product.description),
                h('section', [h('h2', 'Choose a language'), languageCards(languageLinks(product, site, version))]),
                product.versions.length === 1
                    ? null
                    : h('section', [
                          h('h2', 'Versions'),
                          h(
                              'ul',
                              { class: 'versions' },
                              product.versions.map((entry) =>
                                  h('li', { key: entry }, h('a', { href: withBase(`/${DOCS_DIRECTORY}/${product.id}/${entry}/`) }, entry)),
                              ),
                          ),
                      ]),
            ]);
        };
    },
});
