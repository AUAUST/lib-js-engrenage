import { pathToFileURL } from "node:url";

import { metalbrain } from "#constants";
import { describeThrown } from "#foundation/thrown";
import { loadMetalbrain } from "#tools/metalbrain/package/operations/loadMetalbrain.ts";
import type { ConfigResolver } from "#project/config";
import type {
  HostingFunction,
  MetalbrainHosting,
} from "#tools/metalbrain/package/types";

const hostingPath = "hosting/v1";

/**
 * The functions `names` working on a hosted project: those of the metalbrain
 * package `config`'s project declares, in metalbrain's own repository those
 * of its source. No config load may call it, or an unfinished edit there
 * breaks its hooks.
 *
 * @throws {Error} The package or source lacks them.
 */
export async function loadProjectFunctions<Name extends HostingFunction>(
  config: ConfigResolver,
  names: readonly Name[],
): Promise<Pick<MetalbrainHosting, Name>> {
  const { root } = config.context;

  if ((await config.resolve("name")) !== metalbrain) {
    return loadMetalbrain(root, names);
  }

  const {
    locateOwnExport,
  } = await import("#tools/metalbrain/operations/locateOwnExport.ts");

  const file = await locateOwnExport(config, metalbrain, hostingPath);

  if (file === undefined) {
    throw new Error(
      `${root} is ${metalbrain} but its source exposes no "${hostingPath}", which engrenage calls`,
    );
  }

  try {
    return (await import(pathToFileURL(file).href)) as MetalbrainHosting;
  } catch (cause) {
    throw new Error(`Cannot load ${file}: ${describeThrown(cause)}`, { cause });
  }
}
