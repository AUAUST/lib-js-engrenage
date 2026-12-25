import { getRunContext } from "@auaust/extendo";

import { successMessage } from "#constants";
import { settleChanges } from "#project/sync";
import { loadRunConfig } from "#tools/extendo";
import { renameCopyReferences } from "#tools/metalbrain";

export default async function (): Promise<void> {
  const config = await loadRunConfig();

  await renameCopyReferences(config);

  if (config.context.filesystem.changes().length === 0) {
    getRunContext().reporter.log(successMessage);
  }

  await settleChanges(config, { check: false });
}
