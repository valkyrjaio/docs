/*
 * This file is part of the Valkyrja Site package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import type { SidebarGroup } from './sidebar.ts';

/** The directory of the site that holds the documentation. Each build replaces it. */
export const DOCS_DIRECTORY = 'docs';

export type ComponentData = {
    /** The URL segment, which is the directory of the component's page, for example `http`. */
    id: string;
    /** The name the site shows. */
    label: string;
    description: string;
};

export type ProductData = {
    /** The URL segment, for example `valkyrja`. */
    id: string;
    /** The name the site shows. */
    label: string;
    description: string;
    components: ComponentData[];
    /** What a reader must know about a version, keyed by version. */
    notes: Record<string, string>;
    /** Every version that holds documentation, newest first. */
    versions: string[];
    /** The languages that hold documentation, keyed by version. */
    matrix: Record<string, string[]>;
};

export type SiteData = {
    /** Every product that holds documentation, in the order the site lists them. */
    products: ProductData[];
    /** Every language in the order the site lists them. */
    languages: { id: string; label: string }[];
    /** The sidebar, keyed by the URL prefix of one product, version and language. */
    sidebars: Record<string, SidebarGroup[]>;
    /** The GitHub URLs of each page from a port, keyed by the page's file relative to the site root. */
    pages: Record<string, { source: string; edit: string }>;
    /** The directory each old directory became, keyed by the old one. */
    redirects: Record<string, string>;
};

/**
 * Return the languages that hold documentation for a version of a product, in site order.
 */
export function languagesOf(product: ProductData, version: string, site: SiteData): { id: string; label: string }[] {
    return site.languages.filter((language) => product.matrix[version]!.includes(language.id));
}

/**
 * Return the languages that hold documentation for a version of a product, each with the address that opens it.
 *
 * @param version The version, or the product's newest one when it is left out.
 */
export function languageLinks(product: ProductData, site: SiteData, version: string = product.versions[0]!): { label: string; link: string }[] {
    return languagesOf(product, version, site).map(({ id, label }) => ({
        label,
        link: `/${DOCS_DIRECTORY}/${product.id}/${version}/${id}/`,
    }));
}

/**
 * Return the components that a version of a product documents, each with the address of its page in every language.
 */
export function componentLinks(product: ProductData, site: SiteData, version: string): (ComponentData & { languages: { label: string; link: string }[] })[] {
    return product.components
        .map((component) => ({
            ...component,
            languages: languageLinks(product, site, version)
                .map(({ label, link }) => ({ label, link: `${link}${component.id}/` }))
                .filter(({ link }) => `${link.slice(1)}index.md` in site.pages),
        }))
        .filter(({ languages }) => languages.length > 0);
}

/**
 * Return the versions of a product to choose from, each with the address that opens it. A single version is no choice.
 *
 * @param open The version that the reader has open.
 */
export function versionLinks(product: ProductData, open: string): { label: string; link: string; current: boolean }[] {
    return product.versions.length === 1
        ? []
        : product.versions.map((version) => ({
              label: version,
              link: `/${DOCS_DIRECTORY}/${product.id}/${version}/`,
              current: version === open,
          }));
}

/**
 * Return the URL path of a site file, relative to the directory that holds it.
 */
export function urlFor(siteFile: string): string {
    if (siteFile === 'index.md') {
        return '';
    }

    if (siteFile.endsWith('/index.md')) {
        return siteFile.slice(0, -'index.md'.length);
    }

    return siteFile.slice(0, -'.md'.length);
}

/**
 * Set the edit URL of a page in its frontmatter, and show the edit link only when the page has one.
 *
 * A page that sets `editLink` in its own frontmatter keeps that value.
 */
export function setEditLink(site: SiteData, relativePath: string, frontmatter: Record<string, unknown>): void {
    const editUrl = site.pages[relativePath]?.edit;

    frontmatter.editUrl = editUrl;
    frontmatter.editLink ??= editUrl !== undefined;
}
