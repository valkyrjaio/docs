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
    --vp-c-brand-1: #8f6200;
    --vp-c-brand-2: #835a00;
    --vp-c-brand-3: #f9b713;
    --vp-c-brand-soft: rgba(249, 183, 19, 0.16);
    --vp-button-brand-text: #000000;
    --vp-button-brand-hover-text: #000000;
    --vp-button-brand-active-text: #000000;
    --vp-button-brand-hover-bg: #d89f10;
    --vp-button-brand-active-bg: #b37f00;
    --vp-home-hero-name-color: transparent;
    --vp-home-hero-name-background: linear-gradient(120deg, #b37f00 30%, #f9b713);
}

.dark {
    --vp-c-brand-1: #f9b713;
    --vp-c-brand-2: #d89f10;
    --vp-home-hero-name-background: linear-gradient(120deg, #f9b713 30%, #fcd257);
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
