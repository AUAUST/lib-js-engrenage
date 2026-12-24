import { array, optional, string } from "valibot";

import { closedObjectSchema } from "#foundation/options";

// @debt validates what an agent registry entry holds for Claude Code, which no option declares, so it sits outside its role's contract
export const claudeAgentSchema = closedObjectSchema({
  model: optional(string()),
  tools: optional(array(string())),
  disallowedTools: optional(array(string())),
});
