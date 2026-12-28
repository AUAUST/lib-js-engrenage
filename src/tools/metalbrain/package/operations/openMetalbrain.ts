import { createSurfaceOpener, type Opening } from "@auaust/nexus/surfaces";

import type {
  HostingFunction,
  MetalbrainHosting,
} from "#tools/metalbrain/package/types";
import type { Directory } from "#types";

interface Entries {
  readonly "@auaust/metalbrain/hosting/v1": MetalbrainHosting;
}

/**
 * The functions `names` of the metalbrain package installed in the project at
 * `root`, or why it cannot give them, before any of its code runs when it offers
 * another version of them.
 */
export async function openMetalbrain<Name extends HostingFunction>(
  root: Directory,
  names: readonly Name[],
): Promise<Opening<Pick<MetalbrainHosting, Name>>> {
  const opener = createSurfaceOpener<Entries>({ root });

  return opener.open("@auaust/metalbrain/hosting/v1", names);
}
