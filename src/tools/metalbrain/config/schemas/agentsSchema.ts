import { array, boolean, string } from "valibot";

import { declare, declareObject, unset } from "#foundation/options";
import { declareClaudeOptions } from "#metalbrain/claude";
import { declareAgentOptions } from "#metalbrain/runtimes";

export const agentsSchema = declareObject(
  {
    ...declareAgentOptions({
      codeFilesDefault: "the files of the languages the project uses",
    }),
    ...declareClaudeOptions(),
    claudeSettings: declare(boolean(), {
      description: [
        "Whether `engrenage init` creates `.claude/settings.json` (hooks, permissions and attribution) for a project that prefers Claude.",
        "`false` leaves it alone.",
      ],
      optional: unset("created by init, then kept by sync"),
    }),
    gate: declareObject(
      {
        commands: declare(array(string()), {
          description: "Shell commands the gate runs from the project root alongside its built-in checks.",
          optional: { value: [] },
        }),
        hook: declare(boolean(), {
          description: [
            "Whether `engrenage init` creates the lefthook pre-commit command that runs `engrenage gate --staged` for agent commits, and sync keeps it while the project has a lefthook file.",
            "`false` leaves it alone.",
          ],
          optional: unset("created by init, then kept by sync"),
        }),
      },
      {
        description: "The gate that fixes and checks the files an agent changed (`engrenage gate`).",
        optional: true,
      },
    ),
  },
  {
    optional: true,
  },
);
