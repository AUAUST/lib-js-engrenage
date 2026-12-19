---
"@auaust/engrenage": patch
---

- Change the shared Shell section to have agents single-quote every literal argument and pass text to `sed`, `perl` or `awk` as an argument or file, never inside its program, so zsh's `=` expansion and sigils such as `@debt` no longer mangle commands or file text
- Fix the git rule to list every commit type again, so agents pick a valid type before the commit gate refuses one
