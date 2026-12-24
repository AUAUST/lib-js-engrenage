import { isArray, isString } from "@auaust/toolkit";

import { findLogKind } from "#metalbrain/logs/lookup";
import {
  pickRecordValues,
  updateRecord,
  type RecordKind,
} from "#metalbrain/records";
import type { CommandHost } from "#metalbrain/commands";

export default async function (
  host: CommandHost,
  name: string,
  id: string,
  options: Readonly<Record<string, unknown>>,
): Promise<void> {
  const project = await host.loadProject();

  const kind: RecordKind = findLogKind(name);

  await updateRecord(
    project.filesystem,
    kind,
    id,
    {
      values: pickRecordValues(kind, options),
      unset: isArray(options.unset) ? options.unset.filter(isString) : [],
    },
    await project.loadRecordOptions(kind),
  );

  await project.settle();
}
