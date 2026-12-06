import { isArray, isString } from "@auaust/toolkit";

import { findLogKind } from "#metalbrain/logs/lookup";
import {
  pickRecordValues,
  updateRecord,
  type RecordKind,
} from "#metalbrain/records";
import { settleChanges } from "#project/sync";
import { loadRunConfig } from "#tools/nexus";

export default async function (
  name: string,
  id: string,
  options: Readonly<Record<string, unknown>>,
): Promise<void> {
  const config = await loadRunConfig();

  const { wordCaps } = await config.resolve("agents");

  const logKind = findLogKind(name);

  const kind: RecordKind = logKind;

  await updateRecord(
    config.context.filesystem,
    kind,
    id,
    {
      values: pickRecordValues(kind, options),
      unset: isArray(options.unset) ? options.unset.filter(isString) : [],
    },
    {
      wordCap: wordCaps[logKind.wordCap],
    },
  );

  await settleChanges(config, { check: false });
}
