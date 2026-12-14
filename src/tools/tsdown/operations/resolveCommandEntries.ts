import { values } from "@auaust/toolkit/object";

import { resolveBinExecutables, type ResolvedBin } from "#project/environments";
import type { ResolvedRoles } from "#batiment/roles";
import type { Filesystem } from "#foundation/filesystem";
import type { Entries } from "#tools/tsdown/types";

export async function resolveCommandEntries(config: {
  bin: ResolvedBin;
  roles: ResolvedRoles;
  filesystem: Filesystem;
}): Promise<Entries> {
  const commandEntries: Entries = {};

  for (const { file, stem } of values(await resolveBinExecutables(config))) {
    const existing = commandEntries[stem];

    if (existing !== undefined) {
      throw new Error(
        `Bin entry '${stem}' is declared by both ${existing} and ${file}`,
      );
    }

    commandEntries[stem] = file;
  }

  return commandEntries;
}
