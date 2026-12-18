/*
 * This file is part of the Valkyrja Docs package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { describe, it } from 'node:test';

import { markLines } from '../scripts/lib/markdown.ts';

function codeFlags(markdown: string): boolean[] {
    return markLines(markdown).map((line) => line.inCode);
}

describe('markLines', () => {
    it('marks a fence and its content as code', () => {
        assert.deepEqual(codeFlags('a\n```php\nb\n```\nc'), [false, true, true, true, false]);
    });

    it('keeps a fence open across a shorter fence of the same marker', () => {
        assert.deepEqual(codeFlags('````md\n```\nb\n````\nc'), [true, true, true, true, false]);
    });

    it('keeps a fence open across a fence of the other marker', () => {
        assert.deepEqual(codeFlags('~~~\n```\n~~~\nc'), [true, true, true, false]);
    });

    it('does not close a fence on a marker that carries text', () => {
        assert.deepEqual(codeFlags('```\n``` php\n```\nc'), [true, true, true, false]);
    });

    it('does not open a fence on a backtick line whose info string holds a backtick', () => {
        assert.deepEqual(codeFlags('``` a`b\nc'), [false, false]);
    });

    it('does not open a fence indented four spaces', () => {
        assert.deepEqual(codeFlags('    ```\nc'), [false, false]);
    });
});

describe('the coverage gate', () => {
    it('measures every library file, because a test imports each one', async () => {
        const files = readdirSync(new URL('../scripts/lib/', import.meta.url));

        for (const file of files) {
            assert.equal(typeof (await import(`../scripts/lib/${file}`)), 'object');
        }

        assert.ok(files.length > 0);
    });
});
