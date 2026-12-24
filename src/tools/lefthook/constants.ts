import { freeze } from "@auaust/toolkit/object";

import type { File } from "#types";

// @debt the lefthook file is read and written in the project root or its `.config/`, though in a monorepo sub-package it belongs at the git root
export const lefthookFile = ".config/lefthook.yml" satisfies File;

export const rootLefthookFile = "lefthook.yml" satisfies File;

export const gateCommandName = "engrenage";

// @debt the key still says "local" though the command runs every `everyone` gate step; renaming it needs sync to remove the old key from existing lefthook files
export const everyoneCommandName = "engrenage-local";

// @debt hooks skip pnpm's install check because a merge, checkout or `changeset version` changes the manifests before anyone can reinstall; the gate then runs on the previous install, so dependency changes the operation brings go unchecked until the next install
const gateRun = "pnpm --silent --config.verify-deps-before-run=false engrenage gate";

export const gateHooks = freeze({
  "pre-commit": freeze({
    agents: `${gateRun} --staged --defer`,
    everyone: `${gateRun} --staged --defer --everyone`,
  }),
  "commit-msg": freeze({
    agents: `${gateRun} --message "{1}"`,
    everyone: `${gateRun} --message "{1}" --everyone`,
  }),
} as const);

export const installCommand = "lefthook install";
