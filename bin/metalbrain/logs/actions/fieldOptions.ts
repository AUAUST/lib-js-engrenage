import { findLogKind } from "#metalbrain/logs/lookup/index.ts";
import {
  option,
  type CommandPath,
  type OptionDeclaration,
} from "#nexus/cli/index.ts";
import type { RecordFields } from "#metalbrain/records/index.ts";

export default function (path: CommandPath): readonly OptionDeclaration[] {
  const kind = findLogKind(path.at(-2) ?? "");

  const adding = path.at(-1) === "add";

  const fields: RecordFields = kind.fields;

  const options = Object.entries(fields).map(
    ([key, { type, description, requiredOnAdd }]) => {
      const collects = (
        type === "sites" || type === "detail" || type === "facts"
      );

      return option({
        name: key,
        type: "string",
        placeholder: "text",
        description,
        required: (
          !collects && adding && (type === "text" || requiredOnAdd === true)
        ),
        ...(collects && { multiple: true }),
      });
    },
  );

  // @debt which fields `update` may remove is decided here and again in `updateRecord`, both by the `text` type; one predicate owned by records should state it
  const optional = Object.keys(fields).filter((key) => {
    return fields[key]?.type !== "text";
  });

  if (adding || optional.length === 0) {
    return options;
  }

  return [
    ...options,
    option({
      name: "unset",
      type: "string",
      placeholder: "field",
      description: `fields to remove: ${optional
        .map((key) => {
          return `\`${key}\``;
        })
        .join(" or ")}`,
      choices: optional,
      default: [],
      multiple: true,
      separator: ",",
    }),
  ];
}
