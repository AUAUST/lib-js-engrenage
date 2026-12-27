import { performance } from "node:perf_hooks";

import { ESLint } from "eslint";
import { expect, test } from "vitest";

import { createEslintConfig } from "@auaust/engrenage/eslint";
import { loadConfig } from "@auaust/engrenage/extensions";
import { flat, flatMap, from, map } from "@auaust/toolkit/array";
import { record } from "@auaust/toolkit/object";
import { startsWith } from "@auaust/toolkit/string";

import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

const namespaces = ["foundation", "project"] as const;

function createProject(domains: number) {
  const perNamespace = domains / namespaces.length;

  const files = flatMap(namespaces, (namespace) => {
    return flat(
      from({ length: perNamespace }, (_, index) => {
        const domain = `src/${namespace}/d${index}`;
        const peer = `#${namespace}/d${(index + 1) % perNamespace}`;

        return [
          [
            `${domain}/index.ts`,
            `export { value } from "#${namespace}/d${index}/utils/a.ts";\nexport { value as peer } from "${peer}";\n`,
          ],
          [`${domain}/utils/a.ts`, "export const value = 1;\n"],
        ] as const;
      }),
    );
  });

  return createTemporaryProject({
    "package.json": JSON.stringify({
      name: "library",
      type: "module",
      imports: record(
        map(namespaces, (namespace) => {
          return [`#${namespace}/*`, `./src/${namespace}/*`] as const;
        }),
      ),
    }),
    "engrenage.config.ts": `export default { preset: "library", src: { structure: { layers: ${JSON.stringify(namespaces)} } } };\n`,
    "tsconfig.json": "{}",
    ...record(files),
  });
}

async function timeLint(domains: number): Promise<number> {
  const project = createProject(domains);

  const eslint = new ESLint({
    cwd: project.root,
    overrideConfigFile: true,
    overrideConfig: await createEslintConfig(await loadConfig(project.root), {
      typeAware: false,
    }),
    ruleFilter: ({ ruleId }) => startsWith(ruleId, "batiment/import-"),
  });

  const start = performance.now();

  const results = await eslint.lintFiles(["src"]);

  const duration = performance.now() - start;

  expect(flatMap(results, ({ messages }) => messages)).toEqual([]);

  return duration;
}

// @debt asserts a ratio of wall-clock lint times, which load can skew (BL-9f2b2c)
test("lint time of the import rules grows linearly with the domains", async () => {
  const small = await timeLint(10);

  const large = await timeLint(80);

  expect(large).toBeLessThan(small * 16);
});
