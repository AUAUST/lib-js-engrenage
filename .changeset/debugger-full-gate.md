---
"@auaust/engrenage": patch
---

- Have the debugger run the full gate before reporting, deciding each failure as an input of its own
- Have the merger start its boundary review from the full gate instead of the test suite
- Run the full gate, and the whole test suite, only where a skill, brief or the user asks for it; point the Environment test command at targeted tests
