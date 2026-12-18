/*
 * This file is part of the Valkyrja Docs package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { highlightDefault, type OutlineLink, type OutlineMarker } from '../site/.vitepress/theme/outline.ts';

type FakeLink = OutlineLink & { readonly classes: Set<string>; writes: number };

function link(href: string, offsetTop: number): FakeLink {
    const classes = new Set<string>();
    const fake: FakeLink = {
        offsetTop,
        classes,
        writes: 0,
        dataset: {},
        getAttribute: (name) => (name === 'href' ? href : null),
        classList: {
            add: (token: string) => {
                fake.writes++;
                classes.add(token);
            },
            remove: (token: string) => {
                fake.writes++;
                classes.delete(token);
            },
            contains: (token: string) => classes.has(token),
        },
    };

    return fake;
}

function marker(): OutlineMarker & { writes: number } {
    const style = { top: '33px', opacity: '0' };
    const fake = { writes: 0, style: {} as OutlineMarker['style'] };

    for (const property of ['top', 'opacity'] as const) {
        Object.defineProperty(fake.style, property, {
            get: () => style[property],
            set: (value: string) => {
                fake.writes++;
                style[property] = value;
            },
        });
    }

    return fake;
}

const scrolls = { scrollHeight: 2000, clientHeight: 800 };
const fits = { scrollHeight: 800, clientHeight: 800 };

const active = (links: FakeLink[]): number[] =>
    links.flatMap((entry, index) => (entry.classes.has('active') ? [index] : []));

describe('highlightDefault', () => {
    it('highlights the first link when none is highlighted and the hash names none', () => {
        const links = [link('#one', 10), link('#two', 40)];
        const shown = marker();

        highlightDefault(links, shown, '', scrolls);

        assert.deepEqual(active(links), [0]);
        assert.equal(shown.style.top, '49px');
        assert.equal(shown.style.opacity, '1');
    });

    it('highlights the link the hash names on a page that cannot scroll', () => {
        const links = [link('#one', 10), link('#two', 40)];
        const shown = marker();

        highlightDefault(links, shown, '#two', fits);

        assert.deepEqual(active(links), [1]);
        assert.equal(shown.style.top, '79px');
    });

    it('ignores the hash on a page that can scroll', () => {
        const links = [link('#one', 10), link('#two', 40)];

        highlightDefault(links, marker(), '#two', scrolls);

        assert.deepEqual(active(links), [0]);
    });

    it('adds no default while VitePress already highlights a link', () => {
        const links = [link('#one', 10), link('#two', 40)];
        links[1]!.classList.add('active');

        highlightDefault(links, marker(), '', scrolls);

        assert.deepEqual(active(links), [1]);
    });

    it('decodes the hash before it matches a link', () => {
        const links = [link('#one', 10), link('#über', 40)];

        highlightDefault(links, marker(), '#%C3%BCber', fits);

        assert.deepEqual(active(links), [1]);
    });

    it('falls back to the first link for a malformed hash', () => {
        const links = [link('#one', 10), link('#%E0', 40)];

        highlightDefault(links, marker(), '#%E0%', fits);

        assert.deepEqual(active(links), [0]);
    });

    it('gives way to the link VitePress highlights', () => {
        const links = [link('#one', 10), link('#two', 40)];
        const shown = marker();

        highlightDefault(links, shown, '', scrolls);
        links[1]!.classList.add('active');
        highlightDefault(links, shown, '', scrolls);

        assert.deepEqual(active(links), [1]);
        assert.equal(links[0]!.dataset['outlineDefault'], undefined);
    });

    it('returns to the default once VitePress highlights nothing again', () => {
        const links = [link('#one', 10), link('#two', 40)];
        const shown = marker();

        highlightDefault(links, shown, '', scrolls);
        links[1]!.classList.add('active');
        highlightDefault(links, shown, '', scrolls);
        links[1]!.classList.remove('active');
        shown.style.opacity = '0';
        highlightDefault(links, shown, '', scrolls);

        assert.deepEqual(active(links), [0]);
        assert.equal(shown.style.opacity, '1');
    });

    it('moves the default when the hash changes', () => {
        const links = [link('#one', 10), link('#two', 40)];

        highlightDefault(links, marker(), '', fits);
        highlightDefault(links, marker(), '#two', fits);

        assert.deepEqual(active(links), [1]);
        assert.equal(links[0]!.dataset['outlineDefault'], undefined);
    });

    it('writes nothing when the default is already shown', () => {
        const links = [link('#one', 10), link('#two', 40)];
        const shown = marker();

        highlightDefault(links, shown, '', scrolls);
        const before = { link: links[0]!.writes, marker: shown.writes };
        highlightDefault(links, shown, '', scrolls);

        assert.deepEqual({ link: links[0]!.writes, marker: shown.writes }, before);
    });

    it('keeps the class VitePress set on the default link', () => {
        const links = [link('#one', 10), link('#two', 40)];
        links[0]!.classList.add('active');

        highlightDefault(links, marker(), '', scrolls);

        assert.deepEqual(active(links), [0]);
    });

    it('does nothing without links', () => {
        const shown = marker();

        highlightDefault([], shown, '', scrolls);

        assert.equal(shown.writes, 0);
    });

    it('highlights without a marker', () => {
        const links = [link('#one', 10)];

        highlightDefault(links, null, '', scrolls);

        assert.deepEqual(active(links), [0]);
    });

    it('treats a page exactly as tall as the window as one that cannot scroll', () => {
        const links = [link('#one', 10), link('#two', 40)];

        highlightDefault(links, marker(), '#two', fits);

        assert.deepEqual(active(links), [1]);
    });

    it('treats a page one pixel taller than the window as one that can scroll', () => {
        const links = [link('#one', 10), link('#two', 40)];

        highlightDefault(links, marker(), '#two', { scrollHeight: 801, clientHeight: 800 });

        assert.deepEqual(active(links), [0]);
    });
});
