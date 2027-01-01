/*
 * This file is part of the Valkyrja Site package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import { Content, useData, withBase } from 'vitepress';
import { defineComponent, h } from 'vue';

import { languageLinks, type SiteData } from '../../../scripts/lib/site.ts';
import json from '../generated/site.json' with { type: 'json' };
import { featureSection, heading, headline, type Hero, type Section } from './blocks.ts';
import { languageCards } from './LanguageCards.ts';
import { productOf } from './switch.ts';

const site = json as SiteData;

type Landing = {
    hero: Hero & { eyebrow: string; image: string };
    sections: Section[];
    /** The heading above the Markdown of the page. */
    content: { title: string; text: string };
    languages: { title: string; product: string };
};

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
                    h('div', { class: 'hero-words' }, [h('p', { class: 'eyebrow' }, hero.eyebrow), ...headline(hero)]),
                    h('img', { class: 'hero-image', src: withBase(hero.image), alt: '' }),
                ]),
                ...sections.map(featureSection),
                h('section', [...heading(content.title, content.text), h('div', { class: 'landing-code vp-doc' }, h(Content))]),
                h('section', { id: 'documentation' }, [
                    ...heading(languages.title),
                    languageCards(languageLinks(productOf(languages.product, site), site)),
                ]),
            ]);
        };
    },
});
