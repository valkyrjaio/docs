/*
 * This file is part of the Valkyrja Docs package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

export type Line = {
    text: string;
    /** Whether the line opens, closes, or sits inside a fenced code block. */
    inCode: boolean;
};

/**
 * Split a Markdown page into lines, and mark each line that belongs to a fenced code block.
 *
 * A fence closes only on the marker character that opened it, repeated at least as many times,
 * the same way CommonMark closes a fence.
 */
export function markLines(markdown: string): Line[] {
    let fence: string | null = null;

    return markdown.split('\n').map((text) => {
        const marker = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(text);

        if (fence === null) {
            if (marker && !(marker[1]![0] === '`' && marker[2]!.includes('`'))) {
                fence = marker[1]!;

                return { text, inCode: true };
            }

            return { text, inCode: false };
        }

        if (marker && marker[1]![0] === fence[0] && marker[1]!.length >= fence.length && marker[2]!.trim() === '') {
            fence = null;
        }

        return { text, inCode: true };
    });
}
