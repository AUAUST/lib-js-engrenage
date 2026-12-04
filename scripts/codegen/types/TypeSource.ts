import type { Directory } from "#types/Directory.ts";

export interface TypeSource {
  domain: Directory | undefined;
  specifier: string | undefined;
}
