import { backlog } from "#metalbrain/backlog/constants";
import { statementWordCap } from "#metalbrain/records/constants";
import { loadRunConfig } from "#tools/extendo";

export default async function (): Promise<string> {
  const config = await loadRunConfig({ validated: false });

  const { wordCaps } = await config.resolve("agents");

  return `An entry holds at most ${wordCaps[backlog.wordCap]} words across its title and details, sites, facts and leads aside: the ${backlog.wordCap} word cap. Each fact or lead holds at most ${statementWordCap} words.`;
}
