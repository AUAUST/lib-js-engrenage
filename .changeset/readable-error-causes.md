---
"@auaust/engrenage": patch
---

- Fix the CLI's error output and `describeError` printing a thrown value or cause that is neither an error nor a string, such as the data a toolkit `fail` passes as its cause, as `[object Object]`: it now prints the value inspected on one line
