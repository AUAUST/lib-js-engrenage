import { getMissingRuleTemplates } from "#metalbrain/instructions/operations/getMissingRuleTemplates.ts";

/**
 * The default rule templates hosts contribute or conditions gate that the project
 * lacks, which nothing installs after its initialization.
 */
export async function getMissingDefaultRules(
  sources: Parameters<typeof getMissingRuleTemplates>[0],
) {
  const templates = await getMissingRuleTemplates(sources);

  return templates.filter(({ default: isDefault, conditional }) => {
    return isDefault && conditional;
  });
}
