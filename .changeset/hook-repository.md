---
"@auaust/engrenage": patch
---

- Fix a linked checkout's fresh build reported older than its sources, and its changes misread, when engrenage runs in a commit hook, as on each commit from a worktree
- Fix the commit gate misreading the changes of a project in a subdirectory of its repository on a commit from a worktree
