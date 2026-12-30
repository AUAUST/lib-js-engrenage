import { freeze } from "@auaust/toolkit/object";
import type { SiteContribution } from "@auaust/metalbrain/instructions";

import { engrenage, siteVersion } from "#constants";
import type { File, Glob } from "#types";

export const extensionsGlob = "extensions/*" satisfies Glob;

export const extensionsEnvironment = "shopify-extensions";

export const extensionTypesFile = "shopify.d.ts" satisfies File;

export const extensionTypesGlob = `**/${extensionTypesFile}` satisfies Glob;

export const appConfigGlob = "shopify.app*.toml" satisfies Glob;

const docsHosts = freeze(["shopify.dev"] as const);

/**
 * The sites of Shopify's docs, for a project building an app.
 */
export const appDocsSites = freeze({
  version: siteVersion,
  entries: [
    {
      package: engrenage,
      name: "shopify-docs",
      hosts: docsHosts,
    },
  ],
} as const satisfies {
  readonly version: string;
  readonly entries: readonly SiteContribution[];
});

/**
 * The sites of Shopify's docs, for a project building a theme.
 */
export const themeDocsSites = freeze({
  version: siteVersion,
  entries: [
    {
      package: engrenage,
      name: "shopify-theme-docs",
      hosts: docsHosts,
    },
  ],
} as const satisfies {
  readonly version: string;
  readonly entries: readonly SiteContribution[];
});
