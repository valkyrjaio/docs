/*
 * This file is part of the Valkyrja Docs package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { MarkdownRenderer } from 'vitepress';

import { configureMarkdown, safeHtml } from '../site/.vitepress/theme/html.ts';

describe('safeHtml', () => {
    it('keeps a centered diagram as it is, with the image closed', () => {
        assert.equal(
            safeHtml('<p align="center"><a href="https://x.test" target="_blank">\n    <img src="https://x.test/a.svg" width="100%">\n</a></p>'),
            '<p align="center"><a href="https://x.test" target="_blank">\n    <img src="https://x.test/a.svg" width="100%" />\n</a></p>',
        );
    });

    it('keeps an anchor link and a srcset whose every candidate is absolute', () => {
        assert.equal(safeHtml('<a href="#top">top</a>'), '<a href="#top">top</a>');
        assert.equal(
            safeHtml('<picture><source srcset="https://x.test/a.png 1x, https://x.test/b.png 2x"></picture>'),
            '<picture><source srcset="https://x.test/a.png 1x, https://x.test/b.png 2x" /></picture>',
        );
    });

    it('shows an unknown tag as text, in its own case', () => {
        assert.equal(safeHtml('<p>A & B <Foo></p>'), '<p>A &amp; B &lt;Foo&gt;</p>');
    });

    it('shows a processing instruction, a declaration, and CDATA whole as text', () => {
        assert.equal(safeHtml('<?php echo 1;'), '&lt;?php echo 1;');
        assert.equal(safeHtml('<!DOCTYPE html>'), '&lt;!DOCTYPE html&gt;');
        assert.equal(safeHtml('<![CDATA[ a & b ]]>'), '&lt;![CDATA[ a &amp; b ]]&gt;');
    });

    it('drops a comment, including one that closes at once', () => {
        assert.equal(safeHtml('<!-- note -->'), '');
        assert.equal(
            safeHtml('<div><!--><img src="https://x.test/a.png" onerror="alert(1)">--></div>'),
            '<div><img src="https://x.test/a.png" />--&gt;</div>',
        );
    });

    it('closes an open tag and drops a stray closing tag', () => {
        assert.equal(safeHtml('<b>'), '<b></b>');
        assert.equal(safeHtml('</div>'), '');
    });

    it('drops an attribute that is not on the allowlist, however it is spelled', () => {
        assert.equal(safeHtml('<div style="color: red" onclick="x">a</div>'), '<div>a</div>');
        assert.equal(safeHtml('<img/onerror=alert(1) src="https://x.test/a.png">'), '<img src="https://x.test/a.png" />');
        assert.equal(safeHtml('<img src="https://x.test/a.png"onerror=alert(1)>'), '<img src="https://x.test/a.png" />');
    });

    it('drops a relative, root-relative, protocol-relative, or script URL, and an anchor on an image', () => {
        assert.equal(safeHtml('<img src="diagram.svg">'), '<img />');
        assert.equal(safeHtml('<a href="/elsewhere">x</a>'), '<a>x</a>');
        assert.equal(safeHtml('<a href="//x.test">x</a>'), '<a>x</a>');
        assert.equal(safeHtml('<a href="javascript:alert(1)">x</a>'), '<a>x</a>');
        assert.equal(safeHtml('<img src="#x" srcset="#a">'), '<img />');
        assert.equal(safeHtml('<picture><source srcset="#a 1x"></picture>'), '<picture><source /></picture>');
        assert.equal(safeHtml('<picture><source srcset="https://x.test/a.png 1x, b.png 2x"></picture>'), '<picture><source /></picture>');
    });

    it('writes a tag split by a Unicode space as ASCII-spaced HTML or as text', () => {
        assert.equal(safeHtml('<span title="x" >y</span>'), '<span title="x">y</span>');
        assert.equal(safeHtml('<div>\n<span title="x">y</span>\n</div>'), '<div>\n&lt;span title="x"&gt;y\n</div>');
    });
});

describe('configureMarkdown', () => {
    it('sends raw HTML through safeHtml and wraps the page in v-pre', () => {
        const md = {
            renderer: { rules: {} },
            render: (source: string) => `<p>${source}</p>`,
        } as unknown as MarkdownRenderer;

        configureMarkdown(md);

        const token = { content: '<img src="x" onerror="alert(1)">' };
        const rules = md.renderer.rules as Record<string, (tokens: { content: string }[], index: number) => string>;

        assert.equal(rules.html_block!([token], 0), safeHtml(token.content));
        assert.equal(rules.html_inline!([token], 0), safeHtml(token.content));
        assert.doesNotMatch(rules.html_block!([token], 0), /onerror/);
        assert.equal(md.render('{{ name }}'), '<div v-pre><p>{{ name }}</p></div>');
    });
});
