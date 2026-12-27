import { check, pipe, string } from "valibot";

import { includes } from "@auaust/toolkit/string";

export const structureKeySchema = pipe(
  string(),
  check((key) => {
    return key !== "" && key !== "." && key !== ".." && !includes(key, "/");
  }, "Expected one path segment: never empty, `.`, `..` or containing `/`"),
);
