import { option, type OptionDeclaration } from "#nexus/cli";
import { listSyncOptions } from "#project/sync";
import { loadRunConfig } from "#tools/nexus";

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
