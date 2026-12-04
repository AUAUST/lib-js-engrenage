import type { getSkillDefinitions } from "#metalbrain/runtimes/operations/getSkillDefinitions.ts";

export type SkillDefinition = Awaited<
  ReturnType<typeof getSkillDefinitions>
>[number];
