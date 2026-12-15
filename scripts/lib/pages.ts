/*
 * This file is part of the Valkyrja Docs package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import { posix } from 'node:path';

import { markLines } from './markdown.ts';

const META_FILES = new Set([
    'AGENTS.md',
    'CHANGELOG.md',
    'CLAUDE.md',
    'CODE_OF_CONDUCT.md',
    'CONTRIBUTING.md',
    'LICENSE.md',
    'SECURITY.md',
    'TODO.md',
    'VERSION.md',
]);

const SKIPPED_SEGMENTS = new Set(['node_modules', 'vendor', 'tests', 'testdata']);

/**
 * Convert one path segment to a lowercase, hyphenated URL segment.
 */
export function kebab(segment: string): string {
    return segment
        .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .replace(/[_\s]+/g, '-')
        .toLowerCase();
}

/**
 * Return whether a file under the docs root is a documentation page.
 *
 * @param relativePath The path relative to the docs root, with forward slashes.
 * @param hasIndex     Whether the top-level README.md is the docs index.
 */
export function isDocPage(relativePath: string, hasIndex: boolean): boolean {
    if (!relativePath.endsWith('.md')) {
        return false;
    }

    const segments = relativePath.split('/');
    const file = segments[segments.length - 1]!;

    if (segments.some((segment) => segment.startsWith('.') || SKIPPED_SEGMENTS.has(segment))) {
        return false;
    }

    if (META_FILES.has(file)) {
        return false;
    }

    if (relativePath === 'README.md') {
        return hasIndex;
    }

    return true;
}

/**
 * Return the site file a docs page is written to, relative to its language directory.
 *
 * A README.md becomes the index of its directory, and any other file becomes a page named
 * after the file.
 */
export function siteFileFor(relativePath: string): string {
    const segments = relativePath.split('/');
    const file = segments.pop() as string;
    const directories = segments.map(kebab);

    if (file === 'README.md') {
        return [...directories, 'index.md'].join('/');
    }

    return [...directories, `${kebab(file.slice(0, -'.md'.length))}.md`].join('/');
}

/**
 * Return the URL path of a site file, relative to its language directory.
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
 * Return the page a resolved link target names: the file itself, or the README.md of the
 * directory it names.
 */
export function pageFor<T>(pages: Map<string, T>, resolved: string): T | undefined {
    return pages.get(resolved) ?? pages.get(posix.join(resolved, 'README.md'));
}

/** Stands for an encoded slash in a decoded target. A link that spells this private-use character reads as an encoded slash. */
export const ENCODED_SLASH = '\uE002';

/**
 * URL-decode a link target, or return it as it is when it does not decode.
 *
 * An encoded slash becomes ENCODED_SLASH, because a browser does not split a path on it,
 * and a decoded %2F would read the same as a file name that holds %2F.
 */
export function decodeTarget(target: string): string {
    try {
        return target
            .split(/%2F/i)
            .map((part) => decodeURIComponent(part))
            .join(ENCODED_SLASH);
    } catch {
        // A bare % does not decode, and a file can carry it in its name as it is.
        return target;
    }
}

/**
 * Resolve a relative link target against the directory of the file that holds it.
 *
 * The target is URL-decoded first. Returns null when the target leaves the docs root.
 */
export function resolveRelative(fromFile: string, target: string): string | null {
    const resolved = posix.normalize(posix.join(posix.dirname(fromFile), decodeTarget(target)));

    if (resolved.startsWith('../') || resolved === '..') {
        return null;
    }

    return resolved;
}

/**
 * Return the text of the first level-one heading, or null when the page has none.
 */
export function titleOf(markdown: string): string | null {
    for (const line of markLines(markdown)) {
        const match = line.inCode ? null : /^#\s+(.+?)\s*#*\s*$/.exec(line.text);

        if (match) {
            return match[1]!;
        }
    }

    return null;
}
