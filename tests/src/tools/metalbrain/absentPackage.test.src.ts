import { expect, test } from "vitest";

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

test("the config, every built-in extension and the metalbrain entry load without metalbrain's package, instructions still contributed", async () => {
  await expect(
    recordLoadedModules(
      'await import("@auaust/metalbrain/lint");',
      refusePackage,
    ),
  ).rejects.toThrow("Cannot find package @auaust/metalbrain/lint");

  const { root } = createTemporaryProject({
    "package.json": JSON.stringify({ name: "project", type: "module" }),
    ".config/engrenage.ts": `export default {
  extensions: [
    {
      name: "own",
      contributes: {
        "agents.instructions": {
          version: "2.0",
          entries: [
            { kind: "rule", name: "guide", category: "fixture", title: "Guide", description: "Guides.", body: { text: "rules/guide" } },
            { kind: "skill", name: "guide", category: "fixture", title: "Guide", description: "Guides.", body: { text: "skills/guide" } },
          ],
        },
      },
    },
    { own: { "agents.instructions": { "skill/guide": false } } },
  ],
};`,
  });

  const loaded = await recordLoadedModules(
    `await import("#workflows/builtins/entry.ts");
await import("#tools/metalbrain/entry.ts");
const { loadConfig } = await import("#project/config");
const config = await loadConfig(${JSON.stringify(root)}, { searchParents: false });
await config.resolve("agents");
const taken = config.context.registry
  .registered("agents.instructions")
  .map(({ extension, entry }) => extension.name + ":" + entry.kind + "/" + entry.name);
for (const expected of ["@auaust/batiment:", "@auaust/metalbrain:rule/typescript", "own:rule/guide"]) {
  if (!taken.some((name) => name.startsWith(expected))) {
    throw new Error("Expected " + expected + " among " + taken.join(", "));
  }
}
if (taken.includes("own:skill/guide")) {
  throw new Error("Expected the skill to be left out");
}`,
    refusePackage,
  );

  expect(loaded).toContainEqual(
    expect.stringContaining("/src/tools/metalbrain/integration/extension.ts"),
  );
});
