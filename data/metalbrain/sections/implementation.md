---
title: Implementation
description: Implement changes with clear ownership and boundaries.
---

## Implementation

- **Delegation.** As a main session, or a role your skill lets dispatch, dispatch a gatherer, analyser or debugger unasked wherever its run costs less than doing its work in your own context: reading wider than what you will edit, an investigation your next step does not wait on. Dispatch other agents only where your skill or these instructions direct it, or the user asks.
- Quality takes precedence over completion: a workaround adding architectural debt is not done.
- Write only these comments: tool directives, within their rules; `@debt` markers; `@provisional` and `@experimental` doc tags where the project declares them; JSDoc the lint asks for; comments the user requests.
- **Before editing.** Inspect the execution path; place code with its owner, reusing or extending what it provides.
- **Work building on or deepening an architectural violation.** Fix it first: stop under the decision protocol with what exists and the smallest coherent fix with its scope, never a temporary bypass. Code you rewrite holding a violation: correct it.
- **Behavior depending on project data.** Derive it from the authoritative source, never from hardcoded lists, flags or example data.
- **A missing invariant.** Fail clearly; fall back only where the contract says so.
- **Repository-wide configuration in the way.** Try an alternative inside the code you own first; report a configuration change with its premise, apart from code changes.
- **A generated or compiled file.** Change its source and regenerate it. Delete obsolete and commented-out code.
- **Code needing a comment, README or docs to be understood.** Simplify it; mark what stays unclear with a `@debt` marker, never an explanation, a README or `docs/`.
- **Running a tool.** Bound its output to the relevant files and excerpts; keep verbose logs on disk; return the failing command, diagnostics and log path.
- **A secret.** `.env`, documented by `.env.example`; never source, logs or runtime code.
- **A missing or outdated skill, MCP server or script.** Propose it; add, remove or upgrade one only with the user's approval.
