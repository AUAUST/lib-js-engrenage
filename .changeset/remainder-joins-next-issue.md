---
"@auaust/engrenage": patch
---

- Change the handling of a `Thoroughness stop: remainder`: the dispatcher's next agent of that role finishes the remainder before its own issue, made ready first if needed; the remainder goes alone only when nothing else is due or joining them would cause a harm the dispatcher can name
