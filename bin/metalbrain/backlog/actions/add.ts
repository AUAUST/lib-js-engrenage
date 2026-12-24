import { getRunContext } from "@auaust/extendo";

import { backlog } from "#metalbrain/backlog/constants";
import { listMergeHints } from "#metalbrain/kinds";
import {
  addRecord,
  resolveRecordSites,
  type RecordChanges,
} from "#metalbrain/records";
import type { CommandHost } from "#metalbrain/commands";

export default async function (
  host: CommandHost,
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

  const project = await host.loadProject();

  const { filesystem } = project;

  const id = await addRecord(
    filesystem,
    backlog,
    category,
    {
      title,
      sites: await resolveRecordSites(
        filesystem,
        await project.loadCitations(),
        sites,
        await project.loadReferences(),
      ),
      ...values,
    },
    await project.loadRecordOptions(backlog),
  );

  await project.settle();

  reporter.log(id);

  const hints = await listMergeHints(filesystem, backlog, id, { keywords });

  for (const line of hints) {
    reporter.log(line);
  }
}
