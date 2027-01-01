/*
 * This file is part of the Valkyrja Site package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

/**
 * The style of the pages that open documentation.
 */
export const pagesStyle = `
.landing {
    margin: 0 auto;
    padding: 0 24px 96px;
    max-width: 1200px;
}

.landing section {
    margin-top: 88px;
    scroll-margin-top: calc(var(--bars-height) + 24px);
}

.landing h1 {
    font-size: clamp(36px, 5vw, 56px);
    font-weight: 700;
    line-height: 1.1;
    letter-spacing: -0.025em;
    text-wrap: balance;
}

.landing h2 {
    font-size: 30px;
    font-weight: 600;
    line-height: 1.25;
    letter-spacing: -0.02em;
}

.landing .section-text {
    margin-top: 12px;
    max-width: 680px;
    color: var(--vp-c-text-2);
}

.landing .hero-text {
    margin-top: 20px;
    max-width: 680px;
    color: var(--vp-c-text-2);
    font-size: 19px;
    line-height: 1.6;
}

.landing .card {
    display: flex;
    flex-direction: column;
    padding: 24px;
    border: 1px solid var(--vp-c-divider);
    border-radius: 12px;
    background: var(--vp-c-bg-soft);
    transition: border-color 0.2s;
}

.landing .card:hover {
    border-color: var(--vp-c-brand-1);
}

.landing a:focus-visible {
    outline: 2px solid var(--vp-c-brand-1);
    outline-offset: 3px;
}

.landing .language-cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
    gap: 16px;
    margin-top: 24px;
}

.landing .language-card {
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
}

.landing .card-title {
    font-size: 17px;
    font-weight: 600;
}

.landing .card-arrow {
    color: var(--vp-c-text-3);
}

.landing .language-card:hover .card-arrow {
    color: var(--vp-c-brand-1);
}

.landing.docs-page {
    padding-top: 64px;
    max-width: 960px;
}

.landing.docs-page section {
    margin-top: 56px;
}

.landing.docs-page h2 {
    font-size: 24px;
}

.landing.docs-page h2 a:hover {
    color: var(--vp-c-brand-1);
}

.landing .version {
    margin-left: 4px;
    color: var(--vp-c-text-2);
    font-weight: 500;
}

.landing .versions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 16px;
}

.landing .versions a {
    display: block;
    padding: 6px 14px;
    border: 1px solid var(--vp-c-divider);
    border-radius: 8px;
    font-size: 14px;
    font-weight: 500;
}

.landing .versions a:hover {
    border-color: var(--vp-c-brand-1);
}

@media (min-width: 640px) {
    .landing {
        padding: 0 48px 120px;
    }
}
`;
