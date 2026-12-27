import { option, type OptionDeclaration } from "@auaust/extendo";
import { map } from "@auaust/toolkit/array";

import { listSyncOptions } from "#project/sync";
import { loadRunConfig } from "#tools/extendo";

export default async function (): Promise<readonly OptionDeclaration[]> {
  const {
    options,
  } = await listSyncOptions(await loadRunConfig({ validated: false }));

  return map(options, ({ name, description }) => {
    return option({
      name,
      type: "boolean",
      description,
    });
  });
}
