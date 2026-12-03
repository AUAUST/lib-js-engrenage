import { resolveJscpdArguments } from "#tools/jscpd/index";
import { loadRunConfig } from "#tools/nexus/index";

export default async function (args: string[]): Promise<readonly string[]> {
  return resolveJscpdArguments(await loadRunConfig(), args);
}
