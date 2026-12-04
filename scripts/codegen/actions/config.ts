import { glob } from "node:fs/promises";
import { join } from "node:path";

import { settleChanges } from "#project/sync";
import { generateConfigTypes } from "#scripts/codegen/operations/generateConfigTypes.ts";
import { loadRunConfig } from "#tools/nexus";
import type { File } from "#types/File.ts";

export default async function ({ check }: { check: boolean }): Promise<void> {
  const resolved = await loadRunConfig();

  const modules = new Map<File, Record<string, unknown>>();

  for await (const file of glob("src/**/config/schemas/*.ts", {
    cwd: join(import.meta.dirname, "../../.."),
  })) {
    modules.set(file, await import(`#${file.slice("src/".length)}`));
  }

  await generateConfigTypes(resolved, modules);

  await settleChanges(resolved, {
    check,
  });
}
