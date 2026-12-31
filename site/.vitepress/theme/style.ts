/*
 * This file is part of the Valkyrja Docs package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

/**
 * The site's brand colors, wide layout, and sub-header style, written into the head of every page.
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

/* The sidebar sits at the left edge and the outline at the right edge, with the page centered between them. */
:root {
    --vp-layout-max-width: 100%;
}

.sub-header {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
    padding: 8px 24px;
    border-bottom: 1px solid var(--vp-c-gutter);
    background: var(--vp-c-bg);
}

/* The sub-header comes before the header in the page, and shows below it. */
.VPNav {
    order: -1;
}

/* VitePress removes the arrow of a select, so the background draws one. */
.sub-header select {
    padding: 4px 26px 4px 10px;
    border: 1px solid var(--vp-c-divider);
    border-radius: 6px;
    background: var(--vp-c-bg-soft) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23808080' stroke-width='2.5'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") no-repeat right 8px center / 12px;
    color: var(--vp-c-text-1);
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
}

.sub-header select:hover {
    border-color: var(--vp-c-brand-1);
}

.sub-header a {
    margin-left: auto;
    color: var(--vp-c-text-2);
    font-size: 13px;
    font-weight: 500;
}

.sub-header a:hover {
    color: var(--vp-c-brand-1);
}

@media (min-width: 960px) {
    /* VitePress moves everything below the header down by this height. */
    :root:has(.sub-header) {
        --vp-layout-top-height: 48px;
    }

    .VPNav.VPNav {
        top: 0;
    }

    /* The sidebar starts below both bars, so its scrollbar does not show between them. */
    .Layout .VPSidebar.VPSidebar {
        top: calc(var(--vp-nav-height) + var(--vp-layout-top-height, 0px));
        padding-top: 16px;
    }

    .Layout .VPSidebar .curtain.curtain {
        display: none;
    }

    /* The background reaches behind the header, so the page does not show in a gap between the bars. */
    .sub-header {
        position: fixed;
        top: 0;
        left: 0;
        z-index: var(--vp-z-index-nav);
        flex-wrap: nowrap;
        padding: var(--vp-nav-height) 32px 0;
        width: 100%;
        height: calc(var(--vp-nav-height) + var(--vp-layout-top-height));
    }

    /* The line below the header spans the whole width, because the sub-header does. */
    .VPNavBar .title.title {
        border-bottom-color: transparent;
    }

    .VPNavBar .divider.divider {
        padding-left: 0;
    }
}
`;
