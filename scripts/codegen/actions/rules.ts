import { getRunContext } from "@auaust/extendo";

import { generateRuleTypes } from "#scripts/codegen/operations/generateRuleTypes.ts";
import { loadRunConfig } from "#tools/extendo";

export default async function ({ check }: { check: boolean }): Promise<void> {
  const config = await loadRunConfig();

  const outdated = await generateRuleTypes({
    config,
    check,
  });

  for (const file of outdated) {
    getRunContext().reporter.log(
      check ? `outdated: ${file}` : `synced: ${file}`,
    );
  }

  if (check && outdated.length > 0) {
    process.exitCode = 1;
  }
}
