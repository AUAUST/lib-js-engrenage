import { typescript } from "#constants";
import type { Extension } from "#project/config";

/**
 * Active when `typescript` is installed; runs type checking in the agents' gate.
 */
export default {
  name: "tools/typescript/tsc",
  when: {
    installed: typescript,
  },
  contributes: {
    "package.scripts": [
      {
        script: "build",
        stage: "verify",
        async load() {
          const {
            resolveDistTypecheckCommand,
          } = await import("#tools/typescript/tsc/operations/resolveDistTypecheckCommand.ts");

          return resolveDistTypecheckCommand;
        },
      },
      // @debt repeats the `typecheck` command alias of `engrenage typecheck`
      {
        script: "typecheck",
        stage: "verify",
        load() {
          return () => Promise.resolve("engrenage typecheck");
        },
      },
      {
        script: "test",
        stage: "verify",
        load() {
          return () => Promise.resolve("engrenage typecheck");
        },
      },
    ],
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
        stop: {
          async load() {
            const {
              checkFileTypes,
            } = await import("#tools/typescript/tsc/operations/checkFileTypes.ts");

            return checkFileTypes;
          },
        },
        selects: {
          async load() {
            const {
              selectTypedFiles,
            } = await import("#tools/typescript/tsc/operations/selectTypedFiles.ts");

            return selectTypedFiles;
          },
        },
      },
    ],
  },
} satisfies Extension;
