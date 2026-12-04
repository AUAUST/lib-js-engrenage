import { memoize } from "@auaust/toolkit/function";

import { declareSection } from "#foundation/options/index.ts";
import {
  memoizeByContext,
  type ConfigResolver,
} from "#project/config/index.ts";
import { createPackageJson } from "#project/package/operations/createPackageJson.ts";
import type { PackageJson } from "#project/package/types/PackageJson.ts";
import type { File } from "#types/File.ts";

const parserFor = memoizeByContext(({ root }) => {
  return memoize(
    (path: File | undefined, content: string | undefined): PackageJson => {
      return createPackageJson({
        root,
        path,
        content,
      });
    },
    (path, content) => `${path}\0${content}`,
  );
});

export const packageJsonSection = declareSection({
  live: true,
  async resolve(_input, config: ConfigResolver): Promise<PackageJson> {
    const { context } = config;

    const path = await config.resolve("packageJsonPath");

    return parserFor(context)(
      path,
      path === undefined ? undefined : await context.filesystem.read(path),
    );
  },
});
