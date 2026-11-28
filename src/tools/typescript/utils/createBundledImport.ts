import { map } from "@auaust/toolkit/array";

import { nodeCondition } from "#constants";
import { typescriptExtensions } from "#tools/typescript/constants";

const [runnableExtension] = typescriptExtensions;

export function createBundledImport(
  stem: string,
  extensions: readonly string[],
) {
  return {
    types: map(extensions, (extension) => `${stem}${extension}`),
    ...(extensions.includes(runnableExtension)
      ? { [nodeCondition]: `${stem}${runnableExtension}` }
      : {}),
    default: stem,
  };
}
