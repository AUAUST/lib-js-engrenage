---
"@auaust/engrenage": patch
---

- Change the merger agent to find code to shorten with low-threshold clone detection, run before and after its reductions
- Change the merger agent to keep the `utils` modules it extracts to in its own repository, recording logic an upstream library could provide as a missing capability
- Change autonomous walks to have debugger leaves commit their own fix, as worker leaves do
- Change agents consuming a report file to delete it once handled
