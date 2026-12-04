import { typescript } from "#tools/typescript/tsc/constants.ts";
import type { Extension } from "#project/config/index.ts";

/**
 * Active when `typescript` is installed; runs type checking in the agents' gate.
 */
export default {
  name: "tools/typescript/tsc",
  when: {
    installed: typescript,
  },
  contributes: {
    "gate.steps": [
      {
        name: "typecheck",
        stage: "checks",
        audience: "agents",
        async load() {
          const {
            checkTypes,
          } = await import("#tools/typescript/tsc/operations/checkTypes.ts");

          return checkTypes;
        },
        check: {
          async load() {
            const {
              checkTypes,
            } = await import("#tools/typescript/tsc/operations/checkTypes.ts");

            return checkTypes;
          },
        },
      },
    ],
  },
} satisfies Extension;
