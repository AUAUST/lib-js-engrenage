import { freeze } from "@auaust/toolkit/object";

import { createConfigLoader } from "#foundation/config";
import { validate, type WarningContext } from "#foundation/options";
import { metalbrainSchema } from "#metalbrain/config/config/schemas/metalbrainSchema.ts";
import { findCheckout } from "#metalbrain/hooks";
import { resolveLabels } from "#metalbrain/planning";
import type { MetalbrainConfig } from "#metalbrain/config/types";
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
 * Loads metalbrain's config for `start`, an absolute path: the nearest one
 * up to the Git root, or in `start` alone outside a repository; `undefined`
 * when there is none.
 *
 * @throws {Error} The file fails to import or states an invalid option.
 */
export async function loadConfig(
  start: Directory,
  context: WarningContext,
): Promise<MetalbrainConfig | undefined> {
  const { root, file, input } = await loader.load(start);

  if (file === undefined) {
    return;
  }

  const options = metalbrainSchema.resolve(
    validate(metalbrainSchema.schema, input, file),
    { ...context, repository: undefined },
    file,
  );

  return freeze({
    root,
    file,
    options: {
      ...options,
      github: {
        ...options.github,
        labels: resolveLabels(options.github.labels),
      },
    },
  });
}
