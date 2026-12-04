import type { Directory } from "#types/Directory.ts";

export interface ResolvedBuild {
  readonly configuredOutDir: Directory | undefined;
  readonly clean: "all" | "emitted" | false;
  readonly sourcemap: boolean;
  readonly minify: boolean | "keepNames";
  readonly typed: boolean;
  readonly sourceExports: boolean;
}
