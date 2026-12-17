/*
 * This file is part of the Valkyrja Docs package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import { posix } from 'node:path';

import { markLines } from './markdown.ts';
import { decodeTarget, ENCODED_SLASH, pageFor, resolveRelative } from './pages.ts';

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

const TARGET = String.raw`\(\s*<?([^)\s>]+)>?((?:\s+"[^"]*")?)\s*\)`;
const IMAGE = new RegExp(String.raw`!\[((?:[^\]\\]|\\.)*)\]` + TARGET, 'g');
const LINK = new RegExp(String.raw`\[((?:[^\[\]\\]|\\.)*)\]` + TARGET, 'g');
const CODE_SPAN = /(?<!`)(`+)(?!`)([\s\S]*?[^`])\1(?!`)/g;
// Each code span and each image is set aside behind a private-use marker, so a link label
// can hold either one and the link still matches.
const HOLD = /\uE000(\d+)\uE001/g;

const ENCODED_SLASH_ESCAPED = new RegExp(encodeURIComponent(ENCODED_SLASH), 'g');
// A nested list item can sit at any indent, so only the list marker takes any indent.
const BLOCK_START = /^(?:\s*(?:[-*+]|\d+[.)])(?:\s|$)| {0,3}(?:\||#{1,6}(?:\s|$)|(?:[-*_]\s*){3,}$))/;
const QUOTE = /^ {0,3}>/;
const ONE_LINE_BLOCK = /^ {0,3}(?:#{1,6}(?:\s|$)|=+\s*$|(?:[-*_]\s*){3,}$)/;
const REFERENCE_DEFINITION = /^(\s{0,3}\[(?!\^)[^\]]+\]:\s*)<?(\S+?)>?(\s+.*)?$/;

// A code span binds tighter than a link, so a target that holds one is not a link.
function holdsCode(target: string): boolean {
    return target.includes('\uE000');
}

/**
 * Rewrite one link target so it works on the site.
 *
 * A target that names a docs page becomes that page's site URL. Any other relative target
 * becomes a link to the file on GitHub, because the site does not hold it. A path that starts
 * with one slash starts at the repository root, as it does on GitHub. An absolute URL, a
 * protocol-relative URL, and an in-page anchor stay as they are.
 */
export function rewriteTarget(target: string, isImage: boolean, context: LinkContext): string {
    if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('#') || target.startsWith('//')) {
        return target;
    }

    if (target.startsWith('/')) {
        const hashAt = target.indexOf('#');
        const path = hashAt === -1 ? target : target.slice(0, hashAt);
        const hash = hashAt === -1 ? '' : target.slice(hashAt);
        const fromDirectory = posix.join(context.root, posix.dirname(context.file));
        const relative = posix.relative(fromDirectory, path.slice(1)) || '.';

        return rewriteTarget(relative + hash, isImage, context);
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

    const fromRepoRoot = repoPath ?? posix.join(context.root, posix.dirname(context.file), decodeTarget(path));
    const normalized = posix.normalize(fromRepoRoot);

    if (normalized === '..' || normalized.startsWith('../')) {
        return target;
    }

    // The path is decoded, so each segment is encoded again for the URL. A parenthesis is
    // encoded too, because a bare one ends or unbalances the Markdown link that holds the URL.
    // An encoded slash comes back from decodeTarget as ENCODED_SLASH, and goes out as %2F.
    const encoded = (normalized === '.' ? '' : normalized)
        .split('/')
        .map((segment) =>
            encodeURIComponent(segment).replace(/\(/g, '%28').replace(/\)/g, '%29').replace(ENCODED_SLASH_ESCAPED, '%2F'),
        )
        .join('/');

    if (isImage) {
        return `${context.repoUrl.replace('https://github.com/', 'https://raw.githubusercontent.com/')}/${context.branch}/${encoded}`;
    }

    return `${context.repoUrl}/blob/${context.branch}/${encoded}${hash}`;
}

/**
 * Rewrite every inline link, image, and reference definition in a Markdown page.
 *
 * A footnote definition is not a link, so it stays as it is.
 *
 * Code fences and inline code spans are left as they are.
 */
export function rewriteLinks(markdown: string, context: LinkContext): string {
    const output: string[] = [];
    let paragraph: string[] = [];
    // A link's text can wrap onto the next line, so the lines of one paragraph are rewritten together.
    const flush = (): void => {
        if (paragraph.length > 0) {
            output.push(rewriteInline(paragraph.join('\n'), context));
            paragraph = [];
        }
    };

    for (const { text, inCode } of markLines(markdown)) {
        // A reference definition cannot interrupt a paragraph.
        const definition = inCode || paragraph.length > 0 ? null : REFERENCE_DEFINITION.exec(text);

        if (inCode || definition || text.trim() === '') {
            flush();
            output.push(
                definition ? `${definition[1]}${rewriteTarget(definition[2]!, false, context)}${definition[3] ?? ''}` : text,
            );
            continue;
        }

        // A code span cannot leave its block, so a line that starts a block starts a new group.
        // The lines of one blockquote stay together, so a link can wrap inside it.
        const previous = paragraph[paragraph.length - 1];
        const startsQuote = QUOTE.test(text) && (previous === undefined || !QUOTE.test(previous));

        if (BLOCK_START.test(text) || startsQuote) {
            flush();
        }

        paragraph.push(text);

        // A heading, a setext underline, and a thematic break are one line, so the next line starts a new group.
        if (ONE_LINE_BLOCK.test(text)) {
            flush();
        }
    }

    flush();

    return output.join('\n');
}

function rewriteInline(text: string, context: LinkContext): string {
    const held: string[] = [];
    const hold = (value: string): string => `\uE000${held.push(value) - 1}\uE001`;
    const restore = (value: string): string =>
        value.replace(HOLD, (match, index: string) => {
            const original = held[Number(index)];

            return original === undefined ? match : restore(original);
        });

    const rewritten = text
        .replace(CODE_SPAN, (span) => hold(span))
        .replace(IMAGE, (match, alt: string, target: string, title: string) =>
            hold(holdsCode(target) ? match : `![${alt}](${rewriteTarget(target, true, context)}${title})`),
        )
        .replace(LINK, (match, label: string, target: string, title: string) =>
            holdsCode(target) ? match : `[${label}](${rewriteTarget(target, false, context)}${title})`,
        );

    return restore(rewritten);
}
