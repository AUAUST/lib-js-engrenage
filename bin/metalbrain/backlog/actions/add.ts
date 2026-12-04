import { backlog } from "#metalbrain/backlog/constants.ts";
import { listMergeHints } from "#metalbrain/kinds/index.ts";
import { addRecord, resolveRecordSites } from "#metalbrain/records/index.ts";
import { getRunContext } from "#nexus/cli/index.ts";
import { settleChanges } from "#project/sync/index.ts";
import { createRecordSiteContext } from "#tools/metalbrain/index.ts";
import { loadRunConfig } from "#tools/nexus/index.ts";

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
