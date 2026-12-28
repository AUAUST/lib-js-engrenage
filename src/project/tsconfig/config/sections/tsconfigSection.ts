import { memoize } from "@auaust/toolkit/function";

import { declareSection } from "#foundation/options";
import { memoizeByContext, type ConfigResolver } from "#project/config";
import { createTsconfig } from "#project/tsconfig/factories/createTsconfig.ts";
import type { Tsconfig } from "#project/tsconfig/types";
import type { File } from "#types";

const parserFor = memoizeByContext(({ root, filesystem, readFiles }) => {
  return memoize(
    // @debt the memo key holds the content of the base tsconfig only, so staged changes to a local tsconfig it extends are not seen within a pass
    (
      path: File | undefined,
      content: string | undefined,
    ): Promise<Tsconfig> => {
      return createTsconfig({
        root,
        path,
        filesystem,
        readOutside: readFiles.read,
        content,
      });
    },
    (path, content) => `${path}\0${content}`,
  );
});

export const tsconfigSection = declareSection({
  live: true,
  async resolve(_input, config: ConfigResolver): Promise<Tsconfig> {
    const { context } = config;

    const path = await config.resolve("tsconfigPath");

    return parserFor(context)(
      path,
      path === undefined ? undefined : await context.filesystem.read(path),
    );
  },
});
