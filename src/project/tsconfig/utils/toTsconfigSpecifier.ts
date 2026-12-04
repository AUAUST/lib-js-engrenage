import { relativeToTsconfig } from "#project/tsconfig/utils/relativeToTsconfig.ts";
import type { File } from "#types/File.ts";

export function toTsconfigSpecifier(tsconfig: File, target: string): string {
  const relative = relativeToTsconfig(tsconfig, target);

  return relative.startsWith("..") ? relative : `./${relative}`;
}
