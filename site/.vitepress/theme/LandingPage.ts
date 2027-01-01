/*
 * This file is part of the Valkyrja Site package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import { Content, useData, withBase } from 'vitepress';
import { defineComponent, h, type VNode } from 'vue';

import { languageLinks, type SiteData } from '../../../scripts/lib/site.ts';
import json from '../generated/site.json' with { type: 'json' };
import { languageCards } from './LanguageCards.ts';
import { productOf } from './switch.ts';

const site = json as SiteData;

type Action = { text: string; link: string; primary?: boolean };
type Section = { title: string; text?: string; items: { title: string; text: string }[] };

type Landing = {
    hero: { eyebrow: string; title: string; text: string; image: string; note: string; actions: Action[] };
    sections: Section[];
    /** The heading above the Markdown of the page. */
    content: { title: string; text: string };
    languages: { title: string; product: string };
};

function heading(title: string, text?: string): VNode[] {
    return [h('h2', title), ...(text === undefined ? [] : [h('p', { class: 'section-text' }, text)])];
}

/**
 * A page that introduces a product. The words come from the page's frontmatter, and the code from its Markdown.
 */
export default defineComponent({
    name: 'LandingPage',
    setup() {
        const { frontmatter } = useData();

        return () => {
            const { hero, sections, content, languages } = frontmatter.value as Landing;

            return h('main', { class: 'landing' }, [
                h('section', { class: 'landing-hero two-columns' }, [
                    h('div', { class: 'hero-words' }, [
                        h('p', { class: 'eyebrow' }, hero.eyebrow),
                        h('h1', hero.title),
                        h('p', { class: 'hero-text' }, hero.text),
                        h(
                            'div',
                            { class: 'hero-actions' },
                            hero.actions.map(({ text, link, primary }) => h('a', { key: text, class: ['action', { primary }], href: withBase(link) }, text)),
                        ),
                        h('p', { class: 'hero-note' }, hero.note),
                    ]),
                    h('img', { class: 'hero-image', src: withBase(hero.image), alt: '' }),
                ]),
                ...sections.map((section) =>
                    h('section', { key: section.title }, [
                        ...heading(section.title, section.text),
                        h(
                            'div',
                            { class: 'feature-grid' },
                            section.items.map(({ title, text }) => h('div', { key: title, class: 'feature' }, [h('h3', title), h('p', text)])),
                        ),
                    ]),
                ),
                h('section', [...heading(content.title, content.text), h('div', { class: 'landing-code vp-doc' }, h(Content))]),
                h('section', { id: 'documentation' }, [
                    ...heading(languages.title),
                    languageCards(languageLinks(productOf(languages.product, site), site)),
                ]),
            ]);
        };
    },
});
