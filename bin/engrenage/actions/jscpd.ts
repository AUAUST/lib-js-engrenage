import { loadRunConfig } from "#tools/extendo";
import { resolveJscpdArguments } from "#tools/jscpd";

export default async function (args: string[]): Promise<readonly string[]> {
  return resolveJscpdArguments(await loadRunConfig(), args);
}
