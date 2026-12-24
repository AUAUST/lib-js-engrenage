import { backlog } from "#metalbrain/backlog/constants";
import { statementWordCap } from "#metalbrain/records/constants";
import type { CommandHost } from "#metalbrain/commands";

export default async function (host: CommandHost): Promise<string> {
  const wordCaps = await host.loadWordCaps();

  return `An entry holds at most ${wordCaps[backlog.wordCap]} words across its title and details, sites, facts and leads aside: the ${backlog.wordCap} word cap. Each fact or lead holds at most ${statementWordCap} words.`;
}
