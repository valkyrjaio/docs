/*
 * This file is part of the Valkyrja Docs package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

/**
 * Return the version branches from `git ls-remote --heads` output that the support pattern keeps.
 *
 * The pattern is matched against the major number without anchors, the same way the release
 * sweep matches the SUPPORTED_VERSIONS variable with bash `=~`. The result is sorted newest
 * first. An empty pattern throws, because it would otherwise keep every branch. A POSIX
 * bracket class such as `[[:digit:]]` throws too, because a JavaScript regular expression
 * reads it as something else.
 *
 * @param lsRemote The output of `git ls-remote --heads`.
 * @param pattern  The SUPPORTED_VERSIONS regular expression, for example `2[6-9]`.
 */
export function supportedBranches(lsRemote: string, pattern: string): string[] {
    if (pattern.trim() === '') {
        throw new Error('The SUPPORTED_VERSIONS pattern is empty');
    }

    if (pattern.includes('[[:')) {
        throw new Error(`The SUPPORTED_VERSIONS pattern uses a POSIX bracket class: ${pattern}`);
    }

    const supported = new RegExp(pattern);

    return lsRemote
        .split('\n')
        .map((line) => /refs\/heads\/(\d+)\.x$/.exec(line.trim()))
        .filter((match): match is RegExpExecArray => match !== null && supported.test(match[1]!))
        .map((match) => Number(match[1]))
        .sort((left, right) => right - left)
        .map((major) => `${major}.x`);
}
