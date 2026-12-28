import { command, option } from "@auaust/extendo";
import { helpNotes } from "@auaust/extendo/help";

export default command({
  name: "gate",
  description: "Fix and check the changed files, or with --all check the whole project without fixing anything.",
  annotations: [
    helpNotes({
      consider: "The commit hook runs it on the staged files, so --worktree finds beforehand what a commit of the changes would fail.",
      after: "It runs ESLint, Prettier, types, structure, sync, related tests and the configured commands. The commit hooks run it with --defer.",
    }),
  ],
  options: [
    option({
      name: "staged",
      type: "boolean",
      description: "fix and check the staged files, and stage the fixes (default)",
      conflicts: ["worktree"],
    }),
    option({
      name: "worktree",
      type: "boolean",
      description: "fix and check the changes against HEAD and the untracked files, and lint the whole project",
      conflicts: ["staged"],
    }),
    option({
      name: "defer",
      type: "boolean",
      description: "with --staged, off the main branch, leave failures for --message to refuse, unless the commit is a `snap` one",
      conflicts: ["worktree", "all", "message"],
    }),
    option({
      name: "everyone",
      type: "boolean",
      description: "run only the fixes and checks every commit must pass, or only the message checks every commit message must pass",
      conflicts: ["worktree"],
    }),
    option({
      name: "message",
      type: "string",
      placeholder: "file",
      description: "check only the commit message stored in a file",
      conflicts: ["staged", "worktree"],
    }),
    option({
      name: "all",
      type: "boolean",
      description: "check the whole project without fixing anything: every step and the configured commands",
      conflicts: ["staged", "worktree", "everyone", "message"],
    }),
    option({
      name: "skip",
      type: "string",
      placeholder: "step",
      description: "with --all, leave out the step or configured command named <step>",
      multiple: true,
      conflicts: ["staged", "worktree", "everyone", "message"],
    }),
  ],
  action() {
    return import("#bin/engrenage/gate/actions/run.ts");
  },
});
