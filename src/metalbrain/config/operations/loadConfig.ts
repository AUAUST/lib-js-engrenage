import { createConfigLoader } from "#foundation/config";
import { createMetalbrainConfig } from "#metalbrain/config/factories/createMetalbrainConfig.ts";
import { findCheckout } from "#metalbrain/hooks";
import type { WarningContext } from "#foundation/options";
import type { MetalbrainConfig } from "#metalbrain/config/apis";
import type { Directory } from "#types";

function createRootCheck(start: Directory) {
  const checkout = findCheckout(start);

  return async (directory: Directory): Promise<boolean> => {
    const { root = start } = (await checkout) ?? {};

    return directory === root;
  };
}

const loader = createConfigLoader({
  name: "metalbrain",
  forms: ["root", "directory"],
  createRootCheck,
  missing: () => {},
});

/**
 * Loads metalbrain's config for `start`, an absolute path: the nearest one up to
 * the Git root, or in `start` alone outside a repository; `undefined` when there
 * is none. Its options are checked once loaded, warning through `context`.
 *
 * @throws {Error} The file fails to import, or exports no object.
 */
export async function loadConfig(
  start: Directory,
  context: WarningContext,
): Promise<MetalbrainConfig | undefined> {
  const { root, file, input } = await loader.load(start);

  return file === undefined
    ? undefined
    : createMetalbrainConfig(
        {
          root,
          file,
          input,
        },
        context,
      );
}
