import { looseObject, optional, record, string, union } from "valibot";

const binSchema = optional(union([string(), record(string(), string())]));

// @debt a schema of a package's `package.json`, not of an option declaration; no role fits schemas of data files
export const packageManifestSchema = looseObject({
  name: string(),
  bin: binSchema,
  publishConfig: optional(looseObject({ bin: binSchema })),
  peerDependencies: optional(record(string(), string())),
});
