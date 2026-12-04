import { loadRunConfig } from "#tools/nexus";
import { resolvePrettierAllArguments } from "#tools/prettier";

export default async function (args: string[]): Promise<readonly string[]> {
  return resolvePrettierAllArguments(await loadRunConfig(), args);
}
