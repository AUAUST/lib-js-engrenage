import { packageJsonFile } from "#constants";
import { resolve } from "#foundation/filesystem";
import { MissingMetalbrainError } from "#tools/metalbrain/package/errors/MissingMetalbrainError.ts";
import { RefusedMetalbrainError } from "#tools/metalbrain/package/errors/RefusedMetalbrainError.ts";
import { openMetalbrain } from "#tools/metalbrain/package/operations/openMetalbrain.ts";
import type {
  HostingFunction,
  MetalbrainHosting,
} from "#tools/metalbrain/package/types";
import type { Directory } from "#types";

/**
 * The functions `names` of the metalbrain package the project at `root` declares.
 *
 * @throws {Error} The package is not installed or offers them in no version
 * engrenage reads, naming the package to update.
 */
export async function loadMetalbrain<Name extends HostingFunction>(
  root: Directory,
  names: readonly Name[],
): Promise<Pick<MetalbrainHosting, Name>> {
  const { functions, refusal } = await openMetalbrain(root, names);

  if (refusal === undefined) {
    return functions;
  }

  throw refusal.kind === "absent"
    ? new MissingMetalbrainError(resolve(root, packageJsonFile))
    : new RefusedMetalbrainError(refusal);
}
