<!-- @reference @auaust/engrenage/metalbrain/skills/walking/autonomous.md -->

# Autonomous walks

Applies on top of the walking skill when the walk request holds `autonomous`: where a row here covers a step of the walking skill, it replaces that step; `walking §…` names the skill's sections.

The user is not there to answer: never ask them or wait for them.

| Walking step                                                                 | Autonomously                                                                   |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Batching questions to the user                                               | Send them to the consultant; the issues it cannot settle stay set aside        |
| Asking to clear a `drafting` claim                                           | Set the issue aside                                                            |
| Messaging the user: commit lines, held work, light gaps a permission refuses | Put held work and refused light gaps in your final report; send no commit line |
| Starting the consultant (walking §Consultant)                                | Brief it `autonomous` as well                                                  |
| Briefing a worker's leaf (walking §Dispatching)                              | Add a `Commit: closing` line before its `Report:` line                         |

- **Committing a worker's completion** (walking §Commit, step 2). Bring its work in by `worktree-dispatch.md` › Committing work, its own commit standing for the closing commit; make that file's step 2 commit, as the closing commit, only on a rest its report names as left uncommitted.
- **A `plan` or `segment` a leaf's commit leaves with no open sub-issue** (walking §Handling table). That commit is its boundary: the boundary commit closes it (walking §Boundary reviews, step 3), made even when the merger changed nothing, after walking §Commit, step 1, for a nested plan.

<!-- @end -->
