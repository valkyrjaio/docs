/*
 * This file is part of the Valkyrja Docs package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

export type OutlineLink = {
    readonly offsetTop: number;
    readonly classList: Pick<DOMTokenList, 'add' | 'contains' | 'remove'>;
    readonly dataset: Record<string, string | undefined>;
    getAttribute(name: string): string | null;
};

export type OutlineMarker = {
    readonly style: { top: string; opacity: string };
};

const ACTIVE = 'active';

/** Marks the link this module activated, so it can tell that link from one VitePress activated. */
const DEFAULT = 'outlineDefault';

/**
 * Highlight a default outline link while VitePress highlights none.
 *
 * VitePress highlights no link at the top of a page, above the first heading. The default is the link the hash names,
 * or the first link when the hash names none. Once VitePress highlights a link, the default gives way to it.
 *
 * @param links The outline's links, in page order.
 * @param hash The location's hash, as encoded in the address.
 */
export function highlightDefault(links: readonly OutlineLink[], marker: OutlineMarker | null, hash: string): void {
    const current = links.find((link) => link.dataset[DEFAULT] !== undefined);
    const chosenByVitePress = links.some((link) => link !== current && link.classList.contains(ACTIVE));
    const target = chosenByVitePress ? undefined : (links.find((link) => link.getAttribute('href') === decode(hash)) ?? links[0]);

    if (current !== undefined && current !== target) {
        current.classList.remove(ACTIVE);
        delete current.dataset[DEFAULT];
    }

    if (target === undefined) {
        return;
    }

    if (!target.classList.contains(ACTIVE)) {
        target.classList.add(ACTIVE);
    }

    target.dataset[DEFAULT] = '';

    // VitePress draws the marker 39 pixels below the top of the active link.
    setIfChanged(marker, 'top', `${target.offsetTop + 39}px`);
    setIfChanged(marker, 'opacity', '1');
}

/**
 * Decode a hash the way VitePress does to match it against a link, or return it unchanged when it is malformed.
 */
function decode(hash: string): string {
    try {
        return decodeURIComponent(hash);
    } catch {
        return hash;
    }
}

/**
 * Set one style property only when it differs, so an observer of the marker sees no change it did not cause.
 */
function setIfChanged(marker: OutlineMarker | null, property: 'top' | 'opacity', value: string): void {
    if (marker !== null && marker.style[property] !== value) {
        marker.style[property] = value;
    }
}
