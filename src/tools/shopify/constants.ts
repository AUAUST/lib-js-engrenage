import type { File, Glob } from "#types";

export { shopifyCli } from "#constants";
export { typescript } from "#constants";

export const extensionsGlob = "extensions/*" satisfies Glob;

export const extensionsWorkspaceKey = `workspaces.globs.${extensionsGlob}`;

export const extensionsEnvironmentKey = `${extensionsWorkspaceKey}.environments.shopify-extensions`;

export const extensionTypesFile = "shopify.d.ts" satisfies File;

export const extensionTypesGlob = `**/${extensionTypesFile}` satisfies Glob;

export const appConfigGlob = "shopify.app*.toml" satisfies Glob;

export { directoryPlaceholder } from "#project/workspaces/constants";
