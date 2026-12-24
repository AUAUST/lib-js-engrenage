import { getRunContext } from "@auaust/extendo";
import { isString } from "@auaust/toolkit";

import {
  createRecordKindResolver,
  formatRecordDetailTree,
} from "#metalbrain/kinds";
import {
  listRecordTaps,
  locateRecords,
  orderRecordEntry,
} from "#metalbrain/records";
import type { CommandHost } from "#metalbrain/commands";

export default async function (
  host: CommandHost,
  ids: readonly string[],
  kindName?: string,
): Promise<void> {
  const { reporter } = getRunContext();

  const project = await host.loadProject();

  const { filesystem } = project;

  // @debt a missed ID could be looked up in the record files' git history, telling a closed entry from one never recorded and printing its last state
  const {
    located,
    failures,
  } = await locateRecords(filesystem, ids, createRecordKindResolver(kindName));

  const records = located.map(({ kind, found }) => {
    const { created, ...entry } = found.entry;

    return {
      kind,
      group: found.group,
      created: isString(created) ? created : undefined,
      taps: listRecordTaps(found, found.id),
      entry: orderRecordEntry(kind, entry),
    };
  });

  if (records.length > 0) {
    reporter.log(formatRecordDetailTree(records));
  }

  if (failures.length > 0) {
    reporter.warn(
      ["Not printed:", ...failures.map((failure) => `- ${failure}`)].join("\n"),
    );
  }
}
