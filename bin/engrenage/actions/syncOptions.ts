import { option, type OptionDeclaration } from "#nexus/cli/index.ts";
import { listSyncOptions } from "#project/sync/index.ts";
import { loadRunConfig } from "#tools/nexus/index.ts";

export default async function (): Promise<readonly OptionDeclaration[]> {
  const {
    options,
  } = await listSyncOptions(await loadRunConfig({ validated: false }));

  return options.map(({ name, description }) => {
    return option({
      name,
      type: "boolean",
      description,
    });
  });
}
