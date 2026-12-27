import { iterable, object } from "@auaust/toolkit";
import { join } from "@auaust/toolkit/array";

import { pnpmWorkspaceFile } from "#constants";
import { workspaceSettings } from "#tools/pnpm/constants";
import { addWorkspaceSettings } from "#tools/pnpm/utils/addWorkspaceSettings.ts";
import { parseWorkspaceDocument } from "#tools/pnpm/utils/parseWorkspaceDocument.ts";
import type { Step } from "#project/steps";
import type { WorkspaceSettings } from "#tools/pnpm/types";

function renderWorkspace({
  allowBuilds,
  minimumReleaseAgeExclude,
  verifyDepsBeforeRun,
}: WorkspaceSettings): string {
  const builds = iterable.map(
    object.entries(allowBuilds),
    ([name, allowed]) => {
      return `  ${JSON.stringify(name)}: ${allowed}`;
    },
  );

  const excluded = iterable.map(minimumReleaseAgeExclude, (pattern) => {
    return `  - ${JSON.stringify(pattern)}`;
  });

  return join(
    [
      "allowBuilds:",
      ...builds,
      "minimumReleaseAgeExclude:",
      ...excluded,
      `verifyDepsBeforeRun: ${verifyDepsBeforeRun}`,
      "",
    ],
    "\n",
  );
}

function addMissingSettings(content: string): string {
  const document = parseWorkspaceDocument(content);

  return addWorkspaceSettings(document) ? document.toString() : content;
}

export function createWorkspaceStep(): Step {
  return {
    name: pnpmWorkspaceFile,
    message: `Add missing install settings to ${pnpmWorkspaceFile}, preserving existing choices?`,
    async isMissing({ filesystem }) {
      const content = await filesystem.read(pnpmWorkspaceFile);

      return content === undefined || addMissingSettings(content) !== content;
    },
    async plan({ filesystem }) {
      const content = await filesystem.read(pnpmWorkspaceFile);

      await filesystem.write(
        pnpmWorkspaceFile,
        content === undefined
          ? renderWorkspace(workspaceSettings)
          : addMissingSettings(content),
      );
    },
  };
}
