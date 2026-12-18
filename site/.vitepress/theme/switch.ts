/*
 * This file is part of the Valkyrja Docs package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import type { SiteData } from '../../../scripts/lib/site.ts';

export type Selection = {
    version: string;
    /** The language, or null on a page outside any language. */
    language: string | null;
};

/**
 * Return the version and the language of a page.
 *
 * A page outside any version belongs to the newest version.
 *
 * @param relativePath The page's source file, relative to the site root.
 */
export function selectionOf(relativePath: string, site: SiteData): Selection {
    const [version, language] = relativePath.split('/') as [string, string];
    const known = site.versions.includes(version);

    return {
        version: known ? version : site.latest,
        language: known && site.matrix[version]!.includes(language) ? language : null,
    };
}

/**
 * Return the languages that hold documentation for a version, in site order.
 */
export function languagesOf(version: string, site: SiteData): { id: string; label: string }[] {
    return site.languages.filter((language) => site.matrix[version]!.includes(language.id));
}

/**
 * Return the URL to open when the reader picks another version or language.
 *
 * The reader stays on the same page when the target holds it, and lands on the target's
 * index when it does not. A language the version does not hold opens the version's landing
 * page.
 *
 * @param relativePath The current page's source file, relative to the site root.
 */
export function switchTarget(relativePath: string, target: Selection, site: SiteData): string {
    const { version, language } = target;

    if (language === null || !site.matrix[version]!.includes(language)) {
        return `/${version}/`;
    }

    const rest = relativePath.split('/').slice(2).join('/');
    const candidate = `${version}/${language}/${rest}`;

    if (rest !== '' && site.editLinks[candidate] !== undefined) {
        return `/${candidate.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')}`;
    }

    return `/${version}/${language}/`;
}
