import { option, type OptionDeclaration } from "#nexus/cli/index";
import { listSyncOptions } from "#project/sync/index";
import { loadRunConfig } from "#tools/nexus/index";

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
