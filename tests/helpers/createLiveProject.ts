import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

function renderConfig(assets: string): string {
  const input = {
    static: {
      dirs: [assets],
    },
    environments: {
      src: {
        execution: { syntax: "2026-10" },
      },
    },
  };

  return `export default ${JSON.stringify(input)};\n`;
}

const reader = `async (config) => {
  const { dirs } = await config.resolve("static");
  const { name } = await config.resolve("packageJson");
  const { outDir } = await config.resolve("tsconfig");

  return [...dirs, name, outDir].join(" ");
}`;

/**
 * A project in `app/` with an edit of each file its config reads, `render` giving
 * its other files from the source of a function reading what the edits change.
 */
export function createLiveProject(
  render: (reader: string) => Record<string, string>,
) {
  const project = createTemporaryProject({
    "base.json": '{ "compilerOptions": { "outDir": "app/one" } }',
    "app/package.json": '{ "name": "first", "type": "module" }',
    "app/tsconfig.json": '{ "extends": "../base.json" }',
    "app/engrenage.config.ts": renderConfig("public"),
    "app/src/index.ts": "export const value = 1;\n",
    ...render(reader),
  });

  return {
    ...project,
    initial: "public first one",
    edits: [
      {
        expected: "assets first one",
        apply() {
          project.write("app/engrenage.config.ts", renderConfig("assets"));
        },
      },
      {
        expected: "assets second one",
        apply() {
          project.write(
            "app/package.json",
            '{ "name": "second", "type": "module" }',
          );
        },
      },
      {
        expected: "assets second two",
        apply() {
          project.write(
            "base.json",
            '{ "compilerOptions": { "outDir": "app/two" } }',
          );
        },
      },
    ],
  };
}
