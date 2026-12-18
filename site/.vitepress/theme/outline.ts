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
 * @param links The outline's links, in page order.
 * @param marker The bar beside the highlighted link, or null when the outline has none.
 * @param hash The location's hash, as encoded in the address.
 * @param page The height of the page's content and of the area the window shows.
 */
export function highlightDefault(
    links: readonly OutlineLink[],
    marker: OutlineMarker | null,
    hash: string,
    page: { readonly scrollHeight: number; readonly clientHeight: number },
): void {
    const canScroll = page.scrollHeight > page.clientHeight;
    const current = links.find((link) => link.dataset[DEFAULT] !== undefined);
    const chosenByVitePress = links.some((link) => link !== current && link.classList.contains(ACTIVE));
    // A page too short to scroll cannot bring the hash's heading to the top, so only the hash can name it.
    const named = canScroll ? undefined : links.find((link) => link.getAttribute('href') === decode(hash));
    const target = chosenByVitePress ? undefined : (named ?? links[0]);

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
 * Decode a hash, or return it unchanged when it is malformed.
 */
function decode(hash: string): string {
    // VitePress decodes the hash the same way before it matches a link.
    try {
        return decodeURIComponent(hash);
    } catch {
        return hash;
    }
}

/**
 * Set one style property of the marker when it differs from the value.
 */
function setIfChanged(marker: OutlineMarker | null, property: 'top' | 'opacity', value: string): void {
    // An unconditional write would wake the observer that called this, and loop.
    if (marker !== null && marker.style[property] !== value) {
        marker.style[property] = value;
    }
}
