import { declare, declareObject, unset } from "#foundation/options";
import { declareClaudeOptions } from "#metalbrain/claude";
import { extensionsSchema } from "#metalbrain/config/config/schemas/extensionsSchema.ts";
import { hostSchema } from "#metalbrain/config/config/schemas/hostSchema.ts";
import { declarePlanningOptions, repositorySchema } from "#metalbrain/planning";
import { declareAgentOptions } from "#metalbrain/runtimes";

export const metalbrainSchema = declareObject(
  {
    ...declareAgentOptions(),
    ...declareClaudeOptions(),
    github: declareObject(
      {
        repository: declare(repositorySchema, {
          description: "The current repository, as `owner/repo` or a GitHub URL.",
          optional: unset("the one Git's `origin` remote names"),
        }),
        ...declarePlanningOptions({ sheetCommand: "metalbrain sync" }),
      },
      {
        description: "The GitHub repositories agents work with, and issue planning.",
        optional: true,
      },
    ),
    extensions: extensionsSchema,
    host: hostSchema,
  },
  {
    optional: true,
  },
);
