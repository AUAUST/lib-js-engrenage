import { pipe, record, regex, string } from "valibot";

import { declare } from "@auaust/nexus/options";
import { raw } from "@auaust/toolkit/string";

const segment = raw`(?:[^/.][^/]*|\.[^/.][^/]*|\.\.[^/]+)`;

const relativePathSchema = pipe(
  string(),
  regex(
    new RegExp(`^${segment}(?:/${segment})*$`),
    "Expected a relative path without empty, `.` or `..` segments",
  ),
);

export const domainExportsSchema = declare(
  record(relativePathSchema, relativePathSchema),
  {
    description: "Extra package exports of a public domain, each subpath under the domain's specifier mapped to its file, relative to the domain's directory.",
    optional: { value: undefined },
  },
);
