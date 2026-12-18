/*
 * This file is part of the Valkyrja Docs package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import { markLines } from './markdown.ts';
import { pageFor, resolveRelative } from './pages.ts';

const HTML_ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

// An entity the author wrote stays as it is, so it is not escaped twice.
function escapeHtml(text: string): string {
    return text.replace(/&(?!(?:[a-z][a-z\d]*|#\d+|#x[\da-f]+);)|[<>"']/gi, (character) => HTML_ESCAPES[character]!);
}

/**
 * Escape the text of every group and item, because VitePress renders sidebar text as HTML.
 */
export function escapeSidebar(groups: SidebarGroup[]): SidebarGroup[] {
    return groups.map((group) => ({
        ...group,
        text: escapeHtml(group.text),
        items: group.items.map((item) => ({ ...item, text: escapeHtml(item.text) })),
    }));
}

export type SidebarItem = {
    text: string;
    link: string;
};

export type SidebarGroup = {
    text: string;
    collapsed?: boolean;
    items: SidebarItem[];
};

export type Page = {
    /** The path relative to the docs root. */
    file: string;
    /** The site URL. */
    url: string;
    /** The page title. */
    title: string;
};

const LIST_LINK = /^\s*[-*+]\s+\[([^\]]+)\]\(\s*<?([^)\s>]+)>?[^)]*\)/;
const HEADING = /^(#{2,6})\s+(.+?)\s*#*\s*$/;

/**
 * Build the sidebar from a docs index page.
 *
 * Each heading below the title starts a group, and each list item that links to a docs page
 * becomes an entry in the group above it. A link to a directory names the README.md inside it.
 * A link to anything else is left out of the sidebar.
 */
export function sidebarFromIndex(indexMarkdown: string, indexFile: string, pages: Map<string, Page>): SidebarGroup[] {
    const groups: SidebarGroup[] = [];
    let current: SidebarGroup | null = null;

    for (const { text: line, inCode } of markLines(indexMarkdown)) {
        if (inCode) {
            continue;
        }

        const heading = HEADING.exec(line);

        if (heading) {
            current = { text: heading[2]!, items: [] };
            groups.push(current);
            continue;
        }

        const link = LIST_LINK.exec(line);

        if (!link) {
            continue;
        }

        const target = link[2]!.split('#')[0]!;

        // An in-page anchor names no page, and an empty target would resolve to the index itself.
        if (target === '') {
            continue;
        }
        const resolved = resolveRelative(indexFile, target);
        const page = resolved === null ? undefined : pageFor(pages, resolved);

        if (page === undefined) {
            continue;
        }

        if (current === null) {
            current = { text: 'Documentation', items: [] };
            groups.push(current);
        }

        current.items.push({ text: link[1]!, link: page.url });
    }

    return groups.filter((group) => group.items.length > 0);
}

/**
 * Build the sidebar for a port that has no docs index.
 *
 * Guides at the top of the docs root come first, then every other page, each group in order
 * of its title.
 */
export function sidebarFromPages(pages: Page[]): SidebarGroup[] {
    const byTitle = (left: Page, right: Page): number => left.title.localeCompare(right.title);
    const toItem = (page: Page): SidebarItem => ({ text: page.title, link: page.url });
    const guides = pages.filter((page) => !page.file.includes('/') && page.file !== 'README.md');
    const components = pages.filter((page) => page.file.includes('/'));

    return [
        { text: 'Prologue', items: guides.sort(byTitle).map(toItem) },
        { text: 'Components', items: components.sort(byTitle).map(toItem) },
    ].filter((group) => group.items.length > 0);
}
