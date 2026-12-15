/*
 * This file is part of the Valkyrja Docs package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { supportedBranches } from '../scripts/lib/versions.ts';

const lsRemote = [
    'aaa\trefs/heads/master',
    'bbb\trefs/heads/25.x',
    'ccc\trefs/heads/26.x',
    'ddd\trefs/heads/27.x',
    'eee\trefs/heads/feature/26.x',
    'fff\trefs/heads/26.x-backup',
    '',
].join('\n');

describe('supportedBranches', () => {
    it('keeps the version branches whose major matches, newest first', () => {
        assert.deepEqual(supportedBranches(lsRemote, '2[6-9]'), ['27.x', '26.x']);
    });

    it('matches without anchors, the same way bash =~ does', () => {
        assert.deepEqual(supportedBranches(lsRemote, '6'), ['26.x']);
    });

    it('returns nothing when no branch matches', () => {
        assert.deepEqual(supportedBranches(lsRemote, '3[0-9]'), []);
    });

    it('throws for a POSIX bracket class, which a JavaScript pattern reads differently', () => {
        assert.throws(() => supportedBranches(lsRemote, '2[[:digit:]]'), /POSIX bracket class: 2\[\[:digit:\]\]/);
    });

    it('throws for an empty pattern', () => {
        assert.throws(() => supportedBranches(lsRemote, ' '), /SUPPORTED_VERSIONS pattern is empty/);
    });
});
