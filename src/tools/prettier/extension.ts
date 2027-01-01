import { prettier } from "#constants";
import {
  prettierIntegration,
  prettierPluginEntry,
} from "#tools/prettier/constants";
import type { Extension, FileLocation } from "#project/config";

/**
 * Active when `prettier` is installed; owns the `prettier.plugins` slot, the
 * `prettier` config key and `.prettierignore`, formats files, runs Prettier
 * in the gate, contributes its VS Code integration and `.prettierignore` to
 * `ignore.files`, whose `@ignore` blocks the `blocks` target fills.
 */
export default {
  name: "tools/prettier",
  when: {
    installed: prettier,
  },
  owns: {
    slots: {
      "prettier.plugins": { entry: prettierPluginEntry },
    },
    keys: {
      prettier: {
        scope: "project",
        input: "prettier",
        async load() {
          const {
            prettierSection,
          } = await import("#tools/prettier/config/sections/prettierSection.ts");

          return prettierSection;
        },
      },
    },
    files: {
      prettierignore: {
        async locate(config): Promise<FileLocation | undefined> {
          const { prettierignore } = await config.resolve("prettier");

          const file = await prettierignore;

          return file === undefined ? undefined : { file };
        },
      },
    },
  },
  contributes: {
    "package.scripts": [
      // @debt repeats the `format` command alias of `engrenage prettier`
      {
        script: "format",
        stage: "main",
        load() {
          return () => Promise.resolve("engrenage prettier");
        },
      },
    ],
    "vscode.integrations": [prettierIntegration],
    "format.formatters": [
      {
        name: prettier,
        package: prettier,
        async load() {
          const {
            formatWithPrettier,
          } = await import("#tools/prettier/adapters/formatWithPrettier.ts");

          return formatWithPrettier;
        },
      },
    ],
    "gate.steps": [
      // @debt the only lint verdict is `eslint --fix`, which runs before `prettier --write` rewrites the files, so a formatting change that breaks a lint rule passes the gate
      {
        name: prettier,
        stage: "fixes",
        audience: "everyone",
        async load() {
          const {
            fixWithPrettier,
          } = await import("#tools/prettier/operations/fixWithPrettier.ts");

          return fixWithPrettier;
        },
        check: {
          async load() {
            const {
              checkWithPrettier,
            } = await import("#tools/prettier/operations/checkWithPrettier.ts");

            return checkWithPrettier;
          },
        },
        selects: {
          async load() {
            const {
              selectFormattedFiles,
            } = await import("#tools/prettier/operations/selectFormattedFiles.ts");

            return selectFormattedFiles;
          },
        },
      },
    ],
    "ignore.files": [
      {
        name: "prettierignore",
        async load() {
          const {
            createPrettierignorePresets,
          } = await import("#tools/prettier/operations/createPrettierignorePresets.ts");

          return createPrettierignorePresets;
        },
      },
    ],
  },
} satisfies Extension;

declare global {
  namespace Engrenage {
    interface Formatters {
      prettier: true;
    }
  }
}
