---
"@auaust/engrenage": minor
---

- Add **Leads** to plans, segments and tasks in `metalbrain planning issue check`, for observations kept apart from **Facts**
- Change problems to accept **Leads** beside **Fix** and on a parent, a problem without **Fix** still going to a debugger
- Change! **Leads** to come right after **Facts** and to hold entries as **Facts** does
  Migrate: in each issue `metalbrain planning issue check` flags, move **Leads** right after **Facts** and rewrite its prose as list items
- Add tables as entries in **Facts**, **Leads** and **Decisions**
- Add a repeatable `--leads` field to backlog and discarded log entries, shown, searched and capped like `--facts`
- Change the agent instructions' facts to statements that hold read out of any context, a statement needing a commit, date or session being a lead
- Add leads to the agent instructions: observations to check or weigh, never binding, written beside facts in issues, backlog entries and discarded solutions
