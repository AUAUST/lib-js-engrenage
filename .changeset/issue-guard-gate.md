---
"@auaust/engrenage": patch
---

- Refuse direct `gh` issue reads and writes in the Claude guard, `gh api` and GraphQL forms included, naming the `metalbrain planning issue` command to use or that the user performs it
- Let a `gh` call prefixed with `METALBRAIN_ISSUE_BYPASS=<failed command>` past that refusal, still checking its body against the issue contract and word caps
- Name that escape when a `metalbrain planning issue` command fails on a GitHub request
