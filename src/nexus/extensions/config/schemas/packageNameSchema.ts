import { pipe, regex, string } from "valibot";

import { packageNamePattern } from "#nexus/extensions/constants";

export const packageNameSchema = pipe(
  string(),
  regex(packageNamePattern, "Expected an npm package name"),
);
