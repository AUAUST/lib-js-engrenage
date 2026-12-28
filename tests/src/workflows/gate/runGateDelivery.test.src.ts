import { expect, test } from "vitest";

import { filter, map } from "@auaust/toolkit/array";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createGateRepository } from "#tests/helpers/createGateRepository.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { runGate } from "#workflows/gate/operations/runGate.ts";
import type { GateReport } from "#workflows/gate/types";

const importer = 'import { a } from "./a.ts";\n\na();\n';

test(
  "reports a type-aware error a change causes in an unchanged importer from the worktree gate only",
  {
    timeout: measuredTimeout({ secondsAlone: 8 }),
  },
  async () => {
    const { project, git } = await createGateRepository(
      [],
      ["prettier", "typescript", "eslint", "typescript-eslint"],
    );

    project.write(
      "eslint.config.mjs",
      `import { parser, plugin } from "typescript-eslint";

export default [
  {
    files: ["src/**/*.ts"],
    plugins: { ts: plugin },
    languageOptions: {
      parser,
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: { "no-debugger": "error", "ts/no-floating-promises": "error" },
  },
];
`,
    );

    project.write("src/a.ts", "export function a(): void {}\n");
    project.write("src/b.ts", importer);

    git("add", "-A");
    git("commit", "-m", "importer");

    project.write(
      "src/a.ts",
      "export async function a(): Promise<void> {\n  debugger;\n}\n",
    );

    git("add", "src/a.ts");

    const config = await loadConfig(project.root);

    const staged = await runGate(config, { mode: "staged" });

    const worktree = await runGate(config, { mode: "worktree" });

    function readLint({ failures }: GateReport) {
      return map(
        filter(failures, ({ step }) => step === "eslint"),
        ({ output }) => output,
      );
    }

    expect(readLint(staged)).toEqual([
      expect.not.stringContaining("no-floating-promises"),
    ]);

    expect(readLint(worktree)).toEqual([
      expect.stringMatching(
        /a\.ts\n[^\n]*no-debugger[\s\S]*b\.ts\n[^\n]*no-floating-promises/u,
      ),
    ]);

    expect(project.read("src/b.ts")).toBe(importer);
  },
);
