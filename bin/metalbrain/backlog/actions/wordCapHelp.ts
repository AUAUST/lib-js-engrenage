import { backlog } from "#metalbrain/backlog/constants";
import { factWordCap } from "#metalbrain/records/constants";
import { loadRunConfig } from "#tools/nexus/index";

export default async function (): Promise<string> {
  const config = await loadRunConfig({ validated: false });

  const { wordCaps } = await config.resolve("agents");

  return `An entry holds at most ${wordCaps[backlog.wordCap]} words across its title and details, sites and facts aside: the ${backlog.wordCap} word cap. Each fact holds at most ${factWordCap} words.`;
}
