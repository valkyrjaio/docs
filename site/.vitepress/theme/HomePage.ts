/*
 * This file is part of the Valkyrja Site package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import { Content, useData, withBase } from 'vitepress';
import { defineComponent, h } from 'vue';

import { featureSection, heading, headline, type Hero, type Section } from './blocks.ts';

type Home = {
    hero: Hero;
    sections: Section[];
    start: { title: string; text: string; command: string; link: string; linkText: string };
    cards: { title: string; items: { title: string; text: string; link: string; linkText: string }[] };
};

/**
 * The home page of the website. The words come from the page's frontmatter, and the code example from its Markdown.
 */
export default defineComponent({
    name: 'HomePage',
    setup() {
        const { frontmatter } = useData();

        return () => {
            const { hero, sections, start, cards } = frontmatter.value as Home;

            return h('main', { class: 'landing' }, [
                h('section', { class: 'landing-hero two-columns' }, [
                    h('div', { class: 'hero-words' }, headline(hero)),
                    h('div', { class: 'landing-code vp-doc' }, h(Content)),
                ]),
                ...sections.map(featureSection),
                h('section', [
                    ...heading(start.title, start.text),
                    h('pre', { class: 'command', tabindex: 0 }, h('code', start.command)),
                    h('a', { class: 'text-link', href: withBase(start.link) }, start.linkText),
                ]),
                h('section', [
                    ...heading(cards.title),
                    h(
                        'div',
                        { class: 'feature-grid cards' },
                        cards.items.map(({ title, text, link, linkText }) =>
                            h('a', { key: title, class: 'card', href: withBase(link) }, [
                                h('h3', title),
                                h('p', text),
                                h('span', { class: 'card-link' }, linkText),
                            ]),
                        ),
                    ),
                ]),
            ]);
        };
    },
});
