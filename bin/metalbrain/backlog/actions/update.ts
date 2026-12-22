import { backlog } from "#metalbrain/backlog/constants";
import {
  resolveRecordSites,
  updateRecord,
  type RecordChanges,
} from "#metalbrain/records";
import { settleChanges } from "#project/sync";
import { loadRunConfig } from "#tools/extendo";
import {
  createCitationPolicy,
  createReferenceContext,
  resolveRecordWriteOptions,
} from "#tools/metalbrain";

export default async function (
  id: string,
  {
    unset,
    sites,
    ...values
  }: RecordChanges<typeof backlog.fields> & {
    readonly unset: readonly string[];
  },
): Promise<void> {
  const config = await loadRunConfig();

  await updateRecord(
    config.context.filesystem,
    backlog,
    id,
    {
      values: {
        ...values,
        sites: await resolveRecordSites(
          config.context.filesystem,
          createCitationPolicy(config),
          sites,
          createReferenceContext(config.context.root, () => config),
        ),
      },
      unset,
    },
    await resolveRecordWriteOptions(config, backlog),
  );

  await settleChanges(config, { check: false });
}
