import { resolveJscpdArguments } from "#tools/jscpd/index.ts";
import { loadRunConfig } from "#tools/nexus/index.ts";

export default async function (args: string[]): Promise<readonly string[]> {
  return resolveJscpdArguments(await loadRunConfig(), args);
}
