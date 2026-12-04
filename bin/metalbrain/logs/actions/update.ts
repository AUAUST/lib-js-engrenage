import { isArray, isString } from "@auaust/toolkit";

import { findLogKind } from "#metalbrain/logs/lookup";
import {
  formatRecordRename,
  pickRecordValues,
  updateRecord,
  type RecordKind,
} from "#metalbrain/records";
import { getRunContext } from "#nexus/cli";
import { settleChanges } from "#project/sync";
import { loadRunConfig } from "#tools/nexus";

export default async function (
  name: string,
  given: string,
  options: Readonly<Record<string, unknown>>,
): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadRunConfig();

  const { wordCaps } = await config.resolve("agents");

  const logKind = findLogKind(name);

  const kind: RecordKind = logKind;

  const id = await updateRecord(
    config.context.filesystem,
    kind,
    given,
    {
      values: pickRecordValues(kind, options),
      unset: isArray(options.unset) ? options.unset.filter(isString) : [],
    },
    {
      wordCap: wordCaps[logKind.wordCap],
    },
  );

  const rename = formatRecordRename(given, id);

  if (rename !== undefined) {
    reporter.warn(rename);
  }

  await settleChanges(config, { check: false });
}
