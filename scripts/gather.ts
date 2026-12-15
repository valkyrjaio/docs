/*
 * This file is part of the Valkyrja Docs package.
 *
 * Copyright (c) 2016-present Melech Mizrachi
 *
 * Released under the MIT License. See LICENSE.md for details.
 */

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { build, type Sources } from './lib/build.ts';

const projectRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const sources = JSON.parse(readFileSync(join(projectRoot, 'sources.json'), 'utf8')) as Sources;

build({
    sources,
    pattern: process.env.SUPPORTED_VERSIONS ?? '',
    repoBase: process.env.DOCS_REPO_BASE ?? `https://github.com/${sources.owner}`,
    siteDir: join(projectRoot, 'site'),
    cacheDir: join(projectRoot, '.cache', 'sources'),
    log: (line) => console.log(line),
    warn: (line) => console.warn(line),
});
