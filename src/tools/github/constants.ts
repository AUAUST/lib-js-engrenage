import { freeze, keys } from "@auaust/toolkit/object";

import { changesetsCli, engrenage } from "#constants";
import type { WorkflowSet } from "#tools/github/types";
import type { Directory } from "#types";

/**
 * Hex color, without `#`, of each declared label that sets none.
 */
export const defaultLabelColor = "f1f3f6";

/**
 * Where GitHub reads a repository's Actions workflows.
 */
export const workflowsDirectory = ".github/workflows" satisfies Directory;

/**
 * Data path of the workflow templates, one directory per set, rendered
 * into each project.
 */
export const workflowTemplates = `${engrenage}/github/workflows`;

/**
 * Script the workflows' sharded test job runs, needed only when
 * `github.testShards` is above 1.
 */
export const testScript = "ci:test";

/**
 * Workflows of a published package: checks, tests and builds on branches, a
 * changesets release from `main`.
 */
export const libraryWorkflows = freeze({
  trait: "published",
  files: freeze(["ci.yml", "publish.yml"] as const),
  requires: freeze([changesetsCli] as const),
  scripts: freeze(["ci:check", "ci:build", "ci:publish"] as const),
} as const) satisfies WorkflowSet;

/**
 * Workflow sets a project's `github.workflows` may select, by name.
 */
export const workflowSets = freeze({
  library: libraryWorkflows,
} as const) satisfies Record<string, WorkflowSet>;

/**
 * Names `github.workflows` accepts.
 */
export const workflowSetNames = freeze(keys(workflowSets));

/**
 * Command generating the planning sheet, which fails when `github.contract` names
 * what the GitHub snapshot lacks.
 */
export const planningSheetCommand = "engrenage sync agents";
