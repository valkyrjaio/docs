/*
 * This file is part of the Valkyrja Docs package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import { urlFor } from './site.ts';

export type RedirectPage = {
    /** The HTML file, relative to the built site. */
    file: string;
    html: string;
};

/**
 * Return an HTML page for each old address, which sends the reader to the page's address now.
 *
 * @param redirects The directory each old directory became, keyed by the old one.
 * @param pages     Every page's source file, relative to the site root.
 * @param base      The base path of the site, with a slash at each end.
 */
export function redirectPages(redirects: Record<string, string>, pages: string[], base: string): RedirectPage[] {
    return Object.entries(redirects).flatMap(([from, to]) =>
        pages
            .filter((page) => page.startsWith(`${to}/`))
            .map((page) => ({
                file: `${from}${page.slice(to.length)}`.replace(/\.md$/, '.html'),
                html: redirectHtml(base + urlFor(page)),
            })),
    );
}

function redirectHtml(url: string): string {
    // The script keeps the anchor, which a refresh drops, so the refresh is only for a reader without scripts.
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Page moved</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${url}">
<script>location.replace(${JSON.stringify(url)} + location.search + location.hash)</script>
<noscript><meta http-equiv="refresh" content="0; url=${url}"></noscript>
</head>
<body><p>This page moved to <a href="${url}">${url}</a>.</p></body>
</html>
`;
}
