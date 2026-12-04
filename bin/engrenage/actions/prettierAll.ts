import { loadRunConfig } from "#tools/nexus/index.ts";
import { resolvePrettierAllArguments } from "#tools/prettier/index.ts";

export default async function (args: string[]): Promise<readonly string[]> {
  return resolvePrettierAllArguments(await loadRunConfig(), args);
}
