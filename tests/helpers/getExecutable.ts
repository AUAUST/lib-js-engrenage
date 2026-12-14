import { fileURLToPath } from "node:url";

import { buildMode } from "@auaust/engrenage/vitest/constants";

import manifest from "#package.json" with { type: "json" };

export function getExecutable(
  program: keyof typeof manifest.bin = "engrenage",
): string {
  const path = process.env.MODE === buildMode
    ? manifest.publishConfig.bin[program]
    : manifest.bin[program];

  return fileURLToPath(new URL(`../../${path}`, import.meta.url));
}
