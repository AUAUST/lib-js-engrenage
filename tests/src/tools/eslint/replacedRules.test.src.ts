import { expect, test, vi } from "vitest";

import { filter, map } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";

import { loadConfig } from "#project/config";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { createDefaultsPlugin } from "#tools/eslint/defaults";
import { findUpstreamRule } from "#tools/eslint/defaults/utils/findUpstreamRule.ts";
import type { RuleModule } from "#tools/eslint/types";

vi.mock("#tools/eslint/defaults/utils/findUpstreamRule.ts", { spy: true });

function readsTypes({ meta }: RuleModule): boolean {
  const docs: object = meta?.docs ?? {};

  return "requiresTypeChecking" in docs && docs.requiresTypeChecking === true;
}

/**
 * The upstream rule `rule` finds once read, if it replaces one.
 */
function readUpstreamRule(rule: RuleModule): RuleModule | undefined {
  vi.mocked(findUpstreamRule).mockClear();

  expect(rule.meta?.messages).toBeDefined();

  const [result] = vi.mocked(findUpstreamRule).mock.results;

  return result?.type === "return" ? result.value : undefined;
}

test("each rule replacing an upstream one states its type awareness, naming-convention without the option reading types", async () => {
  const { root } = createTemporaryProject({
    "package.json": '{"name":"sample","type":"module"}',
  });

  const { rules = {} } = await createDefaultsPlugin(await loadConfig(root));

  expect(findUpstreamRule).not.toHaveBeenCalled();

  const replaced = filter(
    map(entries(rules), ([name, rule]) => {
      return {
        name,
        rule,
        upstream: readUpstreamRule(rule),
      };
    }),
    ({ upstream }) => upstream !== undefined,
  );

  const differing = filter(replaced, ({ rule, upstream }) => {
    return upstream !== undefined && readsTypes(rule) !== readsTypes(upstream);
  });

  expect(replaced.length).toBeGreaterThan(50);

  expect(map(differing, ({ name }) => name)).toEqual(["naming-convention"]);
});
