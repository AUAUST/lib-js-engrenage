import { entries, freeze, getOwn, keys } from "@auaust/toolkit/object";

import { declareSection } from "#foundation/options/index.ts";
import type { ConfigResolver } from "#project/config/index.ts";
import type { File } from "#types/File.ts";

export const sourceExportsSection = declareSection({
  async resolve(
    _input,
    config: ConfigResolver,
  ): Promise<Readonly<Record<string, File>> | undefined> {
    const { exports: configured } = await config.resolve("src.options");

    const { src } = await config.resolve("structure");

    const derived = src?.entries ?? {};

    for (const [subpath, file] of entries(configured ?? {})) {
      const exposer = getOwn(derived, subpath);

      if (exposer !== undefined) {
        throw new Error(
          `Subpath '${subpath}' is exposed by src.exports, as ${file}, and by ${exposer}: remove it from src.exports`,
        );
      }
    }

    const exposed = { ...configured, ...derived };

    return keys(exposed).length === 0 ? undefined : freeze(exposed);
  },
});
