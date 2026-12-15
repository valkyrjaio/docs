/*
 * This file is part of the Valkyrja Docs package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import { useData, useRouter, withBase } from 'vitepress';
import { computed, defineComponent, h } from 'vue';

import type { SiteData } from '../../../scripts/lib/site.ts';
import json from '../generated/site.json' with { type: 'json' };
import { languagesOf, type Selection, selectionOf, switchTarget } from './switch.ts';

const site = json as SiteData;

export default defineComponent({
    name: 'VersionSwitcher',
    setup() {
        const { page } = useData();
        const router = useRouter();
        const current = computed(() => selectionOf(page.value.relativePath, site));

        const go = (target: Selection): void => {
            void router.go(withBase(switchTarget(page.value.relativePath, target, site)));
        };

        const valueOf = (event: Event): string => (event.target as HTMLSelectElement).value;

        return () => {
            const { version, language } = current.value;
            const languageOptions = languagesOf(version, site).map((entry) =>
                h('option', { key: entry.id, value: entry.id, selected: entry.id === language }, entry.label),
            );

            if (language === null) {
                languageOptions.unshift(h('option', { key: '', value: '', disabled: true, selected: true }, 'Language'));
            }

            return h('div', { class: 'version-switcher' }, [
                h(
                    'select',
                    { 'aria-label': 'Version', onChange: (event: Event) => go({ version: valueOf(event), language }) },
                    site.versions.map((entry) => h('option', { key: entry, value: entry, selected: entry === version }, entry)),
                ),
                h(
                    'select',
                    { 'aria-label': 'Language', onChange: (event: Event) => go({ version, language: valueOf(event) }) },
                    languageOptions,
                ),
            ]);
        };
    },
});
