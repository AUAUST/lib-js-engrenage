---
"@auaust/engrenage": patch
---

- Change `planning issue read` without section names to print the issue's body after its gist, leaving out by name each section past the agents' output limit, and to print neither the cached copy's path nor section line ranges
- Change `planning issue read` with section names to print a subsection by its heading, and to print the sections an issue holds with a line naming those it lacks, failing only when it lacks them all
- Add `planning issue view` as an alias of `planning issue read`
- Add an Assumptions section to segment and plan issues
