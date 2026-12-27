import { mkdirSync, symlinkSync } from "node:fs";
import { findPackageJSON } from "node:module";
import { dirname } from "node:path";

export function linkPackage(name: string, target: string) {
  const manifest = findPackageJSON(name, import.meta.url);

  if (manifest === undefined) {
    throw new Error(`${name} is not installed`);
  }

  mkdirSync(dirname(target), {
    recursive: true,
  });

  symlinkSync(dirname(manifest), target);
}
