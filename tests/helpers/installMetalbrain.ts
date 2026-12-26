import { cpSync, symlinkSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const published = ["package.json", "data", "dist"];

/**
 * Installs in the project at `root` a copy of the metalbrain package this
 * repository resolves, a linked checkout included, free to alter, and
 * returns its directory.
 */
export function installMetalbrain(root: string): string {
  const release = dirname(
    fileURLToPath(import.meta.resolve("@auaust/metalbrain/package.json")),
  );

  const target = join(root, "node_modules/@auaust/metalbrain");

  for (const entry of published) {
    cpSync(join(release, entry), join(target, entry), { recursive: true });
  }

  const siblings = join(release, "../..");

  symlinkSync(
    basename(siblings) === "node_modules"
      ? siblings
      : join(release, "node_modules"),
    join(target, "node_modules"),
  );

  return target;
}
