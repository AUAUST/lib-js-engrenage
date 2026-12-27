import { freeze, iterable } from "@auaust/toolkit";
import { flatMap, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { defined, getOwn } from "@auaust/toolkit/object";
import type { OutputOf } from "@auaust/nexus/options";

import { filesIn, type Filesystem } from "#foundation/filesystem";
import { createPackageJson } from "#project/package";
import { listNamedScopes } from "#project/workspaces/utils/listNamedScopes.ts";
import type { ExpectedWorkspaces } from "#batiment/context";
import type { workspacesSchema } from "#project/workspaces/config/schemas/workspacesSchema.ts";
import type {
  ResolvedWorkspace,
  ResolvedWorkspaceGroup,
} from "#project/workspaces/types";
import type { Directory, Globs, PackageName } from "#types";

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
      dependencies: listNamedScopes(names, dir, dependencies),
    });
  }

  return freeze(
    await awaitAll(
      iterable.map(matched, async ({ glob, option, dirs, missing }) => {
        const { purpose, generated } = option;

        return freeze(
          defined({
            glob,
            active: dirs.length > 0,
            purpose,
            dirs,
            missing,
            generated,
            globs: flatMap(dirs, (dir) => filesIn(dir, typescriptFiles)),
            workspaces: await awaitAll(iterable.map(dirs, describe)),
          }),
        );
      }),
    ),
  );
}
