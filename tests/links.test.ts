/*
 * This file is part of the Valkyrja Docs package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { type LinkContext, rewriteLinks, rewriteTarget } from '../scripts/lib/links.ts';

function context(overrides: Partial<LinkContext> = {}): LinkContext {
    return {
        file: 'Http/README.md',
        root: 'src/Valkyrja',
        pages: new Map([
            ['Http/README.md', '/26.x/php/http/'],
            ['Application/README.md', '/26.x/php/application/'],
            ['GETTING_STARTED.md', '/26.x/php/getting-started'],
        ]),
        repoUrl: 'https://github.com/valkyrjaio/valkyrja-php',
        branch: '26.x',
        ...overrides,
    };
}

describe('rewriteTarget', () => {
    it('leaves an absolute URL, a protocol-relative URL, and an anchor alone', () => {
        assert.equal(rewriteTarget('https://example.com/a.md', false, context()), 'https://example.com/a.md');
        assert.equal(rewriteTarget('mailto:someone@example.com', false, context()), 'mailto:someone@example.com');
        assert.equal(rewriteTarget('#routing', false, context()), '#routing');
        assert.equal(rewriteTarget('//example.com/a.png', true, context()), '//example.com/a.png');
    });

    it('resolves a path that starts with a slash from the repository root', () => {
        assert.equal(rewriteTarget('/src/Valkyrja/Application/README.md#boot', false, context()), '/26.x/php/application/#boot');
        assert.equal(rewriteTarget('/src/Valkyrja/Http/README.md', false, context()), '/26.x/php/http/');
        assert.equal(rewriteTarget('/src/Valkyrja/Http', false, context()), '/26.x/php/http/');
        assert.equal(
            rewriteTarget('/composer.json', false, context()),
            'https://github.com/valkyrjaio/valkyrja-php/blob/26.x/composer.json',
        );
        assert.equal(
            rewriteTarget('/art/logo.png', true, context()),
            'https://raw.githubusercontent.com/valkyrjaio/valkyrja-php/26.x/art/logo.png',
        );
        assert.equal(rewriteTarget('/', false, context()), 'https://github.com/valkyrjaio/valkyrja-php/blob/26.x/');
        assert.equal(rewriteTarget('/#top', false, context()), 'https://github.com/valkyrjaio/valkyrja-php/blob/26.x/#top');
        assert.equal(rewriteTarget('../../../..', false, context()), '../../../..');
        assert.equal(
            rewriteTarget('/go.mod', false, context({ root: '', file: 'README.md' })),
            'https://github.com/valkyrjaio/valkyrja-php/blob/26.x/go.mod',
        );
    });

    it('maps a docs page to its site URL and keeps the anchor', () => {
        assert.equal(rewriteTarget('../Application/README.md#configuration', false, context()), '/26.x/php/application/#configuration');
        assert.equal(rewriteTarget('../GETTING_STARTED.md', false, context()), '/26.x/php/getting-started');
    });

    it('maps a directory to the README page inside it', () => {
        assert.equal(rewriteTarget('../Application', false, context()), '/26.x/php/application/');
    });

    it('links a file the site does not hold to GitHub', () => {
        assert.equal(
            rewriteTarget('Request.php#L10', false, context()),
            'https://github.com/valkyrjaio/valkyrja-php/blob/26.x/src/Valkyrja/Http/Request.php#L10',
        );
    });

    it('links a file above the docs root to GitHub', () => {
        assert.equal(
            rewriteTarget('../../../composer.json', false, context()),
            'https://github.com/valkyrjaio/valkyrja-php/blob/26.x/composer.json',
        );
    });

    it('leaves a target that leaves the repository alone', () => {
        assert.equal(rewriteTarget('../../../../outside.md', false, context()), '../../../../outside.md');
    });

    it('encodes a file name that holds a space, a percent sign, or a number sign', () => {
        assert.equal(
            rewriteTarget('Two%20Words.txt', false, context()),
            'https://github.com/valkyrjaio/valkyrja-php/blob/26.x/src/Valkyrja/Http/Two%20Words.txt',
        );
        assert.equal(
            rewriteTarget('100%.png', true, context()),
            'https://raw.githubusercontent.com/valkyrjaio/valkyrja-php/26.x/src/Valkyrja/Http/100%25.png',
        );
        assert.equal(
            rewriteTarget('a%23b.txt', false, context()),
            'https://github.com/valkyrjaio/valkyrja-php/blob/26.x/src/Valkyrja/Http/a%23b.txt',
        );
        assert.equal(
            rewriteTarget('a%2Fb.txt', false, context()),
            'https://github.com/valkyrjaio/valkyrja-php/blob/26.x/src/Valkyrja/Http/a%2Fb.txt',
        );
        assert.equal(
            rewriteTarget('a%252Fb.txt', false, context()),
            'https://github.com/valkyrjaio/valkyrja-php/blob/26.x/src/Valkyrja/Http/a%252Fb.txt',
        );
        assert.equal(
            rewriteTarget('a%28b%29.txt', false, context()),
            'https://github.com/valkyrjaio/valkyrja-php/blob/26.x/src/Valkyrja/Http/a%28b%29.txt',
        );
        assert.equal(
            rewriteTarget('../../../a%23b.txt#top', false, context()),
            'https://github.com/valkyrjaio/valkyrja-php/blob/26.x/a%23b.txt#top',
        );
    });

    it('serves an image from raw GitHub content', () => {
        assert.equal(
            rewriteTarget('diagram.svg', true, context()),
            'https://raw.githubusercontent.com/valkyrjaio/valkyrja-php/26.x/src/Valkyrja/Http/diagram.svg',
        );
    });

    it('does not map an image to a page even when the path matches one', () => {
        assert.equal(
            rewriteTarget('README.md', true, context()),
            'https://raw.githubusercontent.com/valkyrjaio/valkyrja-php/26.x/src/Valkyrja/Http/README.md',
        );
    });

    it('reports a Markdown file or a directory that has no page', () => {
        const broken: string[] = [];
        const reporting = context({ onBroken: (target) => broken.push(target) });

        rewriteTarget('../Missing/README.md', false, reporting);
        rewriteTarget('../Missing', false, reporting);
        rewriteTarget('Request.php', false, reporting);
        rewriteTarget('../GETTING_STARTED.md', false, reporting);

        assert.deepEqual(broken, ['../Missing/README.md', '../Missing']);
    });

    it('does not fail on a broken target when nothing listens', () => {
        assert.equal(
            rewriteTarget('../Missing.md', false, context()),
            'https://github.com/valkyrjaio/valkyrja-php/blob/26.x/src/Valkyrja/Missing.md',
        );
    });

    it('resolves against the repository root when the docs root is the repository', () => {
        assert.equal(
            rewriteTarget('go.mod', false, context({ file: 'README.md', root: '' })),
            'https://github.com/valkyrjaio/valkyrja-php/blob/26.x/go.mod',
        );
    });
});

describe('rewriteLinks', () => {
    it('rewrites inline links, images, and titles', () => {
        const source = 'See [the app](../Application/README.md "App") and ![chart](chart.png).';

        assert.equal(
            rewriteLinks(source, context()),
            'See [the app](/26.x/php/application/ "App") and ![chart](https://raw.githubusercontent.com/valkyrjaio/valkyrja-php/26.x/src/Valkyrja/Http/chart.png).',
        );
    });

    it('rewrites an angle-bracketed target', () => {
        assert.equal(rewriteLinks('[a](<../GETTING_STARTED.md>)', context()), '[a](/26.x/php/getting-started)');
    });

    it('rewrites a reference definition and keeps its title', () => {
        assert.equal(rewriteLinks('[app]: ../Application/README.md "The app"', context()), '[app]: /26.x/php/application/ "The app"');
        assert.equal(rewriteLinks('[app]: <../Application/README.md>', context()), '[app]: /26.x/php/application/');
    });

    it('leaves a code fence alone, including a fence of the other marker inside it', () => {
        const source = ['```md', '[a](../GETTING_STARTED.md)', '~~~', '```', '[b](../GETTING_STARTED.md)'].join('\n');

        assert.equal(
            rewriteLinks(source, context()),
            ['```md', '[a](../GETTING_STARTED.md)', '~~~', '```', '[b](/26.x/php/getting-started)'].join('\n'),
        );
    });

    it('leaves a longer fence alone across a shorter fence inside it', () => {
        const source = ['````md', '```', '[a](../GETTING_STARTED.md)', '````', '[b](../GETTING_STARTED.md)'].join('\n');

        assert.equal(
            rewriteLinks(source, context()),
            ['````md', '```', '[a](../GETTING_STARTED.md)', '````', '[b](/26.x/php/getting-started)'].join('\n'),
        );
    });

    it('leaves a footnote definition alone', () => {
        assert.equal(rewriteLinks('[^1]: See the docs.', context()), '[^1]: See the docs.');
    });

    it('leaves an inline code span alone', () => {
        assert.equal(
            rewriteLinks('`[a](../GETTING_STARTED.md)` and [b](../GETTING_STARTED.md)', context()),
            '`[a](../GETTING_STARTED.md)` and [b](/26.x/php/getting-started)',
        );
    });

    it('leaves a link or an image whose target holds a code span as it is', () => {
        assert.equal(rewriteLinks('[x](`a`) and ![y](`b`)', context()), '[x](`a`) and ![y](`b`)');
    });

    it('rewrites a link around an image whose target holds a code span', () => {
        assert.equal(
            rewriteLinks('[![i](`a`)](b.txt)', context()),
            '[![i](`a`)](https://github.com/valkyrjaio/valkyrja-php/blob/26.x/src/Valkyrja/Http/b.txt)',
        );
    });

    it('rewrites a link whose text wraps onto the next line, and keeps every line', () => {
        const source = ['See [the', 'app](../Application/README.md) here.', '', '`a', '', 'b` [c](../GETTING_STARTED.md)'].join('\n');

        assert.equal(
            rewriteLinks(source, context()),
            ['See [the', 'app](/26.x/php/application/) here.', '', '`a', '', 'b` [c](/26.x/php/getting-started)'].join('\n'),
        );
    });

    it('keeps a stray backtick inside its own block', () => {
        const target = '[l](../Application/README.md)';
        const rewritten = '[l](/26.x/php/application/)';
        const cases = [
            ['- see `foo', `- ${target} and \`bar\``],
            ['| a | `x |', `| ${target} | \`y |`],
            ['# Head `x', `${target} \`y\``],
            ['> quote `x', `> ${target}`],
            ['1. one `x', `2. ${target}`],
            ['para `x', '***', `${target}`],
            ['1. a `x', `    - ${target} \`y\``],
            ['- a `x', `    - ${target} \`y\``],
            ['Title `x', '===', `${target} \`y\``],
            ['para `x', `> ${target} \`y\``],
        ];

        for (const lines of cases) {
            assert.equal(rewriteLinks(lines.join('\n'), context()), lines.join('\n').replace(target, rewritten));
        }
    });

    it('rewrites a link that wraps inside a blockquote', () => {
        assert.equal(
            rewriteLinks('> see [the\n> docs](../Application/README.md)', context()),
            '> see [the\n> docs](/26.x/php/application/)',
        );
    });

    it('rewrites a link that wraps from a list item onto a lazy line', () => {
        assert.equal(rewriteLinks('- [a\nb](../Application/README.md)', context()), '- [a\nb](/26.x/php/application/)');
    });

    it('rewrites a reference definition after a thematic break', () => {
        assert.equal(rewriteLinks('para\n---\n[a]: ../Application/README.md', context()), 'para\n---\n[a]: /26.x/php/application/');
    });

    it('reads a definition-shaped line inside a paragraph as text', () => {
        assert.equal(rewriteLinks('para\n[a]: ../Application/README.md', context()), 'para\n[a]: ../Application/README.md');
    });

    it('rewrites a link whose label holds a code span', () => {
        assert.equal(
            rewriteLinks('See [`Application`](../Application/README.md) and ``a`b``.', context()),
            'See [`Application`](/26.x/php/application/) and ``a`b``.',
        );
    });

    it('rewrites an image inside a link label and the link around it', () => {
        assert.equal(
            rewriteLinks('[![logo](logo.png "Logo")](../Application/README.md)', context()),
            '[![logo](https://raw.githubusercontent.com/valkyrjaio/valkyrja-php/26.x/src/Valkyrja/Http/logo.png "Logo")](/26.x/php/application/)',
        );
    });

    it('leaves text that looks like a held marker as it is', () => {
        assert.equal(rewriteLinks('\uE0007\uE001 [a](../GETTING_STARTED.md)', context()), '\uE0007\uE001 [a](/26.x/php/getting-started)');
    });
});
