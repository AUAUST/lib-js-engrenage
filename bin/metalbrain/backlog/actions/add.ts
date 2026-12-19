import { backlog } from "#metalbrain/backlog/constants";
import { listMergeHints } from "#metalbrain/kinds";
import {
  addRecord,
  resolveRecordSites,
  type RecordChanges,
} from "#metalbrain/records";
import { getRunContext } from "#nexus/cli";
import { settleChanges } from "#project/sync";
import {
  createCitationPolicy,
  createReferenceContext,
  resolveRecordWriteOptions,
} from "#tools/metalbrain";
import { loadRunConfig } from "#tools/nexus";

export default async function (
  category: string,
  title: string,
  {
    keywords = [],
    sites,
    ...values
  }: Omit<RecordChanges<typeof backlog.fields>, "title"> & {
    readonly keywords?: readonly string[] | undefined;
  },
): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadRunConfig();

  const { filesystem } = config.context;

  const id = await addRecord(
    filesystem,
    backlog,
    category,
    {
      title,
      sites: await resolveRecordSites(
        filesystem,
        createCitationPolicy(config),
        sites,
        createReferenceContext(config.context.root, () => config),
      ),
      ...values,
    },
    await resolveRecordWriteOptions(config, backlog),
  );

  await settleChanges(config, { check: false });

  reporter.log(id);

  const hints = await listMergeHints(filesystem, backlog, id, { keywords });

  for (const line of hints) {
    reporter.log(line);
  }
}
