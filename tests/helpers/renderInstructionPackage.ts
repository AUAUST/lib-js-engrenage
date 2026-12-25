import { entries, keys, record } from "@auaust/toolkit/object";

/**
 * The files of the package `name` installed in a project, whose agents module
 * holds `statement`, and which ships and exports `texts`, by their path in its
 * `metalbrain` directory.
 */
export function renderInstructionPackage(
  name: string,
  statement: object,
  texts: Readonly<Record<string, string>>,
): Record<string, string> {
  const directory = `node_modules/${name}`;

  const patterns = keys(texts).map((file) => {
    const pattern = `./metalbrain/${file.split("/")[0]}/*.md`;

    return [pattern, pattern] as const;
  });

  return {
    [`${directory}/package.json`]: JSON.stringify({
      name,
      type: "module",
      exports: { "./agents": "./agents.js", ...record(patterns) },
    }),
    [`${directory}/agents.js`]: `export default ${JSON.stringify(statement)};`,
    ...record(
      entries(texts).map(([file, content]) => {
        return [`${directory}/metalbrain/${file}`, content];
      }),
    ),
  };
}
