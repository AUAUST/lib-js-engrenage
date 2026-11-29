import { backlog } from "#metalbrain/backlog/constants";
import { factWordCap } from "#metalbrain/records/constants";
import { getRunContext } from "#nexus/cli/index";
import { loadConfig } from "#workflows/config/index";

export default async function (): Promise<string> {
  const config = await loadConfig(process.cwd(), {
    reporter: getRunContext().reporter,
  });

  const { wordCaps } = await config.resolve("agents");

  return `An entry holds at most ${wordCaps[backlog.wordCap]} words across its title and details, sites and facts aside: the ${backlog.wordCap} word cap. Each fact holds at most ${factWordCap} words.`;
}
