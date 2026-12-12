---
description: Review the current diff against the hard rules
---
Review the uncommitted diff. Do not edit files.
Check each "Hard rule" in `AGENTS.md` one by one and report violations with file and line.
Also report: queries missing `tenant_id`, endpoints missing a role check or Zod validation,
and tests that were weakened or skipped.
