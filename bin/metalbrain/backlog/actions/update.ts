import { backlog } from "#metalbrain/backlog/constants";
import { resolveRecordSites, updateRecord } from "#metalbrain/records";
import { settleChanges } from "#project/sync";
import { createRecordSiteContext } from "#tools/metalbrain";
import { loadRunConfig } from "#tools/nexus";

export default async function (
  id: string,
  {
    unset,
    sites,
    ...values
  }: {
    title?: string | undefined;
    sites?: string[] | undefined;
    why?: string[] | undefined;
    want?: string[] | undefined;
    done?: string[] | undefined;
    facts?: string[] | undefined;
    unset: string[];
  },
): Promise<void> {
  const config = await loadRunConfig();

  const agents = await config.resolve("agents");

  await updateRecord(
    config.context.filesystem,
    backlog,
    id,
    {
      values: {
        ...values,
        sites: await resolveRecordSites(
          config.context.filesystem,
          sites,
          createRecordSiteContext(config),
        ),
      },
      unset,
    },
    {
      wordCap: agents.wordCaps[backlog.wordCap],
    },
  );

  await settleChanges(config, { check: false });
}
