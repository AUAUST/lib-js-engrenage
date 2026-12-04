import { backlog } from "#metalbrain/backlog/constants.ts";
import { listMergeHints } from "#metalbrain/kinds";
import { addRecord, resolveRecordSites } from "#metalbrain/records";
import { getRunContext } from "#nexus/cli";
import { settleChanges } from "#project/sync";
import { createRecordSiteContext } from "#tools/metalbrain";
import { loadRunConfig } from "#tools/nexus";

export default async function (
  category: string,
  title: string,
  {
    keywords = [],
    sites,
    ...values
  }: {
    sites?: string[] | undefined;
    why?: string[] | undefined;
    want?: string[] | undefined;
    done?: string[] | undefined;
    facts?: string[] | undefined;
    keywords?: string[] | undefined;
  },
): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadRunConfig();

  const { filesystem } = config.context;

  const agents = await config.resolve("agents");

  const id = await addRecord(
    filesystem,
    backlog,
    category,
    {
      title,
      sites: await resolveRecordSites(
        config.context.filesystem,
        sites,
        createRecordSiteContext(config),
      ),
      ...values,
    },
    {
      wordCap: agents.wordCaps[backlog.wordCap],
    },
  );

  await settleChanges(config, { check: false });

  reporter.log(id);

  const hints = await listMergeHints(filesystem, backlog, id, { keywords });

  for (const line of hints) {
    reporter.log(line);
  }
}
