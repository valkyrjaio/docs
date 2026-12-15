/*
 * This file is part of the Valkyrja Docs package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import type { SidebarGroup } from './sidebar.ts';

export type SiteData = {
    /** Every version that holds documentation, newest first. */
    versions: string[];
    /** The newest version. */
    latest: string;
    /** Every language in the order the site lists them. */
    languages: { id: string; label: string }[];
    /** The languages that hold documentation, keyed by version. */
    matrix: Record<string, string[]>;
    /** The sidebar, keyed by the URL prefix of one version and language. */
    sidebars: Record<string, SidebarGroup[]>;
    /** The GitHub edit URL, keyed by the page's source file relative to the site root. */
    editLinks: Record<string, string>;
};
