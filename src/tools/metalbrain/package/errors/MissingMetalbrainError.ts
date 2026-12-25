import type { File } from "#types";

/**
 * The `package.json` at `manifest` declares metalbrain's package, which
 * is not installed.
 */
export class MissingMetalbrainError extends Error {
  override readonly name = "MissingMetalbrainError";

  constructor(manifest: File) {
    super(
      `${manifest} declares @auaust/metalbrain, which is not installed: run \`pnpm install\``,
    );
  }
}
