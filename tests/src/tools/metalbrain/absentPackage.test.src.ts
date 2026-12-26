import { expect, test } from "vitest";

import { workflowTimeout } from "#tests/constants.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { recordLoadedModules } from "#tests/helpers/recordLoadedModules.ts";

const refusePackage = `const { registerHooks } = await import("node:module");
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (/^@auaust\\/metalbrain(?:\\/|$)/u.test(specifier)) {
      throw new Error("Cannot find package " + specifier + " imported from " + context.parentURL);
    }

    return nextResolve(specifier, context);
  },
});`;

test(
  "the config, every built-in extension and the metalbrain entry load without metalbrain's package",
  { timeout: workflowTimeout },
  async () => {
    await expect(
      recordLoadedModules(
        'await import("@auaust/metalbrain/lint");',
        refusePackage,
      ),
    ).rejects.toThrow("Cannot find package @auaust/metalbrain/lint");

    const { root } = createTemporaryProject({
      "package.json": JSON.stringify({ name: "project", type: "module" }),
    });

    const loaded = await recordLoadedModules(
      `await import("#workflows/builtins/entry.ts");
await import("#tools/metalbrain/entry.ts");
const { loadConfig } = await import("#project/config");
const config = await loadConfig(${JSON.stringify(root)}, { searchParents: false });
await config.resolve("agents");`,
      refusePackage,
    );

    expect(loaded).toContainEqual(
      expect.stringContaining("/src/tools/metalbrain/integration/extension.ts"),
    );
  },
);
