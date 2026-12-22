---
"@auaust/engrenage": patch
---

- Change work in another registered repository's checkout to need no link: the main session takes the checkout from a link or from the user, asking when neither gives it, and checks before planning commits there whether its engrenage is newer than the one it is synced for, planning that upgrade as the first commit
- Change resume prompts to serve an agent continuing after a compaction as well as a new session, to be written with no lookup at all, and to point to a handoff file of facts only when the agent can name what the file gains
- Change handoff files to be deleted by whoever resumes from them once done, only the user deleting any other
