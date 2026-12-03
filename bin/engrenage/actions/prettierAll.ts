import { loadRunConfig } from "#tools/nexus/index";
import { resolvePrettierAllArguments } from "#tools/prettier/index";

export default async function (args: string[]): Promise<readonly string[]> {
  return resolvePrettierAllArguments(await loadRunConfig(), args);
}
