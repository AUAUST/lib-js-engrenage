import { glob, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { expect, test, vi } from "vitest";

import { findTableCellViolations } from "@auaust/metalbrain/instructions";
import type { Filesystem } from "@auaust/metalbrain/files";

const shippedData = fileURLToPath(
  new URL("../../../../data/", import.meta.url),
);

test("no cell of a shipped fragment exceeds the table cell limit", async () => {
  const read = vi.fn<Filesystem["read"]>((file) => {
    return readFile(join(shippedData, file), "utf-8");
  });

  const filesystem = {
    read,
    glob: (patterns) => {
      return Array.fromAsync(glob(patterns, { cwd: shippedData }));
    },
  } satisfies Partial<Filesystem>;

  await expect(
    findTableCellViolations({
      filesystem: filesystem as unknown as Filesystem,
      instructionFiles: ["metalbrain/**/*.md"],
    }),
  ).resolves.toEqual([]);

  expect(read).toHaveBeenCalled();
});
