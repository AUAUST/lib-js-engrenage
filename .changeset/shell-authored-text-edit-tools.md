---
"@auaust/engrenage": patch
---

- Change the shared Shell section to have agents write text they author with the edit tools, never inside a shell or interpreter string, so sigils such as `@debt` are no longer silently expanded away
- Fix the git rule to list every commit type again, so agents pick a valid type before the commit gate refuses one
