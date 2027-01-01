/*
 * This file is part of the Valkyrja Site package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import { useData, useRouter, withBase } from 'vitepress';
import { computed, defineComponent, h } from 'vue';

import { languagesOf, type SiteData } from '../../../scripts/lib/site.ts';
import json from '../generated/site.json' with { type: 'json' };
import { isDocumentation, productOf, type Selection, selectionOf, switchTarget } from './switch.ts';

const site = json as SiteData;

type Option = { id: string; label: string };

/**
 * The bar below the header of a documentation page: the product, version and language menus, and the page's source on GitHub.
 */
export default defineComponent({
    name: 'SubHeader',
    setup() {
        const { page, frontmatter } = useData();
        const router = useRouter();
        const current = computed(() => selectionOf(page.value.relativePath, site));

        const menu = (label: string, options: Option[], selected: string | null, pick: (id: string) => Partial<Selection>) => {
            const entries = options.map(({ id, label: text }) => h('option', { key: id, value: id, selected: id === selected }, text));

            if (selected === null) {
                entries.unshift(h('option', { key: '', value: '', disabled: true, selected: true }, label));
            }

            const onChange = (event: Event): void => {
                const target = { ...current.value, ...pick((event.target as HTMLSelectElement).value) };

                void router.go(withBase(switchTarget(page.value.relativePath, target, site)));
            };

            return h('select', { 'aria-label': label, onChange }, entries);
        };

        return () => {
            if (frontmatter.value.layout === 'home' || !isDocumentation(page.value.relativePath)) {
                return null;
            }

            const { product: id, version, language } = current.value;
            const product = productOf(id, site);
            const source = site.pages[page.value.relativePath]?.source;

            return h('div', { class: 'sub-header' }, [
                menu('Product', site.products, id, (value) => ({ product: value })),
                menu('Version', product.versions.map((entry) => ({ id: entry, label: entry })), version, (value) => ({ version: value })),
                menu('Language', languagesOf(product, version, site), language, (value) => ({ language: value })),
                source === undefined ? null : h('a', { href: source, target: '_blank', rel: 'noreferrer' }, ['View source', h('span', ' on GitHub')]),
                h('span', { class: 'scroll-offset', 'aria-hidden': 'true' }),
            ]);
        };
    },
});
