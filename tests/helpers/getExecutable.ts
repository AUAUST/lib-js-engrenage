import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { buildMode } from "@auaust/engrenage/vitest/constants";
import metalbrain from "@auaust/metalbrain/package.json" with { type: "json" };

import manifest from "#package.json" with { type: "json" };

/**
 * The file of engrenage's `program`, or of the `metalbrain` one its own
 * package provides.
 */
export function getExecutable(
  program: keyof typeof manifest.bin | "metalbrain" = "engrenage",
): string {
  if (program === "metalbrain") {
    const source = import.meta.resolve("@auaust/metalbrain/package.json");

    return resolve(dirname(fileURLToPath(source)), metalbrain.bin.metalbrain);
  }

  const path = process.env.MODE === buildMode
    ? manifest.publishConfig.bin[program]
    : manifest.bin[program];

  return fileURLToPath(new URL(`../../${path}`, import.meta.url));
}
