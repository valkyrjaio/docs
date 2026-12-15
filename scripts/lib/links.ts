/*
 * This file is part of the Valkyrja Docs package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import { posix } from 'node:path';

import { markLines } from './markdown.ts';
import { pageFor, resolveRelative } from './pages.ts';

export type LinkContext = {
    /** The page's path relative to the docs root. */
    file: string;
    /** The docs root's path relative to the repository root, or '' for the repository root. */
    root: string;
    /** The site URL of every page, keyed by its path relative to the docs root. */
    pages: Map<string, string>;
    /** The GitHub URL of the repository, without a trailing slash. */
    repoUrl: string;
    /** The branch the page comes from. */
    branch: string;
    /** Receives each link target that names a Markdown file or a directory with no docs page. */
    onBroken?: (target: string) => void;
};

const INLINE_LINK = /(!?)\[((?:[^\]\\]|\\.)*)\]\(\s*<?([^)\s>]+)>?((?:\s+"[^"]*")?)\s*\)/g;
const REFERENCE_DEFINITION = /^(\s{0,3}\[(?!\^)[^\]]+\]:\s*)<?(\S+?)>?(\s+.*)?$/;

/**
 * Rewrite one link target so it works on the site.
 *
 * A target that names a docs page becomes that page's site URL. Any other relative target
 * becomes a link to the file on GitHub, because the site does not hold it. An absolute URL,
 * an in-page anchor, and a root-relative path stay as they are.
 */
export function rewriteTarget(target: string, isImage: boolean, context: LinkContext): string {
    if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('#') || target.startsWith('/')) {
        return target;
    }

    const hashAt = target.indexOf('#');
    const path = hashAt === -1 ? target : target.slice(0, hashAt);
    const hash = hashAt === -1 ? '' : target.slice(hashAt);
    const resolved = resolveRelative(context.file, path);
    const repoPath = resolved === null ? null : posix.join(context.root, resolved);

    if (resolved !== null && !isImage) {
        const page = pageFor(context.pages, resolved);

        if (page !== undefined) {
            return page + hash;
        }

        if (resolved.endsWith('.md') || !posix.basename(resolved).includes('.')) {
            context.onBroken?.(target);
        }
    }

    const fromRepoRoot = repoPath ?? posix.join(context.root, posix.dirname(context.file), path);
    const normalized = posix.normalize(fromRepoRoot);

    if (normalized.startsWith('../')) {
        return target;
    }

    if (isImage) {
        return `${context.repoUrl.replace('https://github.com/', 'https://raw.githubusercontent.com/')}/${context.branch}/${normalized}`;
    }

    return `${context.repoUrl}/blob/${context.branch}/${normalized}${hash}`;
}

/**
 * Rewrite every inline link, image, and reference definition in a Markdown page.
 *
 * A footnote definition is not a link, so it stays as it is.
 *
 * Code fences and inline code spans are left as they are.
 */
export function rewriteLinks(markdown: string, context: LinkContext): string {
    return markLines(markdown)
        .map(({ text, inCode }) => {
            if (inCode) {
                return text;
            }

            const definition = REFERENCE_DEFINITION.exec(text);

            if (definition) {
                return `${definition[1]}${rewriteTarget(definition[2], false, context)}${definition[3] ?? ''}`;
            }

            return text
                .split(/(`+[^`]*`+)/)
                .map((part, index) =>
                    index % 2 === 1
                        ? part
                        : part.replace(
                              INLINE_LINK,
                              (_match, bang: string, label: string, target: string, title: string) =>
                                  `${bang}[${label}](${rewriteTarget(target, bang === '!', context)}${title})`,
                          ),
                )
                .join('');
        })
        .join('\n');
}
