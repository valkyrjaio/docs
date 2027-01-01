/*
 * This file is part of the Valkyrja Site package.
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

/* The bar is part of the header in the page, so it follows the skip link and the logo in the tab order. */
.sub-header {
    position: absolute;
    top: var(--vp-nav-height);
    left: 0;
    display: flex;
    gap: 8px;
    align-items: center;
    padding: 0 24px;
    border-top: 1px solid var(--vp-c-gutter);
    border-bottom: 1px solid var(--vp-c-gutter);
    width: 100%;
    height: 48px;
    background: var(--vp-c-bg);
    pointer-events: auto;
}

:root:has(.sub-header) .VPNav {
    margin-bottom: 48px;
}

/* The browser jumps to a heading by itself when a page loads, and it lands under the bars without this padding. */
:root {
    --bars-height: 48px;
    scroll-padding-top: calc(var(--bars-height) + 24px);
}

/* VitePress scrolls a heading to just below this element. It is as tall as the bars that stay at the top. */
.scroll-offset {
    position: fixed;
    top: 0;
    visibility: hidden;
    height: var(--bars-height);
}

/* VitePress removes the arrow of a select, so the background draws one. */
.sub-header select {
    min-width: 0;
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
    white-space: nowrap;
    color: var(--vp-c-text-2);
    font-size: 13px;
    font-weight: 500;
}

.sub-header a:hover {
    color: var(--vp-c-brand-1);
}

@media (max-width: 639px) {
    .sub-header {
        gap: 6px;
        padding: 0 16px;
    }

    .sub-header select {
        padding: 4px 20px 4px 8px;
        background-position: right 5px center;
    }

    .sub-header a span {
        display: none;
    }
}

@media (min-width: 960px) {
    /* VitePress moves everything below the header down by this height. */
    :root:has(.sub-header) {
        --vp-layout-top-height: 48px;
    }

    :root:has(.sub-header) .VPNav {
        top: 0;
        margin-bottom: 0;
    }

    /* The sidebar starts below both bars, so its scrollbar does not show between them. */
    .Layout .VPSidebar.VPSidebar {
        top: calc(var(--vp-nav-height) + var(--vp-layout-top-height, 0px));
        padding-top: 16px;
    }

    .Layout .VPSidebar .curtain.curtain {
        display: none;
    }

    /*
     * The background reaches behind the header, so the page does not show in a gap between the bars.
     * It covers the header's own line, so it draws one.
     */
    .sub-header {
        position: fixed;
        top: 0;
        z-index: -1;
        padding: var(--vp-nav-height) 32px 0;
        border-top: 0;
        background: linear-gradient(var(--vp-c-gutter), var(--vp-c-gutter)) 0 var(--vp-nav-height) / 100% 1px no-repeat var(--vp-c-bg);
        height: calc(var(--vp-nav-height) + var(--vp-layout-top-height));
    }

    :root {
        --bars-height: calc(var(--vp-nav-height) + var(--vp-layout-top-height, 0px) + 48px);
    }

    /* VitePress places this menu from the top of its bar, which starts behind the sub-header. */
    .VPLocalNav .VPLocalNavOutlineDropdown .items.items {
        top: calc(40px + var(--vp-layout-top-height, 0px));
        max-height: calc(100vh - var(--vp-nav-height) - var(--vp-layout-top-height, 0px) - 86px);
    }

    /* The sub-header's line spans the whole width, so the title draws none. */
    .VPNavBar .title {
        border-bottom-color: transparent !important;
    }
}

/* The bar that holds the "On this page" menu is hidden from this width. */
@media (min-width: 1280px) {
    :root {
        --bars-height: calc(var(--vp-nav-height) + var(--vp-layout-top-height, 0px));
    }
}
`;
