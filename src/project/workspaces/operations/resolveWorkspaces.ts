import { iterable } from "@auaust/toolkit";
import { flatMap, map } from "@auaust/toolkit/array";
import { freeze, getOwn } from "@auaust/toolkit/object";

import { filesIn, type Filesystem } from "#foundation/filesystem/index.ts";
import { createPackageJson } from "#project/package/index.ts";
import type { ExpectedWorkspaces } from "#batiment/context/index.ts";
import type { OutputOf } from "#foundation/options/index.ts";
import type { workspacesSchema } from "#project/workspaces/config/schemas/workspacesSchema.ts";
import type { ResolvedWorkspace } from "#project/workspaces/types/ResolvedWorkspace.ts";
import type { ResolvedWorkspaceGroup } from "#project/workspaces/types/ResolvedWorkspaceGroup.ts";
import type { Directory } from "#types/Directory.ts";
import type { Globs } from "#types/Globs.ts";
import type { PackageName } from "#types/PackageName.ts";

export async function resolveWorkspaces({
  root,
  names,
  filesystem,
  globs,
  typescriptFiles,
  expected,
}: {
  root: Directory;
  names: ReadonlyMap<Directory, PackageName>;
  filesystem: Filesystem;
  globs: OutputOf<typeof workspacesSchema>["globs"];
  typescriptFiles: Globs;
  expected: readonly ExpectedWorkspaces[];
}): Promise<readonly ResolvedWorkspaceGroup[]> {
  const matched = map(expected, ({ glob, dirs, missing }) => {
    const option = getOwn(globs, glob);

    if (option === undefined) {
      throw new Error(
        `Discovery expected workspaces at ${glob}, which no workspaces.globs entry declares`,
      );
    }

    return {
      glob,
      option,
      dirs,
      missing,
    };
  });

  async function describe(dir: Directory): Promise<ResolvedWorkspace> {
    const packageJson = `${dir}/package.json`;

    const content = await filesystem.read(packageJson);

    const dependencies = createPackageJson({
      root,
      path: packageJson,
      content,
    }).optional.dependencies;

    return freeze({
      dir,
      name: names.get(dir) ?? "",
      packageJson,
      globs: filesIn(dir, typescriptFiles),
      dependencies: names
        .entries()
        .filter(([other, name]) => {
          return other !== dir && (dependencies ?? []).includes(name);
        })
        .map(([other]) => other)
        .toArray(),
    });
  }

  return freeze(
    await Promise.all(
      iterable.map(matched, async ({ glob, option, dirs, missing }) => {
        const { purpose, generated, discovered } = option;

        return freeze({
          glob,
          active: dirs.length > 0,
          ...(purpose === undefined ? {} : { purpose }),
          dirs,
          missing,
          generated,
          discovered,
          globs: flatMap(dirs, (dir) => filesIn(dir, typescriptFiles)),
          workspaces: await Promise.all(iterable.map(dirs, describe)),
        });
      }),
    ),
  );
}
