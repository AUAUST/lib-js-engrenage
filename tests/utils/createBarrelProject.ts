import { createProjectConfig } from "#project/config/index.ts";
import { entrypoint, index } from "#project/roles/index.ts";
import { runSync, settleChanges } from "#project/sync/index.ts";
import { createTemporaryProject } from "#tests/utils/createTemporaryProject.ts";
import { createTestReporter } from "#tests/utils/createTestReporter.ts";
import { linkSourcePackage } from "#tests/utils/linkSourcePackage.ts";
import type { Role } from "#batiment/roles/index.ts";

export function createBarrelProject({
  files,
  roles,
  domains,
  namespaces = {},
  extensions = [],
  published = true,
  dirs,
}: {
  files: Record<string, string>;
  roles: readonly Role[];
  domains: Record<string, Record<string, unknown>>;
  namespaces?: Record<string, Record<string, unknown>>;
  extensions?: readonly unknown[];
  published?: boolean;
  dirs?: readonly string[] | undefined;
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
        ...(dirs === undefined ? {} : { dirs }),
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
