import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { delimiter, join } from "node:path";

import { onTestFinished, vi } from "vitest";

/**
 * Puts first on `PATH`, for the current test, a `uv` in `bin` running `script`,
 * a POSIX shell script body.
 */
export function stubUv(bin: string, script: string) {
  mkdirSync(bin);

  writeFileSync(join(bin, "uv"), `#!/bin/sh\n${script}`);

  chmodSync(join(bin, "uv"), 0o755);

  vi.stubEnv("PATH", `${bin}${delimiter}${process.env["PATH"] ?? ""}`);

  onTestFinished(() => {
    vi.unstubAllEnvs();
  });
}
