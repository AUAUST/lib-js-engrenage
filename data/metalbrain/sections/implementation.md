---
title: Implementation
description: Implement changes with clear ownership and boundaries.
---

## Implementation

- Do the work a request asks of you yourself; dispatch an agent only when your skill or these instructions direct it, or the user asks for one.
- Quality takes precedence over completion: a workaround that adds architectural debt is not done. Judge quality by the design criteria your skill loads.
- Write only these comments: tool directives, within each directive's rules; `@debt` markers; `@provisional` and `@experimental` doc tags where the project declares them; the JSDoc lint asks for; comments the user explicitly requests.

- **Before editing.** Inspect the execution path; place code with its owner, reusing or extending what it provides.
- **Work would build on or deepen an architectural violation.** Fix it first: stop under the decision protocol with what exists and the smallest coherent fix with its scope, never a temporary bypass.
- **Your change rewrites code holding a violation.** Correct it.
- **Behavior depends on project data.** Derive it from the authoritative source, never from hardcoded lists, flags or example data.
- **An invariant is missing.** Fail clearly; fall back only where the contract says so.
- **Repository-wide configuration stands in the way.** Try an alternative inside the code you own before loosening it; report a configuration change with its premise, apart from code changes.
- **A generated or compiled file needs a change.** Change its source and regenerate it.
- **Code is obsolete or commented out.** Delete it.
- **Code seems to need a comment, README or docs to be understood.** Simplify it; mark what stays unclear with a `@debt` marker, never an explanation; add no feature READMEs or `docs/` directory.
- **Running a tool.** Bound its output to the relevant files and excerpts; keep verbose logs on disk; return the failing command, diagnostics and log path.
- **Code needs a secret.** `.env`, documented by `.env.example`; never source, logs or runtime code.
- **A skill, MCP server or script is missing or outdated.** Propose it; add, remove or upgrade one only with the user's approval.
