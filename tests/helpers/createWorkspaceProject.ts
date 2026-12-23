import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

export function createWorkspaceProject(files: Record<string, string>) {
  return createTemporaryProject({
    "package.json": '{ "name": "project", "type": "module" }',
    "src/index.ts": "",
    "theme/.workspace.json": "{}",
    "theme/package.json": '{ "name": "theme" }',
    "engrenage.config.ts": 'export default { workspaces: { globs: { theme: { name: "{dir}" } } } };\n',
    ...files,
  });
}
