/*
 * This file is part of the Valkyrja Site package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import { Content, useData, withBase } from 'vitepress';
import { defineComponent, h } from 'vue';

import { featureSection, heading, headline, type Hero, type Product, productSection, type Section } from './blocks.ts';
import { languageCards } from './LanguageCards.ts';

type Link = { label: string; link: string };
type Home = {
    hero: Hero;
    sections: Section[];
    products: Product[];
    start: { title: string; text: string; languages: Link[] };
    cards: { title: string; items: { title: string; text: string; links: Link[] }[] };
};

/**
 * The home page of the website. The words come from the page's frontmatter, and the code example from its Markdown.
 */
export default defineComponent({
    name: 'HomePage',
    setup() {
        const { frontmatter } = useData();

        return () => {
            const { hero, sections, products, start, cards } = frontmatter.value as Home;

            return h('main', { class: 'landing' }, [
                h('section', { class: 'landing-hero two-columns' }, [
                    h('div', { class: 'hero-words' }, headline(hero)),
                    h('div', { class: 'landing-code vp-doc' }, h(Content)),
                ]),
                ...sections.map(featureSection),
                ...products.map(productSection),
                h('section', [...heading(start.title, start.text), languageCards(start.languages)]),
                h('section', [
                    ...heading(cards.title),
                    h(
                        'div',
                        { class: 'feature-grid cards' },
                        cards.items.map(({ title, text, links }) =>
                            h('div', { key: title, class: 'card' }, [
                                h('h3', title),
                                h('p', text),
                                h(
                                    'ul',
                                    { class: 'text-links' },
                                    links.map(({ label, link }) =>
                                        h('li', { key: link }, h('a', { href: withBase(link), 'aria-label': `${title} for ${label}` }, label)),
                                    ),
                                ),
                            ]),
                        ),
                    ),
                ]),
            ]);
        };
    },
});
