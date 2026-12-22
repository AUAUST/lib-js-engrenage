import { isArray, isString } from "@auaust/toolkit";

import { findLogKind } from "#metalbrain/logs/lookup";
import {
  pickRecordValues,
  updateRecord,
  type RecordKind,
} from "#metalbrain/records";
import { settleChanges } from "#project/sync";
import { loadRunConfig } from "#tools/extendo";
import { resolveRecordWriteOptions } from "#tools/metalbrain";

export default async function (
  name: string,
  id: string,
  options: Readonly<Record<string, unknown>>,
): Promise<void> {
  const config = await loadRunConfig();

  const kind: RecordKind = findLogKind(name);

  await updateRecord(
    config.context.filesystem,
    kind,
    id,
    {
      values: pickRecordValues(kind, options),
      unset: isArray(options.unset) ? options.unset.filter(isString) : [],
    },
    await resolveRecordWriteOptions(config, kind),
  );

  await settleChanges(config, { check: false });
}
