import { exportStylesSchema } from "#batiment/typescript/config/schemas/exportStylesSchema.ts";
import { declare } from "#foundation/options";

export const roleExportsSchema = declare(exportStylesSchema, {
  merge: { kind: "tree" },
  description: [
    "Export style of its TypeScript and JavaScript modules, for runtime values and types apart: `named-match` exports only the file's name and needs it exported, `named` takes named exports, `default` one default export and no named value, `none` no export of the kind.",
    "A string sets both: `named-match` and `named` each axis, `default` the values with no type export. `typeOnly` sets `values` to `none` and accepts no other.",
  ],
  optional: { value: undefined },
});
