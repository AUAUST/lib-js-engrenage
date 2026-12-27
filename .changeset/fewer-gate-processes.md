---
"@auaust/engrenage": patch
---

- Change the gate to start fewer git processes, `HEAD` and the index's location no longer being read again while neither can change
- Fix the stop hook letting through unreported failures when files changed between the gate's checks and its end
