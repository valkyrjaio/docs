/*
 * This file is part of the Valkyrja Docs package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import sanitize from 'sanitize-html';
import type { MarkdownRenderer } from 'vitepress';

const URL_ATTRIBUTES = ['href', 'src', 'srcset'];

function isAbsolute(url: string): boolean {
    return /^https?:\/\/[^\s,]+$/i.test(url.trim());
}

// An anchor is safe only on a link. On an image, VitePress turns `#x` into an import.
function isAllowedUrl(attribute: string, value: string): boolean {
    if (attribute === 'srcset') {
        return value.split(',').every((candidate) => isAbsolute(candidate.trim().split(/[ \t\n\f\r]+/)[0]!));
    }

    return isAbsolute(value) || (attribute === 'href' && /^#\S*$/.test(value.trim()));
}

const OPTIONS: sanitize.IOptions = {
    allowedTags: [
        'a', 'abbr', 'b', 'br', 'code', 'dd', 'del', 'details', 'div', 'dl', 'dt', 'em', 'hr', 'i', 'img',
        'kbd', 'li', 'ol', 'p', 'picture', 'pre', 'source', 'span', 'strong', 'sub', 'summary', 'sup',
        'table', 'tbody', 'td', 'th', 'thead', 'tr', 'ul',
    ],
    allowedAttributes: {
        '*': ['align', 'class', 'id', 'lang', 'title'],
        a: ['href', 'name', 'rel', 'target'],
        details: ['open'],
        img: ['alt', 'height', 'src', 'srcset', 'width'],
        source: ['media', 'srcset', 'type'],
        td: ['colspan', 'rowspan'],
        th: ['colspan', 'rowspan'],
    },
    allowedSchemes: ['http', 'https'],
    allowedSchemesAppliedToAttributes: URL_ATTRIBUTES,
    allowProtocolRelative: false,
    disallowedTagsMode: 'escape',
    // An escaped tag keeps its case, so the generic in List<String> reads as written.
    parser: { lowerCaseTags: false, lowerCaseAttributeNames: false },
    selfClosing: ['br', 'hr', 'img', 'source'],
    transformTags: {
        // VitePress turns a relative URL into an import, which fails the build when the file is
        // not in this repository, so only an absolute URL, or an anchor on a link, stays.
        '*': (tagName, attribs) => ({
            tagName,
            attribs: Object.fromEntries(
                Object.entries(attribs).filter(([name, value]) => !URL_ATTRIBUTES.includes(name) || isAllowedUrl(name, value)),
            ),
        }),
    },
};

/**
 * Return one token of raw HTML from a docs page, sanitized and written again as canonical HTML.
 *
 * Allowed tags keep their allowed attributes, and every other tag shows as text. A URL that is
 * not absolute is dropped, comments are dropped, and an open tag is closed. A token that holds
 * a processing instruction, a declaration, or CDATA shows whole as text. VitePress compiles
 * each page as a Vue template, so HTML in any other shape can stop the build or run script.
 */
export function safeHtml(content: string): string {
    // The sanitizer drops a processing instruction, a declaration, and CDATA, which would hide
    // text such as <?php from the reader, so a token that holds one shows whole as text.
    if (/<(\?|!(?!--))/.test(content)) {
        return content.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    return sanitize(content, OPTIONS);
}

/**
 * Set up a Markdown renderer for pages that come from the ports.
 *
 * Every raw HTML block and inline tag goes through safeHtml, and the rendered page is wrapped
 * in a v-pre element, so Vue does not read template syntax such as {{ name }} in the prose.
 */
export function configureMarkdown(md: MarkdownRenderer): void {
    md.renderer.rules.html_block = (tokens, index) => safeHtml(tokens[index]!.content);
    md.renderer.rules.html_inline = (tokens, index) => safeHtml(tokens[index]!.content);

    const render = md.render.bind(md);

    md.render = (source, env) => `<div v-pre>${render(source, env)}</div>`;
}
