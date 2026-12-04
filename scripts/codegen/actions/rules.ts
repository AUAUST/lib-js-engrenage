import { getRunContext } from "#nexus/cli/index.ts";
import { generateRuleTypes } from "#scripts/codegen/operations/generateRuleTypes.ts";
import { loadRunConfig } from "#tools/nexus/index.ts";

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
