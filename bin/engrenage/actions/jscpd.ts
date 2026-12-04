import { resolveJscpdArguments } from "#tools/jscpd";
import { loadRunConfig } from "#tools/nexus";

export default async function (args: string[]): Promise<readonly string[]> {
  return resolveJscpdArguments(await loadRunConfig(), args);
}
