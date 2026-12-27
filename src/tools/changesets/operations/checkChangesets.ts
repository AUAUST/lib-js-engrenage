import {
  assemble,
  filter,
  flat,
  flatMap,
  join,
  map,
} from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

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

  const [packageJson, groups] = await awaitAll([
    config.resolve("packageJson"),
    config.resolve("workspaces"),
  ]);

  const workspaces = await awaitAll(
    map(
      flatMap(groups, ({ workspaces }) => {
        return workspaces;
      }),
      async ({ name, packageJson: path }) => {
        const content = await filesystem.read(path);

        return [
          name,
          createPackageJson({
            root,
            path,
            content,
          }).optional.version,
        ] as const;
      },
    ),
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

  const files: Files = filter(
    filter(changes?.files, (file) => isChangeset(file)) ??
      (await filesystem.glob(changesetGlob)),
    (file) => file !== readmeFile,
  );

  if (files.length === 0) {
    return { ok: true, output: "" };
  }

  const versions = await readVersions(config);

  const reports = await awaitAll(
    map(files, async (file) => {
      const problems = checkChangeset(
        (await filesystem.read(file)) ?? "",
        versions,
      );

      return map(problems, (problem) => `${file}: ${problem}`);
    }),
  );

  const output = flat(reports);

  return { ok: output.length === 0, output: join(output, "\n") };
}
