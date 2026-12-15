/*
 * This file is part of the Valkyrja Docs package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

/**
 * The site's brand colors and the version switcher's style, written into the head of every page.
 */
export const style = `
:root {
    --vp-c-brand-1: #e8590c;
    --vp-c-brand-2: #f76707;
    --vp-c-brand-3: #fd7e14;
    --vp-c-brand-soft: rgba(247, 103, 7, 0.14);
    --vp-home-hero-name-color: transparent;
    --vp-home-hero-name-background: linear-gradient(120deg, #e8590c 30%, #fab005);
}

.dark {
    --vp-c-brand-1: #ff922b;
    --vp-c-brand-2: #fd7e14;
    --vp-c-brand-3: #f76707;
}

.version-switcher {
    display: flex;
    gap: 8px;
    align-items: center;
    margin-right: 12px;
}

.version-switcher select {
    padding: 4px 8px;
    border: 1px solid var(--vp-c-divider);
    border-radius: 6px;
    background: var(--vp-c-bg-soft);
    color: var(--vp-c-text-1);
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
}

.version-switcher select:hover {
    border-color: var(--vp-c-brand-1);
}
`;
