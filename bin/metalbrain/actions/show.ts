import { isString } from "@auaust/toolkit";

import {
  createRecordKindResolver,
  formatRecordDetailTree,
} from "#metalbrain/kinds/index";
import {
  formatRecordRename,
  listRecordTaps,
  locateRecords,
  orderRecordEntry,
} from "#metalbrain/records/index";
import { getRunContext } from "#nexus/cli/index";
import { loadValidatedConfig } from "#workflows/config/index";

export default async function (
  ids: readonly string[],
  kindName?: string,
): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadValidatedConfig(process.cwd(), { reporter });

  const { filesystem } = config.context;

  // @debt a missed ID could be looked up in the record files' git history, telling a closed entry from one never recorded and printing its last state
  const { located, failures } = await locateRecords(
    filesystem,
    ids,
    createRecordKindResolver(filesystem, kindName),
  );

  for (const { given, found } of located) {
    const rename = formatRecordRename(given, found.id);

    if (rename !== undefined) {
      reporter.warn(rename);
    }
  }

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
