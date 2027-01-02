import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { linkSetupPackages } from "#tests/helpers/linkSetupPackages.ts";

export function createSetupProject(files: Record<string, string>) {
  const project = createTemporaryProject(files);

  linkSetupPackages(project);

  mockCwd(project.root);

  return project;
}
