import { defined } from "@auaust/toolkit/object";

import { createProjectConfig } from "#project/config";
import { entrypoint, index } from "#project/roles";
import { runSync, settleChanges } from "#project/sync";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { linkSourcePackage } from "#tests/helpers/linkSourcePackage.ts";
import type { Role } from "#batiment/roles";

export function createBarrelProject({
  files,
  roles,
  domains,
  namespaces = {},
  extensions = [],
  published = true,
  dirs,
  tests,
}: {
  files: Record<string, string>;
  roles: readonly Role[];
  domains: Record<string, Record<string, unknown>>;
  namespaces?: Record<string, Record<string, unknown>>;
  extensions?: readonly unknown[];
  published?: boolean;
  dirs?: readonly string[] | undefined;
  tests?: Record<string, unknown> | undefined;
}) {
  const project = createTemporaryProject({
    "package.json": '{ "name": "@fixture/kit", "type": "module" }',
    "tsconfig.json": "{}",
    ...files,
  });

  linkSourcePackage(project.resolve("node_modules/@auaust/engrenage"));

  const config = createProjectConfig({
    root: project.root,
    raw: {
      preset: "library",
      traits: published ? {} : { disable: ["published"] },
      agents: {
        preferred: ["claude"],
      },
      environments: {
        src: {
          execution: { globals: "node", syntax: 24 },
        },
      },
      src: {
        ...defined({ dirs }),
        roles: [index(), entrypoint(), ...roles],
        structure: {
          namespaces: {
            modules: {
              children: "domains",
              domains,
            },
            ...namespaces,
          },
        },
      },
      ...defined({ tests }),
      extensions,
    },
    configFile: undefined,
    reporter: createTestReporter(),
  });

  async function sync() {
    await settleChanges(config, {
      check: false,
      failures: await runSync(config),
    });
  }

  return {
    project,
    config,
    sync,
  };
}
