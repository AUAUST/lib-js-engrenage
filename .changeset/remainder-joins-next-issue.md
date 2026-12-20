---
"@auaust/engrenage": patch
---

- Change the handling of a `Thoroughness stop: remainder`: to save a dispatch, the dispatcher's next agent of that role finishes the remainder before its own issue, made ready first if needed on the stopped issue's code as it stands; the remainder goes alone only when nothing else is due for that role or joining them would cause a harm the dispatcher can name; its uncommitted part is committed as `snap` on a hold branch when another agent changes files there first; the dispatching and issue-tree files grow by 8 and 14 words in every role loading them
