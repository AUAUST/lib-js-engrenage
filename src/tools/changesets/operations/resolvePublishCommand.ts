import type { LoadedConfig } from "#project/config";

/**
 * Publishes the released packages, for a package with the `published` trait.
 */
export async function resolvePublishCommand(
  config: LoadedConfig,
): Promise<string | undefined> {
  const { published } = await config.resolve("traits");

  return published ? "changeset publish" : undefined;
}
