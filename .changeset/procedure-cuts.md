---
"@auaust/engrenage": patch
---

- Remove the Steps migration from the agent instructions: the planning skill's Steps sweep, the consultant's sweep mode and the shared conversion steps; `metalbrain planning issue check` names the conversion of an issue still holding **Steps**, and the walker sends it to the consultant as any other check finding
- Change the merging skill's review to one principle: judge the landed range as one diff by the review criteria, starting from the full gate and new clones
- Change the agent instructions to take each command's arguments and options from `engrenage --help` and `metalbrain --help`, in place of the signatures they repeated
