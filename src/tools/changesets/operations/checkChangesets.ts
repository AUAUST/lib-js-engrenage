import { assemble } from "@auaust/toolkit/array";

import { createGlobMatcher } from "#foundation/filesystem";
import { createPackageJson } from "#project/package";
import { changesetDirectory } from "#tools/changesets/constants";
import { checkChangeset } from "#tools/changesets/utils/checkChangeset.ts";
import type { LoadedConfig } from "#project/config";
import type { GateChanges, GateResult } from "#project/gate";
import type { File, Files, PackageName } from "#types";

const changesetGlob = `${changesetDirectory}/*.md`;

const readmeFile = `${changesetDirectory}/README.md` satisfies File;

async function readVersions(
  config: LoadedConfig,
): Promise<ReadonlyMap<PackageName, string | undefined>> {
  const { root, filesystem } = config.context;

  const [packageJson, groups] = await Promise.all([
    config.resolve("packageJson"),
    config.resolve("workspaces"),
  ]);

  const workspaces = await Promise.all(
    groups
      .flatMap(({ workspaces }) => workspaces)
      .map(async ({ name, packageJson: path }) => {
        const content = await filesystem.read(path);

        return [
          name,
          createPackageJson({
            root,
            path,
            content,
          }).optional.version,
        ] as const;
      }),
  );

  return new Map(
    assemble(
      packageJson.optional.name != null && [
        [packageJson.optional.name, packageJson.optional.version] as const,
      ],
      workspaces,
    ),
  );
}

/**
 * Fails on each changeset among the changed files, or every changeset without
 * `changes`, that breaks the changeset format, naming its file and each problem.
 */
export async function checkChangesets(
  config: LoadedConfig,
  changes?: GateChanges,
): Promise<GateResult> {
  const { filesystem } = config.context;

  const isChangeset = createGlobMatcher([changesetGlob]);

  const files: Files = (
    changes?.files.filter((file) => isChangeset(file)) ??
    (await filesystem.glob(changesetGlob))
  ).filter((file) => file !== readmeFile);

  if (files.length === 0) {
    return { ok: true, output: "" };
  }

  const versions = await readVersions(config);

  const reports = await Promise.all(
    files.map(async (file) => {
      const problems = checkChangeset(
        (await filesystem.read(file)) ?? "",
        versions,
      );

      return problems.map((problem) => `${file}: ${problem}`);
    }),
  );

  const output = reports.flat();

  return { ok: output.length === 0, output: output.join("\n") };
}
