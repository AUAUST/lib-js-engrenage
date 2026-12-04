import { writeJsonValue } from "#foundation/json/index.ts";
import { jsonIndentation } from "#project/format/constants.ts";
import { onlyAllowScript } from "#tools/pnpm/constants.ts";
import { writePnpmDeclaration } from "#tools/pnpm/operations/writePnpmDeclaration.ts";
import type { PackageJson } from "#project/package/index.ts";
import type { File } from "#types/File.ts";

export function upgradePnpmManifest(
  content: string,
  path: File,
  packageJson: PackageJson,
  version: string,
): string {
  const { packageManager, scripts } = packageJson.optional;

  let upgraded = writePnpmDeclaration(content, path, packageJson, version);

  if (packageManager !== undefined) {
    upgraded = writeJsonValue(
      upgraded,
      path,
      ["packageManager"],
      undefined,
      jsonIndentation,
    );
  }

  if (scripts?.["preinstall"] === onlyAllowScript) {
    upgraded = writeJsonValue(
      upgraded,
      path,
      ["scripts", "preinstall"],
      undefined,
      jsonIndentation,
    );
  }

  return upgraded;
}
