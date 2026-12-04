import { createBuildToolStep } from "#project/build/index.ts";
import { createPackageStep } from "#project/package/index.ts";
import { createChangesetConfigStep } from "#tools/changesets/index.ts";
import { createEslintConfigStep } from "#tools/eslint/index.ts";
import {
  createGitattributesStep,
  createGitignoreStep,
} from "#tools/git/index.ts";
import { createWorkflowsStep } from "#tools/github/index.ts";
import { createJscpdStep } from "#tools/jscpd/index.ts";
import { createLefthookStep } from "#tools/lefthook/index.ts";
import {
  createAgentRulesStep,
  createAgentsStep,
  createBacklogStep,
  createClaudeSettingsStep,
  createClaudeStep,
  createPreferredAgentsStep,
} from "#tools/metalbrain/index.ts";
import { createPnpmStep, createWorkspaceStep } from "#tools/pnpm/index.ts";
import {
  createPrettierignoreStep,
  createPrettierStep,
} from "#tools/prettier/index.ts";
import { createTsdownConfigStep } from "#tools/tsdown/index.ts";
import {
  createRuntimeDataStep,
  createSourceEntryStep,
  createTypescriptStep,
} from "#tools/typescript/index.ts";
import { createViteConfigStep } from "#tools/vite/index.ts";
import {
  createVitestConfigStep,
  createVitestCoverageStep,
  createVitestStep,
} from "#tools/vitest/index.ts";
import {
  createVscodeExtensionsStep,
  createVscodeSettingsStep,
} from "#tools/vscode/index.ts";
import { createConfigFileStep } from "#workflows/init/setup/createConfigFileStep.ts";
import { createDependencyStep } from "#workflows/init/setup/createDependencyStep.ts";
import { createScriptsStep } from "#workflows/init/setup/createScriptsStep.ts";
import type { Step } from "#project/steps/index.ts";

export function listInitSteps(): Step[] {
  return [
    createPreferredAgentsStep(),
    createConfigFileStep(),
    createPackageStep(),
    createDependencyStep(),
    createWorkspaceStep(),
    createPnpmStep(),
    createBuildToolStep(),
    createVitestStep(),
    createVitestCoverageStep(),
    createTsdownConfigStep(),
    createViteConfigStep(),
    createVitestConfigStep(),
    createTypescriptStep(),
    createRuntimeDataStep(),
    createSourceEntryStep(),
    createPrettierStep(),
    createPrettierignoreStep(),
    createGitignoreStep(),
    createGitattributesStep(),
    createEslintConfigStep(),
    createAgentsStep(),
    createAgentRulesStep(),
    createBacklogStep(),
    createClaudeStep(),
    createClaudeSettingsStep(),
    createJscpdStep(),
    createLefthookStep(),
    createChangesetConfigStep(),
    createWorkflowsStep(),
    createVscodeExtensionsStep(),
    createVscodeSettingsStep(),
    createScriptsStep(),
  ];
}
