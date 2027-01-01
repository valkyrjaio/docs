/*
 * This file is part of the Valkyrja Site package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

/**
 * The style of the website's own pages and of the pages that open documentation.
 */
export const pagesStyle = `
.landing {
    margin: 0 auto;
    padding: 0 24px 96px;
    max-width: 1200px;
}

.landing section {
    margin-top: 88px;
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

.landing h3 {
    font-size: 17px;
    font-weight: 600;
    line-height: 1.4;
}

.landing .section-text {
    margin-top: 12px;
    max-width: 680px;
    color: var(--vp-c-text-2);
}

.landing .landing-hero {
    display: grid;
    gap: 48px;
    align-items: center;
    margin-top: 0;
    padding-top: 72px;
}

.landing .hero-words {
    min-width: 0;
    max-width: 680px;
}

.landing .eyebrow {
    margin-bottom: 12px;
    color: var(--vp-c-brand-1);
    font-size: 14px;
    font-weight: 600;
}

.landing .hero-text {
    margin-top: 20px;
    max-width: 680px;
    color: var(--vp-c-text-2);
    font-size: 19px;
    line-height: 1.6;
}

.landing .hero-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 32px;
}

.landing .action {
    padding: 10px 20px;
    border: 1px solid var(--vp-c-divider);
    border-radius: 8px;
    font-size: 15px;
    font-weight: 600;
    transition: border-color 0.2s, background-color 0.2s;
}

.landing .action:hover {
    border-color: var(--vp-c-brand-1);
}

.landing .action.primary {
    border-color: var(--vp-c-brand-3);
    background: var(--vp-c-brand-3);
    color: var(--vp-button-brand-text);
}

.landing .action.primary:hover {
    border-color: var(--vp-button-brand-hover-bg);
    background: var(--vp-button-brand-hover-bg);
}

.landing .hero-note {
    margin-top: 24px;
    max-width: 560px;
    color: var(--vp-c-text-2);
    font-size: 14px;
    line-height: 1.6;
}

.landing .landing-code {
    min-width: 0;
}

.landing .hero-image {
    border-radius: 12px;
    width: 100%;
    max-width: 480px;
}

.landing section > .landing-code {
    margin-top: 24px;
}

.landing .landing-code .vp-code-group {
    margin: 0;
}

.landing .landing-code .vp-code-group .tabs,
.landing .landing-code .vp-code-group div[class*='language-'] {
    margin-right: 0;
    margin-left: 0;
}

.landing .feature-grid {
    display: grid;
    gap: 40px 48px;
    margin-top: 32px;
}

.landing .feature p,
.landing .card p {
    margin-top: 8px;
    color: var(--vp-c-text-2);
    font-size: 15px;
    line-height: 1.65;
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

.landing .command {
    margin-top: 24px;
    border: 1px solid var(--vp-c-divider);
    border-radius: 8px;
    padding: 18px 24px;
    overflow-x: auto;
    background: var(--vp-code-block-bg);
    font-family: var(--vp-font-family-mono);
    font-size: 15px;
}

.landing .text-link {
    display: inline-block;
    margin-top: 20px;
    color: var(--vp-c-brand-1);
    font-size: 15px;
    font-weight: 600;
}

.landing .text-link:hover {
    text-decoration: underline;
}

.landing .cards {
    gap: 20px;
}

.landing .card-link {
    margin-top: auto;
    padding-top: 20px;
    color: var(--vp-c-brand-1);
    font-size: 14px;
    font-weight: 600;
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

.landing .components:not(:has(.feature)) {
    display: none;
}

.landing .component-links {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 16px;
    margin-top: 10px;
}

.landing .component-links a {
    color: var(--vp-c-brand-1);
    font-size: 14px;
    font-weight: 600;
}

.landing .component-links a:hover {
    text-decoration: underline;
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
    margin-top: 32px;
}

.landing .versions:empty {
    display: none;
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

    .landing .feature-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

@media (min-width: 960px) {
    .landing .feature-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    .landing .landing-hero {
        padding-top: 96px;
    }
}

/* A line of the code example is cut off when two columns share a narrower page. */
@media (min-width: 1152px) {
    .landing .landing-hero.two-columns {
        grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
    }
}
`;
