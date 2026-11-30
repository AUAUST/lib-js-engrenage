---
"@auaust/engrenage": patch
---

- Have dispatched agents write their reports to a file under `.ai/reports/` their dispatcher names, ending with a short reading guide instead of the full report
- Have dispatchers forward reports by path, read only the parts they act on and delete each once its findings are applied or recorded
