import type { Directory } from "#types";

export interface TypeSource {
  domain: Directory | undefined;
  specifier: string | undefined;
}
