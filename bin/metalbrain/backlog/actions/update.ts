import { backlog } from "#metalbrain/backlog/constants";
import {
  formatRecordRename,
  resolveRecordSites,
  updateRecord,
} from "#metalbrain/records/index";
import { getRunContext } from "#nexus/cli/index";
import { settleChanges } from "#project/sync/index";
import { createRecordSiteContext } from "#tools/metalbrain/index";
import { loadValidatedConfig } from "#workflows/config/index";

export default async function (
  given: string,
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
  const { reporter } = getRunContext();

  const config = await loadValidatedConfig(process.cwd(), { reporter });

  const agents = await config.resolve("agents");

  const id = await updateRecord(
    config.context.filesystem,
    backlog,
    given,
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

  const rename = formatRecordRename(given, id);

  if (rename !== undefined) {
    reporter.warn(rename);
  }

  await settleChanges(config, { check: false });
}
