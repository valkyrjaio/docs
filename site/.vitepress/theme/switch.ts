/*
 * This file is part of the Valkyrja Site package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import { componentLinks, DOCS_DIRECTORY, languageLinks, type ProductData, type SiteData, urlFor, versionLinks } from '../../../scripts/lib/site.ts';

export type Selection = {
    product: string;
    version: string;
    /** The language, or null on a page outside any language. */
    language: string | null;
};

/**
 * Return whether a page belongs to the documentation of one product, so it shows the menus.
 *
 * @param relativePath The page's source file, relative to the site root.
 */
export function isProductDocumentation(relativePath: string): boolean {
    return relativePath.startsWith(`${DOCS_DIRECTORY}/`) && relativePath !== `${DOCS_DIRECTORY}/index.md`;
}

/**
 * Return the product with an id, or the first product when the site holds none with that id.
 */
export function productOf(id: string, site: SiteData): ProductData {
    return site.products.find((product) => product.id === id) ?? site.products[0]!;
}

/**
 * Return the product, the version and the language of a documentation page.
 *
 * A page outside any product belongs to the first product, and a page outside any version
 * belongs to its product's newest version.
 *
 * @param relativePath The page's source file, relative to the site root.
 */
export function selectionOf(relativePath: string, site: SiteData): Selection {
    const [, id, version, language] = relativePath.split('/') as [string, string, string, string];
    const product = productOf(id, site);
    const known = product.id === id && product.versions.includes(version);

    return {
        product: product.id,
        version: known ? version : product.versions[0]!,
        language: known && product.matrix[version]!.includes(language) ? language : null,
    };
}

/**
 * Return the URL to open when the reader picks another product, version or language.
 *
 * A version the product does not hold becomes the product's newest one. The reader stays on
 * the same page when the target holds it, and lands on the target's index when it does not.
 * A language the version does not hold opens the version's landing page.
 *
 * @param relativePath The current page's source file, relative to the site root.
 */
export function switchTarget(relativePath: string, target: Selection, site: SiteData): string {
    const product = productOf(target.product, site);
    const version = product.versions.includes(target.version) ? target.version : product.versions[0]!;
    const { language } = target;

    if (language === null || !product.matrix[version]!.includes(language)) {
        return `/${DOCS_DIRECTORY}/${product.id}/${version}/`;
    }

    const directory = `${DOCS_DIRECTORY}/${product.id}/${version}/${language}`;
    const candidate = `${directory}/${relativePath.split('/').slice(4).join('/')}`;

    return site.pages[candidate] === undefined ? `/${directory}/` : `/${urlFor(candidate)}`;
}

type EntrySection = { title: string; link?: string; text?: string; languages: ReturnType<typeof languageLinks> };

/** What a page that opens documentation shows. */
export type Entry = {
    title: string;
    version?: string;
    text: string;
    note?: string | undefined;
    sections: EntrySection[];
    components: ReturnType<typeof componentLinks>;
    versions: ReturnType<typeof versionLinks>;
};

/**
 * Return what a page that opens documentation shows: every product, or one version of one product.
 */
export function entryOf(relativePath: string, site: SiteData): Entry {
    if (!isProductDocumentation(relativePath)) {
        return {
            title: 'Documentation',
            text: 'Choose a language to start reading.',
            sections: site.products.map((product) => ({
                title: product.label,
                link: `/${DOCS_DIRECTORY}/${product.id}/`,
                text: product.description,
                languages: languageLinks(product, site),
            })),
            components: [],
            versions: [],
        };
    }

    const { product: id, version } = selectionOf(relativePath, site);
    const product = productOf(id, site);

    return {
        title: product.label,
        version,
        text: product.description,
        note: product.notes[version],
        sections: [{ title: 'Choose a language', languages: languageLinks(product, site, version) }],
        components: componentLinks(product, site, version),
        versions: versionLinks(product, version),
    };
}
