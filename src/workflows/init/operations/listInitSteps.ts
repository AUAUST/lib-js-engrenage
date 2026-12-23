import { createBuildToolStep } from "#project/build";
import { createPackageStep } from "#project/package";
import { createChangesetConfigStep } from "#tools/changesets";
import { createEslintConfigStep } from "#tools/eslint";
import { createGitattributesStep, createGitignoreStep } from "#tools/git";
import { createRepositoryStep, createWorkflowsStep } from "#tools/github";
import { createJscpdStep } from "#tools/jscpd";
import { createLefthookStep } from "#tools/lefthook";
import {
  createAgentRulesStep,
  createAgentsStep,
  createBacklogStep,
  createClaudeSettingsStep,
  createClaudeStep,
  createPreferredAgentsStep,
} from "#tools/metalbrain";
import { createPnpmStep, createWorkspaceStep } from "#tools/pnpm";
import { createPrettierignoreStep, createPrettierStep } from "#tools/prettier";
import { createTsdownConfigStep } from "#tools/tsdown";
import {
  createNodeTypesStep,
  createRuntimeDataStep,
  createSourceEntryStep,
  createTypescriptStep,
} from "#tools/typescript";
import { createViteConfigStep } from "#tools/vite";
import {
  createEntryTestStep,
  createVitestConfigStep,
  createVitestCoverageStep,
  createVitestStep,
} from "#tools/vitest";
import {
  createVscodeExtensionsStep,
  createVscodeSettingsStep,
} from "#tools/vscode";
import { createConfigFileStep } from "#workflows/init/setup/createConfigFileStep.ts";
import { createDependencyStep } from "#workflows/init/setup/createDependencyStep.ts";
import type { Step } from "#project/steps";

export function listInitSteps(): Step[] {
  return [
    createPreferredAgentsStep(),
    createConfigFileStep(),
    createPackageStep(),
    createRepositoryStep(),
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
    createNodeTypesStep(),
    createRuntimeDataStep(),
    createSourceEntryStep(),
    createEntryTestStep(),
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
  ];
}
